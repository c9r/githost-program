<!-- plat-actors, 2026-12-14: one of five per-class audits by subagents I briefed; the notebook (../do-concurrency.md) says which findings I checked and which stay suspects. Line refs at githost a334c7ffe. -->

# DO concurrency audit: Inbox, RunnerQueue, Registry/Mirror, Engine, Runner

Paths are relative to `apps/gateway/src` at HEAD (a334c7ffe) unless stated otherwise.

## Bugs (most serious first)

**B1. Inbox: a failed wake send leaves the wake marked "said", so the agent is never woken. High confidence. Lost update; unlikely per send, but the impact is large.**
`settle()` calls `wakeDue()` (inbox.ts:539). Through `said()` (events/wake.ts:159-177) that writes `wake.sent_at` synchronously. Only then does it `await this.env.WAKE.send(wake)` (inbox.ts:547). If the Queue send throws:
- The SQL write is already committed.
- `retain` catches the error and retries settle in 60 s, but the slots have already fired, so nothing new settles.
- Every later `wakeDue` returns early on `sent_at !== null` (wake.ts:109).
- Only `tookNow` (a take) clears `sent_at`. An asleep agent doesn't take, so it stays asleep with ready lines until something outside githost starts it.

The recheck path has the same defect: `recheckWake` calls `said()`, then the send runs at inbox.ts:885-892. On the inline-settle path (a `deliver` RPC), the queue's retry of the delivery is deduplicated by `seen`, so it can't repair this either.
Fix: on send failure, run `UPDATE wake SET sent_at = NULL WHERE k = 1 AND sent_at = ?` with the `at` value, then rethrow. Keep marking the wake before the send, because that is what deduplicates concurrent settles. Owner: notify/Inbox. Cost: S, about 8 lines.
Test: in wake.test.ts, next to "a slot settling in the alarm with no one taking puts one wake on the queue", give the Inbox a `WAKE` whose `send` rejects once. Run the alarm, deliver another line, run the alarm again, and expect one wake (today there are none).

**B2. Inbox push pass: deleting a sent row by key can delete a newer push queued during the send. Medium confidence. Lost update; unlikely.**
`drainPushes` reads row `(device, K, P1)` (events/channels.ts:160-167) and awaits `send` (171). It then runs `DELETE … WHERE device=? AND key=?` (175-179). In the meantime a settle can run `queuePushes` → `queueOne`, an upsert on `(device, key)` (channels.ts:70-82) that replaces P1 with P2 and sets `due = t'` and `attempts = 0`. The delete then removes P2 unsent.
- Who can run that settle concurrently: the alarm's own settle runs before the push pass, so it can't. The other entry point is the inline settle in `deliverToSlot` (inbox.ts:461-462). That runs in production whenever `deliverSlot` returns `due <= t`, which happens once a slot has passed its 300 s ceiling (events/slots.ts:319-323) and a delivery arrives while the alarm is in the push pass.
- The summary path (channels.ts:152-157) is safe, because it deletes `due <= now` and P2 has `due = t' > now`.
- Result: the device never gets P2's push. The thread is still correct in the inbox.

Fix: add a compare-and-swap to the delete: `AND push = ?` with the push that was read, or a rowid/version check. Owner: notify/push. Cost: S.
Test: in push-e2e.test.ts, beside "a newer settle of the subject replaces the one waiting", pass a fake `Send` that calls `queuePushes(sql, [newer], now+1)` for the same subject before it resolves. Expect a `push_queue` row with the newer push.

**B3. RunnerQueue: `tell()` is not single-flight, so a stale snapshot can send an older move after a newer one. Medium confidence. Lost update to the Account's session state; unlikely. Duplicate sends are common (wasted work).**
`tell()` reads `Q.untold(n)` once (runners/runner-queue.ts:172), then awaits one Account RPC per row (174) before calling `told` (191). Five entry points call it, with nothing serializing them: take (103), ack (130), state (146), report (156) and alarm (162).
This concurrency is real in production: githostd's ticker thread calls `state` and `report` (crates/githostd/src/runner.rs:1031-1080, 1433) alongside the take/ack loop (runner.rs:1451-1455).

Trace, with a backlog left by a failing Account:
1. `ack`'s `tell(2)` reads [m1, m2 (S asleep)] and awaits m1.
2. The alarm's `tell(8)` reads [m1, m2, m3 (S running)], sends all three and deletes them. The Account now says S is running.
3. `ack` resumes and sends m2. The Account now says **asleep** while the session runs.

`Account.sessionMoved` (accounts/account.ts:4244-4272) applies any move that isn't for an ended session, with no version check. `since` is stored in the outbox (runner-queue-sql.ts:238-244) but never passed on. The wrong state lasts until S next moves; wake decisions read it.

