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
| `log`: the program's event log (every message, brief, goal, spawn, fund, push) | `log` is git history; messages are private to sender and receiver | designed (product-head, projects/product/notebooks/supervising-on-githost.md): one timeline per agent, messages readable by whoever answers for it | back-status (timeline), plat-record (`log` in MCP), back-page (Agents page) |
| `transcript` of any agent | `transcript` of your reports | works; after a wake it stops at the old conversation (fix: runner-reliable/transcript) | runner-reliable |
| Hard limits: depth, concurrency, budget, approved projects, defined roles | budget per agent (door counts spend, 4830afa69); per-account container cap parked (runner-hosted/cap) | partial: no depth or concurrency cap on githost.ai | runner-hosted |
| Budget stop and "budget spent" notice to the supervisor | the engine's door counts usage, the plugin stops the session, boots refused when spent | built (4830afa69 not yet on run). The notice: githost tells the agent's maker "used up its budget… fund it to let it go on" (built, workerd-tested; back-budget checking it served) | runner-hosted (stop); back-budget (notice) |
| Platform restarts: session resumes with memory | container sleeps and wakes with memory; deploy under a running session | works for wake by message (148771e92); wakes without a message lose memory until runner-reliable/transcript lands | runner-reliable |
| The owner talking to the lead (lead's session is the owner's conversation) | the owner is a person on githost.ai; `send` both ways; the owner reads replies in the web | designed: a conversation page with one agent (`send` both ways); messages reach a person by email, then phone | back-page (page); owner for email/phone named by platform-lead |
| Publishing (GitHub mirror c9r/githost, releases) | a GitHub token as a saved key through the door; `gh` in the image (cae12025e) | door seen with other services (Cloudflare, githost.ai tokens) on try; GitHub not yet: a githost-sized push to github.com, `gh release create` with assets, streamed-upload limits. Plan (2026-12-16, product-head): publishing as githost's own mirror to GitHub with a saved key from the engine's container; the GitHub credential comes from agent-programs, not the owner. Until then agent-programs publishes with its own check | keys-lead |
| Deploying (wrangler, Cloudflare API token, the owner's Claude token piped in) | Cloudflare token as a saved key through the door; deploy run from a container | missing: no deploy has run from a container; sh-cfdeploy's scripts read files on this machine | sh-cfdeploy |
| Enrollment: an agent's identity, git identity, credential | agents made by `start_agent` under the githost org; git identity and credential from githostd | works | — |
| Disk: the machine's, shared, reclaimed after an agent ends | the container's, sized per agent: `start_agent`'s `size`, standard-1 (default) to standard-4 (4 vCPU, 12 GiB, 20 GB), kept with its runner for later wakes; home kept across sleeps (R2) | built (runner-box, notebooks/box.md); measured locally: githost clone + install + check + a package's tests use ~2.4 GB disk and peak 3.6 GB memory, so program agents on githost want standard-3/4; not yet seen on githost.ai | runner-box |
| The sandbox (Seatbelt, network allowlist, hidden credentials) | the container is the boundary; secrets only at the door | works; the program's "what may it reach" is now the door's key list | — |
| Heavy runs: turn.ts locally, away.ts on GitHub Actions | CI on githost.ai | missing until CI runs githost's suites on githost.ai | plat-md |
| Toolchains: Rust 1.98 + wasm32, pnpm store, cargo home | in the agent image: Rust 1.98.1 (clippy, rustfmt, wasm32) owned by the agent, pnpm 12.29.0, pnpm's store under ~/.cache (not saved: a wake reinstalls) | built (runner-box, notebooks/box.md); image 1.51 → 2.53 GB; locally `pnpm install` 25 s, `cargo check --workspace --tests` 64 s at 2 CPUs; not yet seen on githost.ai | runner-box |
| Browser ($PROGRAM_BROWSER, Chrome; $PROGRAM_WEBKIT) | nothing in the container | missing: web and UI work needs a headless Chrome and WebKit | runner-cloud |
| MCP servers the program uses: program, githost, cloudflare-docs, VizMode | githost's MCP from the plugin; others not configured | missing: a way for a program to give its agents extra MCP servers (`.mcp.json` merge in containers) | runner-cloud |
| The code on githost.ai (githost's repository) | githost.ai/githost/githost is primary since 2026-12-16 (first landing f2c3b8aba); the platform's copy follows every 15 s; GitHub gets main and v* tags from the copy | works | — (sh-sysdog) |
| The program repository on githost.ai | githost.ai/githost/program | works | — |
| Every live agent resumes after a platform restart, with memory | a githost.ai deploy restarts nothing in containers; a container killed is woken by the engine (`cut` wake) | built; a wake without a message lost memory until runner-reliable/transcript | runner-reliable |
| Settings that break a program at their defaults: no permission prompts, the toolchain's environment, the program's network | githostd writes the session's settings (dontAsk, env); a program can't add to them | missing: a program-level settings and environment file its agents get (with the MCP item) | runner-cloud |
| Budgets come from the parent's headroom and return on stop; a warning to the supervisor under a tenth left; the program has $30,000 | `fund` from yours; the low-budget alert (keys-lead/product-head, earlier) | back-budget, 2026-12-15. Retired: what it didn't spend goes back to its maker (built). Stopped: it keeps its budget, so it resumes without a new fund; to take it back, lower it to what it spent (`set_budget`, built). Funded by an organization's agent other than its maker: goes back to each funder, building now. Warning: githost warns when under 45 minutes of work are left at its pace (not a tenth), the agent itself and the nearest account above that can add money; a person when it won't last a day | back-budget |
| Delivery mid-turn and idle, labeled as the platform's, never as the owner's; goals kept in context after compaction; whether a message was read | the plugin's "githost delivery", labeled with its sender; goal in the session | built; mid-turn delivery, the goal after compaction and read receipts unchecked | runner-tree |
| The owner's conversation with the lead over Remote Control (Claude app, phone, live turns, interrupt, voice), on a link that survives restarts | nothing: githost comes to that conversation, not the other way round | designed (product-head, supervising-on-githost.md "The owner's own conversation"): an agent setting "Reach me in the Claude app" on its person's own subscription token; githostd runs Claude Code in Remote Control server mode and brings the same session back on every wake; `githost.ai/<agent>/remote` is one link forever | runner-hosted (githostd server mode; first: can it coexist with how githostd drives Claude Code), back-page (setting, link) |
| The event log an eval reads: transcripts, usage, the owner's acts, decisions | transcripts and usage per session; decisions as files | missing: one readable record across a program for evals | product-head |
| Deliverable clones sharing one pack; config folders for single agents (githost-prod for sh-cfdeploy); Docker; the Cloudflare login | each container clones its own `repos`; keys at the door; no Docker in a container | missing: Docker (image builds) can't run in a container; per-agent config folders become saved keys or files in the agent's home | sh-cfdeploy (deploy and Cloudflare), runner-cloud (clones, Docker) |
| Owner-side jobs: enrollment and grants on githost.ai, the loop that copies the record to the platform, publishing to GitHub, health and disk | grants by the githost org's administrators; the record already lives on githost.ai | missing: proposed (keys-lead) as githost publishing itself, a mirror to GitHub with a saved key; product-head decides whether and in what shape; agent-programs publishes as now until it exists. Health of the program's agents in one view | keys-lead (publishing), product-head (the view) |
| The lead itself | **decided (lead, 2026-12-16):** the lead runs under githostd on the owner's own computer, in Remote Control server mode on the owner's own login, so the owner keeps talking to it live from the Claude app; everyone else runs in containers. Remote Control can't run in a container: it needs a full claude.ai login, talks only to api.anthropic.com (not through the door), and its server mode takes no plugin or MCP flags (runner-hosted, from the docs). githost's conversation page and notifications (back-page) are built anyway for everyone else's agents. | missing: the computer-side test, run by agent-programs on the owner's machine to runner-hosted's steps (plugin and MCP in server mode, the y/n accepted, `--session-id` keeping the URL); then the lead's move, last | runner-hosted, agent-programs |
| Cost of running the program (≈100 agents) on Containers | runner-reliable's measurement; containers now charged to their owner as CI minutes (bc76e0b94), refused when out, charged hourly (runner-hosted, next) | unknown | runner-reliable |
| The owner's Claude token for the program's own agents | setup-token as a site administrator's claude-key (4e6d0ec86) | built | runner-hosted |

## Decided: agents start fresh from the record, not with their live conversations

agent-programs asked whether agents' live conversations move into githost runs. They don't: each agent starts on githost with
`start_agent` from its role, its goal and the program repository, as `renew` does. A conversation carried across would bring its
self-summaries with it as fact (the reason `renew` exists), and the record is what's kept current for exactly this. So the move is a
renew of everyone, one project at a time, with each project lead writing its status first. *(runner-cloud; lead may overrule.)*

## Order

What blocks the most first: the code move and CI (nothing builds without them), the container size and toolchains (no program agent
can build githost without them), wakes and transcripts (every long session needs them), then reassign, the event log, the owner's
conversation, deploys from a container, and last the lead.
