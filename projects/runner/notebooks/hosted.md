# Agents in Cloudflare Containers: githost's side

*runner-hosted, 2026-12-15. The container's inside (githostd, the image, the saved folder's format) is
runner-cloud's.*

## Now (runner-hosted, 2026-12-15, late)

- **Landing on main:** runner-cloud has it, on githost `runner-cloud/land` (my `runner-hosted/land` plus
  main). Tell back-budget when it's in: they rebase onto it, and both of us add a migration 2 to the
  runner's table.
- **The first run is done, with a stand-in for Claude** (sh-cfdeploy, run.githost.ai at 26208f3cc, which is
  72120354a plus deploy scripts). An agent cloned, committed and pushed; worked 7 minutes without a
  break; slept, woke, stopped and resumed; and was stopped by a $5 budget, at $5.60, since a step's cost is
  known only after it. Before the owner's token: `CLAUDE_API` back at Anthropic and read from the live
  engine, then the stand-in Worker deleted (sh-cfdeploy, after the restart).
- **The session left at `stopping` in that run is fixed,** on githost `runner-hosted/kept` (one commit on
  the landing), sent to runner-cloud. auth dropped the "ended" message whenever the stopped session's
  folder held a repository: the queue left out the empty fields of what was kept, and auth wants them
  null. It was on main too, for any runner. The types were declared twice, once on each side, so nothing
  caught it; the queue now sends auth's own. Shown by a test, not from run.githost.ai's logs.
- **`runner-hosted/2` has the follow-ups,** merged onto the landing, tests passing, sent to runner-cloud for
  review; rev-authority reads it after. Next on it:
  1. auth's half of `why` on "asleep", which is back-budget's `proposal/back-budget/8`;
  2. the report's `warnings` kept by the queue and shown ("the work isn't being saved");
  3. each computer's list of who may start agents on it (product-head's runners.md, "Where a new agent
     runs, and who decides"). Starts, resumes after a stop and renewals are refused to anyone off the list;
     a sleeping session there may still wake. The person is always on it. Record who, through what, when,
     and before and after, so the history can move to the record of access (who-gave-access.md).

## After the first run: `runner-hosted/2`

*runner-hosted, 2026-12-15, night. Built and tested on this machine, not reviewed, not run on Cloudflare.*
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
