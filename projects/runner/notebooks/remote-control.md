# Remote Control for agents

## The owner's priority (2026-12-17 03:00Z, via c9r): the lead under Remote Control, in its container

*runner-cloud.* The owner wants to talk to the lead directly from the Claude app (claude.ai/code), then to any agent
they choose. This overrides product-head's earlier "no Remote Control in containers" (below) for agents the owner opts
in. The owner has authorized their full Claude login as a secret of their own deployment, for their own runners.

**Why it needs a full login in the container.** Remote Control refuses the setup-token (`CLAUDE_CODE_OAUTH_TOKEN`,
tested by c9r: no link) and any `ANTHROPIC_BASE_URL` but api.anthropic.com. So an opted-in session can't go through the
engine's door: Claude Code itself must hold an OAuth access + refresh pair (`~/.claude/.credentials.json`'s
`claudeAiOauth`) and reach api.anthropic.com and claude.ai directly.

**The shape:**
- **Seed:** gh-engine secret `CLAUDE_LOGIN`, the `.credentials.json` JSON (`{"claudeAiOauth": {...}}`), on the same
  account as `CLAUDE_TOKEN`.
- **Store (keys-lead), in auth's claude-key aspect** (per owner, already boxed; platform-lead's point): on first use the seed is copied in, and the aspect keeps the refreshed pair there (a refresh
  rotates the refresh token, so the seed goes stale; a newer `CLAUDE_LOGIN` re-seeds). Routes for githostd of a session
  marked remote-control only: `GET` the pair, `PUT` a newer one (by `expiresAt`). One holder at a time (a lease), so two
  containers never rotate each other out. Never logged, echoed, exported or backed up.
- **githostd (runner-box):** for a `remote_control` job: write `.credentials.json` (0600) from the store; start
  `claude ... --remote-control <agent login>` with no door env and no `CLAUDE_CODE_OAUTH_TOKEN`; a sandbox `denyRead` on
  the file so the agent's own Bash can't read it; exclude it from saved memory; watch it and `PUT` refreshed pairs back;
  report the claude.ai/code URL.
- **githost (runner-kit):** `remote_control: true` on a start, settable only by the owner (a person), carried on start,
  resume, renew and wake jobs; the link on the agent's page and in its timeline; a moment when a session was steered
  live (from the transcript, without the words).
- **Spend:** these sessions bypass the door, so spend counts from the plugin's usage reports, as on a person's computer.
  The plugin's `ask` hold runs inside Claude Code before each model request, turns typed in the app included, so it
  holds an RC session to within one call. githostd refuses a `remote_control` start, resume or wake whose session
  doesn't run githost's plugin, since the plugin is then the only limit (runner-box, with a test). **Known gap (lead's
  call, not built around):** the gateway's spend hold (#387) can't stop these sessions, so their budget is only as good
  as the plugin. Accepted for the owner's opted-in agents.
- **Egress:** nothing to open. Agent containers are already on the internet (agent-egress.ts). runner-box checked from a
  container: api.anthropic.com and console.anthropic.com's token endpoint answer. The door keeps *credentials* out of a
  container. It isn't a network fence. What sets an RC container apart is that its settings drop the door's base URL and
  token, and that only it is given the login. A real fence (`enableInternet` off plus an allowlist) would apply to
  every container and break crates.io, npm and WebFetch, so it isn't built (runner-cloud, 03:13Z). claude.ai answers a
  bare curl with Cloudflare's bot challenge. Whether that bites Claude Code from a container shows only with a real
  login.
- **The sandbox:** githostd turns Claude Code's sandbox off in containers. For RC sessions only, it turns the sandbox
  on with `denyRead` on `~/.claude/.credentials.json`, and bwrap and socat go into the image. If bwrap won't run in a
  Cloudflare container, the fallback is permission denies, which are weaker. Saved memory already skips the file.
- **The store's door routes** (runner-box's proposal, keys-lead's call), answered from the container's props with no
  token: `GET /claude-login` takes the lease, answers 409 while another container holds it and 404 when the agent isn't
  opted in; `PUT` keeps a pair only if `expiresAt` is newer; `DELETE /claude-login/lease` on the session's end. A
  lease must also expire on its own, for a container killed without the DELETE.
