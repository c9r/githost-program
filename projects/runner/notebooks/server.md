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

## Landing 1: runners and their queues (2026-12-13, githost main 983b5ef18)

What's there: `POST/GET/PATCH/DELETE /api/v3/user/runners` (and `/orgs/:org/runners`, owners);
the credential `ghn_<secret><owner login>`, in a `runners` table of the owner's Account DO apart
from `tokens` (so `verify()` never finds it: a runner credential authenticates as no account);
`verifyRunner()` answers for orgs, which `verify()` refuses. RunnerQueue DO (`src/runners/`):
take (long-poll in the DO), ack, state, report; docs/api/runners.md. Tests: test/runners.test.ts
(11). Ran: tsc, runners, migrate, entry-budgets, v3, batches, api, accounts.

Two bugs the tests found, worth knowing:
- *Capacity counted queued starts.* A start enqueued opens its session as `starting`; counting
  those as busy meant two queued starts on a capacity-1 runner blocked both. Busy is now running
  sessions plus starts the runner has taken (leased) and not answered.
- *A late start ack un-stopped a session.* A stop queued behind a start moves the session to
  `stopping` at once; the start's ack then set it `running`. `stopping` now moves only to `ended`
  (a late ack notes its native id).

Not metered: `/api/runner/*` is outside the account rate meter (its credential names no account
to charge). A flood of forged `ghn_` tokens costs one Account DO call each, as forged tokens do
elsewhere; its 401s count against the caller's address on ANON_LIMITER (landing 18).

