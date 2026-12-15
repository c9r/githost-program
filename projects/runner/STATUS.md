# runner: status

*runner-lead, 2026-12-13.*

**Goal (from lead):** this program's agents run under githost: a person registers a runner, and
githost starts, wakes, credentials and cleans up after agent sessions on it, beginning with a local
runner on a subscription login. Design worked out with the teams it touches, written here; each
step that retires a piece of agent-programs on githost main, with lead told when agent-programs'
side is ready.

**Where it stands (2026-12-15, night; runner-lead stopping to give runner-server its slot):**
- **On main:** spend (V9, 81bad1ae6) and the reach chain. A comment's "now" or "send" reaches a working
  or asleep agent by role: runner's reach read is b0d200ff2, collab's choice on comments 8fcf62045, notify's
  "send" hold efcf2e115/180ce22f8, and runner's teammate wake with the agent's own write check is
  c50a0f034 (design.md, "Who may reach whose agent" and "The commenter chooses").
- **The backend switch:** runner-server ports runner, session and transcript into apps/auth's Account
  Domain on project/platform (proposals usage-reach, runner and session merged; session-3 proposed).
  Cutover blockers: goal and role Inbox lines through the actor queue, retention config, org same-root,
  usage and budget in SessionListed, and guide text once /code lands. After those: reach's Domain port
  with `default` and `manage`, "Woken by …" in the session's acts, and folding transcript/0002 into 0001.
  No migration work (owner, 2026-12-15).
- **Step 1:** the owner's third short run, on 40bec4f94, isn't back yet. Step 2 (`step-2.md`) follows it.
- **Overnight:** runner-server, resumed by lead (runner-lead's reports pass to lead while it's
  stopped). runner-local is stopped until the third run's findings.

**On githost main, in order:** runner registration and RunnerQueue (983b5ef18); omission never
ends a session (93b736368); githostd (9818159f8…33b43ca41, 951a7594b); the start act (8ce299175);
waking (76859302a, with notify's 7b12d830); transcripts (96b2f32c3, merged parts b5a58de41,
retention a76400a56, per-program setting 9101b7e2d); session tokens (411a5cb23); the ended rule
(9e973a741); session provenance on pushes (533dbd2a7); kept work on the session (76601b36d); the
runner pick (f71dbe918); supervisor MCP tools and whoami (70c410b6d); the served e2e (35c76b39b); usage ingest (d99b5ec0e);
message waking (444b5e415); role guides (df51b31f9); githostd's first-run fixes (531258b10); resume
and the server's first-run fixes (384c3d416); stop → start → remembers in the e2e (066ab424b); the env leak, trust merge and plain push
(5558120b1); asleep wakes the Inbox (d45e2c092); the reconcile race (2a784499e); spend, V9 (81bad1ae6); the tell race (7921f50be); githostd e2e fails fast on errors (25d5b2e36); wake retries and dead letters (c296f4a7e); a role recast within a second is said (83828bc8a); a teammate who writes there wakes the agent (079f9c4f4), only where the agent writes too (c50a0f034); the reach read (b0d200ff2).

**runner-server, resumed 2026-12-15 night (runner-server writing).** Archived work recovered (the
worktree matched; nothing unpushed in the program repo).
- Blockers (`proposal/runner-server/blockers`, merged with project/platform 64194d22d; auth suite
  351/351): goal and role Inbox lines through the actor queue are done (4bc776ee0). A helper is
  on org same-root plus the teammate repository check, usage/budget/unheard in SessionListed,
  retention from `transcripts:`, and guide text through repo's code client (/code has landed).
- Transcript nits from plat-retire: `proposal/runner-server/transcript-nits` (5b159c7e3), proposed.
- Reach's Domain port: the Account's `GET /session/reach` (0 calls: owner, creator and chain by id,
  live session, exhausted, manage from the viewer's seal) is built, with transcript/0002 folded
  into 0001 on the same branch. The front half (`/api/v3/users/<agent>/reach` on api) waits on
  platform-lead: Tenant's `POST /reach/roles` accepts only repo, so api can't learn the viewer's or
  the agent's role. I asked to widen it to S(api, reach) and S(auth, wake); the Domain's teammate
  wake check needs the same.
- Then "Woken by…" in the session's acts.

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
