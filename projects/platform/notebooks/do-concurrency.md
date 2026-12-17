# Durable Object concurrency: interleaving, the one alarm, and structure

plat-actors, 2026-12-14, against githost main a334c7ffe. platform-lead asked for this. It is a
judgment, not a refactor. The five per-class audits behind it are in `do-concurrency/`. Five
subagents I briefed wrote them (brief: section 1 below). I read every finding listed here as
*verified* in the code myself. Two of them have failing tests on githost branch
`plat-actors/do-races` (5a04c3f01, `apps/gateway/test/do-races.test.ts`, not for main). The rest
are reasoned traces with line references. Findings marked *suspect* are the subagents' traces, which
I haven't checked line by line.

## Verdict

- **githost's optimistic answer to interleaving is right.** It doesn't serialize, and it re-checks
  inside `transactionSync` after awaits. I agree with architect here. An actor queue in front of a
  Repo would put a 30 s repack or a seconds-long engine merge ahead of every push. The places that
  matter most already get this right: the ref CAS, the repack swap, reclaim, the orphan page,
  mergeability, the merge queue's generation, CI charges, the search manifest swap, push hooks'
  once-per-event, Mirror's chained drain, and Tenant's seq-guarded rows. All are checked and safe.
- **The rule is not followed everywhere.** I found 13 verified exceptions and about 12 suspects
  across the eight classes. Almost none is a row of *data* written from a stale read. They are writes
  of **bookkeeping** from a read made before the await:
  - a paging cursor: the Account cascade, Account rechain, the Tenant resync;
  - a "said/sent" mark set before the send it stands for: the Inbox wake;
  - a schedule row: `retain()`;
  - an instance field: `Repo.pushing`;
  - a derived cache: the tree mirror.

  The rule as architect phrased it ("no write may rely on a read made before the await") covers
  these. In practice people apply it to data and forget their own cursors and marks. The paragraph
  drafted below names them.
- **The alarm is where the classes are weakest.** Every class with paged work has a pass that runs
  bare, a head-of-line job that blocks its peers, or a turn that can pre-empt the rest. It isn't
  only Repo. Account, Tenant, Repo and RunnerQueue can each have one concern stop or delay others
  for as long as a dependency fails, or as long as a backlog lasts. Only Inbox isolates every pass.
- **Structure has a concrete cost.** Most bugs sit where one column or field has writers spread over
  a 3,000–7,600-line class, far from the comment that states its invariant:
  - `account.cascade` is written in four places;
  - the tree mirror's `current` check and its `advance` are 130 lines apart, across an await;
  - `Repo.pushing`'s comment says "no other call can interleave", but two other callers use the
    field it guards.

  Splitting files alone won't fix that. Each concern has to own its state and the only writes to it.

## 1. What the platform guarantees (Cloudflare docs, read 2026-12-14)

- **Input gate.** No event is delivered while synchronous JS runs or a storage op is in flight. Any
  other await (fetch, RPC to another DO, R2, D1, Queue send, the engine) opens it. Every RPC, fetch
  and the alarm can run and finish in that gap. SQLite `exec` and `transactionSync` never yield.
- **Output gate.** Responses and outgoing messages wait until writes are durable.
- **Alarm.**
  - There is one alarm, and `alarm()` interleaves with RPCs at its awaits like any handler.
  - A throw is retried with backoff from 2 s, at most 6 times, then dropped until something calls
    `setAlarm`.
  - It fires at least once, so passes must be idempotent.
  - `getAlarm()` inside a running alarm reads null unless the alarm was set since it began.
- **`blockConcurrencyWhile`.** It blocks every event and resets the object after 30 s. Cloudflare's
  own guidance calls holding it across I/O an anti-pattern. githost uses it only at start-up, which
  is right.
- **What the audits were told to look for:** a handler that reads, awaits non-storage I/O, then
  writes; a write, await, write that assumes nothing changed; instance fields shared across
  awaits; and alarm passes that run bare, can't be isolated, or move a due time later.

## 2. Bugs

"Verified" means I read the code path end to end. "Test" means a test on `plat-actors/do-races` fails
on main.