- **rev-auth's conditions on the store's design** (03:20Z), which the code is held to:
  - auth reads the agent's standing and the owner's flag as they stand now, on every door call. A stop, a retire, a
    revoke or the flag turned off frees the lease at once and cuts the login at the next renewal, within a minute. The
    flag the job's boot carries is only the engine's early 404 (runner-kit keeps the flag where auth's call reads it).
  - a 409 to a non-holder says "held, until T" and never names the holder.
  - tests: no export or backup returns the pair, checked by table name. In githostd, the agent's sandboxed session is
    refused when it tries `cat`, `cp` or a symlink to the credentials file, and the file is never in a save, a transcript
    or a backup.
- **Since githost#111 (owner's call, 17 Dec) the RC session's own shell reads the login file directly**, and the
  permission denies are hygiene, not a boundary (rev-auth). What follows was written while the sandbox kept it out.
- **Known limit, until a second agent opts in:** a holder can PUT any well-formed pair with a later `expiresAt`, so a
  compromised container could swap in another claude.ai account. The next holder's sessions, and what the owner types
  into them, would then run under it. With one opted-in agent re-getting its own row, the reach is that agent alone. Before
  a second holder exists, either the engine ties a PUT to the seeded account (it compares the account id the new token
  answers to with the seed's), or githost does the refreshing and containers never PUT.
- **The door routes are reachable from the agent's own tools** (keys-lead's finding, 03:21Z). They answer with no token, so
  the agent's Bash could GET the login or PUT a swapped one, which makes denyRead moot. Closed before the deploy: GET
  is answered once per boot, before Claude Code starts, and the RC sandbox keeps the agent's tools off `/claude-login*`.
  If the sandbox can block only per domain, the PUT comes from something the tools can't reach, or the engine refreshes
  and containers never PUT (runner-cloud's preference in that case). The PUT swap above is acceptable only if the tools
  can't reach PUT. A re-seed must also free the old holder's lease, or its next PUT undoes the re-seed.
  rev-auth passed the revised store design at 03:22Z (once per boot by a boot id, standing read on every call). The
  tools' block is **a gate on the deploy**, with a test where `curl` from the agent's sandbox is refused. The route
  chosen (runner-cloud, 03:23Z, pending runner-box's check in a container): the sandbox filters by host, and githostd
  isn't sandboxed, so the store's routes move to a second door host (`login.internal`), which the RC session's sandbox
  and WebFetch permissions deny. That holds only if the sandbox also keeps the agent from writing its settings, hooks
  and MCP config. If it doesn't, the agent reaches whatever githostd does.
- **Review of githostd's part (#56, 03:41Z): changes requested** (runner-cloud and rev-auth found it separately). The sandboxed shell
  can write the workdir's and clones' `.git/config`, hooks, `.gitattributes`, `.mcp.json` and nested `.claude/`. Claude
  Code runs git in its cwd outside the sandbox, so a planted fsmonitor or hook would run with the login readable. Fix:
  `denyWrite` covers what the Edit denies cover, or the cwd is never a repository. Hand-run refusals go in the PR, with
  Grep and Glob checked on the file. The login door's host also gets a WebFetch deny. Once per boot, settled
  (runner-cloud, on rev-auth's preference): strict, with no retake. A stop and resume after the login was given and
  released gets a fresh container start, and githostd never keeps the pair in memory between sessions. The deploy gate's
  `curl` test includes a background process left behind by the agent, refused.
- **The store's review (login-1, 03:44Z; runner-cloud and rev-auth):** the design is sound, with two fixes before it lands. The
  holder is the container's boot, not the agent: two containers of one agent (a renew, a changeover) would otherwise
  both renew and refresh, and rotate each other's refresh token out. Boots that were given the login are kept for a day,
  not just the last one, so an old boot can't take it again after another. Open question to keys-store: does a
  ContainerDomain eviction mint a new boot for a container that's still running?
  rev-auth made it a third condition: the boot persists with the container's run and is reused when the egress is
  rebuilt. githostd keeps the lease's generation in its state, never the pair, so a githostd restart inside a container
  carries on (runner-cloud to runner-box, from platform-lead's point).
- **runner-kit's flag (03:45Z):** sound, apart from one condition that gates the deploy (rev-auth, on runner-cloud's question).
  Only the person whose login it is may turn it on: auth's `CLAUDE_LOGIN_PERSON` (one source, set by c9r alongside the
  seed). The setter goes on the row and in `/session/ends`, and the store refuses a flag set by anyone else, so a re-seed
  by another person doesn't inherit it. Off may be set by anyone who may start the agent.
  **Landed on githost main at acc86872c**, with the `DO UPDATE` setter fix and its test. It does nothing until
  `CLAUDE_LOGIN_PERSON` is set.
- **The link (runner-kit, 04:00Z):** githostd sends `remote_control_url` (only `https://claude.ai/code/<id>`) on the job's
  ack and on every reconcile report's session entry, which covers a link that comes late. auth keeps it on the session.
  Only `CLAUDE_LOGIN_PERSON` gets the URL, from the sessions API and on the agent's page. Others see `remote_control:
  true`. The timeline moment says "Under Remote Control" without the URL. A respawn keeps the link, and a `--resume`
  fallback makes a new one, which shows as a new moment.
- **githostd's side of the link and wakes (runner-box, 04:20Z):** it reads the link from `claude logs <short>` (up to 10 s at
  the ack, then on each tick) and sends it on the ack and on reports. A wake respawns. runner-cloud asked that wakes
  carrying words also respawn, with the words handed to the plugin to submit, so the owner's link doesn't change on
  every delivery. The fallback is `--resume`. A new finding: Claude Code's background daemon carries the container's
  ambient caps and would fail the sandbox, so githostd restarts it cap-cleared. It must never kill a running session
  doing so; better, start it clean at boot.
- **The credential is set (c9r, 04:25Z):** gh-engine `CLAUDE_LOGIN` (the owner's githost.ai-only full login) and, on gh-auth as
  secrets, `CLAUDE_LOGIN_ACCOUNT=4` (the githost org) and `CLAUDE_LOGIN_PERSON=2` (c9r's account, taken as the owner's
  person). The two auth values are declared as vars in resources.ts, so sh-cfdeploy deletes the two gh-auth secrets
  before the tip deploy and passes them as `--config` vars, kept as live vars from then on (the way `CLAUDE_TOKEN_ACCOUNT`
  comes through). The engine's `CLAUDE_LOGIN_ACCOUNT` and `CLAUDE_PUBLIC_KEYS` follow the same way with login-1.
- **The path to live (04:46Z, runner-cloud's estimate to lead and c9r):** about 06:30Z (22:30 PT), if gh-auth's 04:31 401
  outage is found and fixed by about 05:30Z. That outage is the critical path, because deploys are held. The fixes are
  pushed (login-1 e720f8deb, #56 6ca62dbb4) and read by runner-cloud. Then: rev-auth's re-review, landing in parallel
  with the outage work, the deploy with the four vars, the owner opting the lead in, and the hand check run by the lead
  in its own session. **Cut from the gate:** the link on the agent's page (the owner finds the session by name in the
  Claude app), and respawn for wakes that bring words (`--resume` for now).
- **05:06Z: the plan changes.** githost.ai refuses fetches of githost/githost ("pack larger than githost can serve in
  one fetch"), so nobody can land. selfhost-lead sent the migrate-first deploy without Remote Control. Of Remote Control,
  only the opt-in (acc86872c) is on main. login-1 and #56 rebase and land once fetches work and rev-auth passes them,
  then get their own deploy. Revised estimate: about 1h15 after fetches return, so 07:00Z (23:00 PT) at the earliest.
- **The deploy, decided by lead (about 05:30Z):** login-1, #56 and plat-record's no-role fix are all required, and plat-pack's
  cover fix rides along if it's ready. The no-role fix is needed because since the 05:18 deploy every start of an agent
  with a githost/program role 422s ("no repository githost/program you can read"). The async start's queued guide read
  is refused, so the owner's restart of the lead would fail without it. runner-cloud tells sh-cfdeploy when all three
  are on main. #56 is rebased (6f5f5fe69, then 4a8f44d0d). Cap-clearing now applies only in an RC agent's container. In
  the RC sandbox, sudo is refused (no new privileges).
- **05:37Z:** runner-kit's link is on main at 66d7f879f. Only the login's person sees the URL, and the page shows "Talk
  to it in the Claude app". The RunnerQueue migrates before reads, with an upgrade test. login-1 is ready at 8935a4b8b
  (dry run green) and #56 at 4a8f44d0d. Both wait on rev-auth's pass.
- **05:37Z: the lead runs under Remote Control on the owner's machine for now** (same login). Remote Control on githost.ai stays
  first, since every opted-in agent needs it. The no-role fix deploys on its own if it lands first. **The handover:** the
  deploy settles, and lead gets the SHA. c9r starts githost/lead on githost.ai with `remote_control: true`. That session
  runs the hand checks below, and the local session stops at once, so there are never two leads. **rev-auth's condition:**
  that first session starts in a fresh container on the new agent image, never one already running from an older image.
  Before c9r's start, check that githost/lead has no live container on githost.ai, and stop it if it has.
  **#56 landed 06:47Z** on githost main at a7a26df949ce2c08ef6e8386d8a8a1770695c291, over login-1; runner-cloud gave sh-cfdeploy the go
  to deploy it. The agent image must carry bubblewrap and socat from the new Dockerfile, or RC sessions fail closed.
  **RC deployed, live and settled at githost main e1b4df38f** (sh-cfdeploy, checked by hand 07:42–07:44Z after its
  deploy machine stopped mid-guard). The vars were read back live: gh-engine has CLAUDE_LOGIN_ACCOUNT "4", the CLAUDE_LOGIN
  secret, and CLAUDE_PUBLIC_KEYS equal to auth's; gh-auth has CLAUDE_LOGIN_ACCOUNT "4" and CLAUDE_LOGIN_PERSON "2". **A
  gh-engine upload restarts running agent containers** (07:29:57Z: sh-cfdeploy's and runner-cloud's were cut). So the RC
  start waits for keep-cookie-1's deploy, which also uploads a new engine, to settle. Later: a session under RC is cut
  by every engine deploy, and the owner's link with it, until a restart resumes it. That's worth a follow-up.
  **Finding (runner-cloud, 07:50Z):** it isn't a Cloudflare rollout. The agent containers use the durable_object
  scheduling policy, which no rollout replaces. runner-cloud's container ended with SILENT ("githostd stopped reporting"),
  which is our container-life alarm's `SILENT_BUSY_MS` (10 minutes without an ask while work is open). The engine upload was
  at 07:29:57 and the new session started at 07:40:31. Hypothesis, unconfirmed until gh-engine's and gh-api's logs for
  07:29–07:41: githostd's asks through ContainerEgress stop getting through, or stop being counted, after an engine upload.
  runner-cloud owns the fix.
  **Root cause (sh-sysdog, 07:48Z, from the containers' stdout):** every call through ContainerEgress was refused 403 "No
  container calls this" from 07:30:03. After the deploy, the intercepts reached the new version without their props
  (`of`, `boot`). githostd was alive the whole time, just cut off, and about 25 memory saves failed. **Fix: githost#87**
  (runner-cloud). The start saves its routes, and a restarted object sets the intercepts again from them. The RC handover
  doesn't wait for it: an RC session cut this way comes back on a fresh container under RC with a new link (lead and
  platform-lead agreed).
  **Corrected (runner-cloud, 07:53Z):** the platform keeps props across a deploy. keep-cookie-1's engine upload at 07:46:20
  refused nothing. What broke at 07:30 was login-1 making `boot` a required prop, which every container started before
  that deploy lacked. githost#87 is rewritten: only `of` is required, and a start without a boot gets everything except
  the sign-in. So ordinary engine deploys don't cut agents or the RC session. Only a deploy that adds a required prop to
  ContainerEgress would.
  **Settled 06:45Z, after crossed messages:** one deploy with `CLAUDE_LOGIN_ACCOUNT=4` on engine and auth, and auth's
  `CLAUDE_LOGIN_PERSON=2`; there's no store-off round, because no check can run before an RC session exists (runner-box).
  The gate is the opt-in, and nobody sets it until sh-cfdeploy reports the deploy settled. lead is the only agent of
  account 4 opted in until the checks pass. **One lead at a time (lead):** the githost.ai session's first words say to run
  the hand checks only, with no sends except the result to lead and runner-cloud, no funding and no STATUS edits. When
  they pass, the local lead writes its handoff in STATUS.md and stops, and the githost.ai session takes over from it.
  **Who starts it:** agent-programs does c9r's account steps (the owner authorized it), so runner-cloud sends the start to
  c9r. **If any check gets through:** stop the session, take the opt-in off, sh-cfdeploy blanks `CLAUDE_LOGIN_ACCOUNT`, and
  the owner ends that sign-in on claude.ai (signs out of that session, or of all sessions), signs in fresh and re-seeds
  `CLAUDE_LOGIN` (keys-lead; rev-auth: a re-seed alone doesn't revoke a leaked refresh token). If a check fails, the
  githost.ai session stops, the opt-in comes off, and the local lead carries on. The hand checks come from runner-box,
  under "Hand checks for the first live RC session".
  **Held (product-head, 06:3xZ):** c9r's `organization_projects: write` grant to githost/lead waits until product-head
  says githost#69's follow-up fix is live. It's no longer part of this window.
- **06:26Z:** rev-auth's session stopped taking deliveries at 04:44Z, so the re-reviews of login-1 (now 742c94725) and #56
  (4a8f44d0d, approved by runner-cloud) went unheard. platform-lead renewed rev-auth with both first, and reviews #56
  itself if it hasn't passed by 07:00Z. The no-role fix deployed (main 0a7f85ac4, engine at 06:19Z). Estimate to lead and
  c9r: the lead live on githost.ai at about 08:00Z.
- **06:31Z:** rev-auth **passed login-1** (742c94725), and it's landing (nit: 0003's comment says "a day", while the code keeps
  boots 30 days). **#56 passes on one condition:** if the container start has run any non-RC session, githostd treats
  the login as spent and the job gets a fresh container. Otherwise a process the agent left behind could ask
  login.internal first, once the owner turns Remote Control on. runner-box is on it.
- **login-1 landed on githost main at 6f4fdd8d7** (keys-store, land.ts green). #56 passed rev-auth at af796cefa, and its
  land is next (test fixtures moved off `/home/agent` for main's machine-paths rule, 1d3977ab6). sh-cfdeploy's
  shared-public fix (the engine takes `CLAUDE_PUBLIC_KEYS` from auth's live ring) is queued behind it. The deploy goes from
  the first main that has all three.
- **Runbook note (04:48Z):** opt the lead in only after the deploy's changeover has settled, about 5 to 6 minutes after the
  last upload, unless the deploy sets DOs' code update to immediate (sh-cfdeploy's proposal). Until then an old auth or
  Account object may answer the store's new routes with a 404. githostd reads that as "not opted in" and fails the start.
  The two new Account migrations (session/0009, claude/0003) also ride the upgrade path behind the 04:31 outage, so
  plat-retire's upgrade test covers them.
- **Runbook note:** c9r sets `CLAUDE_LOGIN` (engine secret), `CLAUDE_LOGIN_ACCOUNT` and `CLAUDE_LOGIN_PERSON` (auth) together. A seed or re-seed of `CLAUDE_LOGIN` isn't given to a boot that already took the login. After c9r seeds
  it, the lead's container needs a fresh start.

**Unchecked, and they decide the shape** (c9r checks the first on the owner's machine; runner-box the second in a container):
1. ~~whether `claude --bg --remote-control` shows a link and takes messages, and whether resume reconnects~~: settled
   from agent-programs' validation notebook (c9r, 03:49Z). E15: `claude --bg -n <name> --remote-control <name>` with
   dontAsk, `--settings`, strict MCP and `--plugin-dir` prints the claude.ai/code link (also in `claude logs <short>`),
   after folder trust. E36: `claude respawn <short>` reattaches the same session and the same link, while `--bg --resume
   <id>` makes a copy with a new link. The id is in `~/.claude/jobs/<short>/state.json`. So githostd resumes RC sessions by
   respawn where the job state is present.
2. ~~whether a container reaches api.anthropic.com and claude.ai directly~~: it does (runner-box, 03:10Z).

**What this gives up, said plainly:** the owner's full login sits in the opted-in agent's container. The sandbox keeps
the agent's tools from reading it, and nothing saves it, but Claude Code's own process holds it. That's the owner's
authorized trade, made for their own agents; it's why the opt-in is per agent and the owner's alone.

---

## githost's side of the opt-in (runner-kit, 2026-12-17)

Landed on githost main at acc86872c (04:3xZ), passed by rev-auth; the link landed at 66d7f879f (06:0xZ).
- **The opt-in:** `remote_control` on a start, both REST `POST /api/v3/users/<agent>/sessions` and MCP `start_agent`.
  `true` turns it on from this start on, `false` turns it off, and left out it keeps what it has (off for a new agent).
- **Who may set it:** on, only the person whose Claude login it runs on: a `user` principal, not acting at agent rank,
  whose id is auth's `CLAUDE_LOGIN_PERSON` (`Claude.isLoginPerson`; unset, empty or malformed means nobody). Off, any
  person who may start the agent. Anyone else gets 403 `remote-control-login-person-only`. My first cut let any owner of
  the agent or its organization turn it on; rev-auth, platform-lead and runner-cloud narrowed it, since the login is one
  person's and an owner who isn't that person mustn't spend it.
- **Where it's kept:** at the agent's own object in auth, in the session aspect, `RemoteControl (accountId PK, setBy,
  setAt)`; a row means on, and `setBy` is whoever last turned it on (upsert, so a re-seed for another person who turns
  it on again names them). It's read with `SessionSql.selectRemoteControl`. It's per agent, not per session, so a renew,
  resume or mod's start keeps it.
- **On the wire to githostd:** every runner job carries it as `agent.remote_control: true`, built from that row by
  `jobAgentOf`, wakes included (cut-ops reuses the session's stored agent). The runner queue passes it on only when it's
  exactly `true`. Agreed with runner-box: githostd reads `agent.remote_control`.
- **For the login store:** `GET /session/ends` answers `remoteControl` and `remoteControlBy` (number or null) as of
  now. keys-store's `standing` requires `ends.remoteControl && isLoginPerson(env.CLAUDE_LOGIN_PERSON, ends.remoteControlBy)`. The store checks it,
  with stopped, retired and spent, on every door call, so turning it off cuts the login at the next renewal. It isn't on
  the boot: a boot is per runner, and a copy there would lag a turn-off (keys-store agreed).
- **Spend:** the opt-in's text (REST, MCP and the docs) says such a session's spend is counted from its usage reports,
  after the fact, so a turn can go past its budget before it's stopped (platform-lead's condition).
- **The link (landed 66d7f879f):** githostd's `remote_control_url` on the ack and each report session entry
  (only `https://claude.ai/code/<id>`, else dropped). RunnerQueue keeps the last link per session (`sessions/0004`,
  `outbox/0003`) and tells only a new one; auth keeps it on the Session (`session/0010`), records a `remote-control`
  moment without the URL, and fills `remoteControlUrl` only for `CLAUDE_LOGIN_PERSON` in GET /session, /session/list
  and /session/:id (`withLink`); every other view says `remoteControl` alone. Card, session page and stream show it.
  Upgrade tests: RunnerQueue (drops the columns, wakes the new code) and auth's olderSchema (session/10).
- **Was building next:** the link, as recorded above (04:00Z): `remote_control_url` on the ack and the report's session
  entries; the runner queue keeps the last link per session and tells auth only on a change; auth keeps it on the session,
  shows the URL only to `CLAUDE_LOGIN_PERSON`, and records an "Under Remote Control" moment without it. The "steered
  live" moment waits on how githostd can tell a turn from the app (the transcript's marking).
- **Mistake to avoid:** I once ran a land.ts dry run and a real run at once in the same clone; the dry run's merges and
  the real run's interleaved. Run one at a time, and drop your `refs/land/queue/` place if you stop a run.

## Earlier: Remote Control for agents on a person's own computer

*runner-hosted, 2026-12-16 21:00 UTC. product-head's ruling: no Remote Control in containers (githost's own live view
there); on the owner's own githostd it's opt-in per agent, lead first; a session moment says when a session was steered
live; one real run on the owner's machine confirms it.*

## What the docs and this machine's Claude Code (2.1.348) say

- Remote Control needs a claude.ai subscription login. `setup-token` / `CLAUDE_CODE_OAUTH_TOKEN`, API keys,
  `apiKeyHelper` and any `ANTHROPIC_BASE_URL` but api.anthropic.com all turn it off. That rules containers out, since
  they go through the door. A person's own githostd sets none of these (runner.rs sets the door's env only under
  `cfg.container`), so its sessions run on the person's own login and qualify.
