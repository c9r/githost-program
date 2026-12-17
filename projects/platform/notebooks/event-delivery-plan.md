# Event delivery without a bus: step (2) of events.md, the plan

plat-git, 2026-12-14. For platform-lead's review before building. It's step (2) of architect's `projects/architecture/events.md` (project/architecture), which lead decided: Repo and Account DOs deliver their ordered log to their Tenant with an ack, the Tenant computes notification recipients at ingest, and the gap, resync and repair machinery goes. It carries architect's conditions, the owner's point on who owns the retry (via lead), and plat-pack's stream key. Facts about today's code are from githost main, read with file:line (kept in plat-git's transcript); `emit.ts` is `apps/gateway/src/events/emit.ts`, `T:` is `tenant.ts`.

## Starting from the owner's actor queue (backend-actor) and aspects (backend-aspect)

Lead's direction: these are the starting point, proven on this stack for exactly this problem. What the actor queue is: a `queue` table in the DO's SQL (type `<aspect>/<action>`, priority, scheduled time, attempts). Enqueue is synchronous, in the same transaction as the change. The alarm is the sole consumer, a single-threaded drain. The alarm is armed at the tail of every fetch and alarm, with no `await` at enqueue. Applied here:

- **Sender (Repo DO, Account DO): delivery is an actor-queue message.** A change that emits an event also enqueues `replication/deliver` in the same transaction, at foreground priority. The alarm's drain runs it. Its receiver makes the one Tenant call with everything unsent up to the caps, and on failure it reschedules itself by the queue's own `scheduled` and `attempts`. That's the backoff (2 s doubling to 5 min, with jitter), with no separate mechanism. Nothing on the request path calls the Tenant: today's inline `flush()` goes.
- **The departure, and why: the events stay in `repo_events`, not one queue row each.** The message is coalesced, one pending row per destination (enqueue is an upsert on its key), and carries no events, only "deliver from the ack". Two reasons:
  1. `repo_events` exists anyway as the source's own record: `GET …/events`, the refetch of truncated payloads, and 90 days of the newest 300. One row per event in a second table would copy every event.
  2. Delivery wants ordered batches. A cursor over the log gives a batch of 100 by one range read. Per-event messages would make each batch a claim of 100 rows, then 100 deletes, for the same effect.
  The skill's guarantees still hold: the event row and the delivery message are written in the change's transaction, and the drain is the only sender.
