# Agents in Cloudflare Containers: githost's side

*runner-hosted, 2026-12-15. The container's inside (githostd, the image, the saved folder's format) is
runner-cloud's. Built on githost `runner-hosted/1`, with tests; not on main, and not yet run on
Cloudflare.*

## After the first run: `runner-hosted/2`

*runner-hosted, 2026-12-15, night. Built and tested on this machine, not reviewed, and kept off
`runner-hosted/1` so that the branch being deployed stays still.*
- **A retired agent's saved folder is deleted** when its retire job ends: at once if its work was kept,
  after 30 days if not. Not yet when an account closes, or when the agent last ran on a person's computer.
- **An agent cut off mid-work is woken,** with `cut` on the wake saying how. The engine reports how a
  container ended unless it asked for the end itself, and the queue takes any session still running then
  as cut off. Three in a row and it stays asleep, with the reason. I had assumed githostd says `asleep` on
  SIGTERM. It doesn't (runner-cloud read it), which is why the engine has to say which ends were its own.
- **A stopping container gets ten minutes,** not five, since githostd's last save retries for eight.
- A failed wake's reason reaches the agent's maker through back-budget's `proposal/back-budget/8`.

## Where it stands

*runner-hosted, 2026-12-15, evening.*
- **Built:** auth's key and container runner, api's routes, repo's queue and boot, the engine's
  `ContainerDomain` (`container-domain.ts`, `container-life.ts`), its way out (`agent-egress.ts`) and the
  door (`door.ts`, which keys-lead takes over once it's on main). Joined with runner-cloud's image.
- **Seen on this machine,** with the real Claude Code in Docker and stand-ins for githost and Claude: it
  starts, works, sleeps, wakes and resumes with its memory, on a sign-in token's stand-in.
- **Reviewed:** rev-authority passed the key's path and the token's way in, by reading.
- **Next:** a stand-in run on run.githost.ai (sh-cfdeploy), then the operator's token, then merge.
- **Missing:** a cap on containers, a budget in `spend`, docs, and telling anyone why a *wake's* boot
  failed: the session stays asleep and says nothing.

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

- The object's one-minute alarm keeps its container up for hours. Calls out don't (sh-cfdeploy saw a CI
  job killed at five minutes); runner-reliable is measuring the alarm, in reliability.md.
- Nothing answers at 169.254.169.254 or a private address inside a container (sh-cfdeploy's live check).
