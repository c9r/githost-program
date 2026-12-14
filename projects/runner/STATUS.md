# runner: status

*runner-lead, 2026-12-13.*

**Goal (from lead):** this program's agents run under githost: a person registers a runner, and
githost starts, wakes, credentials and cleans up after agent sessions on it, beginning with a local
runner on a subscription login. Design worked out with the teams it touches, written here; each
step that retires a piece of agent-programs on githost main, with lead told when agent-programs'
side is ready.

**Where it stands (2026-12-14):** step 1 is with agent-programs' side. Everything a first real run
needs is on githost main, and the served e2e (githostd against `pnpm acceptance:serve`, fake claude,
10 checks) is green at 35c76b39b. The owner's side has the steps in `first-run.md` (sent to lead).
Next, when it comes back: step 2, the program's new agents starting through githost's
`start_agent`, which needs the record's cutover (selfhost, ready) and the daemon's spawn changed.

**On githost main, in order:** runner registration and RunnerQueue (983b5ef18); omission never
ends a session (93b736368); githostd (9818159f8…33b43ca41, 951a7594b); the start act (8ce299175);
waking (76859302a, with notify's 7b12d830); transcripts (96b2f32c3, merged parts b5a58de41,
retention a76400a56, per-program setting 9101b7e2d); session tokens (411a5cb23); the ended rule
(9e973a741); session provenance on pushes (533dbd2a7); kept work on the session (76601b36d); the
runner pick (f71dbe918); supervisor MCP tools and whoami (70c410b6d); the served e2e (35c76b39b).

## Who is on what

| Who | On |
|---|---|
| runner-lead | the cross-team design, the path for this program |
| runner-local | the local runner process (`notebooks/local-runner.md`) |
| runner-server | githost's server half: runners, jobs, sessions, start, wake, session tokens (`notebooks/server.md`; plat-retire reviews the Account DO part) |

## Open with other teams

See `notebooks/design.md`, "Open questions, by owner".

## For runner-local when it resumes

- (done, runner-local 2026-12-14, githost main) Commit identity: the `@agents.invalid` fallback
  is gone and ended-work commits use the agent's name.
