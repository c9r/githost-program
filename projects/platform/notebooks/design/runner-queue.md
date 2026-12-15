# RunnerQueue: the target

*plat-md, 2026-12-14, for system-design.md. The target, not today. The aspect map, the queue
design, the runner seal's conditions and their tests are in ../runner-queue-domain.md, and this
builds on them; what's new is placement, claims per route, and the wait without a long-poll.*

## Which Worker defines it, and why

**repo.** One RunnerQueue per registered runner, addressed by its runner id.
- Its writers are the ci aspect's dispatch (Repo, in repo) and sessions' start, wake and stop. Its
  one outside call is telling session moves to Account (auth), through Account's `sessions/moved`
  route, by cross-script DO binding.
- Its own code reads no secret except repo's service-claim private key (for that tell), so placing
  it adds nothing to repo's secrets.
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
| `POST /jobs` | enqueue a job (dispatch, session start, wake, fresh, stop, retire) | principal (sessions), or service from repo (`runner.dispatch` from ci, `runner.wake` from the wake consumer); owner checked against the row | 0 |
| `GET /channel` (WebSocket upgrade) | the runner's take channel | the runner | 0 |
| `POST /jobs/:id/ack` | finish a job | the runner, and the job is its runner's | 0 |
| `PUT /sessions/:id/state`, `GET /sessions/:id/agent`, `POST /report` | session state; reconcile | the runner | 0 |

The fetch path makes no outside call. Moves go to the outbox, and only the drain tells. The
alarm's bound is 8 (one Account call per move, at most 8 a turn).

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

One message, `outbox/tell`. It must not be lost: a move never told leaves the Account showing the
wrong state. Marks with class bits, at most 2 pending. Order is kept per session: a failing row
holds the rows behind it, and a 404 from Account is recorded and passed. No sagas.

## Storage and its single writer

DO SQL only, each table written by its own aspect.

## Secrets its own code reads

repo's service-claim private key (the tell to Account). It verifies the runner seal and principal
claims with auth's public key, a plain var.

## What moves, and what's dropped

- **Moves:** `src/runners/runner-queue.ts` and `runner-queue-sql.ts` become the aspects, and
  `runners.test.ts` is ported with the notebook's tests.
- **Dropped:** the RPC methods; the inline tells in ack, state, report and take (runner-server's
  race); the ≤ 50 s take wait; and migrations run on any touch (construction is explicit).

## Open questions

1. **Does the runner client support WebSockets?** The runner is ours (crates/runner), so yes by
   construction, but the client change has to land with this: runner-server's call.
2. **Account in auth, called from repo.** The tell crosses Workers into auth. The DAG holds
   (repo → auth, never back) only if Account never calls RunnerQueue. Today the session routes
   call both, from the front. Check that against plat-retire's Account section.