| # | Class | What breaks | Evidence | Severity · likelihood | Fix cost | Issue |
|---|---|---|---|---|---|---|
| 1 | Account | A revoke cascade misses a child that joins the revoked account's list (a retirement's reparent) while a page awaits its children. The child keeps live tokens under a revoked tree | **test** | security · rare | ~20 lines | `do-revoke-cascade-cursor.md` |
| 2 | Inbox | A wake whose queue send throws stays marked said. The agent is never woken again until it takes on its own | **test** | lost wake-up · rare per send, permanent when hit | ~5 lines | `do-wake-mark-before-send.md` |
| 3 | Repo | `this.pushing` is an instance field cleared only after the push's outbox flush awaits. A pull request merge (`db.apply`) or release tag (`repo.ts:6833`) in that window emits its `push` event with the other push's sessions and push option. The record and webhooks can't take it back | verified | wrong provenance · plausible on busy repos | 3 lines | `do-repo-provenance-field.md` |
| 4 | Repo | The outbox flush stops after 3 rounds even when another flush was asked for meanwhile, and arms nothing (`events/emit.ts:758`). Events written in the last round stay unsent until the next write or alarm, and that holds back CI, notify and webhooks | verified | delayed events · bursts | 2 lines | `do-outbox-flush-tail.md` |
| 5 | Repo | Repack inserts its output without `merged` (`repo.ts:2896` passes no 8th argument). A push checked during a repack is marked `duplicates ≥ 1`, which forces another full repack and keeps streamed clones off until then | verified | wasted engine work · likely on busy repos | 1 line | `do-repack-output-merged.md` |
| 6 | Repo | Tree mirror. A `commitFiles` on the old default branch resumes after `editRepo` moved the default and the alarm began rebuilding. `tm.advance` (`repo.ts:4752`) writes old-branch rows into the new branch's mirror, and they survive the rest of the rebuild. Later API commits on the new branch build trees from them | verified | **repository content** · very rare | 3 lines | `do-tree-mirror-advance.md` |
| 7 | Repo | The record turn and the CI-archive turn each pre-empt the main turn (`repo.ts:2064, 2075`). Each schedules its next run from the *start* of the pass (1.5 s and 1 s), so a pass longer than that is due again at once. While refs keep moving or an archive backlog lasts, CI dispatch retries, watchdog, merge-queue timeouts, outbox retry, packs and retention don't run | verified | starvation, bounded by the burst | ~10 lines | `do-alarm-isolation.md` |
| 8 | all (`retention.ts`) | `retain()` lost wake-up. While a pass runs, a request's `retainBy` for the same pass writes a sooner due time. The pass then overwrites it with its own answer or deletes the row. The Repo record pass after a push mid-issues-page is the case seen | verified | stale until the next trigger · common, mostly self-healing | ~10 lines | `do-retain-lost-wakeup.md` |
| 9 | Account, Tenant, Repo | Alarm passes run bare. In Account: `backfillOwner` (first, `account.ts:2996`) and `mergeTranscript`'s R2 calls. In Tenant: the recheck pages and two backfills. In Repo: `repack` (known, plat-pack), `orphanPage`, `collectPacks` (the fork ledger DO) and `sweep`. Each failure aborts every later pass, and after 6 retries the alarm is dropped until a write re-arms it. Account's `backfillOwner` failing stops the revoke cascade and the billing drain | verified | starvation while a dependency fails | ~10 lines a class | `do-alarm-isolation.md` |
| 10 | Tenant | A resync page overwrites a restart that `ingest`/`noteLost` queued during its fetch (`tenant.ts:1098` and `997` write the cursor, `:1091` deletes the job, none of them compared). A lost removal can leave a removed collaborator's view rows (feed, summaries of a private repo) for good | verified | private-repo view leak · rare | 3 lines | `do-tenant-resync-restart.md` |
| 11 | Tenant | Head-of-line blocking. Resync always takes the oldest job, with no backoff or rotation, so one failing source blocks every other resync and the quiet-loss check. One failing home tenant can block the fan-out outbox. Any failure pins the alarm to a 5 s cadence, forever | verified | starvation while one dependency fails | ~20 lines | `do-alarm-isolation.md` |

