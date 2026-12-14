# Plan: the actor queue, the aspect factoring and the HTTP edge, class by class

plat-actors, 2026-12-14, for platform-lead. It starts from the owner's backend skills (backend-actor,
-aspect, -domain, -routing, -client) and departs only where a reason is given. Background:
`do-concurrency.md` §8 explains why the actor queue is the task table. `do-convention.md` says how an
aspect is built, how its awaits are accounted for and how it's tested. architect's
`projects/architecture/do-structure.md` gives the shape and the list of work for the queue, and
`carrier.md` (platform-lead) settles HTTP over RPC. This note says what I build, in what order, what
it costs, and where my work meets plat-git's, plat-retire's and plat-d1's.

## What the work is made of

Every class ends up as the skills' Domain:
- **An edge.** One `fetch` with a route tree, wrapped by `budgetEntryPoints` (it moves from the
  per-method wrapper to `fetch`). The edge holds, once each:
  - the claims-credential check (`carrier.md`);
  - the construction guard (plat-d1, landing now);
  - errors turned into responses;
  - a `finally` that arms the alarm from the queue's state (fire now, at the next scheduled time, or
    delete).
  The alarm handler ends with the same `finally`. That tail is why a wake-up can't be lost (platform-lead's
  point 2). It replaces both `retain()`'s in-memory request map, which is interim, and the
  hand-armed `alarmBy` calls.
- **Aspects.** A directory per concern under `src/<class>/<aspect>/`, which owns its tables, ops,
  messages, routes and typed client (`do-convention.md` §1, with §1's RPC sentence reversed by
  `carrier.md`).
- **The actor queue.** One `queue` table per object. Only **ordered** or **scheduled** work goes on it,
  with the reason in the message type's comment. Requests stay off. Retry and backoff are on the row
  (`retryAfter`: 1 min → 1 h by default; replication 2 s → 5 min). Debounce counts only unclaimed
  messages. githost keeps three departures from the skill, each for a stated reason
  (`do-convention.md` §2):
  - a drain bounded by each type's declared subrequest cost;
  - engine work in bounded steps;
  - a cap on pending messages per type.
- **The interleaving account.** Each aspect's header lists every await, waitUntil and
  blockConcurrencyWhile, saying what each waits for, who runs meanwhile, and what is re-read after
  (`do-convention.md` §3). An await that can't be accounted for is filed as a finding. Today's counts
  give the size of that work:
  - Repo: 183 awaits;
  - Account: 100;
  - Tenant: 38;
  - Inbox: 26.

## Order

Each step lands on main by itself with its gates passing, and none is a rewrite. A concern is
factored when its work touches it.

