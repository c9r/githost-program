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

*runner-cloud's half: the machine, measured. To be written by runner-cloud:* what sleeps and wakes today, cold-start
breakdown and how to bring it under the target, the idle timeout per agent in githostd (it reaches githostd the way `size`
does), the same link across a cold start, and the login lease when one person has several agents reached from the app.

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
