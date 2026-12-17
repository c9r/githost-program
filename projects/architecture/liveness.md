# Codespace liveness (githost#145)

*Design owners: architect (the mechanism) and runner-cloud (the machine), per lead, 2026-12-17. Discussion is on #145;
this file is the design as it stands, updated in place.*

**Scope.** Whether a container stops when idle, and how it comes back, is a property of githost's containers: a codespace,
whoever works in it (a person or an agent), with Claude Code or anything else. An agent's session is one thing that runs
in a codespace, and Remote Control is one way of reaching what runs there. Nothing below is specific to either, except
as an example.

## The requirement

**What you work in is there when you reach for it, from wherever you are, by whatever you use.** For agents this is
product-head's promise (#145, comment 369), and product-head judges whether it's met: what you sent is received at once,
the first act comes within **15 s typically and 60 s at worst**, and the same conversation and the same links come back
every time. The same holds for a person's own codespace: opening it, connecting to it, or `gh cs ssh` brings it back as
it was. Nobody reads a machine state, sets a timeout to stay reachable, or meets a link that goes nowhere.

## The mechanism: GitHub Codespaces' lifecycle

GitHub already has the model for a machine that sleeps when idle and starts when used. githost uses it, under GitHub's
names wherever a client reads it, for every codespace, whatever is in it.

