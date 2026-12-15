# RunnerQueue: the target

*plat-md, 2026-12-14, for system-design.md. The target, not today. The aspect map, the queue
design, the runner seal's conditions and their tests are in ../runner-queue-domain.md, and this
builds on them; what's new is placement, claims per route, and the wait without a long-poll.*

## Which Worker defines it, and why

**repo.** One RunnerQueue per registered runner, addressed by its runner id.
- Its writers are the ci aspect's dispatch (Repo, in repo), sessions' start and stop (Account,
  auth → repo), and the wake consumer (in auth).
- **It never calls Account** (platform-lead, 2026-12-14: repo never calls auth). Its one Account
  call today, `Account.sessionMoved` from the outbox drain, becomes a Workers Queue message,
  `session/moved`, on `githost-session-moved`, consumed in auth (see Queue). It has no other
  Account call: the session's agent, owner and folder come in with the start job, and nothing is
  read from Account later.
- Its own code reads no secret, so placing it adds nothing to repo's secrets.
- Runners reach it through api, which forwards the runner routes. A runner is an outside client.

## Aspects and the tables each owns

`runner-queue` (runner), `jobs` (jobs, jobs_pruned), `sessions` (sessions, folders) and `outbox`
(outbox, outbox_state), as in the notebook. **New: `channel`**, the runner's take channel. It owns
no table: the leases are in `jobs`.

## Routes

Claims are checked at its own edge. "Owner" is the principal claims of the runner row's owner,
which for an org's runner is the org on the row. "The runner" is the runner seal
`{ kind: "runner", runner, owner, queues }`, minted by auth's runner verify. It must meet the
notebook's five conditions: the registration and owner match this row, aud names this queue, the
job's runner is the principal's, the row isn't revoked, and dispatch checks the owner.

| Route | Purpose | Accepts | Bound |
|---|---|---|---|
| `POST /` | construct, when the owner registers the runner | owner | 0 |
| `GET /` | the runner's view | owner or the runner | 0 |
| `POST /revoke`, `PUT /capacity` | revoke; set capacity | owner | 0 |
| `POST /jobs` | enqueue a job (dispatch, session start, wake, fresh, stop, retire) | principal (sessions), or service from repo (`runner.dispatch` from ci) or from auth (`runner.session` from Account's start, stop and retire; `runner.wake` from the wake consumer); owner checked against the row | 0 |
| `GET /channel` (WebSocket upgrade) | the runner's take channel | the runner | 0 |
| `POST /jobs/:id/ack` | finish a job | the runner, and the job is its runner's | 0 |
| `PUT /sessions/:id/state`, `GET /sessions/:id/agent`, `POST /report` | session state; reconcile | the runner | 0 |

The fetch path makes no outside call. Moves go to the outbox, and only the drain sends them. The
alarm's bound is 1: one `sendBatch` of up to 100 outbox rows a turn.

## Typed client (`runner-queue-client.ts`) and its callers

`create`, `view`, `revoke`, `setCapacity` (api's runner registration routes, as the owner);
`enqueue` (repo's ci dispatch and sessions routes, the wake consumer); `ack`, `state`, `agent`,
`report` (api's runner routes, forwarding the runner's seal). The channel is forwarded by api as
an upgrade, not through a client function.

## The wait: Hibernatable WebSockets in place of `take?wait=50`

As for the Inbox. The runner opens `GET /channel`, and the DO accepts and hibernates. `POST /jobs`
sends a "ready" frame to the runner's socket in the transaction's wake. The runner then takes over
HTTP (a take route without a wait: `POST /jobs/take`, the runner, bound 0), so the lease stays a
`jobs` row and a dropped socket loses nothing. Lease lapse stays lazy and is read by take.
Reconnecting sends what's ready.

## Queue

One actor message, `outbox/send`. It must not be lost: a move never told leaves the Account
showing the wrong state. Marks with class bits, at most 2 pending. It takes up to 100 unsent
outbox rows in seq order and sends them in one `sendBatch` to `githost-session-moved`. Rows are
deleted only after the send resolves. A failed send leaves them, records the attempt, and puts the
successor at backoff; it never throws. No sagas.

**Order without an ordered queue.** Workers Queues don't keep order, and a retry can land after a
newer move. So each message carries the session's `seq` (the outbox's, per session, increasing).
Account applies a move only if its seq is past the last it applied for that session, and acks a
stale one as done. That's the same rule the wake consumer's `at` already follows. The outbox no
longer holds rows behind a failing one, because nothing fails per row on this side.

**The consumer, in auth** (`session/moved`): must not be lost, with retries and a dead-letter
queue. Per message, one call: the agent's Account `POST /session/moved`. A move to asleep is told to
the agent's Inbox (`POST /asleep`, auth → repo) by Account, in its own invocation, which bounds that
route at 1. So the consumer makes 1 subrequest a message at batch size 10, ≤ 10 an invocation
(apps/auth/src/routes.ts, CONSUMERS; resources.ts reads the batch from there; plat-retire).
An Account that's gone (404) is acked: the agent was deleted, and there's nothing to show.

## Storage and its single writer

DO SQL only, each table written by its own aspect.

## Secrets its own code reads

None. The queue send needs no claim; the binding is the authority. It verifies the runner seal,
principal claims and auth's service claims with auth's public key, a plain var.

## What moves, and what's dropped

- **Moves:** `src/runners/runner-queue.ts` and `runner-queue-sql.ts` become the aspects, and
  `runners.test.ts` is ported with the notebook's tests.
- **Dropped:** the RPC methods; the direct `accountStubByLogin(...).sessionMoved` call (repo →
  auth); the inline tells in ack, state, report and take (runner-server's race); the ≤ 50 s take wait; and migrations run on any touch (construction is explicit).

## Open questions

1. **Does the runner client support WebSockets?** The runner is ours (crates/runner), so yes by
   construction, but the client change has to land with this: runner-server's call.
2. Settled (platform-lead, 2026-12-14): auth → repo is direct, and repo never calls auth. Moves
   reach Account through `githost-session-moved`, as above.