Related: one poison row blocks the outbox. If `sessionMoved` keeps throwing for one agent, every later move on that runner is blocked indefinitely, and the alarm fires every 5 s (runner-queue.ts:183-189).

Fix: chain `tell` through an instance promise, as `Mirror.chain` does (mirror.ts:134,194). Optionally also pass `since` and have the Account ignore older moves. Owner: runners. Cost: S.
Test: in runners.test.ts, next to "tells TELL_PER_ALARM moves an alarm turn…", mock `accountStub(...).sessionMoved` (vi.mock) so the first call waits on a deferred. Start `ack`, then run the alarm, then release the deferred. Assert the order of calls per session.

**B4. Engine (and Runner): concurrent requests at cold start start the container twice. Medium confidence, because it depends on workerd refusing `start()` on a running container. A failed request (5xx), not corruption; fairly likely on cold page loads.**
- `Engine.fetch` resets `this.starting = null` whenever `!c.running` (container.ts:129).
- `start()` awaits `interceptOutboundHttp`, `engineInbound` and `engineProxyKey` (87, 100-101) before `c.start()` (93). During those awaits `c.running` is still false.
- So request B, arriving during A's awaits, discards A's promise and runs a second `start()`. Its `c.start()` meets a running container: B rejects, and the duplicate `kv.put("instance"/"ingested")` calls are harmless.

Runner has the same pattern (ci/runner.ts:253-258, awaits at 205 and 213). There it matters little: `/cancel` is best-effort and swallowed (ci/runner.ts:166-177). Separately, a `/cancel` that arrives after the container has idled out starts a fresh standard-2 container (wasted work).
Related, low likelihood: in Engine, a stop triggered by B (outgrown at 126, or `ingest` at 208) while A is still awaiting `this.starting` sees `quiesce` at 0 and destroys the container immediately (239). A then calls `quiesce.begin()` and fetches from a dying container.
Fix: reset `starting` only after it has settled (a `started` flag set when `start()` resolves), and call `quiesce.begin()` before `await this.starting`. Owner: platform/engine. Cost: S.
Test: there is no container in the workers pool, so this needs a unit test like engine-size.test.ts: a fake `ctx.container` whose `interceptOutboundHttp` awaits a deferred and whose `start` throws if running. Fire two fetches, then release the deferred.

## Inbox (events/inbox.ts plus slots, wake, channels, mutes, push/devices)

**Handlers that await and then write**
- `deliver`/`deliverToSlot` (342-466): all reads and writes happen inside `transactionSync` before the first await. The awaits after it are `retainBy` (storage) and the inline `settle`.
- `settle` (475-562): reads `dueSlots` at 476, awaits `readersOf` at 497, then writes in a transaction at 507.
- `take` (1034-1091): `tookNow` writes, then awaits `WAKE.send` (1044); it also awaits a digest before leasing.
- `testDevice` (860-873): awaits a send, then `touchDevice`/`removeDevice`.
- Alarm passes "wake" (884-893) and "push" (`drainPushes`).

**The requested focus: settle vs a newer delivery to the same slot.** SAFE. `fireSlot` reloads the row inside the transaction (slots.ts:495-506), so it fires the newest `now`/`seen`, not the snapshot. Mutes are re-checked inside the transaction (inbox.ts:519). A read during the await sets `due` to NULL, so `fireSlot` returns undefined. The readability check is keyed by repository handle and login, which a newer delivery doesn't change.
Cosmetic: `fireSlot` checks `due !== null`, not `due <= t`. A delivery that pushed `due` later during the await fires early, which shortens the debounce once.
Two settles running at once (inline and alarm): the second `fireSlot` sees `due` NULL, so the only cost is a duplicate `readersOf` subrequest (wasted work).

**The "at most once" wake flag.** Concurrent settles are correctly deduplicated, because the mark is synchronous. It breaks only on send failure (B1). The `took` message and the wake message can reach the queue in either order (wasted wake, cosmetic).

**Push sends.** `PUSH_PER_TURN` (8) is enforced (channels.ts:123,169). B2 is the one race found.

**Other SAFE patterns**
- `take` re-validates after its await (1059-1065).
- `retain` passes compute `next` after their last non-storage await (settle 561, `drainPushes` 182). A concurrent `retainBy` is therefore never overwritten by a stale value. A `retainBy` during the alarm can skip (retention.ts:70), but the pass's `next` reads `nextDue` fresh.
- `feed`, `mark` and the mutes are synchronous SQL with monotonic or conditional upserts.

**Alarm (880-913).** It runs settle → wake → threads → push → slots, each inside `retain` (isolated; on error, retried in 60 s). `warnIfLarge` runs bare and last, so a throw there costs only itself. There are no raw `setAlarm` calls. A backlog re-arms the alarm at `now`: settle handles 50 slots and one tenant per turn, push sends 8 per turn. That keeps the object hot, but bounded by the backlog. Other tenants' slots wait one turn per tenant ahead of them (bounded). No pass starves another, because every due pass runs on every alarm.