| Step | Who | What | Cost (agent-days, notional $) |
|---|---|---|---|
| 0 | plat-actors | Table-ownership test: each DO table mapped to its owning aspect, with today's cross-writes as an allowlist that may only shrink (architect's step 0). The queue's `<aspect>/` prefixes depend on it. | 0.5 d, ~$10 |
| 1a | plat-actors | Shared modules: `queue/queue-sql.ts` (table, enqueue-if-absent, claim, ack, reschedule with `retryAfter`), `queue/queue-ops.ts` (budgeted drain, tail arming), and `domain/edge.ts` (route-tree helper, `toHttpErrorResponse`/`fromHttpErrorResponse`, the `fetch` wrapper with the budget and the tail). Unit tests through `runDurableObjectAlarm`: a throwing receiver backs off and the next message runs; the drain stops at budget and re-arms for now; debounce while a message runs enqueues a fresh one. | 1.5 d, ~$30 |
| 1b | plat-actors | Repo onto the queue (below). Its alarm becomes the drain. The retention passes, `alone`, `mainOwed` and the record/CI-archive pre-emption go. | 2.5 d, ~$50 |
| 1c | plat-actors | Repo's edge. Its fetch serves routes per aspect as each aspect moves, and the typed clients replace `repoStub(...).method()` at the call sites: 24 distinct Repo methods are called through `repoStub`, from 69 files that take one stub or another. Done aspect by aspect, with the RPC delegate removed when its last caller moves. | 3 d, ~$55, spread over 1b and later steps |
| 2 | plat-git | Replication (event path step 2): the `replication` module (per-stream `replication/deliver` message, ack cursor, retention guard) on the queue from 1a, and Tenant's `ingest` aspect. Tenant's gap, mark, resync and quiet-loss code is deleted, not factored. | plat-git's estimate |
| 3 | plat-actors (with platform for CI) | Own work as messages (event path step 3): `ci/*`, `search/index`, `hooks/pushed`, `collab/after-push` and cross-Repo deliveries become Repo messages enqueued in the push's transaction. Then the event router and the `githost-events` queue go. | 3 d, ~$55 |
| 4 | plat-actors | Inbox: settle and Web Push as messages, `deliver` and reads as routes. Small and self-contained, and a good second proof of the pattern. | 1 d, ~$20 |
| 5 | plat-retire (piece 4), plat-actors for the queue | Account: the revoke cascade, retirement and orphan pages, the owner backfill and transcript merge as **scheduled** messages; event delivery to its Tenant **ordered**. The split into tokens and sessions, agent tree, and membership and teams aspects follows piece 4. The constructor's `blockConcurrencyWhile` goes now (below). | queue 1.5 d, ~$30; edge ~2 d, ~$35 with piece 4 |
| 6 | plat-git | Tenant's remainder (views, search, principals, facts, reach), moved to routes as it's reworked. | plat-git's |

For my part (steps 0, 1, 3, 4 and Account's queue), the total is about 13 agent-days, roughly
$250 at this session's rate. It's spread across the steps, and each step ends on main.

## Step 1b in detail: what goes on Repo's queue, and why

Each line is ordered or scheduled. Everything else stays a request.

| Message | Ordered or scheduled, and why | Replaces |
|---|---|---|
| `record/compute` | scheduled: debounced 1.5 s per ref move, so a burst computes once | the record turn's pre-emption |
| `record/feed` | scheduled: paged | `record_feed` retain pass |
| `ci/archive`, `ci/charges`, `ci/watchdog` | scheduled: periodic or paged | the CI-archive pre-emption and three passes |
| `mergequeue/step` | ordered: the merge queue's order is its meaning | the merge-queue pass |
| `outbox/flush` | scheduled: retried until the send succeeds (a `send()` can fail); becomes `replication/deliver` in step 2 | the flush pass and outbox tail arming |
| `packs/repack`, `packs/reclaim`, `packs/sweep` | ordered: at most one pack operation at a time, since each swap assumes no other ran; one engine step per message | the `packs` pass |
| `packs/collect` | scheduled: after the 15-minute grace | `collect` |
| `tree/mirror` | scheduled: debounced after the default branch moves; one engine page per message | `tree_mirror` |
| `search/index` | scheduled: debounced 10 s (step 3 moves its producer in) | the search queue consumer |
| `storage/report` | scheduled: debounced after writes that change bytes; held while a delete runs (`do-uncount-storage-hold.md`) | `reportStorage` calls on several paths |
| `retention/<table>` | scheduled: periodic | each `retain(..., prune)` pass |
| `exports/expire` | scheduled | the exports pass |

Two changes come with it:
- **Migration.** Each `_retention` row whose `due` is set becomes a queued message with the same time, so
  no pending work is lost across the deploy.
- **Budget test.** `test/alarm-budgets.test.ts` changes from the hand-summed ceiling to "declared cost ≤
  remaining", which one test can check for every type.

## When a type's pending cap is reached (platform-lead's question)

No type drops work, and none needs a cap high enough to hope against. The rule that makes this hold:
**a message carries a pointer, never the work's data.** The data whose size can grow (events,
deliveries, ref moves, CI rows, packs) is in durable tables that already bound it. A message only says
"there is work for this key from this cursor on." The receiver reads the rows from its cursor, then
advances it in the transaction that writes.