Next: the start act (sessions in the agent's Account DO, compact state, owner's list mirror). The
RunnerQueue will carry an outbox of session moves to the agent's Account DO, delivered inline on
the call that made them where it can and by its alarm otherwise, so protocol routes stay at 2.
Waking (landing 3) has notify's shape: queue `githost-wake`, binding `WAKE`, `{agent, authors ≤
4, at}`, producer on githost notify/wake. runner-lead's ask: a running session that notify says
isn't polling (dead or missing plugin) must show, as a state, not sit silent.

## A report's omission never ends a session (2026-12-13, githost main 93b736368)

runner-lead's catch: the report ended as "lost" any running or asleep session the runner left
out. An asleep session is an exited process; githostd holds no state, and if `claude agents`
doesn't list stopped sessions, its first report after a restart would have ended every asleep
agent, and a fresh start would have replaced the resume, losing its memory. Decided (with
runner-lead, told runner-local): githost is the record of what's asleep. Left out of a report, a
running session becomes asleep and an asleep one stays so; only a session reported `ended` (with
why) ends. A restarted runner rebuilds its report from `GET /api/runner`'s sessions, checked
against what it holds (folder, the harness's saved session). Test: "a runner that restarts".

## Wire agreed with runner-local for later landings (2026-12-13)

githostd is on githost main (9818159f8), speaking the protocol at 93b736368. Two endpoints it
already calls, shapes kept as it calls them:
- `POST /api/runner/sessions/<id>/token` → `{token, expires_at}`. Minted on start and wake,
  renewed under 10 min left; **a start fails without one**, so nothing runs end to end until the
  session-token landing. 409 once the session ended; 404 for a session not on this runner; valid
  through `stopping` until the stop/fresh/retire ack.
- `PUT /api/runner/sessions/<id>/transcript?offset=N[&final=1]`, raw bytes. 409 `{have: n}` on a
  wrong offset (githostd resumes from `have`); 409 with `final: true` after the final put.
- Once tokens land: an end-to-end test of the real githostd binary against wrangler dev, using
  its fake harness (crates/githostd/tests/support).

## A red I caused (2026-12-14)

Landing 1 appended account migration runners/1 after billing; `test/billing.test.ts` asserted
billing and the queue are the Account DO's *last* migrations, and went red on main (lead found it;
runner-lead landed a fix that checks order, not "last"). I'd run migrate.test but not billing.test.
For every migration added to a DO that has some: `git grep -l '<CLASS>_MIGRATIONS\|appliedMigrations'
apps/gateway/test` and run all of them (for Account: billing, migrate, retention, d1,
accounts-export). The nightly run decides releases, so a red unit test costs one.

## Landing 2: the start act and sessions (2026-12-14, githost main 8ce299175)

- `POST /api/v3/users/:agent/sessions {runner, goal?, message?}` → 201, `starting`. The session row
  (agent's Account DO, migration sessions/1) records started_by, goal, message, runner: the act.
  Stop, renew (`fresh`), wake under `…/sessions/:id/`. `GET …/sessions` → compact + newest first.
- Who: the agent's person (not for org agents), anyone in its chain, an administrator; the agent
  reads its own. Others get 404. Runner must be the agent's owner's (RunnerQueue refuses
  `wrong-owner`; the route undoes the start, so nothing is left live).
- One live: a partial unique index over starting/running/asleep. `stopping` doesn't count, so a
  renew's new session overlaps the old one stopping. The queue still refuses a plain start while
  the agent's last session on that runner is stopping (409).
- Runner → agent: RunnerQueue outbox (runner-queue/2), told inline on take/ack/state/report (≤ 2),
  else its alarm (≤ 8 a turn); `test/runners.test.ts` "the queue's outbox" holds the alarm to 8
  under the enforced budget. The agent DO tells the owner's list in its own invocation (1 call).
- Compact state: `session_state` one-row table on the agent; `agents.session_state/_since` on the
  owner (`session` on each `GET /user/agents` row). `none` with the last end time when idle.
- No account event yet for start/stop: an `account` event with a new action reaches the index and
  feed, and I didn't want to widen that path in this landing. The act is the session row; an
  event (and the agent page's Sessions tab) is design's and a later landing's.
- Subrequests: start ≤ 4 (verify, agent, queue, undo), renew ≤ 5 (+ a read of the old session's
  runner), stop ≤ 4, wake 3, list 2.
- Ran: tsc (src, test), sessions (4), runners (13), billing, migrate, retention, accounts-export,
  agents-cap, entry-budgets, v3 (80 together), lint and fmt. Rebased over kinds/1 (account
  migrations: sessions/1 after kinds/1).

Open: a retire job when an agent retires (the retire flow doesn't call the runner yet); scoped
agents' `owner/name` logins will need the `:agent` route segment widened.

## Landing 3: waking (2026-12-14, githost main 76859302a)

- Consumer of notify's `githost-wake` (`src/runners/wake-consumer.ts`; message `{agent, authors ≤
  4, at}`). The agent's Account DO judges (`wakeCheck`): live session running or asleep; V7's rule:
  some author (not the agent itself) is in its chain, is its person (not for org agents), or is an
  agent it made (its own `children` list, no call). Otherwise the first unjudged author's Account
  DO is asked once for its chain (an agent further below names the agent in it), then judged again
  with it trusted. Empty authors (an account notice) don't wake.
- Asleep → a `wake` job; the queue reuses a wake already waiting for that session, so many
  deliveries wake it once.
- Running → `unheard` (runner-lead's ask, b): notify only says this when nothing has taken for a
  minute, so the plugin died or never loaded. `sessions.unheard_at` (sessions/2); compact state
  `unheard` until the session next moves (sleeps, wakes, stops). Never woken. Doesn't clear when
  the plugin starts taking again by itself: notify doesn't tell us of takes. If that matters,
  notify could send `{agent, took}` on the same queue; not asked for yet.
- 4 calls a message worst case, batch 3 (`WAKE_BATCH`); audited in `test/wake-consumer.test.ts`
  under the counting Env (exactly 12 for a full worst-case batch). Since c296f4a7e, a failed
  wake is retried after 2, 10, then 30 s and then dead-lettered to githost-dead, which logs it.
- A mistake caught before landing: I'd written my tests to `test/wake.test.ts`, which was notify's
  producer test; the Write replaced it. Restored from main, mine moved to `wake-consumer.test.ts`.
  Look before writing a test file name that might exist.

## What I run before every landing (2026-12-14, after two reds of mine on main)

1. Preflight scans: `checkSources()` and `checkPaths()` (scripts/sources.ts, paths.ts), seconds.
2. `pnpm typecheck` (all packages, test projects included), `pnpm fmt:check`, `pnpm lint`.
3. The unit tests my change reaches: my own, plus every test that reads what I touched: for a
   DO migration, `git grep -l '<CLASS>_MIGRATIONS\|appliedMigrations' apps/gateway/test`; for a
   queue or its config, batches/queue-names/queue-budget/shards; entry-budgets for a DO class or
   RPC method; v3 for routes.
4. After the rebase onto main: 2 again, and the tests if the commits rebased over touch the same
   files. Find those commits with `git diff --stat <old merge-base> origin/main -- apps/gateway`,
   taken *before* rebasing. Once rebased, HEAD~1 is origin/main and that diff is always empty.
   I made that mistake once (below). Served suites (api, web, battery) only when the change alters an existing route's
   answer or git; additive fields I check by reading the suite's assertions.

## Landings 4–6: a session's goal, heard again, transcripts (2026-12-14, runner-server)

- **A session's goal** (githost main 21f365b8b), notify-plugin's ask.
  - `PATCH /api/v3/users/:agent/sessions/:id {goal, message?}`: the same callers as start, and
    only on a live session. It records `goal_set_at` and `goal_set_by` (account migration
    sessions/3; NULL reads as started_at and started_by).
  - An asleep session gets a wake job, and the answer says `waking`. A running one gets no job:
    the plugin re-reads its session.
  - plat-md's commit identity (992f5ab6e) then made `JobAgent` need name and email. My PATCH's
    wake still built `{login}`, so main was red until d22c1df02, which someone else landed before
    I found it. My post-rebase check had compared HEAD~1 with origin/main *after* rebasing, so it
    could never see the commit I rebased over. Step 4 above is fixed.
- **Heard again** (cfd5dfaca), notify-lead's ask.
  - `{agent, took: true}` on githost-wake clears the live session's `unheard_at`, one call, and
    the owner's list hears only if the mark was up.
  - notify's producer landed at 02cf6a68f: once per wake, on the first take.
- **Transcripts** (96b2f32c3), runner-lead's ask, on product's terms in issues/transcripts.md.
  - **Write.** `PUT /api/runner/sessions/:id/transcript?offset=N[&final=1]`, as githostd's
    uploader already sends it. The calls are verifyRunner, `RunnerQueue.sessionAgent`, the agent's
    `transcriptCheck`, an R2 put, then `transcriptAppend`: 5. Check before put, because the key
    is by offset: putting first could overwrite a recorded part with a different length.
    `transcriptAppend` checks again, so of two racing appends one wins. A read slices to the
    recorded length.
  - **Storage.** Account aspect `transcripts/1`: transcripts(session, bytes, parts, final_at),
    transcript_parts(session, start, length), transcript_gone(key). The R2 key is
    `transcripts/<agent lower>/<session>/<start, 16 digits>` in PACKS.
  - **Limits.** 4 MiB a piece, 512 MiB and 20,000 parts a transcript. Open while live and for a
    day after the session ends, then 409 `{final: true}`, as for a closed one.
  - **Read.** `GET /api/v3/users/:agent/sessions/:id/transcript?offset=N`. A page is ≤ 8 parts,
    each an R2 range get, streamed through a FixedLengthStream, with `Link: rel=next` and
    `X-Githost-Transcript-Bytes`/`-Complete`. It's the CI live-log pattern: ≤ 10 subrequests.
  - **Retention.** When a start prunes ended sessions past KEEP_SESSIONS, their parts' keys move
    to transcript_gone (10 sessions a start). A "transcripts" retention pass on the Account
    alarm deletes ≤ 1,000 a turn in one batched R2 delete, so the Account alarm is ≤ 27 of 32.
  - **Not done.** The run page that tails it and links acts to lines. That's UI, and it's the
    issue's "done when". Also not done: deleting an account's transcripts when the account
    itself is deleted, and compacting parts into one object.

Next: session tokens, once scoped agents land (plat-retire: within hours of 2026-12-14 01:00, if
its gate is green; build against proposal/plat-retire/scoped-agents meanwhile; keep token parsing
in tokens.ts for phase 2's id-addressing).

## Landings 7–8: sessions say more; transcripts that last (2026-12-14, runner-server)

- **bb47aa6a9.** Account migration sessions/4.
  - `goal_version`: 0 at start, +1 each PATCH, because goal_set_at is in whole seconds.
  - `ended_by`: who stopped or renewed the session, set on the move to stopping.
  - A renew that leaves out `goal` keeps the old one; null clears it. Before this, a renew
    started with no goal, contrary to renew.md (runner-ui found it).
- **b5a58de41.** The part-count wall, decided on the server, because the cadence belongs to the
  live tail and the size to storage (runner-lead).
  - **Merging.** `transcripts.run` counts the small parts (< 512 KiB) that end the transcript in
    a row. At 16, an Account alarm work item folds the run's first 8 into one object: ≤ 8 gets
    and 1 put, inside the paged-work ≤ 12. A merged part has its own key,
    `<start16>-<end16>`, so it never overwrites an append's. The parts' keys go to
    transcript_gone with `after` = now + 5 min, so a read that listed them still finds them.
    If the transcript changed during the merge (parts dropped or pruned), the merged object goes
    instead. If a part is missing from R2, the run is reset, not looped on.
  - **The bound.** Parts ≈ bytes / 512 KiB + isolated smalls + a < 16 tail, whatever the
    cadence. MAX_PARTS stays only as a guard.
  - **Past 512 MiB.** The oldest parts go (≤ 64 per append), `kept_from` moves, and reads say
    `X-Githost-Transcript-Start`. Offsets and `have` are still every byte ever appended.
  - tests/api/budget.ts: the PATCH session ceiling is 3 (an asleep wake). notify-core's
    goal-line deliver will take it to 4.
- A stale vitest cache (node_modules/.vitest-cache) made every suite fail with "Module not
  found …/views/for-you.html" after main added generated views. The fix: build the views
  (scripts/build.ts buildView) and remove the caches.

## Landings 9–12: session tokens, retire on the runner, the ended rule (2026-12-14, runner-server)

- **Session tokens** (411a5cb23, reviewed by plat-retire).
  - Kind "a", `gha_`, an hour (SESSION_TOKEN_MS).
  - Minted by `POST /api/runner/sessions/:id/token`, 3 subrequests. It answers `expires_at` in
    **unix seconds**, because githostd's `Token.expires_at` is an i64 compared with `now()` in
    seconds.
  - The hashes are in `session_tokens` (sessions/5), not plat's `tokens` table. `verify()` falls
    back to them when no tokens row matches: tokenId `session:<id>` (the rate bucket),
    `token: null`, `session`.
  - Valid while the session isn't ended, so stopping still verifies for the push home.
  - `actor.session` carries it into authorize, and `GET /api/me` shows it.
  - A session token may not create or rotate tokens (403), which would outlive it. It may create
    agents: deliberate, and documented so nobody "fixes" it.
- **Retire on the runner, repos and by** (4472cd81a).
  - Account.retire returns `runnerJob`: the newest session, a live one moved to stopping with
    ended_by. The route enqueues `retire`, so the retire ceiling is 5 → 6.
  - The queue accepts a retire on an ended session, which still deletes the folder. Limit: the
    queue keeps ended sessions only 30 days, so an agent idle longer than that leaves its folder
    until the report's folders show it (follow-up).
  - A retired agent's session token verifies while that session is stopping, because retire
    revokes the account and the runner must still push home.
  - Jobs carry `by` and `repos` (≤ 10 `owner/name`, default the goal's, as `{url:
    origin/<repo>.git}`). There's no readability check: up to 10 Repo DO calls would break the
    budget, and githostd's clone with the session token fails visibly.
  - `kept` entries may be `{repo, result, notes}`. They aren't on the session record yet: that
    needs an outbox column (follow-up).
- **Last hour** (a6e05f70e, plat-retire's catch). A revoked account mints and verifies session
  tokens only if it was retired < 1 h ago and the session is stopping. Otherwise a runner that
  never acks a retire could mint forever.
- **The ended rule** (9e973a741, plat-retire reviewed it; a fine-grained token's own refs still narrow ended/, at their ask). can.ts `endedRefusal`
  runs beside the ref scope for Bots under refs/heads/ended/: own login, a
  `\d{8}T\d{4}(\d{2})?Z` time, `opts.create` only, protection after. pushCheck passes `create:
  old === ZERO_ID`.
- A mistake caught before landing: `git reset --soft` left the WIP staged, so a later
  `git add <files> && commit` swept it in. Check `git show --stat` before pushing.

## Landing 13: transcript retention (2026-12-14, runner-server, githost main a76400a56)

- 90 days after a session ends (`transcripts.keep_days`, NULL → TRANSCRIPT_DAYS), the
  "transcripts-age" pass drops ≤ 10 transcripts a turn to the gone list. That's local SQL only;
  the gone pass then makes one batched R2 delete. `sessionMoved` to ended calls retainBy for the
  expiry time.
- Listed sessions carry `transcript: {bytes, start, complete}` or null. `start > 0`: the oldest
  bytes were dropped past 512 MiB (runner-lead asked that the record say so).
- Open: where `transcripts_days` and `transcripts: off` come from. I proposed the goal repo's
  `.githost/config` at start; asked runner-lead.
- The served plugin check (tests/api/plugin.ts) was red from bb47aa6a until notify-core fixed it.
  The plugin labels goals by goal_version. **Standard, amended:** when a change adds or alters a
  field the plugin or MCP reads (sessions, goals, tokens, /api/me), run tests/api plugin and mcp
  before landing.
- Still open from earlier: `kept` on the session record (an outbox column); retiring an agent whose
  last session left the queue's 30-day memory; an IP limit on /api/runner 401s; `session` on
  events (runner-ui's acts-by-session), which `actor.session` makes easy.

## Landing 14: a program's transcripts (2026-12-14, runner-server, githost main 9101b7e2d)

- Start with a goal → `repoStub(goal.repo).transcriptsConfig()` reads record_summary.config (the
  parsed .githost/config, as the last record compute stored it), +1 call, so start's ceiling is 5.
- `keep_days` on the transcript row is set at start (`begin`): 0 means off. `check()` refuses
  "closed", so uploads get 409 `{final:true}` and the job carries `transcripts: false`. A renew
  that inherits its goal copies the renewed session's keep_days.
- runner-lead decided the goal repo is where a program says it; no goal means the defaults; the
  runner's own setting may be stricter.

## Landings 15–17: acts by session, kept, forgotten sessions (2026-12-14, runner-server)

- **533dbd2a7.** git.ts receive-pack: with no `-o session=` and `auth.actor.session` set, the
  provenance session is `githostSessionUrl(origin, agent, id)` = `<origin>/agents/<agent>/
  sessions/<id>`, which is runner-ui's run page.
  - Caution: git.ts builds `{repo, ...auth.actor, session}`, and the local provenance `session`
    (url | null) deliberately overrides `actor.session` (the id) there.
  - No unit test can push real git; I asked runner-local's served e2e to assert the commit's
    provenance.
- **76601b36d.** The ack's `kept` rides the ending move: moveSession's `kept`, then the outbox
  `kept` column (runner-queue/3), then sessionMoved, then sessions.kept (sessions/6), then the
  session JSON's `kept`.
- **4ec39dc38.** A retire for a session the queue no longer knows re-notes it ended ("forgotten")
  and queues the job.
- Left: nothing on the server list; the IP limit is landing 18.

## Landing 18: bad runner credentials charge the address (2026-12-14, runner-server, githost main b12fa44dd)

A `ghn_` that doesn't verify counts against `cf-connecting-ip` on ANON_LIMITER (60/min, shared with
anonymous requests), via the now-exported `limitIp`. Past it, 429 rather than 401. A good credential
never touches the limiter, so a working runner costs nothing extra. Tested in runners.test.ts.

## Supervising over MCP (2026-12-14, runner-server)

runner-lead asked for the supervisor's side on githost's MCP, which step 2 (new agents start on
githost) depends on. The shape, agreed with runner-lead, platform-lead (whoami is ours) and
notify-lead (messaging stays notify's: a message is a delivery line, reason `message`):

- **Runner pick** (landing 19, githost main f71dbe918): `runner` is optional on POST …/sessions.
  The pick is an online runner (called within 3 min; `last_used_at` is touched once a minute and
  takes long-poll ≤50 s) with room, most room first. Otherwise it's the most recently seen runner,
  offline or full: its queue already waits for capacity, so a start during a laptop's restart
  still lands (runner-lead's call). 422 only with no runner at all. The owner's `agents` list
  keeps each live session's runner (sessions/7, `session_runner`), so the count is one read in
  the owner's Account, called from the agent's startSession: the route's subrequests are
  unchanged. Agents whose state last moved before sessions/7 count only after their next move.
- **An agent's list of the agents it made** (landing 20, 55b15eee3) is read from the owner's list
  (sessions/8 indexes it by `lower(creator_login)`), not the D1 registry, so it carries each
  report's compact state at the same one call.
- **The tools** (src/mcp/supervise.ts): start_agent (create with grant, then start: 11), agents
  (3), agent (2), set_goal (6), stop_agent (6), renew_agent (8), retire_agent (6), transcript (12).
  Each reads the live session with GET …/sessions?per_page=1, then acts. The transcript route
  gained `limit`; the tool reads 40,000 bytes cut to whole lines (`next`, `more`). Plan gained
  `raw` so a tool can read a non-JSON body. Tested in-process in test/supervise.test.ts, costs
  included. The served tool list and writes are in tests/api/mcp.ts.
- **whoami** (src/mcp/tools.ts): /api/me (an agent's now has owner {login,id,type}, creator
  {login,id} and chain [{login,id,type}] from the verify, free) → newest session (brief = the
  starter's `message`) → the goal's conversation (title, state, project) → the project's record
  status line: ≤13. plat-retire reviewed it and asked for ids beside logins (phase 2 makes names
  reusable) and an unknown owner type left null.
- Left out: `fund` (V9). Persons' OAuth connector doesn't list these tools yet; its list is the
  mcp.md note's and would be a separate call.

## Usage, as reported (2026-12-14, runner-server, githost main d99b5ec0e)

notify-plugin and I agreed the body: `{turns: [{turn, state: working|idle, at, usage: [{model,
requests, input_tokens, output_tokens, cache_creation_input_tokens, cache_read_input_tokens}]}]}`,
≤20 turns, ≤8 models a turn, by MCP `report_usage` (or `POST …/sessions/<id>/usage`), as the agent
itself, a session token only for its own session. Deduped by the plugin's turn id, not a sequence
number (notify-lead: a sequence breaks when the plugin restarts); the newest 64 per session are
kept. Activity is the state of the latest turn by `at`. usage/1 keeps sums per session and per
agent (kept when old sessions go) and the owner's list copy. Verify, agent, owner's list: 3.

## Waking on a message from the same root (2026-12-14, runner-server, githost main 444b5e415)

notify's wake message carries `reasons`. With `message` among them, an author under the same root
(the same owner, or the owner itself) may wake the agent, not only one inside its tree
(runner-lead's rule; messaging is notify's and is already limited to the root).

## Spend (V9) (2026-12-14, runner-server)

runner-lead approved the shape ("go"), with: the check after the turn; the budget on the agent, so
a renew keeps it; **only retire returns budget** (stop is a pause, and a stopped agent keeps its
budget and memory); plat-retire reviews `budget_usd` on the grant; design-head's runner-ui gets the
ledger shape when it lands. Managed's billing is separate.

- **Prices** (src/runners/prices.ts): Anthropic's list prices per MTok, from the claude-api
  skill's table (cached 2026-11-03), longest id first; a platform prefix (`us.anthropic.`), a date
  (`-20251001`/`@…`) or `[1m]` after the id still matches; anything else is unknown and priced at
  the dearest known ($10/$50), named in `unpriced_models`, so a budget never under-counts. Cache
  writes at 1.25× input (the 5-minute TTL), since the plugin's report doesn't split TTLs. Integer
  micro-dollars throughout, rounded up per model per report.
- **State** (budget/1, src/runners/budget-sql.ts), on the agent's own Account: budget (null:
  unlimited), spent, allotted, unpriced, exhausted_at; headroom = budget − spent − allotted. A
  ledger row at every change (set, spend, allot, release, fund, return, returned) with the state
  after it, newest 500 kept. The owner's `agents` row holds a JSON copy (`budget` column) so lists
  read it free.
- **Narrowing:** `grant.budget_usd` at POST /user/agents. A person's agents may have one or not; an
  agent with a budget must give one (422 naming its headroom) and it's allotted on the creator
  first (1 call), released if the make fails (1 more): the route's ceiling went 6 → 8, start_agent
  11 → 13. budget_usd isn't stored in grant_json: it doesn't authorize anything.
- **The check** sits in Account.sessionUsage after recording, in the same transaction. The answer
  has `exhausted` and `budget`; report_usage's text says to stop and wait. The turn that crosses
  sends the creator (chain[0]) one delivery, reason `budget` (events/budget.ts): to an agent, a
  Session subject (url `/agents/<agent>#budget`, so its slot never collides with the goal's), which
  settles on facet `budget` and wakes an asleep supervisor (the author is its report, inside its
  tree); to a person, an account notice, which their inbox lists. usage's ceiling 3 → 4.
