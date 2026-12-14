# RunnerQueue: its awaits (do-convention.md §3)

runner-server, 2026-12-14, for plat-md's RunnerQueue Domain. Read against githost main
(src/runners/runner-queue.ts and runner-queue-sql.ts). Each await in the class that isn't on
its own SQL storage: what it waits for, who can run meanwhile, and what is re-read after. All
SQL (runner-queue-sql.ts) is synchronous and runs inside one input gate. The queue makes no
storage `await`s except `alarmBy`.

## The awaits

1. **`take`: the wait for a job** (`await new Promise(...)`, up to WAIT_MAX_S = 50 s, cut short
   by `poke()` or the next lease lapse).
   - Waits for: an enqueue, an ack or state change that frees a place, revoke, setCapacity, a
     lapse, or the deadline.
   - Meanwhile: anything, including other takes (one runner can hold several: githostd keeps
     one, but nothing stops two) and every RPC below.
   - Re-read after: everything. The loop calls `Q.takeJob` afresh, re-checks the deadline and
     `revokedAt`, and recomputes the next lapse. Nothing from before the wait is used.
   - The waiter lives in instance memory. If the object is evicted, the runner's HTTP call
     fails and it takes again, so nothing is lost.

2. **`take` → `tell(TELL_INLINE)`**, after a job is leased (a leased wake moved its session to
   running, and lapsed leases may have failed jobs).
   - Waits for: up to 2 Account `sessionMoved` calls (see 4).
   - Meanwhile: anything. The job is already leased and committed before the await, so the
     answer `{ job }` is final.
   - Re-read after: nothing. It returns the job it took.

3. **`ack`, `state`, `report` → `tell(TELL_INLINE)`**, after their transaction.
   - Waits for: as 2.
   - Meanwhile: anything.
   - Re-read after: nothing. Each returns its own transaction's `out`, which is the state as it
     was at that moment, not now. Callers (runner-api.ts) answer the runner from it, and that's
     correct: it's what this call did.

4. **`tell(n)` → `accountStubByLogin(agent).sessionMoved(...)`, once per untold move, in seq
   order** (the outbox).
   - Waits for: the agent's Account DO. That call does `listCompact` (its owner's Account) and,
     on a move to asleep, `Inbox.asleep()` (d45e2c092). So one tell can take three hops.
   - Meanwhile: anything, **including another `tell`**: an alarm turn and a request's inline
     tell, or two requests' inline tells.
   - Re-read after: **not enough; this is a finding.** `Q.untold(this.sql, n)` is read once,
     before the loop's first await, and the loop then sends each row it read.
   - **The race.** Pass A reads untold [1, 2] and awaits move 1. Pass B reads untold [1, 2, 3]
     (3 queued since), sends all three and marks them told. A resumes and sends move 2,
     **after** move 3. The Account then holds move 2's state (say running) when the runner
     last said move 3's (asleep). `Account.sessionMoved` doesn't compare sequence numbers, so
     the regression stands until the next move.
   - Duplicates alone would be harmless: a move is a state assignment. Reordering is the harm.
   - **Fix, in the new shape:** telling is the one *ordered* message (`runner/tell`, keyed by
     the runner, coalesced, so only one runs at a time) and reads one row per step, re-reading
     `untold` after each await. On the Account side, carry the outbox `seq` per session and
     ignore a move at or below the last seq applied. Either fix alone closes it, and both are
     cheap.
   - **Fix for the old class until the cutover:** an instance-level single-flight (`this.telling`
     promise; a second tell awaits the first, then runs). I can land that as a safety patch if
     you want it before the Domain.

5. **`tell` → `alarmBy(storage, now + 5 s)`** on a failed call, and **`alarmBy(storage, now)`**
   when rows remain.
   - Waits for: storage's alarm set (no subrequest).
   - Meanwhile: anything.
   - Re-read after: nothing. It returns, and the alarm re-reads.

6. **`alarm` → `tell(TELL_PER_ALARM = 8)`**: as 4, with the same race against inline tells.

## Things that are not awaits but matter to the actor queue

- **`poke()`** is synchronous. It resolves takes' waits, and each woken take re-reads (1).
- **Lease lapse** is time-driven inside `takeJob`/`nextLapse`, with no alarm. A lapsed lease is
  seen by the next take. After ten leases without an answer, the job fails, and that failure is
  told by the next tell. In the new shape it could be a scheduled `runner/lease` per job, but
  it doesn't need to be: a runner that never takes again has nobody to hand the job to, and a
  revoked runner's jobs are moot. I'd keep lapse lazy and say so in the message table.
- **Subrequests:** every RPC is 0, except `tell`, which is ≤ TELL_INLINE (2) on requests and
  ≤ 8 per alarm turn. Each told move costs the Account up to 2 more (`listCompact`, and
  `Inbox.asleep` on a move to asleep), on the Account's own budget.

## Tests that pin this

- apps/gateway/test/runners.test.ts: the queue's order, capacity, leases, reconcile, and "a
  report older than a wake's lease…" (2a784499e).
- There's no test yet for concurrent tells (4). Write it with two `tell`s started together and
  an Account stub that delays move 1. It should fail on today's main.
