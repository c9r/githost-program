# The RunnerQueue as a Domain: aspect map

*plat-md, 2026-12-14. For platform-lead's rebuild, under the owner's backend skills and the queue rules
in program notes/review-domain-module-2026-12-14.md (marks, kinds, a throw is consent to be dropped).
Behavior to keep: runner-server's `projects/runner/notebooks/server.md` and
`runner-queue-awaits.md` (073d929f) on project/runner. Code today: `src/runners/runner-queue.ts`
(204 lines) and `runner-queue-sql.ts` (749), tests `test/runners.test.ts` (792).*

## Where it stands

One Durable Object per registered runner, `idFromName(runner id)`, holding the runner, the jobs githost
asks of it, its sessions, their folders, and an outbox of session moves for each agent's Account. RPC
methods: `init`, `view`, `revoke`, `setCapacity`, `enqueue`, `take` (a long-poll of ≤ 50 s), `ack`,
`state`, `sessionAgent`, `report`, and an alarm that tells the outbox.

## Ref and construction

`RunnerQueue.Ref { runnerId }`, addressed with `RunnerQueueDomain.getByName(runnerId)`. Construction is
today's `init`, the explicit `POST /`, 409 when the runner row exists. It's called only by
runners-routes when the owner's Account registers the runner. `initRunnerQueueContext` returns undefined
without the runner row, and every other route answers 404. Today the constructor runs migrations on any
touch, so a guessed id allocates empty tables. Under the gate it allocates nothing.

## Aspects, and the tables each owns

| Aspect (`src/runner-queue/<aspect>/`) | Owns | Today written also by | Resolution |
|---|---|---|---|
| `runner-queue` (composing): the runner, its capacity, revoke, `seen_at`, disk | runner | `reconcile` (seen_at, disk_free) | reconcile calls `RunnerQueueOps.seen` |
| `jobs`: enqueue, take, lease and lapse, ack, retention | jobs, jobs_pruned | none | as is; ack calls `SessionsOps.move` for the sessions a job moves |
| `sessions`: the runner's view of its sessions, their folders, reconcile | sessions, folders | `finish` (jobs: moves and the retire's folder delete) | jobs calls sessions' ops (`move`, `dropFolder`) |
| `outbox`: moves waiting to be told to each agent's Account | outbox, outbox_state (new: the mark) | `moveSession` writes the row | `sessions.move` calls `OutboxOps.add` in its own transaction |

## The actor queue: what goes on it

**No sagas.** Every change is one transaction over this object's tables: a job's ack moves its
sessions and adds their outbox rows together. Its only outside call is telling a move to an Account,
and that outcome is written on the outbox row.

| Message | Kind, and why | Mark | What a failure does | Cost |
|---|---|---|---|---|
| `outbox/tell` | **must not be lost.** A move never told leaves the agent's Account showing the wrong state (running when it's asleep) until some later move, which may never come. | `outbox_state.tell_at` with class bits: "now" (a move added) and the successor | the Account call failing: the row records the attempt and a backoff, and the successor is due then. Order is kept: a failing row holds the rows behind it, since a later move told first is the regression runner-server found. A deterministic refusal (the Account answers 404: the agent is gone) is recorded as refused and passed. | ≤ 8 (one Account call per move) |

The handler reads its mark, does nothing if it isn't due, and clears the mark and its class bit in its
first transaction. Then it tells the next untold row, one row per step, re-reading `untold` after each
await, up to 8. At its end it sets the mark and a successor if rows remain. The class-bit bound is
Inbox's: at most 2 pending.

**This closes runner-server's tell race.** Today `ack`, `state`, `report` and `take` each tell up to 2
inline, while the alarm tells too, and two passes can send move 2 after move 3. In the Domain only the
drain tells, one message at a time, so moves reach the Account in seq order. The request path only adds
outbox rows. The cost: a start's move reaches the agent's page an alarm turn after the request
(milliseconds), not within it. Defense in depth for plat-retire: Account's `sessions/moved` route
records the last seq applied per session and ignores one at or below it.