So every type is keyed, and its cap is one unclaimed message per key. Enqueue-if-absent **coalesces**:
- A second cause while one is pending adds nothing. The pending message will read the new rows.
- A cause while the message runs enqueues one fresh message. Debounce counts only unclaimed messages,
  so it runs after and reads what the running one missed.
- Nothing is lost in either case, because the work is in the rows, not in the message.

| Type | Key | Cap | At the cap |
|---|---|---|---|
| `record/compute`, `record/feed` | the repository | 1 | coalesce: the feed reads from its cursor |
| `ci/archive`, `ci/charges`, `ci/watchdog` | the repository | 1 | coalesce: pages over CI's tables |
| `mergequeue/step` | the repository's merge queue | 1 | coalesce: a step takes the head of the queue table; entries are rows |
| `outbox/flush`, later `replication/deliver` | the stream | 1 | coalesce: sends unsent event rows from the ack cursor |
| `packs/repack`, `packs/reclaim`, `packs/sweep`, `packs/collect` | the repository | 1 per type | coalesce: each plans from the packs table when it runs |
| `tree/mirror`, `search/index` | the repository (branch for search) | 1 | coalesce: works from the current tip to the indexed one |
| `storage/report` | the repository | 1 | coalesce: reports the bytes at send time, under seq |
| `retention/<table>`, `exports/expire` | the table | 1 | coalesce |
| step 3: `ci/dispatch`, `hooks/pushed`, `collab/after-push` | the repository (per ref for collab) | 1 | coalesce: each reads the ref log or the pending CI rows from its cursor; a push is a row, not a message |
| step 3: deliveries to other Repos | the target repository | 1 per target | coalesce: deliveries are rows in an outbound table; the message drains them. Targets are bounded by what links the repository (forks, references), and the table is pruned as it's acked |
| Inbox `settle`, `push` | the Inbox | 1 | coalesce: the slots and push tables hold the work |
| Account cascade, retire, orphan, owner backfill, transcript merge | the job row | 1 per job | coalesce: the job row holds the cursor |

**Refusal** is the answer only where a growing table itself has to bound its growth, and that is a
request's concern, not the queue's: a push refused when the repository's event backlog passes the
bound in `events.md`. Rarely, the enqueue itself could find more than the cap pending for a key. That
can only be a bug, so it throws, and the causing request fails with a 503 that names the type. Work is
never dropped. A test enqueues each type twice and while running, and checks the count stays within
its cap.

## Where my work meets plat-git's

- plat-git's step 2 uses my 1a module. It shouldn't start its queue code before 1a lands. 1a comes
  first, and I'll send plat-git the API when it lands.
- The outbox flush is a Repo message (`outbox/flush`) until replication replaces it. The message's
  type and its row in the table above are where the handoff happens.
- In Tenant, the deliver fan-out, notify at ingest, and gap/resync are plat-git's. Tenant's alarm
  isolation (`resyncDue`, `homesDue`) is the interim state that its deletion removes.

## blockConcurrencyWhile and waitUntil

- **Account and Tenant constructors.** They wrap a bare `alarmBy` in `blockConcurrencyWhile`, which does
  nothing a storage call doesn't already do. I drop both wrappers now, in a small commit separate from
  the queue. Under the queue, a constructor that finds backfill work enqueues a scheduled message and the
  tail arms the alarm.