Suspects (traces in `do-concurrency/`, not checked by me line by line; each is small to fix once confirmed):
- **Account:** `rechainWork` overwrites a restart during its await (B2; over-narrows only). The orphan job's final delete ignores `kind`, so a re-added member's agents stay stopped (B3). `startSession` doesn't re-check revoked after `pickRunner` (B4; wastes a runner slot, and verify still refuses). Raw `setAlarm` after awaits can push a sooner alarm up to 60 s later. Two checkouts at once can each get a Stripe session.
- **Repo:** a fork pull request's head can go backwards when two fork syncs overlap (`pulls/store.ts:993`). `decisionAsk` can open a decision on an item closed during its await. `reserveAsset` can orphan an asset whose release is deleted meanwhile. `uncountStorage` sets `plans_deleting` after its call, so a racing report keeps a deleted repo's bytes on the plan. The search swap can take a stale index on a force-push back to an older commit.
- **Tenant:** the quiet-loss check compares a stale `applied_seq`, which only causes a needless resync. A resync page can bring back access rows of a repo deleted mid-fetch.
- **Inbox:** `drainPushes` can delete a newer Web Push queued during its send.
- **RunnerQueue:** overlapping `tell()`s can deliver session moves out of order (no version on `Account.sessionMoved`). One failing agent's move blocks the rest.
- **Engine/Runner:** concurrent first requests can start the container twice. `starting` is reset while the start is still in flight (`container.ts:129`, copied in `ci/runner.ts:253`).

**Suspects checked, 2026-12-14.** Three subagents read each suspect at githost main 08b58a980, each tasked to find the guard before calling a suspect real. I read their traces against the code they cite.

| Suspect | Verdict | Issue |
|---|---|---|
| Account `rechainWork` restart | real, fixed with bug 1 (compare-and-set on `rechain_after`) | `do-revoke-cascade-cursor.md` |
| Account orphan job ignores `kind` | **real**, both directions: a re-added member stays stopped, and a removed one's agents never stop | `do-orphan-job-kind.md` |
| Account `startSession` after `pickRunner` | **real**, and worse than first thought: `stopped` is checked only there, so a stopped agent gets a working session | `do-start-session-recheck.md` |
| Account Stripe double checkout | not a concurrency bug. Two sequential tabs do the same; the customer race is covered by the idempotency key and ON CONFLICT. A product gap (two subscriptions) | — |
| Account notice pages re-sent with the same id | mechanism real, effect cosmetic (more than 100 owners, and a lost title update) | — |
| Account owner's list order | **real**, low, self-healing | `do-session-moves-order.md` |
| Account raw `setAlarm` after awaits | fixed (alarmBy everywhere) | `do-alarm-isolation.md` |
| Repo fork pull head backwards | **real** (the collab consumer has no concurrency cap) | `do-fork-pull-head-backwards.md` |
| Repo `decisionAsk` on a closed item | **real**, a stuck item, only for `kind=merge` | `do-decision-on-closed.md` |
| Repo `reserveAsset` orphan | **real**, storage leak plus plan overcount | `do-release-asset-orphan.md` |
| Repo `uncountStorage` | **real**, a deleted repo's bytes stay on the plan for good | `do-uncount-storage-hold.md` |
| Repo search swap ABA | **real**, very rare; the cost is that force-pushed-away text stays searchable | `do-search-manifest-aba.md` |
| Repo CI dispatch sent twice | not a bug. The send is bounded at 10 s, the Runner is keyed by dispatch id, and the runner binary dedupes the last 1000 ids | — |
| Tenant quiet check stale `applied_seq` | **real**, wasted work | `do-tenant-page-guards.md` |
| Tenant page recreates a deleted repo's access rows | **real**, garbage (the fan filters deleted repos) | `do-tenant-page-guards.md` |
| Inbox `drainPushes` deletes a newer push | **real**, a lost Web Push | `do-push-drain-newer.md` |
| RunnerQueue `tell` order and its poison row | **real** | `do-session-moves-order.md` |
| Engine/Runner double start | **real**, a 5xx on a cold start; fairly likely on a cold page | `do-container-double-start.md` |

At platform-lead's ask I also checked explicit construction (the owner's backend-domain skill). A request for a made-up name allocates DO storage that is never reclaimed: anonymous git or API URLs reach Repo, and a forged token reaches Account. See `do-explicit-construction.md`; it belongs to the factoring.

