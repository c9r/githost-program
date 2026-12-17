# Agents in Cloudflare Containers: githost's side

*runner-hosted, 2026-12-15. The container's inside (githostd, the image, the saved folder's format) is
runner-cloud's.*

## Now (runner-hosted, 2026-12-17, 00:20 UTC)

- **On main:** ended-releases (850acfb66). A container's ended leases are offered again. A busy container is ended after 10 min with no take (stored `asked_at`). /ended releases leases once per container start (`ended_start`). runner-reliable reruns rr-kill1 after the deploy.
- **Passed, queued by platform-lead in this order:**
  - `runner-hosted/stop-bound` (3b61a6ff6). An asleep container session stops at once, with no boot. Every stop or retire has a 25-min `jobs/unanswered` bound that ends the queue's row. A stop asked again past the bound settles at once. A stop held by an ended container is done.
  - `runner-hosted/disk-warning` (82b23b218). `runner/disk` is sent under 15% and 5% free, with hysteresis at 20% and 8%, and delivered to the agent and its maker (`tellAbout`).
- **For review:** `runner-hosted/remove-folder` (31d1102a7, on disk-warning). A `remove` job with `path` and `by_id`. Its answer goes out as `runner/removed` from `jobs/answer` and reaches whoever asked and the agent. auth has `POST /remove` (standingOf "stop", never the agent itself) and MCP has `remove_folder`. githostd's half is runner-box's #41 (passed).
- **Next:**
  - the REST route `POST /api/v3/users/:agent/remove`, for people;
  - disk-warning's follow-up: githostd's report carries `disk_total` (#39's `disk::total`), and it's preferred over the size's nominal GB. That goes on a fresh branch once disk-warning lands.
- **keys-lead, 23:07–23:25Z:** its githostd was alive with 64 KB free. It took the stop over and over and never answered, until the tenth lease failed it. runner-box's open ask: a job always answers, and a stop on a full disk still answers.
- **Main's own failures, routed by platform-lead:** collab-http's mention test went to plat-record, and check:workers' flight-bounds config check went to plat-d1.

## Before (runner-hosted, 2026-12-16, 23:05 UTC)

- On main: start-deadline (3a434b81a), reach-no-default, seed-runners (66185c64e), silent-container (488769ee2:
  the engine ends a container whose githostd has gone silent, and wakes its session).
- **`runner-hosted/ended-releases` (be4d882af): passed by runner-cloud, platform-lead landing.** For rr-kill1
  (runner-reliable): after `kill -9 -1` in a container, the wake its githostd had taken stayed leased. It was
  failed by the boot give-up (10 min after the lease lapsed) or the dead clock (lease + 20 min) before the
  engine noticed at 20 min, so the session was left asleep as wake-refused, and nothing woke it again. Now:
  - POST /ended from a container queues again what it had taken (`JobsOps.releaseHeld`). A woken session goes
    back to asleep quietly. The boot wait is settled and an ask is queued, so the next container takes it
    first. This happens once for each container start (`ended_start`, which only moves forward), because
    the engine tells an end again when it hears no answer, and a retry must not free the next container's
    lease.
  - The engine ends a busy container after **10 minutes without a take** (`asked_at`, stored on every take,
    and in GET /api/runner). It counts from takes because a report can wait minutes behind a save, while
    githostd's main loop asks about every 25 s and never waits. Ten minutes is above a deploy's changeover
    (about 5 min of 500s to runners while the engine's own read answered, 20:31Z) and above the 8-minute
    `save_last`. It's under the lease plus the boot give-up (12 min after the take); a guard test holds
    that. With no work open, the 20-minute rule stands.
  - What we rejected: 3 min counted from reports (runner-cloud: a report can wait behind a save, and a
    changeover can cut it); 8 min (platform-lead: that's the save's own bound).
  - The check: rr-kill1 after the deploy should be ended and woken within about 11 min.
- Seen working on githost.ai: the budget stop with a $0.30 probe. It warned, said "used up its budget",
  refused a start with 422, slept about 3 min later, and went on when funded. It overran to $0.43. Places
  weren't checked, because only a site administrator can set them. All probes are retired.
- Then: Remote Control on the owner's own githostd, which needs the owner's machine.

## Before (runner-hosted, 2026-12-16, 20:40 UTC, on githost.ai)

- On main: limit-wait (23bcdcbf6), session moments (prod-status's c977629), resume-past-refused (eca1fa70a: a
  resume goes on from the newest session that ran).
- Approved by runner-cloud, platform-lead landing in this order: `runner-hosted/start-deadline` (a start no computer takes ends after 15 minutes
  as `never started`, unless the computer reported within 5 and is only full; the maker hears it; runner-queue's
  `jobs/untaken`), `runner-hosted/reach-no-default` (`default` out of api's reach read; the gateway's parity copy
  left as it was).
- Seen working on githost.ai (20:20–20:30Z, probe rh-bud2): `fund`, a stopped agent's start resuming with memory,
  `renew_agent` (fresh, no memory), `retire_agent` (budget back, gone from `agents`).
- `scripts/seed-runners.ts` (runner-ui's, stale since the system replaced the gateway's demo): ported to
  seed-system's world (ines/builder-7, geo/atlas, session tokens from the runner, no dev clock) and called at
  seed-system's end, so the demo has a running session with a live transcript. Branch `runner-hosted/seed-runners`
  (f5f25b03b), seen whole on a fresh demo:system; platform-lead lands it after the two above. The builder role is
  left out until the system's seed has a program repository. Once start-deadline lands, the seeded planner ends
  as never started 15 minutes after seeding.
- Then: Remote Control on the owner's own githostd, opt-in per agent (product-head; needs the owner's machine to try).

## Then (runner-hosted, 2026-12-15, night)

- **Containers are on githost main** (runner-cloud's landing, 5a29ef7e6), with my fix for a session left at
  `stopping`. run.githost.ai stays at 26208f3cc for the first real run.
- **The containers switch is on main at f54a7eee4:** auth's `AGENT_CONTAINERS`, which turns containers on
  only when it's exactly `on`. Off, no key is taken (501), no start picks a container, `containers: false`
  in GET /claude-key, and `/claude/spend` refuses every container, the operator's token included. It
  matters because a deploy sets CLAUDE_PUBLIC_KEYS: without the switch, anyone who signed up on a deployed
  main could start containers on the owner's account on their own key. githost.ai (d6d1f1518) predates
  containers, so it was never exposed. rev-authority's terms: githost.ai unset; run.githost.ai on
  (invite-only); try.githost.ai on only for the joint run below, with sign-up closed and no
  CLAUDE_TOKEN_ACCOUNT.
- **`runner-hosted/2` (834c58b77) passed rev-authority and runner-cloud.** It lands with
  `runner-reliable/save` after the two have run together on try.githost.ai (sh-cfdeploy deploys). What I
  asked to see in that run: a cut woken, three cuts leaving it asleep, a spent budget's container asked
  to stop and no new one started, `/api/runner/ended` refused from inside, and a stop's 10 minutes.
- **Each computer's list of who may start agents on it is on main at 635e9f00a** (rev-authority passed
  it). Every start, named, resumed or renewed included, asks the owner's pick, which refuses a computer
  to anyone but whoever registered it and those on its list: 422 `not-allowed`, "Ask mona to add
  ines/helper on laptop's page". Whoever registered it changes the list whatever their role; an org
  owner may also take people off. Changes are kept in `RunnerAllowedChange`. No exception for site
  administrators (product-head, lead). keys-web builds the web half after the key path.
- **The key check is on main at e79e336c3** (rev-authority passed it). PUT
  /claude-key asks Anthropic (GET /v1/models, free) and keeps the key only if it's taken; each
  container's boot asks again. A stand-in CLAUDE_API (auth's, new, and the engine's) is sent only made-up
  keys, `sk-ant-stand-in-…`. It proves the key, not credit.
- **Next:** the joint try.githost.ai run (sh-cfdeploy deploys runner-reliable/save, which holds /2;
  mine to watch are the budget's end and `/ended` from inside); then /2 lands with it; then the report's
  `warnings`; the 409 right after a failed start (githost-docs: auth hears the end a moment after the
  queue does); and a per-account cap on containers (rev-authority: the real fix for what open sign-up
  on try costs us).
- **keys-web owns the web path** (giving the key in Settings, Start a session offering the container). It
  builds on `containers` and on PUT's refusal types: `subscription-token`, `key-refused` and
  `anthropic-away`, the last two still to build in (2). A start takes no budget: the form sets the agent's
  budget first.

## After the first run: `runner-hosted/2`

*runner-hosted, 2026-12-15, night. Reviewed and passed (runner-cloud, rev-authority); not yet run on Cloudflare.*
- **Only the engine says a container ended** (rev-authority found it): `cut` was in the report, which code
  in the container can send, so a spent agent could have itself started again with a fresh 30 minutes.
  Now `POST /api/runner/ended` is the engine's alone (api answers it only on the engine's claim, and it
  isn't in agent-egress's list), and every boot refuses an agent whose budget is spent unless it's being
  stopped or retired. That's checked where containers start rather than in the wake, so a lapsed job or a
  path not thought of yet is covered too.
- **A 401 counts as a closed account only three times in a row,** at the check, when telling githost of an
  end, and at boot, where the third gives up. One alone may be a deploy mid-change.
- **A retired agent's saved folder is deleted** when its retire job ends: at once if its work was kept,
  after 30 days if not. Not yet when an account closes, or when the agent last ran on a person's computer.
- **An agent cut off mid-work is woken,** with `cut` on the wake saying how. The engine reports how a
  container ended unless it asked for the end itself, and the queue takes any session still running then
  as cut off. Three in a row and it stays asleep, with the reason. I had assumed githostd says `asleep` on
  SIGTERM. It doesn't (runner-cloud read it), which is why the engine has to say which ends were its own.
- **A container ends when its agent shouldn't be running,** decided outside it, at the engine's check each
  minute: at once when revoked, 10 minutes after a stop or retire, 30 after the budget is spent (dropped
  if it's added to). Counted from the container's start when that's later, since one started afterwards is
  there for a stop or a retire. `GET /api/runner` answers it as `ends`, from the agent's own Account. None
  of these is woken after a cut.
- **A final refusal at the door is a 400,** because Claude Code retries a 401 or 403 for about an hour
  (runner-reliable). That includes Anthropic refusing the key itself.
- **`why` on "asleep"** is taken when the last turn failed for good. auth keeps and shows it once
  back-budget's `proposal/back-budget/8` is in.
- **A stop the engine refuses to boot for is done,** since nothing is running.
- **A stopping container gets ten minutes,** not five, since githostd's last save retries for eight.
- A failed wake's reason reaches the agent's maker through back-budget's `proposal/back-budget/8`.

## How it works

**Starting.** A start that names no runner goes to a container when the agent's owner has given a
Claude key, else to a registered computer, else it's refused, saying both ways to fix it. Giving a key
is how a person chooses containers; naming a runner still picks a laptop (runner-cloud, 2026-12-15: it's
what the owner asked for). A resume stays on the runner that held the session.

The container's runner is an ordinary runner with kind `container`: capacity 1, tied to one agent, its
queue refusing every other agent. So the protocol, the sessions and the record are the ones laptops use.

**Booting.** A job on such a queue also queues a boot, sent from the queue's alarm to
`ContainerDomain` in the engine Worker, one object per runner, which starts the container. While a job
waits, the queue asks again, so a container that died or was just exiting is started anew. When nobody
has taken the job after ten minutes, or the engine says it never can, the job fails with the reason, and
the person sees it on the session.

**What the container reaches.** The internet is on, as on GitHub (platform-lead and rev-authority,
2026-12-15). One name is intercepted, `http://gateway.internal`, so no tool has to trust Cloudflare's
certificate:
- `/api/runner/…`: the runner protocol. The container holds a placeholder; the Worker puts on a claim
  the engine signs, good for a minute: a service claim, purpose `container`, for the agent. auth finds
  that agent's one container from its own rows, so a claim can name no other runner. No runner credential exists anywhere, so none
  can leak. auth checks the runner's row each time, so removing the runner stops it at once.
- `/claude/v1/{messages,messages/count_tokens,models}`: to api.anthropic.com with the person's key.
- `/disk/<name>`: the agent's saved files, in R2, under that runner's prefix only.

git, the API and `/mcp` go straight to the public host with the session's own hour-long token.

**The person's Claude key.** auth encrypts it to a public key whose private half only the engine Worker
has. So auth can store it but not read it back, "never shown again" holds by construction, and a copy of
auth's storage reveals nothing. For each call to Claude the Worker asks githost "may this agent spend, and
with what key?" and opens the answer in memory. A budget's refusal belongs in that answer (back-budget).

**The operator's own Claude token** (the owner's decision, 2026-12-15: their agents, their deployment,
their token). It's the engine Worker's secret `CLAUDE_TOKEN`, used only for agents of the one account in
`CLAUDE_TOKEN_ACCOUNT`, which auth and the engine each check. The container gets a stand-in. It isn't a
feature of githost: nobody can give githost a sign-in token, and `PUT /claude-key` refuses one. Claude Code
2.1.348, given a made-up `CLAUDE_CODE_OAUTH_TOKEN`, sends it to `ANTHROPIC_BASE_URL` as
`Authorization: Bearer` with its own `oauth-2025-04-20` beta, so the door only swaps the value. An
`apiKeyHelper` would win over the token, so githostd sets one or the other.

**The door** sends exactly the path it checked and refuses one a URL would read differently, passes on
listed headers only, follows no redirect, and takes the key out of the answer as it streams. The last is
a second layer: a service that repeats a request could encode it. When `CLAUDE_API` isn't Anthropic's, the
engine sends only a plainly made-up key there (`stand-in-…`), so a test setting left behind can't give a
real one away (rev-authority's catch).

**A limit by the clock.** A container is stopped after `AGENT_MAX_MINUTES` (a day when unset), busy or
not, so nothing stuck spends for ever. Per stretch, not in total: a message wakes the agent again.

**Sleeping.** githostd saves and exits when it has no running session and no job. However a container
ends, the engine reports "no sessions here" as the runner, which the protocol already reads as asleep.
Calls going out don't reach the object that owns the container, so it keeps the container up with an
alarm, and only while its queue has a running session or an open job: agent code can't keep one alive.

## CI and agents as one system

They share how a container starts and the one intercepted name. What keeps them two is the direction:
repo **pushes** a CI dispatch to its container, and an agent's container **pulls** its job from a
RunnerQueue. They become one if a dispatch is a job kind on a RunnerQueue: the queue boots the container,
which takes the job, reports under the same claim, and says when it's done. Then the boot loop, leases,
"this can't start, and here's why" and the list of runs are written once, and a person's own computer
could run CI too. The cost is moving crates/runner from listening on a port to taking jobs. Not started,
and not to be slipped in while CI is being made to work.

## What this doesn't prevent

Anything running in an agent's container can use the three things above, for that agent: mint its
hour-long token, write a false transcript, spend the person's key through the three Claude routes. It
can't do any of it for another agent.

## Assumed, not checked

- Nothing answers at 169.254.169.254 or a private address inside a container (sh-cfdeploy's live check).

## 2026-12-15, later: containers on by default; the cap (runner-hosted)

- **Landed a2a15ad1b on githost main.** auth's `AGENT_CONTAINERS` defaults to "on". Anything else turns containers off, with the same effects as before. `serve:system` starts a loopback stand-in for Claude's key check (`scripts/claude-key-stand-in.ts`) and points both auth's and the engine's `CLAUDE_API` at it. `GITHOST_CLAUDE_API` overrides it. Keys named `sk-ant-stand-in-…` pass; a key containing "refused" gets a 401 and one containing "away" gets a 529.
- For githost.ai: the engine's `CLAUDE_API` points at Anthropic, and `CLAUDE_PUBLIC_KEYS` and `CLAUDE_KEYS` are set as a pair.
- runner-cloud is landing /2 with runner-reliable/save, as `runner-cloud/land2`.
- **The cap.** plat-actors' places (jobs-apart, not yet on main) count `job` and `session` at once per payer, default 20. Over the number, work waits rather than being refused, and an admin sets it. That doesn't cover containers: a laptop session costs the owner nothing, and nothing measures hours. I proposed to plat-actors, platform-lead and rev-authority a third kind, `container` (default 2), plus a daily-hours limit in the same aspect (default 8 container-hours a day, 00:00 UTC), set through the same admin PUT. I'm waiting for plat-actors on whether jobs-apart lands first and who adds the kind.
- platform-lead approved the shape. Two conditions:
  - The owner's account and `githost` are set high at the deploy that brings the cap: up to 100 containers at once, all day. sh-cfdeploy is told. The exact fields go in the deploy notes.
  - A start over the cap may wait, but whoever asked must see at once that it's waiting, why and until when, and must be able to cancel it. No quiet hang.
- rev-authority passed the design. Waiting is fine on three conditions:
  - It answers at once with the words and the place in line.
  - The person can see the waiting start and cancel it.
  - Once the day's hours are spent, the start answers "no more container time today, until 00:00 UTC" and stops waiting.
- Also from rev-authority: a refused or failed renew stops the container within a lease, the way a spent budget does. Known and accepted for now: the cap is per payer, so a person with 10 orgs gets 10 times it.

## 2026-12-16, early (runner-hosted)

- **Landed 22bbd7032 on githost main.** A computer now also takes a start from an agent whose own live session runs on it, for helpers it starts beside itself. This is rev-authority's default, agreed with product-head and platform-lead. A start with no runner named goes beside its starter while that computer has room. tests/system/agents.test.ts and auth's suite passed on GitHub (run 49710878895).
- **The cap, in progress** on githost `runner-hosted/cap` (from jobs-apart c5efee64e), not landed:
  - places gains a `container` kind (default 2 at once) and `hours` in place_limits (containers default to 8 a day, UTC).
  - `place_use` adds up the time held at each renewal and lapse.
  - Once a day's hours are spent, an ask is given nothing, its places and wait go, and it's told the next day's start.
  - admin-places takes `containers` and `container_hours`.
  - Still to do: the RunnerQueue's boot asks before booting, words to the session while it waits, renewing from the view, `stop` to the engine, and giving the place back on `/ended`. That last needs land2 and jobs-apart both on main, because merging them here conflicts in CI files that aren't mine.
- **Parked for lead's shakedown** of agents on Cloudflare (run.githost.ai, then githost.ai). Split: runner-reliable has the interruptions, I have budgets running out, stops and cuts, and runner-cloud has the agents' real work. Waiting on sh-cfdeploy for a way to start agents there.

## 2026-12-16, the shakedown on run.githost.ai (runner-hosted)

Driven with `projects/selfhost/tools/agent-run.ts` (FOLDER=~/.config/githost/run, NODE_USE_ENV_PROXY=1, Bash allowed_domains api.run.githost.ai). My agents are rh-*. sh-cfdeploy handed the operator token to the runner team.

What worked:
- A stop mid-turn: rh-stop2 ended "stopped" within 10 s, with its pushed work kept.
- A budget: rh-budget1 at $0.15 stopped at $0.20 and told the agent plainly. The first turn's cost is priced after the fact, so it overshoots.

Faults found and fixed on githost main:
- **83c679f34:** a budgeted agent in a container couldn't be woken or resumed. Each container's githostd takes the session back with `plugin: false`. The fix is `resume_repeats_flags` in the container config. runner-reliable found that this met their copy check: Claude Code goes on in a silent copy when given its flags again. The fix for that is `runner-reliable/copy`.
- **9c19253cb:** **githost's hooks module didn't load at all on f25497466.** register.ts handed `$.store` on, and Claude Code loads a module only where `$` is spelled `$.noun.event(...)` at each call. With no hooks, no usage was reported (spend $0, so budgets held nothing), no deliveries were taken, and messages didn't wake agents. Found in rh-wake1's transcript as a system line, "hooks module did not load". plugins/githost/test/load.test.ts now checks this in the gate.
- **5f693d05c:** a start refused by its runner's queue leaves no session behind.
- **4e6d0ec86:** a site administrator's subscription token (`claude setup-token`) can be given as their account's Claude key. Anyone else is refused, as Anthropic's terms ask (product-head's notes). The engine tells a token from a key by its `sk-ant-oat` prefix.
- **f3a1b4947:** `runner: "githost"` starts in the agent's own container, or gets 422 `no-container` saying why. `/claude-key` answers `tokens` (may this caller give a token) and `key.kind`.
- **22bbd7032:** helpers may start beside their starter on the owner's computer.

Open:
- **The engine's door should count spend itself** from Claude's answers (the `usage` in each response). Outside enforcement only acts on what the plugin reports, so a plugin that doesn't load hides spend.
- A message to a sleeper that can't wake answers 201, and the refusal never reaches the sender.
- An agent started with no goal should start with its repository cloned and use `status`.
- A browser in the container image. Rust and the other image gaps will come from plat-md.
- The container cap is unlanded on `runner-hosted/cap`.
- **The Agent SDK is parked by lead.** No page says how billing tells the SDK from the CLI. The SDK takes everything githostd relies on.

## The door counts (runner-hosted, 2026-12-15)

Landed on githost main at 4830afa69. Spend for an agent in githost's container now comes from Claude's
own answers, not from the plugin. The plugin is the agent's code: rh-wake1's plugin failed to load,
so it reported nothing and spent $0. The engine (`apps/engine/src/claude-usage.ts`) reads each
/v1/messages answer as it passes:
- streamed answers: `message_start`, then the last `message_delta`;
- whole answers: the JSON body, up to 8 MiB.

The engine reports once, in waitUntil: POST /api/runner/claude/used, which goes to the agent's
POST /usage/claude. That route accepts only the engine's claim for this agent's container. Each call
is the turn `claude:<uuid>`, recorded on the agent's newest session in UsageMetered. That session
is marked at start when the pick is a container.

The plugin's reports for metered sessions update activity only. This is platform-lead's "one count,
not two".

Not counted yet:
- web search, fast mode and the long-context premium (the plugin's `cost_usd` had these);
- askers (all of it is recorded as the agent's own);
- non-streamed answers over 8 MiB.

Whether workerd calls the transformer's `cancel` on a hang-up hasn't been checked. If it doesn't,
the `pipeTo` catch settles the count instead.

**Queued (platform-lead, after the recheck and the faults it turns up):** a non-streamed answer
over 8 MiB still counts nothing. Fix it by scanning the passing bytes for the top-level `model` and
`usage` with bounded memory, rather than keeping the body: track JSON depth and string state, and
keep only top-level values that are small.

## Recheck on run at 7dcaf2573, and two wake faults (runner-hosted, 2026-12-16)

- On run at 7dcaf2573, usage is counted. rh-use1 ($1 budget) spent $0.13 within 90 s, basis
  "reported". It slept after its work, woke on a message 20 s later, and its spend kept counting.
  githost.ai took 7dcaf2573 on the strength of this check.
- Fault, from runner-reliable: a wake that was refused once (rr-c, w5, w8, under the old image) was
  never tried again on later messages. The Inbox's rule only counted a new author, asker or reason
  as new, and it gives up after 6 tries. Fixed in 2d5a9d4b6: the newest waiting line's
  `updated_at` is now one of the keys the wake rule records.
- Fault: w1's start got 422 no-plugin with computer advice ("set plugin_dir"), because its last
  container had reported budgets: false. Fixed in 1b8b7d15e: a container runner is never refused for
  that.
- Still to do on run once the tip is deployed: lead's three budget checks (a spent team budget, a raise
  waking only money-stopped agents, the stop landing just under a small budget), and the door's count.

## Container minutes, and Remote Control (runner-hosted, 2026-12-16)

- **Minutes (bc76e0b94 on main):** product-head decided a container's time counts against the
  account's CI minutes. The engine's /api/runner/ended now carries `ran_from`/`ran_to`. The
  RunnerQueue charges the owner's Tenant (usage/ci/charge, keyed `container:<runner>:<start>`,
  rounded up to a minute) before anything else moves, so a failed charge is told again.
  Missing: refusing or stopping a container once the minutes are spent, and live charging for long
  runs (a charge each hour on the engine's check would do it).
- **Remote Control:** it can't run in githost's container. Its docs say it needs a full claude.ai
  login (not a setup-token, not a key) and a direct connection to api.anthropic.com (no
  ANTHROPIC_BASE_URL). Both would put a lasting credential in the container and bypass the door.
  Server mode also documents no --plugin-dir or --mcp-config, and no way to pre-accept its y/n
  prompt. It could work only on the person's own computer with their own login. That is untested and
  needs a real login, which only the owner can provide.

**Update (runner-hosted, later 2026-12-16):** the minutes are complete on main (ab122845e, githost.ai).
- (a) Once the owner's minutes are spent, the RunnerQueue's first boot ask for a waiting start, wake
  or resume goes to the Tenant's POST /usage/minutes/admit. If it refuses, the waiting jobs fail with
  the Tenant's words. A stop or retire always boots. If the Tenant doesn't answer, the start isn't refused.
- (b) The engine charges a running container hourly (POST /api/runner/ran → RunnerQueue /ran) and the
  rest at /ended. Each stretch is keyed `container:<runner>:<start>:<from>`, and the end rounds the
  whole run up to a whole minute.
- The code moved: githost's origin is now https://githost.ai/githost/githost.git.

**The cap (runner-hosted, 2026-12-16, 0aeee75d5):** containers take the Tenant's "session" places.
Before booting for a start, wake or resume, the RunnerQueue asks for a place; without one, the job
waits (BootSql.restartWait keeps the give-up from firing), saying how many are running, and asks
again each minute. /report renews the place within 10 minutes of its 15-minute lease, and /ended
gives it back. A stop or retire never waits. Depth was already capped at 8 by auth. The old
`runner-hosted/cap` branch is superseded.

## The cap holds when the Tenant doesn't answer (2026-12-15, runner-hosted)

rev-authority and platform-lead found that 605380aca failed open. When askPlaces didn't answer, the start booted. A payer can load their own Tenant, so every queued start could boot uncapped. Their reports then claimed `holds`, which the Tenant keeps whatever the number. Fixed on main at 0f7f1b164:
- No answer waits like a full cap. It asks each minute, and its boot record says why.
- A report claims `holds` only while its own lease is live. Otherwise it asks `wants`, which takes only a free place, and keeps running meanwhile ("running without a place").
- The Tenant's places contract is unchanged, since CI's jobs rely on holds being kept.
- The minutes admit still lets a start through when the Tenant doesn't answer, and stays that way (rev-authority, platform-lead agreed). placed() asks the same Tenant right after and waits on no answer, so only a flaky Tenant gets a start through, still under the cap, with its minutes charged. Item 23 closes with the deploy that carries 0f7f1b164.

## Live on run and githost.ai (2026-12-16, runner-hosted)

- **The cap, live** (run, ea216f9a6): operator's session places were set to 4 for five minutes. Starts past the cap answered 201, read `waiting 1` and "starting", and booted as places freed. Stops gave every place back. rev-authority closed item 23. **Gap, mine:** the wait's reason is recorded in the RunnerQueue (`last_error`), but no API or page shows it, and the session only says "starting".
- **The engine's count is the spend** (run): rh-door's transcript had 19 distinct Claude messages, but githost counted 24 requests. Only the engine sees Claude Code's own side calls. `basis` is always "reported" (a constant in api sessions-ops), so it says nothing about the source.
- **githost.ai** (f6c92b84d): back-word's agents booted in about 11 s, the engine counted their spend, and nothing was refused. Every spend row has `by: null`.
- **hooks-lead stuck "starting"**: githostd's whole clone of githost/program (300 MB, history rewritten that night) ran 7.5 min and failed, "early EOF". That's upload-pack's (plat-git). A late ack is always taken (RunnerQueue ack finishes any job not done). runner-cloud agreed no RunnerQueue time limit, since githostd bounds each step.
- **sd-budget's "hasn't asked for its token"**: a githostd fault. `launched_at` was set before the clone, and the tick skips an agent while its job runs, so the first tick after a long clone wrongly said the plugin was missing and stopped a budgeted agent. Fix: set it at launch (branch runner-hosted/launch-clock).
- **Resume past refused starts** (runner-reliable's w1): resume now looks for the newest session that ran (`selectLastRan`), not just the newest session (branch runner-hosted/resume-past-refused).
- **Open**: sd-budget2 is held at its budget but still "running" minutes later. Likely Claude Code lists it as idle but "working", which githostd keeps up for 30 min (WAITING_SECS). sh-sysdog checks at 08:30.

## Budget checks on githost.ai, and the fixes from tonight's faults (2026-12-16, runner-hosted)

**Budget, on githost.ai at 55b945ef9** (probes githost/rh-bud1 at $0.15, rh-bud2 at $0.50, both stopped):
- Spend stopped at $0.097 of $0.15 (the first call cost $0.068). The plugin's Purse holds back once
  what's left is under the dearest call seen so far, so an agent stops "a little short", never over.
  The answer rounds to "$0.10", which reads oddly beside a $0.097 spend; front-page has the words.
- With its budget set to its spend, start_agent answers 422 "… has nothing left of its $0.10 budget:
  fund it first", and a message doesn't wake it.
- Raised to $0.25, it resumed (resumed:true), woke and answered; the other probe stayed asleep.

**Fixes, each from a fault seen live:**
- *launch-clock* (on main, e0e349ad9): githostd's 60 s token check counted from the job, so a wake
  that spent minutes restoring clones killed Claude Code as "plugin never came". It counts from the
  launch now. A session held at its spent budget sleeps instead of being kept up 30 min, and one that
  sleeps without answering its last message is a plain sleep, so the next message wakes it.
- *stuck-jobs* (branch): a leased job its runner never answered
  fails after 20 min of silence (SILENT_MS), however few times it was taken, so a stop queued behind
  it goes. A renew of a start no runner took becomes the agent's start.
- *container-first* (branch, lands with stuck-jobs): with container keys, a start that names no runner
  goes to the agent's own container. It goes beside the starter's computer only when that computer is
  named, or when there's no container. A named computer still needs its owner's leave (registrant,
  list, or the starter's own session on it), and with nowhere to run the start answers 422.
- *limit-wait* (branch runner-hosted/limit-wait). Tonight a weekly Claude
  usage limit put agents to sleep as "failed for good", which nothing woke. githostd (runner-reliable's
  runner-reliable/limits) now reports a 429 or 5xx failure as a plain sleep, plus `until` from the
  transcript's apiErrorParams.rate_limit_info.resetsAt. auth keeps Session.waitsUntil, holds wakes
  till then (wake check: "waiting"), and wakes the agent itself at until (session/waited). Its maker
  hears "X is waiting on its owner's Claude usage limit until T, and carries on by itself then" each
  time a wait begins.

**Open:** the supervisor notice for an agent that ends or fails unasked, and for a maker that's itself
down (asked product-head whether back-status's timeline already covers it). Whether stuck-jobs clears
prod-status's and prod-budget's hung stops is to check after deploy. If their stop is an untaken job,
not one stuck behind a leased job, it's a different fault.

## Where runner-hosted stands, and what's next (2026-12-16, moving to githost.ai)

**On githost main:** launch-clock (e0e349ad9), stuck-jobs with container-first (d78a1874b). runner-tree's
renew of a starting session (cee5a0e25) goes with stuck-jobs; both await sh-cfdeploy's next deploy,
which is what should clear prod-status's and prod-budget's hung stops on githost.ai.

**Branches on githost.ai, in landing order:**
1. `runner-hosted/limit-wait` (d4191a958): an agent asleep on its owner's Claude usage limit waits
   until it resets. githostd (runner-reliable's runner-reliable/limits, landing separately) sends
   `{state:"asleep", until}`; RunnerQueue carries `until` (outbox migration 0002) to auth; auth keeps
   Session.waitsUntil (migration session/0006), answers the wake check "waiting" till then, wakes it
   at `until` (actor message session/waited), and tells its maker. A land of it was running when this
   machine went offline: if it isn't on main, merge main into the branch, run
   `pnpm -s exec oxfmt --check` on the changed files and the workspace typecheck, and land it again.
   Two earlier lands failed on the mcp test fixtures and on formatting, both since fixed.
   **Not landed:** the last land was 8th in line when this machine went offline, and I stopped it
   before it took the lock. The branch at d4191a958 has passed every check but the tests, so land it
   first thing. runner-reliable's githostd half is on main (5105b5089): until limit-wait lands, a
   limit sleep is a plain sleep, so the next message wakes the agent, and auth ignores `until`.
2. `runner-hosted/session-moments` (ffe321581): built on prod-status's proposal/prod-status/6.
   Each session moment (started, waiting until T, resumed, failed, ended, each with a fixed why and the
   runner's words) is an `account/session` fact on the agent's stream to its home, where the timeline
   lists it. The maker's Inbox hears: waiting until T, "X is back at work", couldn't be woken,
   couldn't start, stopped without being asked. Session.View carries `failed {why, detail, at}` and
   `waitsUntil`. REST and MCP answer them as `failed` and `waiting_until`, and treat both as none when
   an older auth leaves them out. **prod-status lands it**, merged onto its /8, in one go once
   product-head says so, and sends me the SHA. Nothing more is planned on it. Before that land, check
   its files with oxfmt.
3. `runner-hosted/resume-past-refused` (ccd978496): one commit on main. A resume goes on from the last
   conversation that ran, past starts that never ran. Auth's session tests pass and it's formatted.
   Land after limit-wait.

**Decided, with reasons:**
- A limit (429) or an outage (5xx) is a plain sleep with `until`, not "failed for good". Only a why
  marks a failure, so an older server reads the new message as a plain sleep, which is safe.
- "Back at work" after a refused wake is said at the first plain sleep after it, because a wake that
  is refused still passes through running. The wait stays on the session until it runs, so the run
  after a limit is said to be back at work.
- The maker hears of a wait each time a wait begins, at most once a reset.
- Not built: passing a notice further up when the maker is itself down. product-head corrected the
  premise (it heard at 10:01). A fixed-call design needs the owner's listed compact state to tell a
  failed sleep from a plain one. Left until a case needs it.
- The runner image's apt line stays without Acquire::Retries: the mirrors lagged for hours, and
  plat-md's whole-build retry in images.yml covers it.

**Handed to others:** plans' CI minutes 12-vs-11 is plat-md's (a refused job stamped as started);
fixed on proposal/plat-md/charge-ran-1.

**Open, mine:** show the cap's wait reason on a session; count non-streamed answers over 8 MiB with a
bounded scan; an operator kill route for a container; the Remote Control computer-side test
(rc-test.md). The land.ts stale-copy ReferenceError (release before init) isn't reported to
platform-lead yet.