- **`afterResponse` and `enqueueIndex`.** plat-md handles these (architect's note).
- **The Registry's constructor D1 migration** goes with the Registry. Its pattern isn't carried forward.

## What doesn't change

- Requests aren't queued. Pushes, commits, conversation writes, `ingest` and reads stay direct and
  re-validate after every await (ARCHITECTURE.md).
- The engine's work stays in bounded, resumable steps.
- Workers Queues stay for fan-out across objects and for rate-limited outside calls (backend-queue).
  Only the self-dispatch through the event router goes.

## Risks

- **Gradual deploys.** A DO's new routes must accept the previous Worker's calls for one deploy. The
  typed client and the route are changed in one commit, and a route parses its body, so an old caller
  gets a 4xx, not a silent mismatch (`carrier.md`). Removing an RPC method waits a deploy after its last
  caller moves.
- **A slow receiver.** One engine step can take seconds. Foreground priority runs at the next claim,
  and `activeStream` aborts a step (the skill's preemption), so nothing waits behind more than one step.

## Decision: each Domain is written fresh beside the old class, and cut over one at a time

platform-lead, 2026-12-14, with architect. Lead made the rebuild platform's top priority and asked whether
each Domain is rebuilt in place or written fresh with its storage moved across once. I leaned toward in
place. architect argued for fresh, and its reasons win:

- **No real tenant's storage exists yet.** Nothing is deployed, the battery starts empty, and the dogfood
  moves anyway at phase 2's crossing. Moving storage once is nearly free now and never gets cheaper.
- **The schemas encode decisions we're reversing:** Repo by name, the bus-shaped outbox, mirror tables,
  asserted actors, seven failure channels. In place, every table migrates through each reversal. Fresh,
  each table is designed once and owned by one aspect.
- **Parallel builders don't collide.** Repo is a single 7,000-line class. Four workers in it at once would
  collide all day. Fresh Domains live in their own directories.

How it stays safe:
- **Behavior is ported, structure isn't.** Each aspect lifts its logic, GitHub's edge cases included, from
  the old code. The HTTP-level suites and tests/battery are the spec, and a new Domain passes both before
  its cutover.
- **Main keeps serving.** Each new class is a new SQLite class beside the old one. Routing flips per Domain
  behind one switch. The old class is deleted (`deleted_classes`) only after the battery passes on the new
  one.
- **Contracts first.** Each Domain publishes its route tree, typed client and `Access` before its internals.
  architect reviews them, and later reviews each cutover.
- **Storage moves at most once.** The dogfood and any self-host move through the existing export and
  restore. So the dogfood's crossing (phase 2 piece 5) waits until every Domain is cut over, and phase 2's
  id addressing is built into the new Domains directly rather than into the old classes.

The cost is drift. Collab, ci and hooks keep landing on the old Repo until its cutover, and the Repo
builder ports what lands. That's why Repo cuts over last, while its builder starts its aspects now.

**Order of cutover:** Inbox and RunnerQueue (they prove the shared module), then Tenant, then Account,
then Repo.

**Builders:**

| Part | Builder |
|---|---|
| shared module | plat-actors, with plat-record (claims credential) and plat-d1 (construction guard) at the edge |
| Inbox and RunnerQueue | plat-md |
| Tenant | plat-git |
| Account | plat-retire |
| Repo | plat-pack |

Two additions from architect:
- **Each Domain lands on main behind its switch, and the gate runs tests/battery a second time with the
  switch on.** So the new Domain is checked at every landing, not only at cutover.
- **The projects that own collab, ci and hooks port their own aspects into the fresh Repo.** Their daily
  work becomes the rebuild rather than something it chases. The old Repo takes only safety patches. This
  crosses projects, so it's lead's to arrange; plat-pack owns the Repo Domain's shape, edge and contracts.

**Retiring an old class at cutover** (from plat-md's reading of Cloudflare's docs and source,
projects/selfhost/notebooks/deps.md on project/selfhost, 8b3cacf7). Under cloudflare.config.ts's
declarative exports, dropping a class from `exports` deletes nothing: deploy reports it as orphaned. So
each Domain's cutover takes three deploys:
1. remove the old class from code, once nothing binds it;
2. deploy a `state: "deleted"` tombstone, which is permanent and is refused while the class is in code or
   bound;
3. drop the tombstone once deploy lists it in `removable_entries`.
The new Domains are new classes, not renames, so the `renamed` path doesn't apply.

*Superseded for now (lead, 2026-12-14): nothing is deployed, so no old class holds data. Cutover just
removes the old class from code and from `exports`; the config declares only classes that exist. The
three-deploy path applies only once a class has production data.*