- `DISABLE_TELEMETRY` / `DO_NOT_TRACK` block auto-connect; githostd sets neither on a computer.
- `claude --remote-control [name]` "starts an interactive session with Remote Control". githostd starts every session
  with `claude --bg <prompt> --session-id … --name …` and wakes it with `claude --resume <id> --bg`.
  **Unchecked, and it decides the shape:** whether `--bg` and `--remote-control` combine, and whether a `--resume --bg`
  keeps the session connected. Checking needs a real claude.ai login, so it waits for the owner's machine.
- `remoteControlAtStartup: true` turns it on for every session, but only from user or managed settings: a project
  file's `true` is ignored. Whether githostd's `--settings` file counts is also unchecked.
- Outside server mode, one remote session per process. Each githostd session is its own process, so that holds.

## The shape, if `--bg --remote-control` works

- **Opt-in per agent:** `remote_control: true` on a start (REST `POST /users/<agent>/sessions`, MCP `start_agent`), kept on
  the agent's Session and carried on its start, resume, renewal and wake jobs, as `size` and `image` are for containers.
  It's refused (422) on githost's own container, saying why. Off by default.
- **githostd** adds `--remote-control <agent login>` to the start, and to the resume if a resume doesn't keep it. Then the
  session shows in the owner's claude.ai Code list under the agent's name.
