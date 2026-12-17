# The event path: should githost have an event bus? (architect, 2026-12-14)

Lead's question, with lead's framing: judge the event path purely on what it has to do. Queues'
per-queue throughput is an infrastructure limit (Cloudflare can raise it, and the product can be
swapped), so it is not a design input. Read on githost main `a7070479f` and Cloudflare's Queues
documentation as of today.

## The premise, checked

Cloudflare's Queues limits page (modified 2026-10-30) lists 5,000 messages a second per queue.
`send()` and `sendBatch()` throw "Too Many Requests" past that, and a limit-increase form covers
limits "if the limit can be increased". There are 250 concurrent push consumers per queue,
batches of 100, and 10,000 queues per account by default (more at $0.10 a month each). Delivery is
at least once, and explicitly unordered. So platform read the number correctly. But it's a
per-queue infrastructure limit, and designing around it is what we said not to do.

**The sharding should come out:** `EVENT_SHARDS`, `EVENTS_i`, `INDEX_QUEUE_i`, the per-shard copies
of every downstream queue, `events/shards.ts`, and the self-host render's shard templates. It exists
only to work around that limit. It costs configuration that can only be raised, a hazardous change
of N, routing code in every producer, and per-shard fact stores in plat-fetch's design (which
become one store). Taking it out now is cheap and independent
of the rest: set N to 1, delete the code and bindings, and keep one queue per purpose. If a queue's
rate ever needs more, that's a limit-increase request, not code.

## The whole backbone, judged on what it does

Every Repo and Account DO's outbox sends its events to one `events` queue. A router copies each
event onto up to seven queues (`events/queue.ts` `ROUTES`): index (everything), ci, collab, notify,
hooks, pushed and search. Each queue has its own consumer, batch arithmetic, retries and dead
letters. What each consumer actually does:

| Queue | What its consumer does | What it really is |
|---|---|---|
| index | gives each event to its tenant's Tenant DO (`ingest`) | **replication** of one DO's ordered log into another DO |
| ci | reads workflows, records runs and dispatches, through the **same Repo DO** | the Repo DO's own follow-up work, sent out and back |
| search | indexes the default branch through the **same Repo DO** and the engine, delayed 10 s to coalesce | the Repo DO's own follow-up work, debounced |
| pushed | runs push hooks: the **same Repo DO**, the engine, the Loader | the Repo DO's own follow-up work |
| collab | code owners, closing references, fork syncs, auto-merge: mostly the **same Repo DO**, sometimes another repository's | own work, plus a few calls to other Repo DOs |
| notify | works out recipients through the **Tenant** (`readersOf`), then fans out to `notify-deliver` | the Tenant's work, done outside it |
| hooks → hook-deliveries | builds payloads (Repo DO), signs, fetches the customer's URL, records (Repo DO) | external effects with long retries (1 min to 6 h) |

Read that way, the bus is mostly the wrong tool:

1. **It throws away order the source already has, then rebuilds it.** A Repo DO's `repo_events` is
   ordered and gap-free. The queue delivers it unordered and at least once, so the Tenant
   reconstructs order and completeness: `applied_seq`, `seq_early`, marks, `GAP_MS` aging, resync
   jobs, dead-letter `noteLost`, and a daily quiet-loss sweep. That's a large share of
   `tenant.ts`, and it will be repeated for every stream plat-pack's busy-repository split adds.
2. **Most of its traffic is objects talking to themselves.** ci, search, pushed and most of collab
   leave the Repo DO as messages and come back to it as calls. That's a router hop, a queue hop and a
   consumer invocation for work the DO could schedule for itself.
3. **It couples consumers that shouldn't know about each other.** notify needs the tenant to have
   ingested an event first, so it holds and retries, and a lag past about 10 s can dead-letter a
   notification (`issues/notify-behind-check.md`). That happens only because two consumers of one bus
   need each other's progress.
4. **A shared bus has noisy neighbors.** Queues have no per-tenant fairness, so one tenant's burst
   puts everyone's events behind it. Sharding by tenant tried to fix this, which is the sharding's one
   argument that isn't about the limit. Per-object delivery has no shared lane to queue in.
5. **Every event pays for the general case.** It's copied, routed and multiplied (a push is about 8
   queue messages today: events 2, index 2, hooks, ci, collab, search), with batch-size engineering
   in every consumer to stay inside the subrequest budget.

**Judgment: githost should not have an event bus.** Each kind of work goes where its owner is:

- **Replication goes from the log's owner, directly.** A Repo or Account DO delivers its unsent
  events to its tenant's Tenant DO from its own alarm, in seq order, retrying until the Tenant acks a
  seq. That's one DO call per flush. It's in order and gap-free by construction, so the repair
  machinery goes. It's the same outbox → `receive` mechanism tenants already use for fed views. With
  plat-pack's split, each stream delivers its own log, so nothing new.
- **A DO's own follow-up work is its own task.** CI, search (debounced: insert-if-absent with a due
  time 10 s out), push hooks and collab's same-repository steps become entries in the Repo DO's task
  table (plat-actors' design), each isolated, backed off and budgeted. Collab's calls to *other*
  repositories (fork syncs, cross-references) go through the same outbox to those Repo DOs.
- **Notification recipients are computed where the readers are.** The Tenant works them out at
  ingest, since it already has `readersOf`. Then notify-behind-check disappears, because ingest and
  notify are one step.
- **Queues stay where a work queue is the right tool:** fan-out to many independent destinations with
  independent retries.
  - **Notification delivery** (`notify-deliver`): the Tenant sends one message per recipient's Inbox.
    Spreading a large recipient list over consumer concurrency is exactly what Queues do well.
  - **Webhook delivery** (`hook-deliveries`): customers' slow, failing endpoints, with retries over
    hours, kept away from every DO's alarm.

  These are keyed work queues with one producer type each, no router, and no ordering needs. One
  queue per purpose, unsharded.
- **What goes:** the `events` queue and the router; the index, ci, collab, notify, pushed and search
  queues; `githost-dead`'s `noteLost` path, and the gap and quiet-loss repair; `EVENT_SHARDS` and its
  copies; per-shard fact stores. `wake` stays as its own small work queue, or becomes an Inbox → Account
  call (runner-lead's call).

**Nothing migrates.** Queues hold transient messages, not tenant data. The change is a cutover:
drain the old queues, with sources delivering both ways for one window, which the Tenant's
seq-guarded `ingest` already makes harmless.

## Order

1. **Now: take the sharding out** (N = 1, code, bindings, render). It's independent and cheap, and
   plat-fetch's fact stores stop being per shard before they're built.
2. **Replication direct** (item 4, already plat-git's next after org views). Repo and Account
   outboxes deliver to their Tenant, and the index queue, the router's index route and the repair
   machinery go. Notify recipients move into the Tenant's ingest here too.
3. **Own work as tasks,** once plat-actors' task table exists: ci, search, pushed and collab move
   into the Repo DO's tasks, and their queues and the router go.
4. **What's left:** `notify-deliver` and `hook-deliveries`, fed directly by the Tenant and the Repo DO.

Each step lands alone and keeps the subrequest budget per invocation. Step 1 removes code, and steps
2 and 3 remove more code than they add.

## Decided, and conditions for step 2 (2026-12-14)

**Lead decided** on this judgment: no event bus, steps (1)–(4) in this order. platform-lead staffs
and costs (2)–(4), and the binding-name pass follows (1).

**plat-git's conditions for direct replication**, all accepted:
1. **Batching comes from the backlog.** Each delivery carries every unsent event up to a cap, so
   events that pile up while a call is in flight go together. Write an org Tenant's arithmetic in
   calls a second (about 1,000), not per event.
2. **Retention never prunes an unacked seq.** Today's age-based passes gain that rule, with a test.
3. **Deletion flushes first.** Deleting a repository or org delivers or sends a final state before
   it goes, since no repair will ever correct what's left.
4. **A cheap backstop stays.** Daily, the Tenant compares its acked seq per source with the source's
   head, one call per source paced as today. That catches point-in-time restores and bad deploys. It's
   a check, not a repair engine.
5. **Notify runs at ingest, after apply,** in order, so catch-up's retries go. Mention ranking is local
   SQL.
- The ack cursor is keyed by (rid, stream) from day one, for plat-pack's split.
- plat-git, on platform-lead's questions:
  - A delivery is one Tenant call per alarm turn (≤ 100 events or 256 KB), as its own isolated,
    backed-off task.
  - Delivery always carries `from`. A Tenant that sees `from > acked + 1` (the source pruned past a
    long outage) resyncs that source. That one deterministic resync stays, and `GAP_MS`, marks and
    dead-letter repair go.
  - The fed-views epoch bumps on rule-input events from either log.
  - Fed views land first and item 4 after; the shard removal can go before either.
- plat-fetch: the fact stores already have their own count (F = 1). With no index consumer, the
  Tenant's alarm writes its changed facts, as it writes reach. Delete `tests/api/shards.test.ts`
  along with `shards.ts`, rather than leave it passing vacuously.

## Delivery can fail: who owns the retry, and why that's better here (2026-12-14)

Lead's question, from the owner: without a queue the sender owns the retry. It must keep what's
undelivered durably, retry with backoff without blocking its own work, bound what it holds while the
receiver is away, and make repeats and reorders harmless. Where each lives:

**The sender already owns all of this today.** `repo_events` is written in the same transaction as
the change it reports (`emit()`), with `sent = 0`. The Repo DO's alarm drains it (`flush()`, ~1652)
and marks rows sent once the send succeeds (`emit.ts` ~893), and a failed send is retried by the
alarm. A `send()` to Cloudflare Queues after the write can fail too, so the queue never relieved
the sender of a durable outbox and its retry. It only added a second hop with a retry of its own,
and gave up order on the way. Direct delivery changes the drain's target from a queue to the
Tenant. It adds no new obligation. (The owner's point exactly: the DO's own table is the queue,
atomic with the write.)

| Obligation | Where it lives |
|---|---|
| Durable undelivered | `repo_events` rows past the per-(rid, stream) ack cursor, written in the change's own transaction. Nothing else is stored. |
| Retry with backoff | delivery is one task in the sender's task table, keyed per stream: one call per turn, a bounded timeout (≤ 10 s), and per-key exponential backoff with jitter on failure (capped at about 5 minutes). Other tasks in the turn still run (54823f54's isolation; plat-actors' per-key backoff). |
| Never blocking its own work | requests never call the Tenant. A push or comment writes its event row and marks the delivery task due (insert-if-absent), nothing more. The alarm's await on a slow Tenant doesn't hold requests, which interleave. |
| Harmless repeats and reorders | one delivery in flight per (sender, stream), because the task runs one at a time per key. Each delivery carries `[from, to]`. The Tenant applies only seqs above its acked seq, each in one `transactionSync`, and answers with its new acked seq. A retry after a lost ack resends a range the Tenant skips. A timed-out call that lands late, overlapping its retry, applies or skips atomically either way. Order holds by construction within a stream, and streams are independent. |
| Poison events | a queue's dead-letter queue sidelines a message that always fails. Here the Tenant does: an event its ingest can't apply is recorded in a Tenant-side `rejected` table (seq, error), logged loudly, and acked, so one bad event never stalls a stream. Fixing it is a resync of that source. |

**When a Tenant is away:**
- **Seconds to minutes** (deploy, overload, a transient error): events accumulate as unsent rows.
  Backoff caps at about 5 minutes. On recovery, each turn delivers up to the cap (about 100 events or
  256 KB) and re-arms at once while a backlog remains. Feeds and notifications are late, and nothing is
  lost.
- **Hours:** the same, with a larger backlog. One concern is a herd: an org Tenant whose thousands of
  repositories all resume at once. Jitter spreads them, and the Tenant's arithmetic (plat-git's
  condition 1) is written for catch-up as well as steady state.
- **The bound:** unsent rows count against a per-repository cap, the larger of 7 days (today's
  retention for sent rows) and a byte cap (say 512 MB). At roughly 1 KB an event, that's 500k
  events, hours of even a very busy repository's traffic.
- **Past the bound:** the sender prunes the oldest anyway, and the next delivery's `from` exceeds the
  Tenant's acked seq + 1. The Tenant then resyncs that source from its current state (the one
  deterministic resync plat-git kept). State converges. What's lost is the feed and notifications for
  the pruned window, which is the right loss for a days-long outage. Webhooks, CI and search are the
  Repo DO's own tasks, so a Tenant outage never touches them.

**Why this is better than a queue for this route:** the receiver is one Durable Object. It's
single-threaded whatever carries the messages, so a queue's consumer concurrency buys nothing here.
The sender already holds the durable copy, so a queue's storage is redundant. The stream is ordered,
and a queue discards that, which is the repair machinery we're deleting. The dead letter maps to the
receiver's `rejected` table. Backpressure shows per source instead of hiding in a shared backlog with
noisy neighbors.

**Where a queue stays the better carrier:** fan-out to many independent receivers, where the sender
would otherwise hold r pending deliveries per event and serialize them. That's notification delivery
(one event to many Inboxes), where consumer concurrency is the point, and webhooks (slow external
endpoints, retries over hours, kept out of every DO's alarm). That's the outcome the judgment already
reached. Working through the retry obligation confirms it rather than changing it.

- **Terminology (2026-12-14):** "the task table" and "tasks" in this note mean the owner's **actor queue**
  (backend-actor), built per that skill with githost's departures listed in `do-structure.md`.
  Delivery is a `replication/deliver` message at foreground priority, and a DO's own work is
  `<aspect>/<action>` messages.