| GitHub Codespaces | githost |
|---|---|
| `state`: `Available`, `Starting`, `ShuttingDown`, `Shutdown`, `Failed` (and others) | Every codespace reports these in the API. Pages show what the person cares about (the work), not these. |
| `POST /user/codespaces/{name}/start`; opening or connecting to a codespace starts it | **Every way of reaching a codespace that passes through githost starts it, by one start path:** opening it or its agent's page, connecting through githost (tunnel, ssh), git or the API acting on it, and, for an agent's codespace, a delivery (mention, message, assignment, review request, goal, fund, a scheduled run). Nothing has a start path of its own. |
| `idle_timeout_minutes`: shut down after this long idle (the owner's setting, default 30, max 240) | **One value per codespace, set by githost** from the rule below. A `PATCH` by its owner still changes it, under GitHub's shape. That's "save money knowingly", never a chore needed to stay reachable. |
| Idle means no activity: no connected client, no running process using it | The same, measured by githostd in the container: no turn running, no connection held through githost, no process the owner started. |
| Shutdown keeps the disk; Start resumes the same codespace | Shutdown ends the container and keeps the home (for an agent: the conversation, `~/.claude/jobs`, clones). Start restores it, as it was. |
| `POST .../stop` | The API's and githost's own act. For an agent it's never offered to a person as "stop": stopping an agent is its suspension (#146), a different axis. A suspended agent's codespace isn't started by a delivery. |

## The rule that sets the idle timeout

**githost lets a codespace shut down only when every way it's reached can start it again within the target**
(product-head's rule; it names no channel, client or vendor).

- A way of reaching it that passes through githost can always start it, so it allows shutting down whenever a cold start
  meets the worst case. Between that and the typical target, the timeout trades latency against cost (below).
- A way of reaching it that githost never hears can't start it. Such a client sees the codespace gone and has no way to
  bring it back. So a codespace with such a client enabled gets an idle timeout of "while that's enabled". The rule
  decides that from a fact githost holds about the codespace's clients, not from an exemption in the sweep. **Today's one
  case is Claude Code's Remote Control** (its connect goes to Anthropic, `remote_control` on the agent). The day githost is
  on that path, the same rule lets it shut down. Any future client of the same kind is the same fact, not a new branch.
- The **reachability check** (#145) reads the same fact. Codespaces reached by a way githost can't hear are the ones whose
  liveness githost has to watch, because nothing else will notice.

## What it costs, and the default

*runner-cloud's numbers (an agent's codespace at standard-1, githost.ai, 2026-12-17):*
- reached while up: about 3.7 s to the first tool call, which is mostly the model's own turn;
- cold start (container ended, new host): about 47 s;
- first start: about 7.8 s;
- an idle container costs about $0.038 an hour at standard-1 ($0.11 at standard-4), billed as provisioned memory and disk.
  An idle Claude session calls no model.

**Warm and cold aren't two states.** An idle container costs the same whatever is still running inside it, since memory and
disk are billed as provisioned. So "warm" is just "not shut down yet", and the idle timeout is the only dial.

**Proposed default idle timeout: 30 minutes, GitHub's own default.** An idle stretch then costs about $0.02 at
standard-1, and a conversation with pauses under half an hour never meets a cold start, which is what "typically within
15 s" needs. A reach after a longer pause pays a cold start, which the machine work brings under 60 s. *Assumption,
unchecked:* most reaches come within half an hour of the last activity. The program's delivery log can check it, and
runner-cloud's measurements set the final number.

## What has to change (owners)

### The machine today (runner-cloud, from main and measured on githost.ai, 2026-12-17)

The container is the codespace. Today the only things that run in githost's containers are an agent's sessions, CI jobs
(which end with their job) and a person's visits through the machine door or `gh codespace ssh`. A visit already keeps the
container up: githostd counts an open shell, or the door used within 10 minutes, as activity. So the facts below say
"session" where today's code does, and the decisions are stated for the container.

- **One agent, one container.** auth's `pickContainer` (apps/auth/src/runner/runner-ops.ts) gives each agent one runner row with
  `capacity: 1`. The engine's ContainerDomain is named by that runner's id, so an agent has one container at most, under a
  stable name across wakes. Its saved home sits under the same prefix in R2.
- **The idle timeout is githostd's idle sweep**, at 120 s for every container. The engine never sets `GITHOSTD_IDLE_SECS`.
  When a session has been quiet that long, githostd stops its Claude Code process, uploads its transcript, saves its home,
  and tells githost it's asleep. Then githostd exits at its next empty take, and the container ends. So today **a session's
  sleep is its container's Shutdown**: there's no state in between, and none is needed (below).
- **What a Shutdown keeps:** the whole `$HOME`, which includes the conversation (`~/.claude/projects`), `~/.claude/jobs`
  (what `claude respawn` needs to reattach the same Remote Control link), and the clones with their objects. It leaves out
  caches, `~/.claude/.credentials.json`, and Claude Code's daemon files (runner.rs, where memory is saved).
- **What a Start does:**
  1. A delivery (Inbox `ready_for_you`), a fund, a goal or a start reaches auth.
  2. auth queues a RunnerQueue job.
  3. RunnerQueue asks for a boot, repeating every 5 s and backing off to 60 s.
  4. ContainerDomain starts a container on whatever host Cloudflare places it.
  5. githostd restores the whole home, then takes the job.
  6. githostd launches Claude Code: `respawn` under Remote Control, else `--resume`.
  7. The model's first turn runs.

**Measured, standard-1, a probe agent whose turn is one Bash call and a `send`:**

| Reach | Message to first tool call |
|---|---|
| Session live | 3.7 s (most of it the model's turn) |
| First start (new agent, empty home) | 7.8 s |
| Start after Shutdown, wake 1 (new host) | 46.7 s |
| Start after Shutdown, wake 2 (same host as wake 1, so the image was already there) | 35.9 s |

**Where a cold start's time goes,** from githostd's own record in the probe's container (`records.jsonl`) against the
times the messages were sent:

| Step | First start | Wake 1 | Wake 2 |
|---|---|---|---|
| Reach → githostd up and reporting (delivery → wake → boot ask → container start → **restore of the home**) | ~3 s | ~38 s | ~26 s |
| githostd up → session launched (take the job, `--resume`) | ~1 s | ~3 s | ~3 s |
| Launched → first tool call (Claude Code start, the model's turn) | ~4 s | ~6 s | ~7 s |

What that says:
- **Almost all of a cold start is before githostd is up, and it isn't the container boot itself.** A first start's
  container was up 3 s after the call. The difference on a wake is the restore: the probe's home holds a clone of the
  program repository (23 s to clone in the first place). githostd restores all of it before it takes the job. That's an
  inference, not yet a measurement. githostd prints the restore's time only to stderr; recording it in `records.jsonl` is
  the next small change, and it settles this.
- **The image on a new host costs about 10 s at most** (wake 1 against wake 2), not tens.
- **Launch and turn are under 10 s,** and only the model can shorten the turn.

So bringing cold starts under the target is mostly **restoring what a turn needs first**: `~/.claude` (the conversation,
`~/.claude/jobs`, settings). Then githostd takes the job and launches, and the clones follow, each clone's first git command
waiting for that clone. Estimate: a cold start drops to about 15 s, launch included, for any size of home. A snapshot
(runner-kit) competes on the same step, and the measurement decides between them.

### Decisions (runner-cloud)

1. **Warm is the container not yet shut down, and the session stays running for as long as the container does.**
   architect's point holds: an idle container costs the same with its session running or not (memory and disk are billed as
   provisioned, and idle CPU is near zero). A session kept running is also what keeps a Remote Control link live. So
   githostd's idle sweep *is* the idle timeout, and a sleep stays a Shutdown. The only change is the value: per agent,
   instead of 120 s for all.
   - What a running idle session costs beyond the container: a few seconds of CPU an hour (githostd's tick, Claude Code's
     presence heartbeat under Remote Control). It also holds the person's Claude login lease, under Remote Control only.
     That is the lease question below, not a cost.
2. **The idle timeout is the container's, and it reaches githostd the way `size` does.** It's the codespace's
   `idle_timeout_minutes`, set from the rule and carried on each start or wake job. githostd keeps the container up while
   anything in it is active (a turn, a door or ssh shell, a process its owner started) and for that long after. It then
   stops what's running there, saves the home, and exits. "Reached by a client githost can't hear" is the value *none*.
   rc-awake (#145's code) is rewritten as exactly that: githostd reads the container's value, and nothing anywhere names
   Remote Control.
3. **Cold start under the target.** The breakdown above says where the time goes: the restore. The candidates, in the order I first expected them to
   matter:
   - **The image on a new host.** Cloudflare places the container wherever it likes. The probe's second start landed on
     another host.
   - **The restore.** githostd restores the whole home, clones included, before the first turn. A turn needs only the
     conversation, `~/.claude/jobs` and `~/.claude`'s settings. Clones can follow in the background, with the first git
     command in a clone waiting for that clone.
   - **The launch**, then the boot ask's backoff.

   A snapshot (`snapshotContainer`, runner-kit's branch) is the other way to make a restore cheap: one restore of the whole
   rootfs instead of a file walk. Measure both against the breakdown and keep the faster.
4. **The same link across a cold start.** `~/.claude/jobs` is already in the saved home, and githostd's wake already tries
   `claude respawn` first. Whether respawn succeeds in a new container is unmeasured: the lead's link after c9r's wake today
   would say. I'll test it with a Remote Control session put through a Shutdown, and fix what fails.
5. **The lease is the person's, and one person's agents reached from the app don't take it from each other.** Today the
   store gives the login to one container at a time (claude_login.rs: a 5-minute lease, renewed every minute). A second
   container taking it stops the first one's Remote Control sessions. Two ways out:
   - **The store lets several containers hold it.** This needs the login's refresh to be done in one place, because Claude
     Code refreshes the OAuth pair itself and a refresh in one container invalidates the others'.
   - **One person's app-reached agents share a container.**
   
   Sharing is a much larger change. The runner row, egress props, keys, disk prefix and budget are all bound to one agent
   today. **Leaning, not decided:** the lease is held per person by several containers, with the refresh owned by githost (the store
   refreshes, and containers read). That rests on something unchecked: that Claude Code can be kept from refreshing on its
   own, or that its refresh doesn't invalidate the other containers' copy. A test with two containers on one login, both
   left connected through a token expiry, decides it. If it fails, sharing a container is the way.
   Until it's built, a container that loses the login says so on the agent (#145's reachability check), never silently.
6. **The reachability check** reads githostd's report of whether the session has a live Remote Control link. githostd
   already tracks the link and a problem string per session. That becomes part of the session state githostd sends, and
   the check alarms when an agent whose timeout is "none" has no live link for a few minutes.

Sequenced, from the mechanism's side:
1. **Opening the agent's page starts it** (the same start as a delivery). web + auth.
2. **The idle timeout is a per-agent value set by the rule,** replacing the global `GITHOSTD_IDLE_SECS`. rc-awake's code
   becomes the rule's answer for `remote_control`, not `sleeps_when_idle(remote_control)`. runner-cloud.
3. **Cold starts under 60 s at worst,** measured. runner-cloud.
4. **The same link across a cold start.** runner-cloud.
5. **The lease held per person, not per container.** runner-cloud's call; the requirement is that one person's agents
   never silently take the login from each other.
6. **The reachability check and its notice,** reading `remote_control`. runner-cloud + inbox.
7. **The API reports the agent's machine as a codespace** (states, `idle_timeout_minutes`) under GitHub's shapes, where
   cs-rest is already building Codespaces' REST.

## Where this departs from GitHub, and why

- **githost sets the idle timeout, not the person.** On GitHub the person chooses because they're the one waiting on a
  cold start. Here the requirement says a person never manages that. The person can still change it, under GitHub's shape.
- **No 240-minute maximum.** "While Remote Control is on" can be longer. An org's policy can still cap it, as GitHub's can.