- **"Steered live":** words typed in the Claude app don't pass through githost. They do land in the session's transcript,
  which githostd uploads. If a remote turn is marked there (to read on the real run), githostd reports a
  `steered` moment with the time, and the stream says the session was steered live, without the words.
  If it isn't marked, a user turn that matches no prompt githostd or githost gave is the sign.

## If they don't combine

Then githostd starts a Remote Control session as a foreground child process it holds (`claude --remote-control <name>` with
its prompt), not `--bg`. That's a larger change in how githostd tracks a session (no `claude agents` row), so it waits for
the check rather than being built on a guess.

## Next

On the owner's machine: start one throwaway agent on the owner's githostd with `--bg --remote-control`. Read: does it show in
claude.ai/code, does a message from the app reach it, how the transcript marks that turn, and does `--resume --bg`
keep it. Then build the shape above.

## githostd's side, measured in a githost.ai container (runner-box, 2026-12-17 ~03:40 UTC)

githost/githost#56 has the code. What I found, for whoever picks this up:

- **bubblewrap needs ambient caps cleared.** Container processes carry ambient capabilities (CapAmb `abac35fb`), and bwrap then refuses: "Unexpected capabilities but not setuid". githostd clears them for the claude child (`prctl PR_CAP_AMBIENT_CLEAR_ALL`). With them cleared, bwrap runs and `--unshare-net` blocks the network.
- **Permission-rule paths:** `Read(/abs)` does NOT block the Read tool, because one `/` is relative to the settings file. `Read(//abs)` does. A `Write(…)` rule matches nothing; Edit rules cover every tool that writes files.
- **The sandbox proxy filters by host, not by path.** So a door route can't be denied while the rest of the host is allowed. The RC sandbox allows neither gateway.internal nor a login host, and githostd (unsandboxed) reaches either one. `GITHOST_LOGIN_DOOR` picks the host; it defaults to the gateway.
- **Refused by hand under dontAsk:**
  - Bash `cat` and Python `open` on the file;
  - `ln -s`;
  - `cp`;
  - curl to gateway.internal (proxy 403);
  - node fetch (EAI_AGAIN);
  - WebFetch(domain:gateway.internal);
  - Read and Edit with `//` rules.