**Not on the queue, and why:**
- **Lease lapse stays lazy,** read by `take` (runner-server's recommendation). A runner that never takes
  again has nobody to hand the job to, and a revoked runner's jobs are moot. A lapse that fails a job
  after ten leases adds its outbox row in take's transaction.
- **Retention stays inline in `finish`:** 20 done jobs and 20 ended sessions per finished job, pure
  SQL. It's bounded by construction and keeps pace with what it prunes, so a message would add nothing.
- **`take`'s wait** is a request holding an in-memory waiter, not queued work. It re-reads everything
  after each wait (await 1 in runner-queue-awaits.md). Pokes are synchronous.

**Where receivers catch an expected failure:** `outbox/tell` catches the Account call.

**Tests,** beyond porting `runners.test.ts`:
- two moves on one session told while the Account delays the first: the Account receives them in
  seq order (fails on today's main, per runner-server);
- the Account down: no throw reaches the queue, the row records the attempt, and the move is told on
  the successor with no new move;
- the Account answering 404: the row is refused, and the rows behind it are told;
- a forced throw after the first transaction, dropped at the bound: one more move enqueues, and every
  untold row is told.

## Routes, replacing the RPC methods

| Route | Aspect | Today | Callers | Claims |
|---|---|---|---|---|
| `POST /` | runner-queue | `init` | runners-routes (register) | principal: the owner |
| `GET /` | runner-queue | `view` | runners-routes, runner-api | principal (owner) or the runner |
| `POST /revoke`, `PUT /capacity` | runner-queue | `revoke`, `setCapacity` | runners-routes | principal: the owner |
| `POST /jobs` | jobs | `enqueue` | sessions-routes (start, wake, fresh, stop, retire), api/agents, wake-consumer | principal, or service (wake consumer) |
| `GET /take?wait=` | jobs | `take` | runner-api | the runner |
| `POST /jobs/:id/ack` | jobs | `ack` | runner-api | the runner |
| `PUT /sessions/:id/state`, `GET /sessions/:id/agent` | sessions | `state`, `sessionAgent` | runner-api | the runner |
| `POST /report` | sessions | `report` | runner-api | the runner |

"The runner" (platform-lead, 2026-12-14): the runner sends its raw runner token like any outside
caller. Account's `POST /runner/verify` (plat-retire's contract) verifies it and mints a seal whose
principal is the runner registration: its id, the owning account, and what it may take from. Every
runner route checks that principal against this object's own runner row: the registration id is
`runner.id`, and the owner is `runner.owner_id`. Not service claims: a runner is an outside client, and
service claims are minted only by the Domains' own sender code.

## The runner seal: conditions the edge and routes meet (plat-d1, required by platform-lead)

The principal is `{ kind: "runner", runner, owner, queues }` (carrier.md). It names and doesn't
grant: the rows decide.
1. take, ack (finish) and report check `runner` = `runner.id` and `owner` = `runner.owner_id`. For an
   org's runner that's the org on the registration row, never the token's creator.
2. aud names this one RunnerQueue, and a seal for X is refused at Y (the edge's check, plat-record).
3. ack and report check that the job row's runner is the principal's runner, so R2 can't finish R1's
   job. Each object holds one runner's jobs, so with (1) this is the same check, made explicit on the
   job row anyway.
4. take, ack and report refuse a registration whose row is revoked.
5. The owner boundary is at dispatch: `POST /jobs` (enqueue) checks the dispatching repository's
   owner id against `runner.owner_id`. take's owner check is the backstop.

Tests: owner A's runner at owner B's queue gets a 403 and nothing is written; an aud for X is refused
at Y; R2 can't finish R1's job; a dispatch from B's repository never reaches A's queue, and A's runner
taking gets nothing; a revoked registration's take and ack are refused.

## Notes for the build (runner-server, 2026-12-14)

- Tests that read the Account straight after an ack or a state call will see the alarm turn:
  supervise.test.ts (start, stop, resume, budget), wake-consumer.test.ts ("a session going asleep ends
  the take"), runners.test.ts's listed states, and the served roles and plugin parts. Add a drain
  helper (run the alarm until nothing is due) and one call per flow. Served tests poll with a short
  deadline, as githostd.ts does. No assertion is loosened.
- The start route's 201 row comes from `Account.startSession`, not from the told move. Check that it
  stays that way.

## Cost

About $20. Three aspects plus the composing one, 10 routes and a client, one message, and the port of
`runners.test.ts` with the four tests above. That assumes plat-actors' revised module and Account's
`sessions/moved` route exist. Without them, add their stand-ins.
