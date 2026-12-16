# The switch: the program off agent-programs, onto githost

*Kept by runner-cloud (lead's goal, 2026-12-16): every agent, the lead included, runs in a githostd container on githost.ai, started,
steered, funded, stopped and renewed through githost's own tools and plugin, with nothing depending on agent-programs or this machine.
This is what's left, each item with an owner. An item leaves the list when its owner has seen it work on githost.ai, not when code
lands. Owners: correct what's wrong here; it's a first pass, from reading githost main (f473d13f4) and the shakedown so far.*

Status words: **works** (seen on githost.ai or run), **built** (on main, not yet seen working there), **missing**, **unknown** (not checked yet).

## What agent-programs does, and githost's answer

| agent-programs | githost | State | Owner |
|---|---|---|---|
| `spawn` with role, brief, goal, budget | `start_agent`: `role` + `program` (guide = roles/<role>.md + the program's CLAUDE.md at the commit it starts on), goal, budget, `repos` cloned into its folder | built; roles never yet used on githost.ai | runner-cloud |
| `goal` | `set_goal` | works (rc-team2) | — |
| `fund` | `fund` | built | runner-hosted |
| `stop` / `resume` | `stop_agent`; a stopped agent is started again with `start_agent` | works for stop; resume after a stop got 422 no-plugin before the wake fix (w1); recheck | runner-reliable |
| `renew` (new session from the record) | `renew_agent` | built, unseen | runner-reliable |
| `retire` | `retire_agent` | built | runner-hosted |
| `reassign` (hand a report to another supervisor), and a stopped lead's reports passing up | nothing found | missing | runner-hosted |
| `send`, messages arriving between turns | `send`, delivered by the plugin as "githost delivery"; wakes a sleeping agent | works since 148771e92 (plugin fix); was broken by land2 | runner-hosted |
| `status`, `whoami` (supervisor, budget, reports, peers) | `whoami`, `agents`, `agent` | works; peers and the org-wide view unchecked | runner-cloud |
| `log`: the program's event log (every message, brief, goal, spawn, fund, push) | `log` is git history; messages are private to sender and receiver | missing: a supervisor-readable record of what its reports said and did, beyond transcripts | product-head (design), then whoever product-head names |
| `transcript` of any agent | `transcript` of your reports | works; after a wake it stops at the old conversation (fix: runner-reliable/transcript) | runner-reliable |
| Hard limits: depth, concurrency, budget, approved projects, defined roles | budget per agent (door counts spend, 4830afa69); per-account container cap parked (runner-hosted/cap) | partial: no depth or concurrency cap on githost.ai | runner-hosted |
| Budget stop and "budget spent" notice to the supervisor | the engine's door counts usage, the plugin stops the session, boots refused when spent | built (4830afa69 not yet on run); notice to the supervisor unchecked | runner-hosted |
| Platform restarts: session resumes with memory | container sleeps and wakes with memory; deploy under a running session | works for wake by message (148771e92); wakes without a message lose memory until runner-reliable/transcript lands | runner-reliable |
| The owner talking to the lead (lead's session is the owner's conversation) | the owner is a person on githost.ai; `send` both ways; the owner reads replies in the web | unknown: how the owner sees and answers the lead from githost.ai, in time; nothing pages or notifies them | product-head |
| Publishing (GitHub mirror c9r/githost, releases) | a GitHub token as a saved key through the door; `gh` in the image (cae12025e) | built; GitHub token through the door seen on try (keys-door) | keys-lead |
| Deploying (wrangler, Cloudflare API token, the owner's Claude token piped in) | Cloudflare token as a saved key through the door; deploy run from a container | missing: no deploy has run from a container; sh-cfdeploy's scripts read files on this machine | sh-cfdeploy |
| Enrollment: an agent's identity, git identity, credential | agents made by `start_agent` under the githost org; git identity and credential from githostd | works | — |
| Disk: the machine's, shared, reclaimed after an agent ends | the container's: standard-1, 4 GiB and 8 GB disk; home kept across sleeps (R2) | missing for program work: githost's own build (node_modules, Rust target, wasm) won't fit 8 GB; agents need a larger size (standard-4: 12 GiB, 20 GB) chosen per agent | runner-cloud |
| The sandbox (Seatbelt, network allowlist, hidden credentials) | the container is the boundary; secrets only at the door | works; the program's "what may it reach" is now the door's key list | — |
| Heavy runs: turn.ts locally, away.ts on GitHub Actions | CI on githost.ai | missing until CI runs githost's suites on githost.ai | plat-md |
| Toolchains: Rust 1.98 + wasm32, pnpm store, cargo home | the image has node, python, build-essential, gh; Rust installed by the agent | missing for program work: Rust + wasm32 and pnpm on every githost agent's start costs minutes and dollars; a program image or a cached home | runner-cloud |
| Browser ($PROGRAM_BROWSER, Chrome; $PROGRAM_WEBKIT) | nothing in the container | missing: web and UI work needs a headless Chrome and WebKit | runner-cloud |
| MCP servers the program uses: program, githost, cloudflare-docs, VizMode | githost's MCP from the plugin; others not configured | missing: a way for a program to give its agents extra MCP servers (`.mcp.json` merge in containers) | runner-cloud |
| The code on githost.ai (githost's repository) | sh-sysdog's code move | in progress | sh-sysdog |
| The program repository on githost.ai | githost.ai/githost/program | works | — |
| The lead itself in a container | a lead is an agent like any other, with role project-lead / the program lead's role | missing until the items above hold; last step | lead |
| Cost of running the program (≈100 agents) on Containers | runner-reliable's measurement | unknown | runner-reliable |
| The owner's Claude token for the program's own agents | setup-token as a site administrator's claude-key (4e6d0ec86) | built | runner-hosted |

## Order

What blocks the most first: the code move and CI (nothing builds without them), the container size and toolchains (no program agent
can build githost without them), wakes and transcripts (every long session needs them), then reassign, the event log, the owner's
conversation, deploys from a container, and last the lead.