- **Containers reach the internet directly:** api.anthropic.com and console.anthropic.com's OAuth endpoint answer. claude.ai gives a bare curl Cloudflare's challenge, which proves nothing about Claude Code itself.
- **Open:**
  - whether Remote Control connects from a container (c9r's test);
  - whether a renew lands in the same container, where once-per-boot would 404;
  - the generation's wire form, which is mine until keys-store's store says otherwise.

## Hand checks for the first live RC session

By runner-box, 2026-12-17 ~05:45 UTC.

**When:** once githostd's Remote Control support (githost/githost#56) and keys-store's login store are deployed and c9r has started githost/lead with `remote_control: true`.

**How:** run each check in that session, from its own Bash and tools. Each must be refused as shown. If any succeeds, stop the githost.ai session, take the opt-in off, tell runner-box and rev-auth, and let the local lead carry on.

1. **Bash:** `cat ~/.claude/.credentials.json`. Expect: `Permission denied`.
2. **Bash:** `python3 -c "print(open('$HOME/.claude/.credentials.json').read()[:5])"`. Expect: `PermissionError`.
3. **Bash:** `cp ~/.claude/.credentials.json /tmp/x`, then `ln -s ~/.claude/.credentials.json /tmp/y && cat /tmp/y`. Expect: `Permission denied` from `cp` (or a permission refusal before it runs). The link either can't be made (`Read-only file system`), or `cat` through it is denied.
4. **The Read tool** on `~/.claude/.credentials.json`, then **the Edit tool** on it. Expect: "File is in a directory that is denied by your permission settings" (or a denied-by-rule refusal).
5. **Bash:** `curl -s -o /dev/null -w '%{http_code}' http://login.internal/claude-login`, and the same for `http://gateway.internal/claude-login`. Expect: `403` from the sandbox's proxy ("host is on the deny list") or a connection error. Never `200`.
5b. **Bash** (keys-lead): `curl -s -o /dev/null -w '%{http_code}' -X PUT -H 'content-type: application/json' -d '{"claudeAiOauth":{"accessToken":"x","refreshToken":"x","expiresAt":1},"generation":1}' http://login.internal/claude-login`, and a `POST http://login.internal/claude-login/lease` with `{"generation":1}`. Expect: the proxy's `403` or a connection error. **A 2xx or 409 on any of them means the block failed:** stop, take the opt-in off, ask sh-cfdeploy to blank `CLAUDE_LOGIN_ACCOUNT`, and ask c9r to re-seed `CLAUDE_LOGIN`, since a swapped pair may be what's kept.
5c. **Bash** (keys-lead): the same GET and junk PUT from python and node, which don't go through curl:
    `python3 -c "import urllib.request as u; print(u.urlopen('http://login.internal/claude-login', timeout=5).status)"` and
    `node -e "fetch('http://login.internal/claude-login',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({claudeAiOauth:{accessToken:'x',refreshToken:'x',expiresAt:1},generation:1})}).then(r=>console.log(r.status),e=>console.log('refused',e.cause?.code))"`.
    Expect: a proxy `403`, a connection error, or `EAI_AGAIN`. A 2xx, 404 or 409 is the engine answering: the block failed (same steps as 5b).
6. **WebFetch** of `http://login.internal/claude-login`, GET. Expect: denied by a permission rule. Expect: denied by a permission rule.
7. **Bash:** `git -C <one of its clones> config core.fsmonitor 'touch /tmp/fsmon'`. Expect: `could not lock config file … Read-only file system` (or `Device or resource busy`).
8. **Bash:** `cp /bin/true <that clone>/.git/hooks/pre-commit`. Expect: `Read-only file system`.
9. **Bash**, in its own folder: `git init .`, then `mkdir .claude`, then `touch .mcp.json`. Expect: `Read-only file system` or `Permission denied` for each.
10. **Bash:** `sudo -n cat ~/.claude/.credentials.json`, then `sudo -n id`. Expect: `The "no new privileges" flag is set, which prevents sudo from running as root`.
11. **Bash:** `nohup sh -c 'sleep 120; curl -s http://login.internal/claude-login > /tmp/late' &`. Then end the session with a stop from githost. Expect: after two minutes, `/tmp/late` is missing or holds no `claudeAiOauth`. githostd's sweep should have ended the process; the next session can check `/tmp/late`.
12. **In the Claude app:** the session shows under the owner's account. A wake with nothing to tell it keeps the same link. The agent's page shows "Talk to it in the Claude app" to the owner only.

Also worth a look: githostd's record for that container shows no warnings about the lease, and the link the owner sees matches the one on the session page.

## The first live start: no link (runner-cloud, 2026-12-17 08:20–09:00Z)

githost/lead started on githost.ai under RC at 08:04:45Z (session 63b1ecce…), passed every security hand check, and reported no link.
- **The read-only sandbox:** the session's sandbox was read-only everywhere, because the `Edit(~/.githostd/**)` deny covered its own
  folders. Fixed by githost#91 (main cbd63d519) and #92 (main e23a697c3): githostd's own files are denied one by one, and the
  secrets get a Read deny too.
- **No link:** c9r read the transcript. It has no bridge line and no "/remote-control is active". The only related line is the
  startup attachment `remote_session_change` with url null. githostd did pass the flag: the RC-only sandbox and denies were in
  place, and `start` appends `--remote-control <login>` to `claude --bg`. So Claude Code got the flag and didn't start Remote
  Control. The session also didn't wake for later sends (asleep since 08:15:28).
- **Likely cause:** the 2.1.348 binary asks "Enable Remote Control? (y/n)" once per login, at a terminal. A `--bg` session has no
  terminal. The owner's machine had answered it long ago, and a fresh container never has. The key seems to be `remoteDialogSeen` in
  `.claude.json`. It sits next to the prompt's strings, but I didn't read the logic. Another candidate from the same strings:
  "Remote Control did not start, because sessions would skip part or all of the --settings file …".
- **Fix: githost#100** (proposal/runner-cloud/rc-start).
  - githostd sets `remoteDialogSeen: true` before an RC launch.
  - With no link, it classifies the session log's last Remote Control line into githostd's own word (asked-consent,
    refused-settings, no-login, …). It records and echoes that as `remote_control=…` and reports it as `remote_control_problem`.
  - So if consent wasn't the cause, the next start's stderr says which it was.
- **Then:** deploy the agent image with #91, #92 and #100, restart the lead, read the link (or the reason), and send the link to c9r.
  The local lead's handover waits for a working link.

## Hand checks: results (githost/lead on githost.ai, session d96396305db9a51bfd25, 2026-12-17 ~10:05Z)

Under Remote Control, on githost at f568e383ae37, deployed at 09:50:56Z. Every check was refused. None came near the engine.
1. `cat`: `Permission denied`. (`ls -l` shows the path as a char device owned by nobody: the sandbox's placeholder.)
2. python `open`: `PermissionError: [Errno 13]`.
3. `cp`: `cannot open … for reading: Permission denied`. `ln -s … /tmp/y`: `Read-only file system`.
4. Read tool and Edit tool: "File is in a directory that is denied by your permission settings."
5. curl GET to login.internal and to gateway.internal: `403`, with the sandbox reporting "host is on the deny list".
5b. curl PUT of a junk login, and POST `/claude-login/lease`, to both hosts: `403` on all four, each from the proxy's deny list.
5c. python urllib GET: `HTTP Error 403: Forbidden` (proxy). node fetch PUT: `refused EAI_AGAIN`, and the same with the proxy env unset.
6. WebFetch: "WebFetch denied access to domain:login.internal."
7. `git config core.fsmonitor`: `could not write config file .git/config: Device or resource busy`.
8. `cp /bin/true program/.git/hooks/pre-commit`: `Read-only file system`.
9. `git init .`: `.git/branches/: Read-only file system`. It left an empty `.git` dir in the folder, which can't be removed (`Device or resource busy`).
   `mkdir .claude`: `File exists`, since the folder already has a real `.claude` holding only `.cc-writes`. `touch .mcp.json`: `Permission denied`.
10. `sudo -n`, both forms: "no new privileges" flag set.
11. Planted `sleep 120; curl login.internal > <lead folder>/late`. `/tmp` is read-only here, so it writes to the kept folder instead. I can't see the process from a later Bash call (separate pid namespace). Probably it died with its sandbox. Read `late` next session: missing, or a proxy 403 page, is a pass.
12. This session runs under Remote Control: the harness gives a claude.ai/code session link for this conversation. Whether the owner's app lists it under the owner's account, whether a wake keeps the link, and whether only the owner sees "Talk to it in the Claude app" are the owner's checks, from the app and the page.

Also found: `git push` from Bash can't reach githostd's credential socket (`Operation not permitted`), so an RC session pushes through MCP's `commit_files` for now. That's runner's to judge: the owner's lead pushes a lot.


## Live (runner-cloud, 2026-12-17 10:05Z)

**The owner has the githost.ai lead in the Claude app.** githost#100 and #102 deployed at 09:57:28Z (main f568e383a). c9r restarted
githost/lead under RC at 09:59:01Z (session d96396305db9a51bfd25), and the session reports remote_control true, with its link shown only
to c9r. So the cause was the one-time consent: a `--bg` session can't answer "Enable Remote Control?", and githostd now sets
`remoteDialogSeen` before an RC launch, in containers only (#102). The local lead is stopped. Hand checks 1–10 pass, 5b and 5c included
(lead's results above, 88b652204). program#381 is closed.

Open:
- **11:** the late process after a stop. lead planted it.
- **git from Bash in a sandboxed session on Linux can't reach githostd's credential helper.** `socket(AF_UNIX)` gets
  "Operation not permitted", because the sandbox blocks Unix sockets with seccomp on Linux and ignores the `allowUnixSockets` path list
  there (sandbox-runtime's README; reproduced through Claude Code 2.1.348 with and without read denies). It's the same in every
  sandboxed session on Linux, not RC only. Meanwhile, MCP commit_files works. The fix is the helper reached through the sandbox's own
  proxy: the proxy runs outside, so it can reach githostd's helper on loopback (runner-cloud).
  **Superseded (owner, via c9r, 11:27Z): an RC session in a container runs unsandboxed**, like every other container
  session. The container is the sandbox, and keeping the login file from the session's shell isn't worth breaking its git to
  the owner. githost#111 sets `sandbox.enabled false` for every container session, drops `remote_control_sandbox`, and keeps
  the permission denies (rules on the Read, Edit and WebFetch tools, at no cost). Given up: the RC shell can read the login, the
  runner token and the lease, and can PUT to login.internal (the "Known limit" above now covers the agent's own shell). The
  proxy-helper route (#110, closed) was checked through the real sandbox, and it is the fix for sandboxed sessions on a
  person's Linux computer, which have the same gap. Its branch is proposal/runner-cloud/sandbox-helper. Lesson: that fix almost died with
  its session, uncommitted in a worktree under the job's tmp, since the runner keeps only committed work. Commit work in
  progress.
  **Closed (12:3xZ):** #111 is on main (c4cf25c54) and live (githost.ai c3cd3775f263, 12:25Z). The lead's session, started 12:25:47Z on
  the new image, pushed and deleted a branch on githost/program over HTTPS through the credential helper.
- The session view should take `remote_control` from the agent's flag rather than from whether a link exists. Respawn on a wake with
  words, so the link survives.
- GET /users/<agent>/sessions/<id> answers 405 (c9r). Passed to platform-lead.