Data corruption today: #6 changes repository content and #1 and #10 are access/security. All three need a rare
interleaving, and none has been seen. Nothing here needed an early stop-the-line message.

## 3. Per class

**Repo** (`repo.ts`, 7,588 lines; audits `repo-git.md`, `repo-collab.md`).
- *Interleaving.* The git core is sound: every ref move is a CAS in `transactionSync`, and each
  pack-list mutator re-checks after its engine call. The outbox is single-flight, marks sent only
  what it sent, and is bounded by the 3-round cap (bug 4 is the tail of that cap). The exceptions
  are bugs 3, 5 and 6 and the suspects.
- *Alarm.* There are about 15 concerns in a hand-ordered body:
  - the record turn and the CI-archive turn each run alone;
  - then CI, merge queue, overlap/watches, outbox, record feed, tree mirror, a packs call, pack
    collection, sweep, storage report, CI charges, export expiry and retention.
  - CI, merge queue and the `retain` passes are isolated; the packs calls, sweep and report aren't
    (bug 9). The two solo turns can starve the rest (bug 7). Alarm arming is written out at least
    seven times.
- *Structure.* The class is also the fork network's ledger. Each concern's code is in a module, but
  its state transitions (`pushing`, the mirror's `onMirror` decision, `plans_deleting`) live in the
  class. That is where 3, 6 and the `uncountStorage` suspect sit.

**Account** (`accounts/account.ts`, 4,719 lines; `account.md`).
- *Interleaving.* Tokens, verify, org changes and the Stripe apply are single transactions or
  re-read, so they're safe. The six paged jobs (cascade, tree walk, orphans, retire, rechain,
  notices) are separate state machines whose cursors are written after awaits without a compare.
  Bug 1 is there, and so are the B2 and B3 suspects.
- *Alarm.* `backfillOwner` runs bare first. Then one paged job in fixed priority, so a job that keeps
  failing holds back every job after it, without limit. Then outbox, retention, `warnIfLarge` and the
  billing drain.
- *`account-actor.ts`* is the nearest thing to the owner's actor queue. It is a 34-line dispatcher
  with one message type (`billing/apply-event`), its own retry timer, and a table bounded only by
  Stripe's de-duplication.
- *Structure.* About 15 concerns in one class. `cascade` is written at four sites.

**Tenant** (`tenant.ts`, 3,397 lines; `tenant.md`).
- *Interleaving.* This is the best-shaped class. Every RPC is one `transactionSync`, only the alarm
  awaits, and it holds no instance state. ARCHITECTURE's claim that "rows a newer event wrote stay"
  holds: pages write `seq ≤ S` with `excluded.seq ≥ row.seq`. The exceptions are the job cursor
  (bug 10) and the suspects.
- *Alarm.* Bugs 9 and 11.
- *Structure.* The resync cursor has three encodings, written by three helpers far from where the
  job is read. Four writers feed `seq_early` with different rules. Nothing says that only the alarm
  may call `resync` and `deliver`, yet the outbox's safety depends on that.

**Inbox** (`events/inbox.ts`, 1,175 lines; `small.md`).
- *Interleaving.* Settle against a newer delivery is safe: `fireSlot` re-reads in its transaction.
  The exceptions are bug 2 and the push suspect.
- *Alarm.* Every pass goes through `retain`. This is the model the others should follow.
- *Structure.* About nine concerns. The "mark said, then the caller sends" contract lives in
  `wake.ts` and the send in `inbox.ts`, and neither says what happens on failure.

**RunnerQueue** (`runners/runner-queue.ts`, 201 lines). It is not an actor queue: jobs and sessions
are capped, but the outbox to Accounts isn't. Each write is one SQL call, and its alarm only moves
earlier. `tell()` is the one interleaving hazard (suspect).

**Registry** and **Mirror** (`registry.ts`, `mirror.ts`; weighed lightly, being replaced).
- D1 can't go backwards: drains are chained, rows are read after the await, and the outbox is
  cleared by rowid.
- One small fix: `mirror.ts:231` sets `setAlarm(now + 5000)` raw, which can delay any sooner alarm
  of a class that uses Mirror.