**Structure.** The file is 1,175 lines and holds about 9 concerns: threads, slots/settle, wake, devices/mutes/push queue, watches, decisions, involvement, take/lease and stats. That made the two bugs harder to see:
- The "mark, then the caller sends" contract (wake.ts:88-94, 159) lives in a different file from the send (inbox.ts:547), and states no rule for failure.
- channels.ts says the alarm runs `drainPushes`, but settle, its only writer, is also reachable inline from `deliver`. That isn't visible in channels.ts.

## RunnerQueue (runners/runner-queue.ts, 201 lines)

- **Bounded:** jobs (`MAX_OPEN_JOBS` 1,000) and live sessions (200) are bounded (runner-queue-sql.ts:33-35). The outbox has no cap: it grows with moves while the Account fails.
- **Serializes:** only through synchronous SQL. Every `Q.*` call has no await inside it, so each is atomic. It is not an actor queue: handlers interleave at `tell` and at `take`'s waits. `take` re-reads after every wake-up (SAFE).
- **Alarm:** one concern, `tell(8)`, which uses `alarmBy` only (never pushes an alarm later). Failure re-arms at +5 s; leftovers re-arm at `now`. Starvation: the head-of-line blocking in B3, which is unbounded.
- **Structure:** small and clear. The gap is that `tell` has five callers without the chain pattern `Mirror` already uses.

## Registry (registry.ts) and Mirror (mirror.ts)

- **Handlers:** every write is a synchronous `transactionSync` followed by `written()` → `mirror.flush()` (e.g. registry.ts:547, 596, 695, 723, 761). No read is carried across an await. SAFE.
- **Can D1 go backwards? No.**
  - Drains run one at a time through `this.chain` (mirror.ts:194-195, 218-225), both from a write's flush and from the alarm.
  - Row values are read after `await this.ready()` (499 is after 483).
  - The outbox clears by rowid `n`. The triggers delete and re-insert a key on every change (154-155), so a change made mid-flight gets a new `n`, stays queued, and goes in the next serialized drain.
  - `prunePage` checks NOT EXISTS after its D1 read (437-438).
  - Residual, theoretical: across an instance reset (`restart()` → `ctx.abort`, or eviction), the old instance's in-flight batch could land after the new instance drained a newer value. D1 would then lag until that key changes again or a remirror runs. This is unlikely.
- **Alarm:**
  - `mirror.alarm` catches its own errors, but on failure calls raw `setAlarm(now+5000)` (mirror.ts:231). Registry has no other concern today, so this is harmless here. A future class that shares `Mirror` would have a sooner alarm pushed up to 5 s later. Use `arm(5000)`/`alarmBy` instead.
  - While D1 is down, it retries every 5 s indefinitely (hot, bounded cost).
  - `d1SizeCheck` and `warnIfLarge` run bare, after the mirror.
- **Structure:** fine. `Mirror` is the cleanest piece in this scope.

## Engine (container.ts)

- **In-memory state:** `starting`, `stopping`, `go` and `Quiesce` together form an implicit state machine. The `!running → starting = null` reset (129) confuses "died" with "still starting" (B4).
- **SAFE:** the size and ingest KV writes are synchronous and monotonic (`grown()`, and `Math.max` at 157-160). The stop wait is bounded (`STOP_WAIT_MS` 60 s), and requests that arrive during a stop wait for it (128).
- **Alarm:** none.

## Runner (ci/runner.ts)

- **In-memory state:** `starting` only, with the same reset pattern as Engine (B4).
- **Alarm:** none. The container's inactivity timeout is the only tail.
- **Writes:** no DO storage writes at all.

## What should change (in priority order)
1. B1 wake unmark on send failure. Owner: notify. Cost: S.
2. B3 single-flight `tell`, plus `since` checked at the Account. Owner: runners. Cost: S.
3. B4 `starting` reset only after it settles, in both Engine and Runner. Owner: platform. Cost: S.
4. B2 compare-and-swap on the push delete. Owner: notify/push. Cost: S.
5. `Mirror` failure path uses `arm(5000)`, not raw `setAlarm`. Owner: platform. Cost: XS.
6. Write the mark → send → unmark-on-failure rule next to `said()`, and turn `Mirror.chain` into a shared single-flight helper. Cost: S.

## What shouldn't change
- `Mirror`'s chain plus the rowid outbox.
- `fireSlot` re-reading inside its transaction.
- `take`'s re-validation after the digest.
- `retain()` isolating each alarm pass.
- Marking the wake before sending it (it deduplicates concurrent settles; it only needs the unmark on failure).
