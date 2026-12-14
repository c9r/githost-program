# runner: status

*runner-lead, 2026-12-13.*

**Goal (from lead):** this program's agents run under githost: a person registers a runner, and
githost starts, wakes, credentials and cleans up after agent sessions on it, beginning with a local
runner on a subscription login. Design worked out with the teams it touches, written here; each
step that retires a piece of agent-programs on githost main, with lead told when agent-programs'
side is ready.

**Where it stands (2026-12-13, evening):** the cross-team design has mostly settled
(`notebooks/design.md`, "Settled"): identity with platform, waking and the plugin with notify,
transcripts, renew and start with product, the word "runner" with platform and design-head, step 1
decoupled from the record's move with selfhost. Two workers building.

**On githost main:** 983b5ef18 (runner-server), runner registration, the `ghn_` credential and a
RunnerQueue DO per runner (take, ack, state, report; 2 subrequests a call); docs/api/runners.md.
93b736368, a report's omission never ends a session (a runner restart keeps asleep agents).
9818159f8 (runner-local), `crates/githostd`: start, wake, fresh, stop, retire on `claude --bg`;
credential helpers by nonce; ended work through gix; sweep, disk, reclaim; transcripts by offset.
8ce299175 (runner-server): starting an agent on a runner is an act (`POST /api/v3/users/<agent>/sessions`),
recorded with started_by, goal and message; notify told to resume the plugin's part 2.
76859302a (runner-server): waking. notify's githost-wake message (7b12d830) wakes an asleep
session when an author is in the agent's tree; a running session nobody takes for shows as `unheard`.
2815ab61b: the billing test that runners/1 turned red, fixed.
Tested against a fake githost and a fake claude. A real start waits on session tokens (landing 4).
The owner's first-run checks are in `notebooks/local-runner.md`.
Scoped agents (plat-retire) are about a day out, and only the session-token kind waits on them.

## Who is on what

| Who | On |
|---|---|
| runner-lead | the cross-team design, the path for this program |
| runner-local | the local runner process (`notebooks/local-runner.md`) |
| runner-server | githost's server half: runners, jobs, sessions, start, wake, session tokens (`notebooks/server.md`; plat-retire reviews the Account DO part) |

## Open with other teams

See `notebooks/design.md`, "Open questions, by owner".

## For runner-local when it resumes

- Commit identity is on main (platform, 992f5ab6/d22c1df0): a job's agent name and email are now
  always present (`<id>+<login>@noreply.<host>`). githostd already sets GIT_AUTHOR/COMMITTER from
  the job; the `@agents.invalid` fallback in api.rs can go, and the ended-work commit's author
  should use the agent's name, not its login (ended.rs).
