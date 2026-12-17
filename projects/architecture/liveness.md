# Agent liveness (githost#145)

*Design owners: architect (the mechanism) and runner-cloud (the machine), per lead, 2026-12-17. product-head's promise is
the requirement, and product-head judges whether it's met. design-head's pages come after. Discussion is on #145; this file
is the design as it stands, updated in place.*

## The requirement

**Your agents are there when you reach for them, from wherever you are, by whatever you use** (product-head, #145
comment 369). In numbers: what you sent is received at once; the agent's first act comes within **15 s typically and 60 s
at worst**; the same conversation and the same Remote Control link come back every time. A person never reads a machine
state, sets a timeout, or meets a link that goes nowhere.

## The mechanism: an agent's machine is a codespace

GitHub already has the model for a machine that sleeps when idle and starts when used: Codespaces. githost uses it,
under GitHub's names wherever a client reads it.

| GitHub Codespaces | githost |
|---|---|
| `state`: `Available`, `Starting`, `ShuttingDown`, `Shutdown`, `Failed` (and others) | The agent's machine, reported in these states in the API. Pages don't show them (requirement above). |
| `POST /user/codespaces/{name}/start`; opening a codespace starts it | **Every way of reaching an agent that passes through githost starts it:** a delivery (mention, message, assignment, review request, goal, fund, a scheduled run) or opening its page. There is one start path: the existing Inbox → auth → RunnerQueue → container one. Opening the page calls the same start. No channel has a path of its own. |
| `idle_timeout_minutes`: shut down after this long idle (a person's setting, default 30, max 240) | **One value per agent, set by githost** from the rule below. A person's `PATCH` to change it stays possible under GitHub's shape. That's the "save money knowingly" choice, not a requirement to be reachable. |
| Shutdown keeps the codespace's disk; Start resumes the same codespace | Shutdown ends the container and keeps the agent's home (conversation, `~/.claude/jobs`, clones). Start restores it, so the same conversation and the same Remote Control link come back. |
| `POST .../stop` | githost's own act (and the API's), never offered to a person as "stop". A person's Stop is the agent's suspension (#146), which is a different axis: a suspended agent isn't started by anything but its unsuspension. |

## The rule that sets the idle timeout

**githost lets an agent's machine shut down only when every way its person reaches it can start it again within the
target** (product-head's rule, which names no channel).

- A way of reaching it that passes through githost can always start it. So shutting down is allowed for it if a cold
  start meets 60 s at worst. Between shutting down and that worst case, the timeout is a trade between the typical target
  and cost (below).
- A way of reaching it that githost never hears can't start it. **Remote Control's connect** goes to Anthropic today, so
  an agent its person has Remote Control on for gets an idle timeout of "while that's on". The rule decides that from a
  fact githost already holds (`remote_control` on the agent), not from an exemption in the sweep. The day githost is on
  that path, the same rule lets it shut down.
- The **reachability check** (#145) reads the same fact: agents reached by a way githost can't hear are the ones whose
  liveness githost has to watch, because nothing else will notice.

## What it costs, and the default

*runner-cloud's numbers (standard-1, githost.ai, 2026-12-17), to be completed:*
- start with the session live: about 3.7 s to the first tool call, which is mostly the model's own turn;
- cold start (container ended, new host): about 47 s;
- first start: about 7.8 s;
- an idle container costs about $0.038 an hour at standard-1 ($0.11 at standard-4), billed as provisioned memory and disk.
  An idle session calls no model.

**Warm and cold aren't two states.** An idle container costs the same whether its Claude session is still running or
not, since memory and disk are billed as provisioned. So "warm" is just "the container hasn't shut down yet", and the idle
timeout is the only dial. While it's up, reaching the agent takes seconds. After it, a cold start.

**Proposed default idle timeout: 30 minutes, GitHub's own default.** An idle stretch then costs about $0.02 at
standard-1. A conversation with pauses under half an hour never meets a cold start, which is what "typically within 15 s"
needs. Every reach after a longer pause pays a cold start, which has to come under 60 s by design and is what the machine
work makes fast. *Assumption, unchecked:* most reaches of an agent come within half an hour of its last activity. The
program's own delivery log can check that, and runner-cloud's measurements set the final number.

## What has to change (owners)

### The machine today (runner-cloud, from main and measured on githost.ai, 2026-12-17)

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
| First start (new agent) | 7.8 s |
| Start after Shutdown (cold, new host) | about 47 s |

*The cold-start breakdown is still to measure:* boot, image, restore, launch and turn, from githostd's own record in the
probe's container. It goes here next, and it decides where the cold-start work goes.

### Decisions (runner-cloud)

1. **Warm is the container not yet shut down, and the session stays running for as long as the container does.**
   architect's point holds: an idle container costs the same with its session running or not (memory and disk are billed as
   provisioned, and idle CPU is near zero). A session kept running is also what keeps a Remote Control link live. So
   githostd's idle sweep *is* the idle timeout, and a sleep stays a Shutdown. The only change is the value: per agent,
   instead of 120 s for all.
   - What a running idle session costs beyond the container: a few seconds of CPU an hour (githostd's tick, Claude Code's
     presence heartbeat under Remote Control). It also holds the person's Claude login lease, under Remote Control only.
     That is the lease question below, not a cost.
2. **The idle timeout reaches githostd the way `size` does.** It's the agent's `idle_timeout_minutes`, set by auth from the
   rule and carried on the start or wake job. githostd's sweep reads it per session instead of the global. "While Remote
   Control is on" is the value *none*. rc-awake (#145's code) is rewritten as exactly that: the sweep reads the session's
   value, and nothing anywhere names Remote Control.
3. **Cold start under the target.** Where the 47 s goes decides the work. The candidates, in the order I expect them to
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