- **Fund:** POST /users/<agent>/budget {amount_usd}, by whoever may retire it; an agent funds only
  the agents it made (a grandchild's budget would otherwise come back to the wrong creator on
  retire), never itself. Allotted from a funder agent first, released if refused: ≤ 6. One
  exhausted gets a `budget` line ("funded by …"), so its session goes on with its memory, and an
  asleep one wakes. A person funding an agent without a budget gives it one: spent + allotted +
  amount.
- **Retire:** the retire alarm's first page writes the agent's `return` row and calls its creator
  (an agent with the child budgeted) once: the creator's allotted drops by the child's budget and
  gains the child's own allotments (its reports move up holding them), and the child's spend
  becomes the creator's spent. Both rows are written once (a retried alarm finds them).
- **MCP:** `budget` (2: state and ledger, 20 a page), `fund` (6); start_agent's grant takes
  budget_usd; agents, agent and whoami show `budget` (no extra calls: the sessions list and the
  owner's list carry it).
- Tested in test/supervise.test.ts ("budgets: …", in-process, costs included) and
  test/prices.test.ts.
- Not done: a person's OAuth connector doesn't list fund (V10a, product's call); a budget can't be
  lowered (fund only adds); the spend check doesn't stop the runner, it tells the session, which
  the plugin and the agent honor.

## Roles (2026-12-14, runner-server, githost main df51b31f9)

A session may start with a `role`. githost reads its guide from the program's repository
(`program`, else the goal's) at the tip, and pins it to that commit. The guide is the role file
(`<roles>/<role>.md`, folder from `.githost/config` `roles:`), then githost's own platform
section (src/runners/platform-guide.ts, versioned with githost), then CLAUDE.md with its `@`
imports, one level deep and at most four. It's capped at 64 KB and cut on a line with a note.
readGuide makes at most 6 subrequests: authorize, Repo.guideAt, one `blobs` call for role and
CLAUDE.md, and one for the imports. The text is kept in sessions/9 `session_guides` while the
session lives and cleared when it ends. A renew reads the role again. `PATCH … {role}` sets it
anew and the agent hears it as one goal-reason line. The platform section was reviewed by
runner-lead and notify-lead (10 points, all applied).

## Resume, server half (V8a) (2026-12-14, runner-server, githost main 6fdd8c603)

A stopped agent started again resumes with its memory. The rule is in Account.startSession. If
the agent's newest session ended `stopped` with a `native_id`, and the start names that runner or
none, the new session `resumes` it on that runner and skips the pick. Anything else (failed,
renewed, retired, no native id, another runner named, `fresh: true`) is a plain start. The job is
`resume` {session, resumes, native_id, …}. It counts as a start for the capacity wait and the
one-at-a-time order. githostd's ack adds `resumed` and `why` (≤500). On a false `resumed`, the
session records `fresh_why`, and the start's running move goes out with why `fresh: <why>`.
sessions/10 adds three columns. POST sessions' ceiling is unchanged (11): the decision reads
only rows the Account already has. runner-local's half is on main at c1c66d726. The whys it
sends: "its folder was reclaimed", "no conversation <id> in its folder", "claude couldn't
resume it: …". The transcript starts at the resume. Folders are reclaimed only under low disk,
so resume is the common case. The vitest is in test/supervise.test.ts "resume". The served
"remembers" check is runner-local's, now that this half is on main.

## Fixes from the owner's first run (2026-12-14, runner-server, githost main 384c3d416)

The run is written up in notes/runner-first-run.md on owner-side/convergence.

- **Provenance URL.** A bare session id was recorded on commits made through MCP `commit_files`.
  REST and MCP writes hand the Repo `auth.actor`, whose `session` is the session token's bare id.
  Only git.ts's receive path turned it into a URL. Now the Repo converts it in one place,
  provenance/store.ts `actorSession`. A session with no "://" becomes
  `<PUBLIC_ORIGIN>/agents/<agent>/sessions/<id>`, and with no PUBLIC_ORIGIN nothing is recorded.
  scripts/serve.ts sets PUBLIC_ORIGIN, and the vitest pool doesn't.
- **Transcript completeness.** `X-Githost-Transcript-Complete` was true only on the last page.
  It's now the transcript's: true once closed, on every page. `Link` says whether pages remain,
  and the web view marks complete only on its last page.
- **Questions at the terminal.** Both turns ended on a question. The platform guide now opens
  with: nobody is at your terminal, so ask through githost (a comment, a decision, `send`) and
  end your turn.
- **Left to others.** The wakeDue recheck went to notify, per runner-lead, and the pull request
  tools to collab.

**Gate notes.** With GITHOST_SERVE_SLOTS=0 and every suite at once, serve (no ready line in
10 min), ui (aria-busy after 30 s) and an oauth browser check timed out from load. All three
passed rerun with GATE_JOBS=2. GATE_JOBS=4 is a reasonable default here.

## Landed after the first run (2026-12-14, runner-server)

- **Asleep tells the Inbox** (d45e2c092, with notify-core's served test). Account.sessionMoved,
  on a move to asleep, calls Inbox.asleep(): the dead take ends, leases free, and a wake is
  judged at once.
- **Reconcile race** (2a784499e). A report older than a wake's lease no longer moves the
  session back to asleep: a session with a job in flight waits for the job's answer. Found by
  runner-local's served e2e.
- **V9, spend** (81bad1ae6). Budgets narrow down the tree: reserved at start, moved by fund,
  returned at retire, a ledger row at each change, and an exhausted session told so with its
  supervisor delivered. It landed on the old Account class as the agreed exception. Port note
  for plat-retire: v9-port.md.
- **Tells run one pass at a time** (7921f50be). Two concurrent tell() passes could send an
  older move after a newer one. The safety patch makes them serial. plat-md's RunnerQueue
  Domain closes it by design: only the drain tells, and the Account checks seq. Awaits note
  for plat-md: runner-queue-awaits.md.

From here, new server-side runner work goes into the new Domains (lead, 2026-12-14):
RunnerQueue with plat-md, and Account's session, usage and budget aspects with plat-retire.

**Machine notes.** "cloudflare:test-internal not found" or "apps/build/wire.wasm not found"
in gateway vitest means stale caches or a full disk. Delete node_modules/.vitest-cache at the
root and apps/gateway/node_modules/.vite, run one small file to warm the cache, then the
rest. "os error 49" means the machine is out of loopback ports. Run one serve at a time, with
--maxWorkers=2.

## Against Cloudflare's current guidance (2026-12-14, runner-server)

Read from developers.cloudflare.com on 2026-12-14: DO limits, lifecycle, alarms, SQLite storage,
invoking methods, Queues batching and retries, Workers limits, TypeScript. Owner's rule: follow
Cloudflare's current practice, and record a reason where we depart.

- **The long-poll take** (RunnerQueue.take, up to 50 s; Inbox's take_delivery likewise). It's
  allowed: a DO request has "no hard limit while the caller stays connected", waiting on a timer
  isn't CPU, and a pending timer keeps the object from eviction for up to 15 minutes.
  - **Cost:** the pending timer also keeps it from hibernating. Duration is billed on 128 MB
    for the whole hold, so a runner that always holds a take is about 0.128 GB × 86,400 s ≈
    11,000 GB-s a day, or about 330,000 GB-s a month. The Paid plan includes 400,000, and past
    that it's $12.50 per million: roughly $4 a month per always-connected runner, and the same
    again per agent with a plugin holding take_delivery.
  - **Departure, kept for now:** Cloudflare's hibernatable path is WebSockets with the
    Hibernation API, which a held HTTP request can't use. We keep long-polling because githostd
    and the plugin are plain HTTP clients and the wire is the acceptance-facing shape.
  - **Revisit** if runners or agents number in the hundreds: a hibernating WebSocket take, or a
    shorter hold, cuts the duration to near zero.
  - A runtime update gives in-flight requests 30 s, so a take can be cut. githostd takes again,
    and nothing is lost, since a job is leased only when it's handed out.
- **Alarms:** one per object, at least once, and a throwing `alarm()` is retried 6 times from 2 s.
  RunnerQueue's alarm doesn't throw. tell() catches the Account call's failure and re-arms in
  5 s, which is what Cloudflare recommends ("catch exceptions and reschedule"). Nothing to change.
- **SQL cursors** are consumed before any await: `untold` calls toArray before tell's first
  Account call, and so does every *-sql.ts read I checked. Nothing to change.
- **RPC vs fetch:** Cloudflare says new projects "should prefer to invoke RPC methods" on a DO.
  The old classes do. The new Domains route through `fetch` with typed clients (the owner's
  backend skills): a departure, and carrier.md (project/platform) gives the reason: one
  claims-checked edge per Domain, errors as HTTP, and a route tree that can be read and budgeted.
- **The githost-wake consumer** follows the batch API as documented: each message is acked or
  retried on its own (`m.ack()` / `m.retry()`), so one failure doesn't redeliver the batch
  (max_batch_size 3, max_batch_timeout 0, max_retries 3).
  - **Closed (githost main c296f4a7e):** there was no dead-letter queue, and retries carried no
    delay. Now `retry({delaySeconds: wakeRetryDelay(attempts)})` waits 2, 10, then 30 s: short,
    since an agent is waiting. Past max_retries a wake goes to githost-dead, where dead.ts logs
    `wake <agent>` and makes no calls. It isn't re-sent from there, because notify's producer
    already re-wakes with backoff while nothing takes. Checked against Cloudflare's Queues docs
    through the cloudflare-docs server: `delaySeconds` must be a positive integer, and a
    per-message retry delay overrides the consumer's `retry_delay`.
- **Types:** Cloudflare recommends `wrangler types` (generated, ambient) for applications. The
  owner's rule is explicit imports from @cloudflare/workers-types, since ambient types are an
  anti-pattern here. The runner files import theirs explicitly: platform's b20d25b79 did it for the whole gateway,
  so my branch's same change came out empty on rebase.
  The gateway's tsconfig still lists the package in `types`, so the ambient globals remain until
  platform removes them.

## Role recast within a second (2026-12-14, runner-server, githost main 83828bc8a)

architect's workaround sweep found the bug. The plugin says a role once, keyed by
`githost role <id>@<set_at>:<role>`, and set_at went out in whole seconds, so a recast within a
second of the last was never said. tests/api/plugin.ts slept 1.1 s to hide it.
- The owner's rule (via lead) allows no new column in the old Account, so there's no role_version
  like goal_version. It needed none: `session_guides.set_at` was already stored in ms.
- Now the upsert writes `MAX(now, last + 1)`, so each recast is strictly later. `guideOut` prints
  a recast's set_at with milliseconds. A role set at the start prints `iso(started_at)`, which
  equals the session's `started_at`; that's the plugin's test for "came with the start, say
  nothing" (register.ts `g.setAt === s.startedAt`). So nothing changed in the plugin.
- A clear and then a set within the same ms could repeat a key, because clearGuide deletes the
  row. Two Account RPC round trips can't fit in one ms, so I left it.
- The suite recasts twice in a second and checks both are said. The 1.1 s sleep is gone. In the
  same pass I took notify-lead's fix for plugin.ts:488 (f02f519f2): it repeats the asleep report
  until the take ends, instead of sleeping 500 ms. A pending-promise assert would only show that
  the client hadn't been answered, not that the Inbox had parked the take.

## Porting into the Account Domain (2026-12-15, runner-server)

plat-retire handed runner's aspects of the new Account Domain (apps/auth, on githost's
`project/platform` until the switch) to runner-server: budget, usage, runner, session and
transcript, then reach's Account half. Each is on its own stacked proposal branch, delegated to a
fresh-context agent with a full brief and reviewed here; plat-retire reviews the auth side and
platform-lead merges.
- **usage-reach** (budget and usage), at 7367336a8. plat-retire's review found two real bugs on a child's return, both fixed:
  - the return's once-only marker was a ledger row the 500-row keep could trim;
  - it subtracted the child's whole budget, funds from elsewhere included.

- **runner**, at 7accd33a6: the Runner rows hashed like tokens, RunnerPlacement, verify minting
  through credential-ops `sealRunner` (the only runner mint), and pick.
- **session** (with transcript): in progress, stacked on runner. It also makes usage's session
  check real, and prunes usage rows with session retention.
- **Wake consumer `writers`** landed on main (079f9c4f4): a teammate wakes, one Account call.

### Cutover blockers for the session port (2026-12-15, runner-server; runner-lead's ruling)

Everything main does today must still work when the Account switches to apps/auth. These are
behaviors main has that the port (proposal/runner-server/session) doesn't have yet. Each must land
before plat-retire's switch:
1. **A role's guide text.** A role is recorded with empty text and commit, which breaks V11's
   reload after compaction. It will be read through repo's codeClient (`POST /code/:action`,
   plat-pack/30) under a claim purpose once that lands in project/platform.
2. **Goal and role lines to the Inbox.** A goal set on a sleeping agent used to reach its Inbox
   and could wake it. The plan: the agent's actor queue sends the line after the request, as
   `session/listed` does, so the route's count doesn't change.
3. **Transcript part merging.** Without it, a 30 s appender reaches the 20,000-part cap in about a
   week. Past the cap an append is a clear refusal, never a loss. Merging is in progress, first
   on the list.
4. **Transcript retention from the goal repo's `transcripts:` config.** Today everything keeps
   90 days.
5. **Same-root wake trust for org-owned agents.** The port uses chain roots and owner membership
   only.
6. **The owner's list of agents.** SessionListed carries session state; usage (tokens, activity),
   unheard and budget must join it, through the same queued push.

Fixed: plat-retire's blocker, where a session's `a` token could mint a lasting personal token
(44050d636, requireNotSession).

## The reach read (2026-12-15, runner-server, githost main b0d200ff2)

`GET /api/v3/users/<agent>/reach?repo=` on the gateway (runners/reach-routes.ts), for reach-ui's
comment box. The viewer and the agent are judged on `?repo=`, where the comment is (runner-lead's
correction); the goal's repository only gives the title, and a goal elsewhere isn't named.
`judge()` is pure and unit-tested; state order is exhausted > stopped > asleep > elsewhere > working.

- The agent's own role comes from `authorizeAs`, which needs the agent's **id** as well as its login:
  with `id: null` it judges the agent anonymous, and no teammate could ever reach it now. The route
  test caught it; `reachOf()` returns the id.
- Subrequests: ceiling 7 (tests/api/budget.ts); the worst case (a writer viewer, the goal here)
  measured 6 with authentication, pinned exactly in apps/gateway/test/reach.test.ts.
- Landing it also fixed main's account-key by-login count for tenant.ts (3 → 4, from a team
  mention's org read in 39f004ba9).
- Still to do: the Domain's version (an Account read with 0 subrequests, and api's route).

No migration work (the owner, 2026-12-15, via runner-lead): githost.ai is redeployed fresh at the
switch, so nothing upgrades gateway data into the Domain. The cutover blockers are behavior parity
and stand. transcript/0002-merge folds into the Domain's 0001 with my next landing there.

## Reach and the wake on the Domain (2026-12-15 night, runner-server)

- **Reach** (`proposal/runner-server/reach-domain`, 881f8a235, plat-git approved the Tenant side).
  It has three parts:
  - auth's `GET /session/reach` (0 calls; it judges `manage` from the seal);
  - api's `/api/v3/users/:agent/reach` (CALLER_CALLS + 5);
  - Tenant's `POST /reach/roles`, which now accepts S(api, reach) and shows the viewer only what
    GitHub's collaborator-permission rule allows (their own role where they read, anyone's where
    they write).

  `/reach/roles` ignores chains and grants. So api takes the agent's role as the lowest over the
  agent and its chain, and doesn't apply its grant (a hint; the wake check enforces).
  **Open (plat-git's nit):** an agent viewer whose grant narrows it to read still counts as a
  writer in `rolesSeen`. Judge the viewer by `ReachOps.role` with the seal's chain and home first.
  That's next, in a small proposal of its own.
- **Wake trust:** `GET /reach/role` accepts S(auth, wake), but only for the agent the claim acts
  for. The Domain's wake message is gaining `repo` (`proposal/runner-server/wake-repo`, a helper),
  so auth trusts a writer only where the agent writes too, as main's c50a0f034 does.
- **/code for auth** (platform-lead): S(auth, session) in CODE_READ, scoped to the agent's goal and
  program repositories, and RepoService bound in auth. That serves guide text and `transcripts:`
  retention (a helper, on blockers).

**A kept local state predates edited schemas** (plat-retire, 2026-12-15). The Domain's aspects
edit their 0001 .sql in place, since nothing is deployed. A persisted local Durable Object state
(a serve state dir kept across runs) still has the old tables, so "no such column" there means
the state is stale. Clear it; nothing migrates it.

## How those settled (2026-12-16, runner-server)

- **The viewer's grant, settled differently from the note above.** `rolesSeen` now takes an agent
  viewer's role as the lowest over it and its chain (up to MAX_CHAIN), on the same rankOn scale
  as GET /reach/role and can(). The grant stays out: it narrows refs and paths, never the role, and
  reading it would cost a Tenant → Tenant call on a route that makes none. plat-git approved; merged.
- **The wake batch is 2, not 3.** At worst the consumer makes 5 calls a message (check, Tenant role,
  tree, check, enqueue). 3 × 5 = 15 of auth's 16 left no room, so the batch is 2 (10 of 16).
  Wakes are few, and the queue runs more consumers if they back up.
- **auth reads files on the agent's own seal, not for its id.** CODE_READ's auth `session` claim
  must act *on* an agent's principal seal (CredentialOps.sealAgent: its owner, chain and grant
  version), and only for `blobs`. That way repo's can() judges the read exactly as it would the
  agent's own, so auth reads nothing the agent couldn't. Scoping it to "the goal's and the
  program's repositories" would need auth's record, which repo can't see. The claims are
  route-table data in code-table.ts, so config doesn't reach code.ts (check:workers).
- **transcripts_days never worked on main.** config.rs gives every value as a string, and the
  gateway only accepted a number, so every transcript was kept 90 days. The test planted a number,
  which the parser never produces. Fixed on main (3a1954340) and in the Domain's port.
- **Front imports of the directory:** a front reads it through `@githost/directory/read` only (it
  re-exports `batch` and `Query`); `d1` is the writers' (auth and repo). check:workers enforces it.