- **Receiver (Tenant): its follow-ups are its own queue's messages.** `ingest` applies in the request (local SQL, no subrequests) and, in the same transaction, enqueues what must follow: `notify/compute` for applied events that carry notification specs, and fed views' `grants/deliver` for direct-grant homes. Background priority, rare by construction, goes to the deterministic resync and the head check (`ingest/resync`, `ingest/check`). The Tenant's alarm drains them under the per-turn subrequest budget: each receiver declares its cost, and the drain claims what fits.
- **plat-actors' task table is this queue.** Its per-key backoff landing in retention.ts (`alone`, `failed`, `succeeded`, `backingOff`) and the skill's `scheduled`/`attempts` must be one mechanism, not two. I'll settle that with plat-actors before piece A, and jitter goes in the shared retry function so every class gets it (plat-actors' suggestion).
- **Tenant's factoring follows backend-aspect:**
  - each concern below is an aspect directory with `<aspect>.ts` types, `<aspect>-sql.ts` (its tables and migrations, spread into the Tenant's `applyAspectMigrations`, which the Tenant already uses), `<aspect>-ops.ts`, and `<aspect>-actor.ts` (its messages and `receive`);
  - `tenant` is the composing aspect: the class, its entry points, and the actor dispatch by prefix;
  - no departure planned. The concerns move out as each is reworked, the convention to be written by plat-actors in `notebooks/do-structure.md`.

### What goes through a queue, and why (the owner's model: only what must be ordered or scheduled)

| Work | Queue? | Why |
|---|---|---|
| Recording an event | no: a row in `repo_events`, in the change's transaction | it's state, not work |
| `replication/deliver` (sender) | **yes** | scheduled: it retries with backoff when the Tenant is away. Ordered: one delivery in flight per destination, so batches go in seq order |
| Applying a delivery (Tenant `ingest`) | **no**: done directly in the delivery call | its order comes from the sender's seq, and it re-validates as it goes: ≤ acked is ignored, acked + 1 applies, a jump past acked + 1 resyncs. Nothing about it needs a later time |
| `notify/compute` (Tenant) | **yes** | scheduled: it must follow the apply it reads, and it makes subrequests (D1, notify-deliver) that ingest mustn't, so it runs in a later turn under that turn's budget |
| `grants/deliver` (Tenant, fed views' direct grants) | **yes** | scheduled: retries per home with backoff |
| `ingest/resync`, `ingest/check` (Tenant) | **yes**, background | scheduled: paged over turns, and the check's daily cadence |
| A delete's final delivery | **no** first: tried once directly in the delete | the delete must not wait on the queue for the common case. If that one call fails, it falls back to `replication/deliver`, retried like any other |
| Reads (feeds, lists, pull pages) | **no** | requests, handled directly; the read rule re-validates on every read |

## The sender's queue is already there

The owner's point: a DO enqueues reliably into its own SQLite, in the same transaction as the change it reports, and its alarm drains that with retries and backoff, off the request path. **`repo_events` is that queue today.**
- `emit()` inserts the event inside the caller's transaction, with a per-DO `seq` (emit.ts:390-429). The Account DO uses the same table (account.ts:489).
- An event is never lost between the write and its send: it's a row until something marks it sent (emit.ts:892).
- Retention never deletes an unsent row (emit.ts:625-694).

What changes is where it's delivered, and three gaps:

1. **Delivery leaves the request path.** Today `flush()` runs inline after every transaction, at about 20 call sites (repo.ts:784-802, 1645; account.ts:844 and others), and `sendBatch`es to the events queue. A queue answers in milliseconds. A Tenant can be slow or down, and pushes must never wait on it. So delivery to the Tenant runs **only in the alarm**: the transaction sets the alarm to now, so latency stays a turn's worth.
2. **An ack cursor per destination, not one `sent` flag.** Until step (3) moves ci, collab, hooks, pushed and search into Repo DO tasks, the events queue still carries events to those consumers. So the sender keeps two cursors: `queue_sent` (today's `sent`, removed in step 3) and `tenant_acked (stream, seq)`. Rows are pruned only below both. The stream defaults to 0, keyed (rid, stream) from day one (plat-pack, `notebooks/busy-repo-writes.md`).
3. **A bound on what's held while the Tenant is away** (below).

## Where each part of owning the retry lives

| Duty | Where | How |
|---|---|---|
| Keep what's undelivered, durably | sender's `repo_events` | written in the change's own transaction; never pruned above `tenant_acked` (retention.md gets the rule, and a test) |
| Retry with backoff, never blocking the sender | sender's actor queue: the coalesced `replication/deliver` message, drained by the alarm (the queue's `scheduled` and `attempts` are the backoff) | one call per turn, bounded at 10 s; on failure the pass backs off on its own key, 2 s doubling to 5 min, **with jitter** (architect) so an org's thousands of sources don't all resume at once; the other passes run |
| Batch under load | the same pass | each call carries every unsent event up to 100 events or 240 KB, today's `once()` caps; under load, batches grow on their own, since events pile up while a call is in flight |
| Bound what's held | sender's retention | unacked rows capped at the larger of 7 days and 512 MB (architect); past it, the oldest go, and `events_pruned_through` records it |
| Repeats and reorders harmless | Tenant's `ingest` | apply keyed by (source, stream, seq): ≤ acked is acked again and ignored; acked + 1 … applies in order; `from` > acked + 1 (the sender pruned past the cap) queues **one deterministic resync** of that source, today's `sync` / `members` paging, kept for this alone |
| A poison event never stalls a stream | Tenant | an event ingest can't apply goes to `rejected(source, stream, seq, error)`, logged loudly, and is acked (architect). Fixing it is a resync of that source |
| A deleted source leaves nothing stale | sender | deleting a repository or org delivers what's unsent plus a final state (deleted) before the DO's storage goes, the same pass run once inline in the delete; if the Tenant is down then, the delete's existing tombstone in the directory is what the slow check finds |
| Loss nobody noticed | Tenant | the daily quiet-loss sweep becomes a head-vs-ack check: one call per source per day, paced as today (3 per alarm, 500 ms), comparing the source's head with what was acked. It catches a point-in-time restore or a bad deploy, and resyncs |

Gone, since in-order acked delivery makes them unnecessary:
- `seq_early`, marks, `GAP_MS` aging, `gapAlarm`, `ageGaps`;
- `noteLost` and the dead-letter consumer's index path;
- the router's index route, and the index consumer;
- notify's catch-up (8 retries over about 2 min).

## A Tenant down for minutes, and for hours

**Minutes (a deploy, an overload).**
- Each source's `deliver` pass fails, at most 10 s each, and backs off: 2, 4, 8 … s with jitter. Pushes, comments and merges go on, since nothing on the request path calls the Tenant. The other alarm passes run.
- Unsent rows pile up in each source: a busy repository writes a few hundred rows a minute, nothing to its 10 GB.
- Readers' feeds and lists, and notifications, are minutes behind.
- When the Tenant answers, each source sends its backlog at 100 events a call, a call per alarm turn, and the turns follow each other at once while there's more. Jitter spreads thousands of sources over the first minutes rather than the first second.
- Nothing is lost or repaired.

**Hours (a broken deploy of the Tenant class, a bug that throws on every ingest).**
- The same, with backoff capped at 5 minutes: each source tries 12 times an hour, 1 subrequest each. An org of 5,000 active repositories makes about 17 calls a second at the Tenant while it's down, which is affordable and doesn't pile on.
- A bug in one event's apply is a poison row, so it doesn't stop the stream. A bug in every apply is a down Tenant.
- The backlog is bounded per source by 7 days or 512 MB. Within that, recovery is the minutes case, just longer.
- Notifications arrive hours late but arrive. GitHub delivers late ones too.
- **Past the bound** (a Tenant down for more than 7 days): the oldest unacked rows are pruned. The next delivery's `from` is past acked + 1, and the Tenant resyncs that source's state (access, membership, visibility, name: paged, today's `sync`). Exactly what's lost, and how each reader is told:
  - **State: nothing.** The resync brings the Tenant's access, membership, visibility and name back to the source's record, so who reads what, repository lists and review lists are right again.
  - **Feed history for the gap.** The pruned events' feed rows were never applied. The Tenant writes **a marker row** in their place, on that repository's feed (or the org's, for an Account source): "Events from <first time> to <last time> (seqs a–b) aren't available: this organization's index was unreachable for longer than githost keeps undelivered events." Every feed, list and API answer that shows the feed shows the marker, so the gap is said where it is, not only in a log line (the goal's "no limit silently truncates"). `/api/events` gives it as an event of its own type, `githost.gap`, with the range.
  - **Notifications for those events.** They were never computed, so they aren't sent. The marker is the account of it; the Tenant also logs the count.
  - **Untouched:** the source's own record (a repository's issues, pull requests and its `GET …/events` list) still has everything it keeps; only the Tenant's copy has the gap.
  This is the one place loss is possible, and it is said to readers.

## Why direct delivery beats a queue here, and where a queue stays

On this path, the queue gave the sender retries. The sender already has them, plus three things a queue couldn't give:
- **Atomic with the write.** Today the `sendBatch` after the transaction can fail. The row survives, so nothing is lost, but the event then waits for the next flush. With direct delivery, the row is the message.
- **Order.** A queue delivers out of order and sometimes twice. That's why the Tenant rebuilds order: `applied_seq`, `seq_early`, marks, `GAP_MS`, resync jobs, dead letters and the daily sweep, a large share of tenant.ts. Here the sender's seq is the order, and the ack is the cursor.
- **One hop, not two,** and no router: today every event pays the events queue, the router, and the tenant's shard queue.

Where a queue is the better carrier, and stays (events.md agrees):
- **notify-deliver:** one event fans out to up to 50 inboxes, each delivery independent, unordered and retried on its own.
- **hook-deliveries:** external HTTP to endpoints that are slow or down for days, with per-delivery retries over hours and isolation from GitHost's own DOs.

In both, the work is fan-out with independent failures and no order, which is what a queue does well.

## The Tenant's arithmetic, per call

- **Ingest:**
  - A delivery call is ≤100 events or 240 KB.
  - Apply is local SQL, a few statements per event (`applyEvent`, T:3204-3325), with no subrequests.
  - At about 0.2 ms of CPU per event, which piece 4 measures, a full call costs ~20 ms. One org Tenant then takes ~50 full calls a second, about 5,000 events a second, well under the ~1,000 requests a second a DO serves.
  - Under light load calls carry few events, and the count is bounded by the sources' alarm turns.
- **Notify:**
  - Recipients are computed in the Tenant's alarm, not in ingest.
  - A `notify` pass takes up to 6 applied events: one D1 query for the directory facts the Tenant lacks (site admins, agents' owners, retired agents' heirs, `@owner/name` resolution, which `ownersAndAdmins` does today, notify.ts:150-184), local ranking for readers and team mentions (the rule, auth/reach.ts), then ≤4 sendBatches to notify-deliver.
  - That's ≤5 subrequests, fixed. It pages 50 logins per event with a cursor, as notify does today.
- **The Tenant alarm's ceiling:** today ≤14 of 16 (ceilings.ts:19-21). Resync shrinks to the rare deterministic one, and the quiet check becomes the head check (3 calls). The notify pass adds ≤5 and fed views' home deliveries stay ≤8. That's over 16 in one turn, so the passes take turns under the task table's per-turn budget, as plat-actors' table schedules them: each pass is declared with its cost, and a turn runs what fits.

## Where (2) ends and (3) begins (to settle with plat-actors)

- **(2):** the sender's Tenant cursor and `deliver` pass; the Tenant's ordered ingest, poison rows, the deterministic resync, the head check; notification recipients at the Tenant; and removing the router's index and notify routes, the index and notify consumers, catch-up, `seq_early`/gaps, and the dead consumer's index path.
- **(3):** ci, collab, hooks, pushed and search become Repo DO tasks. Then `queue_sent` and the events queue and router go entirely.

The `deliver` pass is the first task (3)'s table holds. If plat-actors' table lands first, (2) declares its pass there. If not, (2) adds it as an isolated alarm pass (54823f54's shape), and (3) moves it.

## Factoring Tenant as it's reworked

tenant.ts is about 3,400 lines in one class (lead and the owner: each DO is to be factored so each concern can be understood, changed and tested on its own, as each class is reworked). Fed views and this plan rework most of it, so the reworked parts leave the class as they change, under the convention plat-actors proposes with its task-table plan (weighed against the owner's aspect skills). I agree it with plat-actors before fed views' pieces add to the big methods. The concerns as I see them:
- **ingest:** ordered apply per source, poison rows, the deterministic resync, the head check (this plan);
- **reach:** the rule's copies (access, members, teams) and their apply (fed views piece 1 started it in auth/reach.ts);
- **feed and reviews:** own rows, pull pages, signatures and epochs (fed views pieces 3 and 4);
- **direct grants:** readers, outbox, receive (fed views piece 2);
- **notify:** recipients and the notify pass (piece C);
- **facts and reach-counting:** what's left.
Each owns its tables and every write to them (architect's correction: splitting helps only where a concern owns its state). The class keeps the entry points and the alarm's task declarations.

## Other projects' code it changes

| Code | What changes | Who to ask |
|---|---|---|
| `events/notify.ts` | recipient computation moves into the Tenant; the consumer and catch-up go; notify-deliver unchanged | plat-retire, notify-core (most commits) |
| `events/inbox.ts` | nothing expected: notify-deliver's message is unchanged | notify-core (FYI) |
| `pulls/consumer.ts` (collab), `hooks/deliver.ts`, `pushhooks/`, `search/`, `ci/trigger.ts` | nothing in (2): they keep the events queue until (3) | collab-model; hooks-push; plat-actors for (3) |
| `events/emit.ts` (Outbox), `events/queue.ts`, `events/dead.ts`, `tenant.ts`, `retention.ts` | the core of (2) | plat-git (emit, queue, dead), plat-tenant and plat-d1 (tenant.ts; I'd ask plat-d1 to read the security-relevant parts: the rule, ranking at notify) |

## Pieces and cost

| Piece | What | Days | $ |
|---|---|---|---|
| A. Sender | tenant cursor per (source, stream); `deliver` pass in Repo and Account alarms, off the request path, with backoff and jitter; caps per call; retention below both cursors, the 7-day/512 MB cap, deletes flushed | 1.5 | 75 |
| B. Receiver | ordered, idempotent ingest by (source, stream, seq); `rejected` rows; the one deterministic resync; the head check; removing gaps, marks, `noteLost`, the index consumer and route | 1.5 | 75 |
| C. Notify at the Tenant | the notify pass (D1 directory query, local ranking, paging, notify-deliver); removing the notify consumer and catch-up | 1.5 | 75 |
| D. Proof and docs | a Tenant down for minutes and for hours (a test Tenant that refuses, then answers); repeats and reorders; a poison event; past the cap (resync, the marker row in feeds and `/api/events`, notifications not sent); unacked rows survive retention; deletes; 1,000 sources resuming with jitter; per-call costs measured; ARCHITECTURE.md and retention.md | 1 | 50 |
| | | **5.5** | **~275** |

An estimate, ±50%, at about $50 per focused agent-day.

## Sequence with fed views

Next, after fed views, not folded in. Fed views' pull reads work on today's path, and one landing at a time keeps what can break small. Pieces 3, 2, 4 and 5 of fed views remain (about 5 days). Then A, B, C and D here, in that order: B can't land before A delivers, and C needs B's ordered ingest. plat-md's shard removal goes first and is independent.

## The carrier (platform-lead's decision, carrier.md), as it applies here (plat-git, 2026-12-14)

`replication/deliver` calls a Tenant route (`POST /replication/deliver`, typed client), not an RPC method. It runs from the sending Repo's or Account's alarm, so it carries system claims, issued only off the request path. The Tenant's edge refuses it without them, with a 401. The ack is the route's response body: the highest seq applied, or a resync request with the seq the Tenant wants from. The Tenant's `ingest` and `receive` move to routes in the same piece. Costs and bounds are unchanged.