**Engine and Runner** (`container.ts`, `ci/runner.ts`). They have no alarm. The container start
race is a suspect: one request may get a 5xx at a cold start.

## 4. The rule, as code follows it, and a paragraph for ARCHITECTURE.md

Draft for ARCHITECTURE.md, "Durable Objects":

> **Concurrency inside an object.** A Durable Object runs one event at a time only until it awaits
> something other than its own storage. At any `await` of another object, the engine, R2, D1, a
> queue or `fetch`, every other request and the alarm may run to completion. githost doesn't
> serialize around this. It re-validates: after an await, no write may rely on anything read before
> it unless it reads it again inside the `transactionSync` that writes. That includes the object's
> own bookkeeping:
> - a paging cursor or job row: write it with a compare (`WHERE after = ?`, or a generation
>   column), so a restart queued meanwhile wins;
> - a schedule row: move it only earlier, or compare it;
> - a "sent" or "said" mark set before the send it stands for: clear it if the send fails;
> - an instance field: pass state as an argument instead of through a field another call can read.
>
> A mark set before an await is what stops a concurrent duplicate. Keep it, and undo it on failure.
> The alarm runs every concern of the object. Each concern's pass is isolated (`retain` in
> `src/retention.ts`, or a try that re-arms), so one failing dependency delays only its own concern.
> No pass may set the alarm later than it already is (`alarmBy`, never a bare `setAlarm`).

Tests should construct the interleaving rather than hope for timing: patch the instance's binding in
`runInDurableObject` so the competing call runs inside the await. `test/do-races.test.ts` on
`plat-actors/do-races` shows the pattern.

## 5. Weighing the owner's view and architect's proposal

- **"DOs aren't actors."** Agreed, and the bugs bear it out. Every one of them is an interleaving at
  an await. None found involves a streaming response body. I didn't audit streaming separately;
  it's worth a look wherever a DO's `fetch` returns a body it is still writing.
