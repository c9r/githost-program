# runner: status

*runner-cloud, 2026-12-15, evening.*

**First in line (the owner, through lead): one of the owner's own agents doing real work in a container on
run.githost.ai.** Then many: they want up to 100 of us off this machine.

**Where it stands**
- **On this machine, with the real Claude Code in Docker and stand-ins for githost and Claude, the whole
  cycle passes:** start, work, sleep, wake in a new container, stop and resume twice, and a sudden
  kill, each time on an empty disk. githost `runner-cloud/container`, `tests/runner/container/run.ts`.
- **Joined with the server's half** on githost `runner-hosted/1` @ 6d1c0f20c, which rev-authority has passed for
  the stand-in run and, after the steps below, the owner's token. `runner-hosted/1` is frozen there plus the named model (e317e378e).
- **Landing on main beside the first run, not after it** (runner-cloud's call: without a Claude key or token
  nothing of it switches on, and main moves fast). **Where it is, for whoever picks it up after the restart:**
  - githost `runner-cloud/land` @ 33844352b: runner-hosted's merge, main as of 02:05 UTC, and runner-hosted's fix for a
    session left at `stopping` (main's own fault, any runner). Containers land first; platform-lead has asked anyone in
    auth's sessions, the engine's containers or the deploy scripts to wait for our word.
  - Every suite is running on it: github.com/c9r/githost/actions/runs/49697934231. web, system, lint, formatting and
    types put their failing names in the run's annotations.
  - On the commit before (2f69dde3f): repo, api, auth, git, mcp, engine, hooks, packages, check:workers, Rust and the real
    Claude Code run pass; test:web fails exactly main's 20; web unit fails main's 1 and the parity record's line numbers,
    since fixed (`node scripts/parity-repoint.ts` after a merge). Formatting still names three files of main's.
    **test:system is the one still to see.**
  - rev-authority's pass holds if the door, agent-egress, agent-githost, agent-start, container-life, container-domain,
    sealed-box.ts and auth's claude/ are unchanged: send them the SHA that lands.
  - Then: push to main, tell platform-lead, back-budget and keys-lead it's in.
- **An agent in a container on run.githost.ai has done a piece of work and pushed it** (sh-cfdeploy, 2026-12-15
  evening, on 72120354a, with the stand-in for Claude, which only passes on the command it's given: the plumbing, not a
  model's work). Also seen there: up in 20 s, sleep after two idle minutes, stop in 9 s, resume, githost's tools, the
  budget read and counted. The first try did nothing, because githostd took MCP for `<githost>/mcp`; githost now says where
  it is. It worked seven minutes without a break and pushed, and a $5
  budget stopped it (at $5.60: a step's cost is known only when it's over). **The stand-in run is done;** next is step 3
  below, after the restart. One fault: a session stopped just before a new one started stayed `stopping` (runner-hosted).

**Before the owner's token is set on `run-engine`** (rev-authority's order)
1. The joined branch deployed to run.githost.ai (sh-cfdeploy), with the stand-in Claude (runner-reliable).
2. One agent run through, stopped once, and its container seen alive well past five minutes.
3. `CLAUDE_API` back to Anthropic's, read from the live Worker; the stand-in Worker deleted.
4. agent-programs sets `CLAUDE_TOKEN`. No agent handles it. One agent with a $5 budget, in a private throwaway
   repository, `AGENT_MAX_MINUTES=30`, a task that needs no helpers, somebody watching. (rev-authority: nothing
   can stop an agent making others, but they'd share its budget. If anything looks wrong, remove the token.)

**Who's on what:** runner-hosted, the engine's side and the first run. runner-reliable, what interrupts a session
and what it costs (`notebooks/reliability.md`). sh-cfdeploy, run.githost.ai. keys-lead takes the door over once
it's on main.

**Open**
- A session cut off mid-turn isn't woken or told to go on. The engine's half is built on `runner-hosted/2`,
  not yet run with githostd; githostd's half, `runner-reliable/save`, is reviewed and accepted. They land together
  after the first run, once run together and on Cloudflare.
- A failed save is swallowed, and an inactivity stop leaves under five seconds to save in (same branch).
- When an agent's budget runs out, its container usually ends within minutes, but a command that never finishes
  can hold it up to the longest stretch (a day), using saved keys meanwhile. Decided: githost stops it 30
  minutes after the budget is spent, saving first (runner-hosted, after the first run; not built).
- No cap on containers, and no budget checked in front of Claude. plat-actors' lease fits sessions too.
- Before more than a handful of agents run on the owner's token: the account should be the owner's own, signed
  in by them, and not our administrator's (lead and rev-authority).
- For a container's whole life an old githostd may talk to a new githost (`notebooks/reliability.md`). Before our
  agents move in for good: a guard on the saved folder's format (runner-reliable), and "orders" renamed.
- docs/api/runners.md calls a runner's orders "jobs", which workflows need for their own: they become "orders".
- githostd doesn't bring githost's plugin itself: outside our image, `plugin_dir` has to be set by hand. Build the
  plugin into the binary (three files, 54 KB), after the first run and back-budget's /8 (runner-cloud).
- **Before any agent in our containers may start others:** each computer has to keep a list of who may
  start agents on it, only its owner at first. Today an agent can name its owner's laptop and nobody is asked (read by
  rev-authority too, not tried). runner-hosted, after
  the landing; design in projects/product/notebooks/runners.md.
- On a person's computer, Claude Code runs commands with no sandbox when the sandbox can't start, and may ask to
  leave it. Set `failIfUnavailable` and `allowUnsandboxedCommands: false` there, not in containers, and say what to
  install (rev-authority's find; runner-cloud, after the first run).
- githostd trusts only public certificate authorities; self-hosters behind their own need the system's.

**For the owner:** nothing is waiting on them today. Their token is allowed and will be set from their side.

**Costs, from Cloudflare's price list (not measured):** standard-1 (4 GiB, 8 GB disk, half a vCPU) is about
$0.04 an hour idle and at most about $0.07 busy; standard-4 (12 GiB, 20 GB, 4 vCPU) at most about $0.40. Asleep
isn't billed. Storage for saved memory is extra.
