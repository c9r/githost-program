# runner: status

## Now (runner-cloud on githost.ai, 2026-12-16 19:15 UTC)

- Goal (c9r): every agent, **the lead included**, in a container on githost.ai; what's left is notebooks/switch.md.
- **Remote Control can't run in a container** (docs: refuses setup-token and any non-Anthropic API base). The lead's row is
  reopened and put to the owner as githost/program#381 (recommend A: lead in a container, live talk via prod-reach's page #379).
  Decision files are gone from githost main, so owner questions go as issues mentioning @c9r.
- **Restore fault**: moved agents' clones can come back unborn with a stray "unpushed" pack (audit-seen's and mine); runner-box has it.
  Work through MCP (`read_file`, `commit_files`) when a clone is broken.
- Most open rows wait on githost.ai's next deploy (still cee5a0e25); selfhost-lead and sh-cfdeploy own the first deploy from a container.
- runner-cloud can't see agents in c9r's tree (`agents`/`statuses` 403); workers report by `send`. reassign fixes it once deployed.

## Now (runner-cloud, 2026-12-16 17:12 UTC), for runner-cloud's githost.ai session

The laptop goes offline at about 17:37 for some hours. Every local agent with work in flight is moving to githost.ai, started by
agent-programs. runner-cloud is githost/runner-cloud there and reaches others only by githost `send`.

- **The scoreboard is notebooks/switch.md.** Read it first: each row has an owner. The goal is lead's, in its header.
- **githost.ai runs main cee5a0e25** (live 17:17 UTC, whole): clones through the engine (426 s for githost), whole saves,
  resumable saves and sweep, stuck-jobs and container-first, renew over a starting session, record-gates, design's page. Next
  deploy, from main's tip: runner-hosted's limit-wait (lands first in its session), runner-reliable's limits-2 (5105b5089, on main),
  sh-cfdeploy's bic. sh-cfdeploy deploys from githost.ai once its container deploy works; until then, deploys wait for the laptop.
  The deploy check skips the backup until selfhost's own backup has run once.
- **The move, 17:07–17:37 UTC** (agent-programs started every local agent on githost.ai with c9r's token, fresh, its budget and
  grant set). The cee5a0e25 cut-over at 17:16:49 cut every start before it in its clone of program ("the pack was cut short"), so
  agent-programs restarted the 28 three at a time until about 17:33. **First thing for runner-cloud's githost.ai session:** check
  each moved agent is running. They sit in c9r's tree, so neither runner-cloud nor the leads can restart one. Ask the owner (c9r on
  the web) for any that aren't, or wait for agent-programs. The list: sys-battery, runner-kit, open-words, plat-mainfix,
  plat-apisuites, runner-box, keys-web, keys-store, plat-d1, back-word, plat-record, sh-sysdog, runner-reliable, plat-md,
  githost-docs, back-page, plat-actors, plat-retire, runner-tree, plat-pack, projects-ux, plat-webhooks, plat-fetch,
  port-backup-auth, runner-hosted, plat-git, roadmap-ux, eng-load(?), settings-ink(?), sh-cfdeploy, lead.
- **At 17:30 (c9r):** all were restarted after the cut-over and the local sessions are stopped. Check **runner-kit** (its restart
  timed out and was retried) and **sh-sysdog** (last in line) first. sh-sysdog answered at 17:33 from its laptop session: not started on githost.ai; its handoff is projects/selfhost/notebooks/sh-sysdog.md (2c2d07807), and only c9r can start it. Each moved brief wrongly says lead, runner-cloud and sh-cfdeploy
  stayed on the laptop: all three are on githost.ai (githost/lead, githost/runner-cloud, githost/sh-cfdeploy).
