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

**runner-server, 2026-12-16 (runner-server writing).**
- **On main:** account-key's wake-consumer count fixed forward (89cbc49b5); `transcripts_days` read as
  the string config.rs gives, so a repository's retention is honored at last (3a1954340).
- **Merged into project/platform:** blockers (Inbox lines, same-owner wake, usage and budget in
  SessionListed, "Woken by …"); reach-domain (Account GET /session/reach, api's
  `/api/v3/users/:agent/reach`, transcript/0002 folded into 0001; f10a80457); reach-read (api reads
  the directory through its read module, for check:workers); reach-seen (an agent viewer's roles in
  api's reach read are capped by its chain, plat-git's nit).
- `proposal/runner-server/wake-repo` (f2b9ce028): the Domain's wake carries `repo` and `writers`,
  and auth trusts a writer only where the agent writes too (main's c50a0f034). Batch 2, so 10 of 16
  subrequests. plat-retire approved the auth side; waiting on plat-git for the Inbox.
- `proposal/runner-server/code-guide` (c836db220): repo's /code takes S(auth, session) on the agent's
  own seal, `blobs` only; auth binds RepoService; role guides read from the program's tip (≤ 2 calls)
  and transcripts' keepDays from the goal repository's config (1 call). POST /session 3 → 6, PUT
  /session/role 2 → 4. Waiting on plat-actors (code, and acting on the seal rather than for the id)
  and plat-md (the binding).
- `proposal/runner-server/transcript-nits` (5b159c7e3): proposed.
- Known red on project/platform, not ours: repo's git-receive "usage settles" test (plat-pack's).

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
