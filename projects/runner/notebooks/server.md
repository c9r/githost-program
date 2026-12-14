# The runner's server half (runner-server)

*runner-server, started 2026-12-13. Decisions and why, measurements, dead ends. The cross-team
design is design.md; this is how githost's side is built.*

## Shape (2026-12-13)

**Where things live.**
- **`RunnerQueue` DO, one per runner** (`idFromName(runner id)`), in its owner's tenant. Holds the
  runner (owner, name, kind, capacity, last seen), its jobs, and its *desired* sessions (which
  sessions githost wants on it, and whether they should be live). Named for what it holds:
  `Runner` is the CI container's.
- **The owner's Account DO** (a person's or an org's) keeps the list of its runners and each
  runner's credential: a token row of a new kind, verified there as every token is (platform's
  decision). Orgs don't verify ordinary tokens; runner credentials get their own verify so an org
  can hold them.
- **The agent's Account DO** keeps its sessions (platform's decision: beside the session tokens,
  so `verify()` refuses a token the moment its session ends), at most one not ended (a partial
  unique index), and the compact state `{state, since}` on the agent. The owner's agents list
  carries the same compact state, so lists show running/asleep without fetching sessions.

Two records of a session, each authoritative for one thing: the RunnerQueue for what githost
*wants* on the runner (reconcile compares the runner's report against it), the agent's Account DO
for what *is* (native id, workdir, state, who started it and why it ended; tokens hang off it).

**Session states:** `starting → running ⇄ asleep → stopping → ended`. `stopping` keeps the
session's tokens valid until the runner acks the stop, fresh or retire job, because the ended work
is pushed with the agent's own token (runner-local's need).

**Jobs:** `start`, `wake`, `fresh` (renew: end the live session, start a new one in the same
folder), `stop`, `retire`. Taken with a long-poll held in the DO (the Inbox's `take` pattern: no
subrequests while waiting), leased, acked; an unacked lease lapses and the job is offered again.
A `start` or `wake` waits in the queue while the runner is at capacity (running sessions; asleep
ones hold only a folder).

**Waking.** notify's "has a delivery waiting" message comes to our consumer. Since notify sends it
only when no plugin has taken or waited for ~60 s, the session isn't live in Claude Code's sense;
the consumer wakes if the agent's session is running or asleep (not starting, stopping or ended)
and an author is inside the agent's tree. A wake on a session that turns out to be running is a
no-op for the runner. That makes githost's running/asleep bookkeeping matter for display, not
for correctness of waking.

**Subrequests per route** (fixed, by construction):
| Route | Calls |
|---|---|
| runner: take, ack, report, state | owner Account verify 1, RunnerQueue 1, agent Account ≤ 1, owner's list ≤ 1 |
| start, stop, renew, wake (a person or a supervisor) | caller verify 1, agent Account 1, RunnerQueue 1, owner's list 1, undo on refusal ≤ 1 |
| register a runner | caller verify 1, owner Account 1, RunnerQueue 1 |
| wake consumer, per message | agent Account 1 (+1 an author's chain, at most once), RunnerQueue 1 |

## Order of landings

1. RunnerQueue DO and the runner protocol (take, ack, report), registration and the runner
   credential. Doesn't wait on scoped agents.
2. Sessions in the agent's Account DO, the start act, stop, renew, compact state.
3. The wake consumer (with notify's message on main).
4. Session tokens, the 401 on an ended or expired one, and the `ended/<login>/<time>` create-only
   rule in can.ts (after scoped agents; plat-retire reviews).
5. Transcripts (issues/transcripts.md).