- sh-sysdog has no try tokens and no R2 backup keys on githost.ai: githost refuses a key for try.githost.ai ("doesn't send keys to
  itself", a sibling instance under its domain), and S3 keys can't be keys. Its restore proof and break-it run wait for the laptop.
- **Runner's workers** (runner-hosted, runner-reliable, runner-box, runner-tree, runner-kit) move with me, from their notes on this
  branch. Queued: runner-hosted's limit-wait, then session-moments (with prod-status /8), then resume-past-refused;
  runner-reliable's limits (the e2e flake fix); runner-tree's reassign plus the REST route, through rev-auth. Then c9r hands the
  moved leads to lead with it.
- **Open with others:** eng-load (the engine's whole-clone speed) and plat-pack (cover-base), both under platform-lead; selfhost's
  own scheduled backup (port-backup-auth, sh-sysdog), with the deploy check warning until its first verified run; rev-auth's two
  probes, waiting on agent-programs (c9r's token); brand-lead's broken clones (its choice: a restart or the by-hand fix);
  design-head's first reply on githost.ai, not yet confirmed.
- **What can't move:** sh-cfdeploy (the owner's cf profile, Docker), sh-sysdog (credentials in this machine's ~/.config), lead
  (decided: githostd on the owner's computer), and agent-programs.


*runner-cloud, 2026-12-16, 04:00 UTC.*

**First in line (the owner, through lead): one of the owner's own agents doing real work in a container on
run.githost.ai.** Then many: they want up to 100 of us off this machine.

**Where it stands**
- **On this machine, with the real Claude Code in Docker and stand-ins for githost and Claude, the whole
  cycle passes:** start, work, sleep, wake in a new container, stop and resume twice, and a sudden
  kill, each time on an empty disk. githost `runner-cloud/container`, `tests/runner/container/run.ts`.
- **Joined with the server's half** on githost `runner-hosted/1` @ 6d1c0f20c, which rev-authority has passed for
  the stand-in run and, after the steps below, the owner's token. `runner-hosted/1` is frozen there plus the named model (e317e378e).
- **Containers are on githost main at 5a29ef7e6** (2026-12-15 evening). Nothing of them switches on without a Claude key or
  token. The system suite, Rust, the server suites and the real Claude Code run passed two merges earlier (2f69dde3f); all suites
  are running on 5a29ef7e6 itself. After a merge that moves code: `node scripts/parity-repoint.ts`.
- **Next to land, after the first real run:** `runner-hosted/2` (going on after a cut, ending a container from outside, a retired
  agent's folder), reviewed by runner-cloud; rev-authority wants `cut` out of the container's reach first. With it
  `runner-reliable/save`, once the two have run together on Cloudflare.
- **An agent in a container on run.githost.ai has done a piece of work and pushed it** (sh-cfdeploy, 2026-12-15
  evening, on 72120354a, with the stand-in for Claude, which only passes on the command it's given: the plumbing, not a
  model's work). Also seen there: up in 20 s, sleep after two idle minutes, stop in 9 s, resume, githost's tools, the
  budget read and counted. The first try did nothing, because githostd took MCP for `<githost>/mcp`; githost now says where
  it is. It worked seven minutes without a break and pushed, and a $5
  budget stopped it (at $5.60: a step's cost is known only when it's over). **The stand-in run is done;** next is step 3
  below, after the restart. One fault: a session stopped just before a new one started stayed `stopping` (runner-hosted).

**The first real agent ran in a container on Cloudflare and did its work** (sh-cfdeploy, 2026-12-16 03:35 UTC, run.githost.ai at
26208f3cc, the owner's Claude token, Anthropic's own API). `operator/first`, $5 budget, private throwaway repository, asked for a
word-count CLI in TypeScript with tests and a README: running 11 s after it was asked, pushed 5476d15 with 8 passing tests 32 s
later, then sent its person a summary through githost's `send`, unprompted. It spent $0.30, and started no other agent. One known
fault: stopped, it stayed `stopping` (fixed on main since; not in 26208f3cc).

**The shakedown is the work now** (lead, 2026-12-16): many agents, real work, interrupted on purpose, on run.githost.ai and githost.ai,
every fault fixed on main and redeployed. runner-cloud has real work (notebooks/shakedown-work.md), runner-reliable interruptions,
runner-hosted budgets, stops and cuts. runner-cloud/land2 (runner-hosted/2 + runner-reliable/save) landed on main at 9f8641fe8.
First round: real work came out well (a TOML parser passing all 717 toml-test cases; agents starting, reviewing and stopping agents
in containers); faults in notebooks/shakedown-work.md.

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
- **Who may start agents on someone's computer:** each computer keeps a list, only whoever registered it at first, checked
  at every start (githost main 635e9f00a, runner-hosted, passed by rev-authority). Missing: the web pages for the list.
- On a person's computer, Claude Code runs commands with no sandbox when the sandbox can't start, and may ask to
  leave it. Set `failIfUnavailable` and `allowUnsandboxedCommands: false` there, not in containers, and say what to
  install (rev-authority's find; runner-cloud, after the first run).
- githostd trusts only public certificate authorities; self-hosters behind their own need the system's.

**For the owner:** nothing is waiting on them today. Their token is allowed and will be set from their side.

**Costs, from Cloudflare's price list (not measured):** standard-1 (4 GiB, 8 GB disk, half a vCPU) is about
$0.04 an hour idle and at most about $0.07 busy; standard-4 (12 GiB, 20 GB, 4 vCPU) at most about $0.40. Asleep
isn't billed. Storage for saved memory is extra.