- **An in-object bounded queue for actor semantics.** I wouldn't adopt it as the default. githost's
  awaits are engine calls of seconds to minutes. Serializing them is the wrong trade, and none of the
  bugs above needs serialization: each needs a compare on one row. Where a concern does want
  one-at-a-time, the right tool is narrower: single-flight per concern (Mirror's `chain`, the
  outbox's `running`), as RunnerQueue's `tell` should have. A per-object queue would serialize
  unrelated concerns.
- **One task table per DO, `(kind, key) → due`, each task isolated and declaring its cost**
  (architect). This is the right direction, and `retain`/`_retention` is already half of it. Four
  conditions, each learned from a bug above:
  1. It must fix `retain`'s lost wake-up (bug 8): a request during a running task has to survive the
     task's own reschedule. Store `due` and a `dirty` flag, or let the task's write only move `due`
     earlier than what is there.
  2. Isolation needs per-task backoff and *rotation among keys*. Otherwise Tenant's one failing
     resync source, or Account's one failing job, still blocks its peers (bugs 9 and 11).
  3. The next due time comes from the end of a pass, and due tasks run in due order. That removes
     the hand-written "turn of its own" that causes bug 7.
  4. Declared cost per task, run until the invocation's budget is spent. This replaces the
     hand-summed ceilings in `CEILINGS`. It is the most valuable part for the charter's
     subrequest constraint, but it changes `test/alarm-budgets.test.ts`'s worst-case proofs into
     a per-task declaration, which needs its own test.

  It's bounded by construction (kinds × keys, coalesced), so there's no buffer bloat. I agree with
  architect on keyed tasks, not a message log.

  architect agreed (2026-12-14) to take these conditions as the table's definition. Condition 2's
  backoff is exponential per key on failure, so a broken engine isn't woken every minute
  (architect to plat-pack, program 54823f54). architect also agreed on the size question: what
  matters is who owns a concern's state and its writes, not which file its methods live in.
- **Splitting into aspects.** I partly agree with architect that the concerns are already modules
  and the composition is the monolith. The bugs add something. What hurts is not the file size but
  that each concern's *state machine* (its columns, its cursor, its marks) has writers in the
  composing class. A split that helps moves each concern's state and every write to it behind one
  module, which the task table then calls. A split that only moves RPC methods into files wouldn't
  have prevented any bug here.

## 6. What should change

| Change | Who (suggested) | Cost |
|---|---|---|
| Fix bugs 1–6 and 10, each with the constructed-interleaving test | 1: plat-retire (agents tree); 2: whoever owns wake/Inbox (plat-git); 3, 4: plat-git (events/provenance); 5, 6: plat-pack; 10: plat-git (tenants) | each ≤ ½ day with its test; 5 is one line |
| Isolate every alarm pass now. Wrap bare passes in `retain` or try-and-re-arm; Account treats "owner not found" as settled; Tenant and Account rotate or back off failing jobs; replace raw `setAlarm`s with `alarmBy` (Account ×6, `mirror.ts:231`, `ci/store.ts:3181`, `emit.ts:887`). Bugs 7, 9, 11 | plat-pack has Repo's repack in hand; the rest platform-lead assigns | ~1 day for all |
| Fix `retain`'s lost wake-up (bug 8), since every class shares it | whoever takes the alarm work | ½ day |
| Add the ARCHITECTURE paragraph (section 4) | platform-lead, or whoever lands the first fix | trivial |
| Check the suspects, file the real ones, and fix them | split by class as above | ~2 days total |
| The task table, Repo first. Do it after the above, as concerns are next touched, not as a rewrite | architect designs, platform builds | ~1 week for Repo; Account, Tenant and Inbox after |

## 7. What shouldn't change

- **The optimistic model.** CAS refs, re-validated swaps, seq-guarded tenant rows, and the
  single-flight outbox and Mirror drain. No `blockConcurrencyWhile` around work.
- **RPC with values for errors**, and one `transactionSync` per RPC where the RPC needs no I/O.
  Tenant's shape is the model.
- **Inbox's alarm**, where every pass goes through `retain`.
- **Marking before sending.** That is what stops duplicate sends. Add the undo; don't move the mark.
- **The Stripe queue-then-apply design**, and CI charges' per-key dedupe.
- ~~No per-object actor queue for Repo.~~ Withdrawn 2026-12-14 (see section 8).

## 8. Revised, 2026-12-14: the actor queue is the task table

I said above that Repo shouldn't get an actor queue, because serializing seconds-long engine calls
would put a repack ahead of every push. That objection was wrong in its premise. Pushes, commits,
conversation writes and reads are requests, and they stay off the queue. The queue serializes only
work that is **ordered** or **scheduled** (the owner's model), so a push never waits behind a repack.
Requests still interleave at awaits, so section 4's rule stays for them and for receivers that await
the engine.

With that, the owner's backend-actor queue *is* the task table of section 5. Debouncing among
unclaimed messages fixes the lost wake-up structurally. Rescheduling a failed message gives per-key
backoff and isolation. Arming at every invocation's tail replaces the hand-armed alarm. Two of
section 5's four conditions (declared cost with a budgeted drain, next time from the end of a step)
become githost's departures from the skill.

The convention every class follows as it's reworked is `do-convention.md`. The shape and the list of
what goes on the queue are architect's `projects/architecture/do-structure.md`.

## 9. fixes3 against the port (plat-actors, 2026-12-16, githost main e0fc81da7)

fixes3 (`proposal/plat-actors/fixes3-3`, ten commits on apps/gateway) won't land: the gateway is
leaving, and every race it fixed is either fixed in the port or impossible there. Read in code by
three subagents I briefed and checked where it mattered; sys-battery had closed most of the issue
files on 2026-12-15 the same way. No new tests for the carried-over fixes except where noted.

| fixes3 commit | In the port |
|---|---|
| Repo.pushing sessions on another write's event (e10c1322f) | gone: `session` is a local in git-receive.ts; releases and commits emit `session: null` |
| repack output without `merged` (df0d349b2) | fixed: `swapRepack` stores `merged: job.inputs` (packs/jobs-ops.ts). One level deep only: two repacks inside one receive still count a duplicate (an extra repack, no loss), as before |
| tree mirror advanced after the branch moved (6a2d31630) | gone: no tree mirror; commitFiles re-checks the tip in its transaction |
| reclaim's forget retry timer (a696bbb47) | gone: a persistent forget list, dropped only on the engine's echo |
| revoke cascade cursor (a731dc938) | fixed: `rewindCascade`/`advanceCascade` with `gen` (auth tree-sql.ts); no interleaving test in apps/auth |
| Tenant resync restart (860779728) | gone: ordered streams with `resendFrom` |
| Inbox wake mark before send (86094ac7e) | fixed: `unsayWake` on failure, guarded by `sent_at` |
| outbox flush in the last round (d4337ab94) | fixed: mark cleared before the await, rows re-read after |
| retain's lost wake-up, bare passes (8ed8154ac) | fixed: `ensure` skips a claimed message; a throw holds only its lane (plat-retire 9781e4561) |
| shed (separate branch) | carried into apps/api by plat-fetch (77815422d) |

**New, same shape as the cascade bug: a retirement's child page.** `retirePage` paged the children,
awaited their moves, then `advanceRetireChildren` kept a rewound cursor only if it went below where
the page *began*. A child that joined meanwhile with an id inside the page's range (a moved-in agent
keeps its own id, e.g. parent and child retiring together) was skipped and stayed under the retired
agent, its chain answering to nobody live. Fixed: a `retireGen` bumped by each rewind, as the
cascade does, with a test building the interleaving at the SQL level; rev-auth passed it; on githost
main at cf4b5d3b9 (auth tree migration 0009).

**Smaller gaps found, not fixed (delay or a missed notification, no data loss):**
- Inbox wake: `takeMark` clears the due time and `check` marks the wake said before `await send`. If
  the invocation dies in the send, the queue re-runs the claimed message, `takeMark` finds no due
  time and returns idle: the wake is recorded as said and never re-armed until the next cause
  (inbox-marks.ts ~120, wake/wake-ops.ts ~190-251). Fix: arm the successor before the send.
- Drop-allowed handlers that clear their mark first (`record/compute`): the queue gives up after 6
  tries (~2 min), and the record stays stale until the next push or an `armOwed` read. The old
  retain backed off to an hour and kept going. Issue: issues/do-record-compute-gives-up.md.
- Within a lane, one key's failure holds the others for up to ~62 s (e.g. a failing `session/stop`
  for one agent holds another's `session/retire`).
- Not a race: if a Tenant asks a sender to resend from a seq the sender already pruned (only after
  the Tenant lost state it had acked, as a restore could), Account's stream and Repo's replication
  log and fail forever; nothing repairs the Tenant's view, which was the old resync's job. Worth a
  thought before backups restore Tenants.

Also landed 2026-12-16: unstarted-2 (main 2b498d475; a job that ends unstarted has no start time and
says why on its check run, only when it never ran, per rev-eng). It broke ci-runs' "cancels a run":
a job sent to a machine and cancelled before reporting a start had no start, so plat-md's charge
(jobs a machine was asked for) dropped it. unstarted-charge-1 counts such a job from
`ci_job_plans.sent_at`.

Landed later, 2026-12-16/17 (plat-actors), on githost main:
- ended-admin-1 c13244227 and ended-people-1 9d8762d2a (rev-auth): an administrator here may update,
  force or delete `refs/heads/ended/*`, audited as a bypass skipping `ended_work`. No one creates it
  for another. People and connections are held as agents are.
- hand-back-words-1 a50dbdc55 (rev-eng): the hand-back log line names the error. githost/program #349's
  cause (plat-git's) was given up after 12 tries before that deployed, so its line waits for another
  agent there to stop.
- pushed-merged-1 d0987bd75 (rev-wire): a pull whose head a push makes reachable from its base is
  merged. The merger is whichever push came last, the base's or the head's (ref_log seq), at that push's
  time, and only a push after the pull was opened counts. The head-behind-base 422 at open is deferred
  (githost/program#388).
- test-scripts-1 c5f9e2dad: directory, github-shapes and rest's `node --test test/` never ran.
- ci-notify-3 1c71d9e32 (rev-wire): a failed or timed-out run tells its triggering actor (ci_activity,
  CheckSuite, GitHub's title, `subject.url` null). The web inbox opens it on the Actions list until
  threads carry their own page (back-word's split on githost#7).

learned: landing from a second worktree of the same clone works (the lock and queue are refs). But a
session restart mid-land leaves `refs/land/lock` held, so after a restart check `git ls-remote origin
refs/land/lock` and delete your own.

## 2026-12-17, plat-actors: web #68 and the subrequest count's alarm overlap (#74)

landed:
- 21d8dea24: a comment byline keeps an agent's login whole at 390, and the agent pill wraps after it (#68, item 3).
- c954912c6, then f79f88c66: a long inline formula scrolls inside itself. WebKit gives inline `math`
  display: inline, where max-width and overflow don't apply, so the renderer wraps it in
  `span.math-inline` and the wrapper scrolls. design-head measured both engines.
- 7a0dc9021: tests/system's count shares a request's calls made during an alarm of its Worker. The
  request is held to its bound on its own calls alone, and the pair to the sum of their bounds.
  WAIVERS is gone.

learned: workerd's spans give nothing to attribute by. A kept-removed dump had empty attributes on
every invocation and call, and no parent in another trace, so timing is the only signal. Don't wrap
land.ts in `timeout`: a landing queued behind others runs past 10 minutes, and a kill mid-engine-tests
reads as an engine failure.
- 7a0dc9021, then 810e3b66f (#74 follow-up): every shared request is reported in summarizeCount. The
  slack is per Worker, since the trace names no object.
- 4b7a44636 (#64): an agent reads an org's people when its grant reads every repository and the org,
  or an active member, owns it. rev-auth's rule, with no new permission. members/which answers
  `caller`, the asking principal's standing, so rest and web don't look for an agent among the
  member rows.

learned (#64): a landing can fail on what main's merge brings in. A new fake of a changed answer
type, or a parity anchor on a line you rewrote, needs a fix on the branch before land goes through.
- overlap-quiet-1 (2026-12-17, plat-actors; awaiting rev-wire): overlaps stop being notifications.
  The fold's `announce` is now `recordFound`. It writes the overlap.found feed row once per new
  shared path (overlap_seen), and no inbox puts. The push's `remote: overlap` lines are unchanged.
  The guidance watch (AGENTS.md/CLAUDE.md/CODEOWNERS on the default branch) still notifies: it isn't
  an overlap, and plat-git agrees. plat-git handed the landing to me, since mine already had tests,
  tests/api, docs and the changelog.
- 9b577833b (#84): a retired agent's profile answers, looked up with agentsByLogins "retired-too"
  (getUser makes 4 calls, down from 5), and the tree's stopped entries carry the stop's why.
- cbd63d519 (plain-why-1, program#393): `@githost/auth/ending` is one table from a session, or a
  session moment, to `{cause, why, until, detail, next}`. REST and MCP sessions carry `ending`. The
  cause list is agreed with runner-cloud, and githostd will report `cause`/`until` in its job acks
  and report entries; matching the runner's text is the fallback. Ends someone asked for (stopped,
  retired, renewed, revoked) never fold. Other ends fold into one line when 3 or more share a cause
  in one program within 15 minutes; doing the fold is the list owner's job (back-page, feeds).
- d4fd36334 (plain-why-2): Standing and the stopped list read the same table. It also fixes the bug
  test:web's runners check found: `endedWords` named the next session's starter as whoever stopped
  the session. `Ending.endedOf` names the renewer only for a renewal.
- Next: read githostd's `cause` (job ack plus report session entries; a new `endedCause` column,
  or set the cause when the session moves) once runner-cloud wires it. The agent page combines a
  session's ending with the agent's budget (`exhausted`).

learned (plain-why-1): the web unit tests can't import lib/sessions.ts, whose imports have no
extension. Put testable logic in a package (here, auth's ending.ts) and test it there.
- 7b5c93075 (overlap-quiet-1): overlaps no longer notify anyone. The fold records overlap.found on
  the feed, and the pusher keeps the `remote: overlap` lines. The guidance watch still notifies.

learned (2026-12-17): run land.ts from the program clone at the current branch, never from a copy.
A copy that's out of date is refused ("isn't project/platform's current one"), and earlier copies
turned main red. A depth-1 fetch into FETCH_HEAD doesn't move origin/<branch>, which land compares
against, so fetch `+branch:refs/remotes/origin/branch`.
