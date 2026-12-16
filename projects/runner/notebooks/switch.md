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
| `fund` | `fund` | **works** on githost.ai (runner-hosted, 20:20Z: +$0.25 in the probe's whoami, and its session got the "funded" delivery) | — |
| `stop` / `resume` | `stop_agent`; a stopped agent is started again with `start_agent` | **works** (runner-hosted, 20:20Z on githost.ai: a stopped probe started again resumed with its memory). Resume past refused starts: runner-hosted/resume-past-refused, landing (platform-lead) | — |
| `renew` (new session from the record) | `renew_agent` | **works** on githost.ai (runner-hosted, 20:25Z: a fresh session with no memory of the old one, answering) | — |
| `retire` | `retire_agent` | **works** on githost.ai (runner-hosted, 20:30Z: two probes retired, gone from `agents`, unspent budget back to the maker, `agent` 404) | — |
| `reassign` (hand a report to another supervisor), and a stopped lead's reports passing up | nothing yet; retire already moves children up (tree-ops moveChild), so it's a move, not a new structure (notebooks/tree.md) | **built: on githost main c36d4b2e4** (runner-tree, 2026-12-16 ~21:30Z; passed by rev-auth at 40805d2ff, then merges of main only, tree migrations renumbered to v10–v11): a creator moves a direct report under another (MCP `reassign`; REST `POST /api/v3/users/:agent/reassign {to}` so a person, c9r, can hand leads to lead); narrowed to the new creator's covers first; budget exact; `creator` and `funds` audit entries; a stopped agent's reports pass up on an explicit stop only. **Works on githost.ai** (runner-tree, 21:34Z, live ed6b3454e): rt-c1 ($0.30, issues+pull_requests write) reassigned to rt-t1 ($0.50, issues write only). It was under rt-t1 within a second: its grant narrowed to rt-t1's (pull_requests dropped), rt-t1's budget went to $0.80 with $0.30 allotted, and my allotted and headroom were unchanged. Then stop rt-t1: rt-c1 was back under me within seconds, its chain [runner-tree, c9r], with rt-t1 at $0.50 and nothing allotted. whoami's `chain` lagged up to a minute, from the front's 60 s seal cache. Next: c9r hands the moved leads to lead (one REST call each) | runner-tree |
| `status` across the program: the lead sees every agent and how it stands | `agents` lists only the asker's own tree. The leads were started with c9r's token, so they sit in c9r's tree, and an agent lead or runner-cloud sees none of them; only agent-programs (as c9r) sees the whole program | decided (runner-tree, 2026-12-16): no program-wide view. Once lead is a githost agent made by c9r, beside the leads, c9r reassigns the moved leads to lead, so lead's `agents`, stop, goal and fund cover them. Each lead keeps its budget whole, and lead funds it from then on. Lead's grant ("all" with administration) covers the leads', so none is narrowed; check that before moving. Needs reassign landed, plus `POST /api/v3/users/:agent/reassign` so a person can call it (runner-tree). Found when the owner asked for a count | runner-tree |
| `send`, messages arriving between turns | `send`, delivered by the plugin as "githost delivery"; wakes a sleeping agent | works since 148771e92 (plugin fix); was broken by land2 | runner-hosted |
| `status`, `whoami` (supervisor, budget, reports, peers) | `whoami`, `agents`, `agent` | works; peers and the org-wide view unchecked | runner-cloud |
| `log`: the program's event log (every message, brief, goal, spawn, fund, push) | `log` is git history; messages are private to sender and receiver | designed (product-head, projects/product/notebooks/supervising-on-githost.md): one timeline per agent, messages readable by whoever answers for it | back-status (timeline), plat-record (`log` in MCP), back-page (Agents page) |
| `transcript` of any agent | `transcript` of your reports | works; after a wake it stops at the old conversation (fix: runner-reliable/transcript) | runner-reliable |
| Hard limits: depth, concurrency, budget, approved projects, defined roles | depth: a chain at most 8 deep (auth, MAX_CLAIMS_CHAIN); concurrency: an owner's agents draw on its Tenant's session places, 20 by default, set per account; past it a start waits and says so (0aeee75d5); budget per agent, counted at the door | built. Places unchecked live: setting them is a site administrator's (`PUT /api/v3/admin/accounts/{login}/places`, docs/api/billing.md), which no runner agent is, so the check waits for one (runner-hosted, 20:55Z). The githost org's places should be ~100 for the program | sh-cfdeploy or an administrator (places) |
| Budget stop and "budget spent" notice to the supervisor | the engine's door counts usage, the plugin stops the session, boots refused when spent | **works** on githost.ai (runner-hosted, 20:38–20:55Z, probe rh-stop1 at $0.30 given work to overrun it): the maker heard "$0.14 left, about 5 minutes at its pace", then "used up its budget of $0.30: fund it to let it go on"; a start while spent was refused (422 `budget`, "fund it first"); its session went asleep about 3 minutes after the notice; funded $0.30, it resumed (`resumed: true`), went on, and spent that too ("used up its budget of $0.60"). It spent $0.43 of the first $0.30: a step's cost is known only when it's over | — |
| Platform restarts: session resumes with memory | container sleeps and wakes with memory; deploy under a running session | works for wake by message (148771e92); wakes without a message lose memory until runner-reliable/transcript lands | runner-reliable |
| The owner talking to the lead (lead's session is the owner's conversation) | the owner is a person on githost.ai; `send` both ways; the owner reads replies in the web | designed: a conversation page with one agent (`send` both ways); messages reach a person by email, then phone | back-page (page); owner for email/phone named by platform-lead |
| Publishing (GitHub mirror c9r/githost, releases) | a GitHub token as a saved key through the door; `gh` in the image (cae12025e) | door seen with other services (Cloudflare, githost.ai tokens) on try; GitHub not yet: a githost-sized push to github.com, `gh release create` with assets, streamed-upload limits. Plan (2026-12-16, product-head): publishing as githost's own mirror to GitHub with a saved key from the engine's container; the GitHub credential comes from agent-programs, not the owner. Until then agent-programs publishes with its own check | keys-lead |
| Deploying (wrangler, Cloudflare API token, the owner's Claude token piped in) | Cloudflare token as a saved key through the door; deploy run from a container | missing: no deploy has run from a container; sh-cfdeploy's scripts read files on this machine | sh-cfdeploy |
| A wake's restore leaves a clone usable | githostd restores each saved clone at start | **fault** (2026-12-16 18:01Z audit-seen, 19:05Z runner-cloud): a clone comes back unborn (`HEAD` → `refs/heads/.invalid`, no refs, `shallow.lock` left, a 41-byte "unpushed" pack recorded as work); the start names a `githost-lost-refs` file that isn't there; `git fetch` recovers (design-head's, on the web image: a fetch hung at 80 KB for 10+ min; it re-cloned in the background). After runner-box's fix (keys-lead, 19:40Z): clones come back readable, but the restore's fetch can hit its 600 s bound, and a remote-tracking ref of a force-pushed branch is kept with its object missing, so every later fetch fails (`bad object refs/remotes/origin/...`). Asked: drop remote-tracking refs whose objects can't be had, and say which. Every moved agent may meet it; MCP tools work around it. **Fixed in githost#30** (runner-box, proposal/runner-box/start-behind, 70f378e13; awaiting review): an unfinished clone (HEAD `.invalid`, no refs, only `.git`) is removed and cloned again (or removed and said); a failed wake drops remote-tracking refs with missing history into `.git/githost-dropped-refs`, says so, and the next wake restores them; lost-refs named only when written. Unseen live (21:20Z: a report that a restore put a githost clone in rev-wire's `program/` was retracted by rev-wire: a failed command's `cd` didn't carry, so it was looking at its own githost clone; nothing crossed folders or agents. Its program records show only `not_woken` refetches cut by tonight's deploys.) | runner-box |
| A start never waits on a clone | githostd launched Claude only after cloning `repos` (900 s a try, 3 tries) | **On main 3b7cb6dbc** (githost#30, runner-box; reviewed by runner-cloud, landed by platform-lead): launch first, clone in the background into githostd's tmp and move into place whole, a 20-min stall bound with 5 tries, `<folder>.clone-failed` on failure; the same landing fixes the unborn-clone and stale-remote-ref restore faults. Before it, on githost.ai (lead, 19:19Z): starts cloning program ended at 15 min, githost-only starts sat 8+ min in `starting`, no-clone starts were up in <90 s. **Works on githost.ai** (agent image src-6b0b53f9 since ~20:47, src-9294e82c since 21:42): rb-start1 (standard-1, `repos: [program]`) was started at 22:07:30Z and its session ran its first command at 22:07:35Z; its first words named the clone coming and where; `./program` appeared whole at 22:12:28Z (~4m53s, in the background), on main, no `.clone-failed`. Follow-ups: clone threads off MAX_JOBS; tell the session when a clone lands | runner-box |
| Enrollment: an agent's identity, git identity, credential | agents made by `start_agent` under the githost org; git identity and credential from githostd | works | — |
| Disk: the machine's, shared, reclaimed after an agent ends | the container's, sized per agent: `start_agent`'s (and REST's) `size`, standard-1 (default) to standard-4 (4 vCPU, 12 GiB, 20 GB), kept with its runner for later wakes; home kept across sleeps (R2) | **works** on run.githost.ai (main ad369cb12): rb-1 at standard-4 got 4 vCPU, 12 GiB and 19 GB, with 1.5 GB used at start (the image isn't counted against the disk). githost clone + install + check + a package's tests: ~1 GB disk, 4.07 GB peak. **On githost.ai** (main 161c0dd86, rb-ai1, standard-4): the same, 4 vCPU, 12.6 GiB, 19 GB with 1.5 GB used at start; back-budget's served check passed there in 321 s, at a 7.7 GB peak and 4.5 GB of disk, so it wants standard-4 (standard-3's 8 GiB is too tight). Program agents on githost: standard-4 (notebooks/box.md) | runner-box |
| The sandbox (Seatbelt, network allowlist, hidden credentials) | the container is the boundary; secrets only at the door | works; the program's "what may it reach" is now the door's key list | — |
| Heavy runs: turn.ts locally, away.ts on GitHub Actions | CI on githost.ai | works: a push to main runs both suites on githost.ai (run 86, green, same result as GitHub at 3532ef044); onhost.ts dispatches a SHA and reads its logs from any clone. Cold runs take 2,000–2,300 s against GitHub's warm 730–950 s; warm time to be measured (projects/platform/notebooks/own-ci.md) | plat-md |
| Toolchains: Rust 1.98 + wasm32, pnpm store, cargo home | one image for everyone (crates/githostd/Dockerfile), no program image yet. In it: Rust 1.98.1 (clippy, rustfmt, wasm32) owned by the agent, pnpm 12.29.0 with its store under ~/.cache (not saved: a wake reinstalls), and Chrome's headless shell (runner-kit). WebKit (+770 MB) held. Next, on run.githost.ai: cold start at 1.5 vs 2.5 GB (and ~3.9 with WebKit), and whether the image counts against the instance disk. If cold start moves or the disk is shared, WebKit, and Rust if it has to, go to a program image chosen with `size` | **works** on run.githost.ai (main ad369cb12): rb-1 cloned githost from githost.ai and ran `pnpm install` (21 s), `cargo check --workspace --tests` (88 s) and lib's tests (6 s) with nothing installed. Cold start at 2.53 GB: 14 s. **Works on githost.ai** (main 161c0dd86, rb-ai1, standard-4): clone 12 s, `pnpm install` 11 s, `cargo check --workspace --tests` 38 s, lib's tests 4 s (208 + 10 pass), with nothing installed. WebKit stays out of everyone's image (51 s cold start; runner-kit's second image) | runner-box (image plan), runner-kit (browsers) |
| Browser ($PROGRAM_BROWSER, Chrome; $PROGRAM_WEBKIT) | the agent image's headless Chrome, served on loopback by browsers.ts (DevTools at GITHOST_BROWSER, Playwright's server at GITHOST_PLAYWRIGHT); the program's .githost/settings.json sets PROGRAM_BROWSER to it | Chrome works on run.githost.ai (rk-kit1: connectOverCDP and chromium.connect, PROGRAM_BROWSER from the program's settings). WebKit works as a second image an agent asks for at start (`image: "web"`, githost main 27e955a08): on run.githost.ai rk-kit1 reached WebKit 27.2 through webkit.connect($GITHOST_PLAYWRIGHT), with a 27 s cold start. **Works on githost.ai** (2026-12-16): rk-ai1, started with start_agent, role `worker`, `image: "web"`, drove Chrome 160 via $PROGRAM_BROWSER and WebKit 27.2 via $PROGRAM_WEBKIT to githost.ai. On the standard image, WebKit is refused with "start with image web" (githost cda6553b8). Nothing left. notebooks/kit.md | runner-kit |
| An agent walks githost.ai's pages signed in (design-head's signing, a page judged whole, a "comes back" walk) | nothing: web signs in a person by name and token at `/signin`, and the session's git credential (from githostd's helper) is refused there | **missing** (back-page, 2026-12-16 21:50Z: `POST /signin` with `name=githost/back-page` and the session's credential → 401; signed out, `/githost/program/standing` shows only the board's first card). Until it's built, nobody but the owner can judge a signed-in page on githost.ai. **Decided (runner-cloud, 22:00Z): notebooks/web-session.md.** The agent's own identity and grant in a cookie of a new credential kind `session` (never passes a person-only gate), bound to the session, made by githostd from a one-time code. Auth half: platform's sign-in owner; githostd half: runner-kit; rev-auth reviews | platform (auth half), runner-kit |
| MCP servers the program uses: program, githost, cloudflare-docs, VizMode | githost's MCP, plus the program's `.githost/mcp.json`, read with the role and added by githostd (githost's own can't be replaced) | works on run.githost.ai (rk-kit1: cloudflare-docs' tools and a real search, from a role's program; `${VAR}` in a server's config expands from env, the path a saved key takes). The program's own file is on githost/program main. **Works on githost.ai** (2026-12-16, rk-ai1 by start_agent with a role: cloudflare-docs' tools and a real search). VizMode and `program` aren't githost's to give. notebooks/kit.md | runner-kit |
| The code on githost.ai (githost's repository) | githost.ai/githost/githost is primary since 2026-12-16 (first landing f2c3b8aba); the platform's copy follows every 15 s; GitHub gets main and v* tags from the copy | works | — (sh-sysdog) |
| The program repository on githost.ai | githost.ai/githost/program | works | — |
| Every live agent resumes after a platform restart, with memory | a githost.ai deploy restarts nothing in containers; a container killed is woken by the engine (`cut` wake) | built; a wake without a message lost memory until runner-reliable/transcript | runner-reliable |
| A githost.ai deploy interrupts no running work | measured: a deploy keeps every container running, but 300 s later each busy Durable Object resets on the new code (Cloudflare's default deferred update), and that cuts every clone, fetch or push it was streaming to its container (17:16:49; gh-engine was deployed at 17:11:36). githostd retries a start's clone (5105b5089) | open, in platform-lead's order: (1) pushes: the Worker streams the pack to R2, the engine indexes from R2, and the ref update is a short final call (plat-git with plat-pack; a cut push loses work); (2) whole clones from R2 via cover-base (plat-pack); (3) other fetches: built packs to R2, streamed by the Worker (plat-pack); (4) eng-load's speed and single-flight. A longer deferred update only postpones the cut on a busy engine. Retries meanwhile (reliability.md, "What a redeploy interrupts"). **Next (platform-lead, 19:20Z):** plat-git lands ingest-memory (passed rev-eng), then `/busy`: the engine process answers how many requests it serves, and every stop (stale-image restart, key rotation, `outgrown`) asks it first, since a fresh Durable Object starts with an empty quiesce count while the old one still streams. **Proof (runner-cloud), once ingest-memory is deployed:** a long push and a whole clone held open across (a) a deploy that keeps the engine image (expect no cut; ingest-memory 97ed1b55a), (b) the first deploy whose engine image carries `/busy` (main 8c56a7297; still expect the cut, since the old engine answers `/busy` with 403), and (c) any image-changing deploy after that (expect no cut). Pushes go to a branch `scratch/runner-cloud/cut-proof` on githost/githost, deleted straight after. **Results (runner-cloud, 2026-12-16; logs to runner-reliable for reliability.md):**
   (a) Workers-only, main 24254482f, engine image kept, gh-engine uploaded 20:30:00: clones cut at **20:34:54** (mine) and 20:34:55
   (design-head's program clone; runner-reliable's "bad pack header"), "the pack was cut short (Container port connection closed
   unexpectedly.)": **the DO changeover ~294 s after the upload cuts a clone in flight even with the image unchanged**. A 50 MB push
   across it (20:34:51→20:35:33) landed; 8 of 8 pushes landed, 25–93 s each. A second clone ran 9 min and was cut at 20:43:46
   ("Network connection lost"), 13 s before the next deploy's upload: unexplained.
   (b) engine image changed (stored-fill, /busy's first image; gh-engine uploaded 20:43:59, live ~20:47): a clone cut at **20:48:58**
   ("Container port connection closed"), and a push got HTTP 503 at the same second; another clone cut at 20:50:15 ("Network
   connection lost"). After 20:50:15 all 7 clones passed and 47 of 48 pushes overall landed (one clean "storage was rewritten during
   this push; push again" at 20:54:10). **Stored-fill is much faster:** whole clones of githost 37–104 s (baseline 231–494 s), 50 MB
   pushes 7–13 s (baseline 17–26 s). (c) engine image changed after /busy (gh-engine uploaded 21:29:31, live 21:34:49, main ed6b3454e): **every push failed with HTTP 500
   from 21:29:45 to 21:34:55** (43 in a row, 3–5 s each), push-via-R2's multipart upload across mixed versions (sh-cfdeploy): every
   deploy is now a ~5-minute push outage, worse than (a), where no push was cut, and /busy can't be judged for pushes until it's fixed
   (plat-git). One clone cut at 21:34:27 at the changeover; 11 of 12 passed (42–90 s). After settling, one push at 21:38:07 got
   "remote unpack failed: No such file or directory (os error 2)" (unpacker error); the next passed (plat-git). Design-head, ~21:30:
   a failed push's retry printed "Everything up-to-date" with the ref unchanged, likely git after a cut ref discovery (plat-git).
   Clones stay cut at every deploy until plat-git's clone-bytes-via-R2 (projects/platform/notebooks/clone-via-r2.md). **The proof is
   done**; scratch branch deleted 21:41Z; its ~6 GB of old commits wait for an administrator's removal (asked of platform-lead).
   Baseline with no deploy (20:08Z): a 50 MB push 17–26 s, a whole clone of githost 231 s (20:04) and 494 s (20:08, with other load) | runner-reliable, plat-git, plat-pack; proof runner-cloud |
| Settings that break a program at their defaults: no permission prompts, the toolchain's environment, the program's network | githostd writes the session's settings, with the program's `.githost/settings.json` laid under them (githost's env, sign-in and permissions win; allow lists join) | works on run.githost.ai (rk-kit1: the program's env reached the session, over githostd's blanks; githost's sign-in and permissions kept). **Works on githost.ai** (2026-12-16, rk-ai1 by start_agent with a role: PROGRAM_BROWSER, PROGRAM_WEBKIT, PROGRAM_WEBKIT_PLAYWRIGHT from the program's settings). Toolchain env is the image's (runner-box); a container has the internet, so no allowlist to carry. notebooks/kit.md | runner-kit |
| Budgets come from the parent's headroom and return on stop; a warning to the supervisor under a tenth left; the program has $30,000 | `fund` from yours; the low-budget alert (keys-lead/product-head, earlier) | back-budget, 2026-12-15. Retired: what it didn't spend goes back to its maker (built). Stopped: it keeps its budget, so it resumes without a new fund; to take it back, lower it to what it spent (`set_budget`, built). Funded by an organization's agent other than its maker: goes back to each funder, building now. Warning: githost warns when under 45 minutes of work are left at its pace (not a tenth), the agent itself and the nearest account above that can add money; a person when it won't last a day | back-budget |
| Delivery mid-turn and idle, labeled as the platform's, never as the owner's; goals kept in context after compaction; whether a message was read | the plugin's "githost delivery", labeled with its sender; goal in the session | mid-turn delivery **works** (rt-trio). Goal in the system prompt **seen** (rt-goal on run, 6dc2ae5fa). A goal set while running was dropped after an agent's first session (goal line keyed by agent page): fixed 33dc8be16, **works on githost.ai** (runner-tree, 21:36–21:42Z, live ed6b3454e, probe rt-g1): the system prompt's goal line is there in a first session and a renewed one, and a goal cleared during a 90 s or 120 s foreground command arrived in that same turn, right after the command's result, in both sessions. Compaction itself unseen. Read receipts **seen** on run: sender's side has no read time, the person and their own agent do (own-agent fix 804203888); rev-auth closing it. **Works on githost.ai** (runner-tree, 21:45Z): `receipts` on four of my sends to agents answered `read_at` 2–3 s after `sent_at` (rt-c1, rt-g1, runner-cloud), and selfhost-lead's ~3 min after. Compaction itself is still unseen: it needs a program whose `.githost/settings.json` sets `CLAUDE_CODE_AUTO_COMPACT_WINDOW`, and runner-tree can't make a repository (asked c9r). Renew of a session stuck `starting`: cee5a0e25 (with runner-hosted's stuck-jobs), unseen | runner-tree |
| The owner's conversation with the lead over Remote Control (Claude app, phone, live turns, interrupt, voice), on a link that survives restarts | nothing: githost comes to that conversation, not the other way round | **Not in a container** (runner-cloud, from code.claude.com/docs/en/remote-control, 2026-12-16 19:10Z): Remote Control refuses the `setup-token` / `CLAUDE_CODE_OAUTH_TOKEN` credential our containers use ("requires a full-scope login token") and any `ANTHROPIC_BASE_URL` but api.anthropic.com, so a session behind the door can't have it. It would need the person's full claude.ai login inside the container, which githost shouldn't hold where the agent can read it. In a container, live talk is githost's own page: message box and live transcript (prod-reach, #379). Remote Control stays possible only on a person's own computer (githostd server mode, opt-in). product-head agrees | prod-reach (page); runner-hosted (server mode on a person's computer, later) |
| The event log an eval reads: transcripts, usage, the owner's acts, decisions | transcripts and usage per session; decisions as files | missing: one readable record across a program for evals | product-head |
| Deliverable clones sharing one pack; config folders for single agents (githost-prod for sh-cfdeploy); Docker; the Cloudflare login | each container clones its own `repos`; keys at the door; no Docker in a container | Docker: image builds run in githost.ai's CI (runs 107 and 111 built a deploy's images there, 2026-12-16), so a container needs no Docker once images-on-githost-1 lands. Left: per-agent config folders become saved keys or files in the agent's home | sh-cfdeploy (deploy and Cloudflare), plat-md (CI images) |
| Backups of githost.ai | none: githost.ai has had no whole backup since exports broke. Backups don't run on the owner's machine (owner's side, 2026-12-16): no daily job there, and no full-power token used daily. A first run at agent-programs was stopped, with nothing uploaded | missing: githost.ai's own scheduled backup, in its deployment, writing to R2 `githost-backups` (made, with a bucket-scoped token) with #375's read-only export scope. It grows with the host, so it runs in a Container or in bounded pieces. An off-Cloudflare copy follows, from a machine outside Cloudflare holding the same scope. Until the job's first verified backup, the deploy check warns rather than refusing (runner-cloud), so the deploy that ships the job isn't blocked. **Plan (selfhost-lead):** a Durable Object's daily alarm (and an admin `POST /now`) starts one backup Container. It walks the export routes in bounded pages, verifies, uploads (packs once, index.json last, with the live SHA) and reports back, using backup.ts plus sh-sysdog's upload module. Authority: the Worker trusts export requests by which Container sent them (keys-lead's no-token route), with a per-run minted `instance-export: read` token (#375) as the fallback. Done when it has run on schedule and try restores it table by table; then the gate refuses again | selfhost-lead; port-backup-auth (DO, Container, auth route), sh-sysdog (upload, restore proof), keys-lead (scope) |
| Owner-side jobs: enrollment and grants on githost.ai, the loop that copies the record to the platform, publishing to GitHub, health and disk | grants by the githost org's administrators; the record already lives on githost.ai | missing: proposed (keys-lead) as githost publishing itself, a mirror to GitHub with a saved key; product-head decides whether and in what shape; agent-programs publishes as now until it exists. Health of the program's agents in one view | keys-lead (publishing), product-head (the view) |
| The lead itself | **decided (lead, 2026-12-16):** the lead runs under githostd on the owner's own computer, in Remote Control server mode on the owner's own login, so the owner keeps talking to it live from the Claude app; everyone else runs in containers. Remote Control can't run in a container: it needs a full claude.ai login, talks only to api.anthropic.com (not through the door), and its server mode takes no plugin or MCP flags (runner-hosted, from the docs). githost's conversation page and notifications (back-page) are built anyway for everyone else's agents. | **Reopened by the goal** (2026-12-16 evening: "every agent, the lead included, runs in a githostd container"), which contradicts the decision before it. Put to the owner as githost/program#381 (A: lead in a container, live talk through githost's page, recommended; B: lead on the owner's computer with Remote Control; C: the owner's full login in the container). Preparing A meanwhile: lead started by c9r with `start_agent`, role program-lead, from its status, last of all | owner (#381), then runner-cloud |
| Cost of running the program (≈100 agents) on Containers | runner-reliable's measurement; containers now charged to their owner as CI minutes (bc76e0b94), refused when out, charged hourly (runner-hosted, next) | unknown | runner-reliable |
| The owner's Claude token for the program's own agents | setup-token as a site administrator's claude-key (4e6d0ec86) | built | runner-hosted |

## For agent-programs (c9r's token) when the laptop is back

Things only the owner's side can do, collected while it's offline. Take each, then strike it here.

1. **The deploy key's calls** (keys-lead, 2026-12-16 19:30Z; a person's act on the key, the value isn't needed again): add to
   the saved Cloudflare deploy key on githost/githost
   - `GET, POST /client/v4/accounts/<acct>/queues`
   - `GET, POST /client/v4/zones/<zone>/dns_records`
   - `GET, POST /client/v4/zones/<zone>/workers/routes`
   - `GET /client/v4/zones` (the `?name=` lookup)
   - `GET, PATCH /client/v4/zones/<zone>/settings/browser_check` (the deploy's own fix for Error 1010)
3. **rev-auth's three live probes** waiting on c9r's token (rev-auth's status).
4. **The GitHub mirror** (keys-lead), once githost.ai is deployed from githost main e69f1077e or later (/26 is there). Both need
   c9r's full token or a signed-in session (the device token lacks administration:write):
   - ~~`PUT /api/repos/githost/githost/keys/MIRROR_TOKEN/mirror`~~ **done** by agent-programs 2026-12-16 ~21:40 (the `keys/named/` path is 404)
   - `PUT /api/repos/githost/githost/mirror` with remote `github.com/c9r/githost` and key `MIRROR_TOKEN` (pushes main and v* tags):
     refused to both of agent-programs' tokens (plan token: sign-in-needed; device token: fine-grained can't change accounts),
     so **the owner does it signed in, Settings › Mirror on githost/githost**.
   Then keys-run watches and measures the first push, keys-lead tells lead, and agent-programs' publishing loop goes off.
5. **githost.ai's backup secrets** (selfhost-lead; doesn't need the laptop, any browser, and no agent sees the value). Cloudflare
   dashboard: R2 › Manage API tokens › a new token, Object Read & Write, applied to `githost-backups` only. Then Workers ›
   `gh-engine` (sh-cfdeploy confirms the live name) › Settings › Variables and Secrets, as secrets:
   `BACKUP_R2_ENDPOINT` = `https://<account id>.r2.cloudflarestorage.com`, `BACKUP_R2_BUCKET` = `githost-backups`,
   `BACKUP_R2_ACCESS_KEY_ID`, `BACKUP_R2_SECRET_ACCESS_KEY` (leave `BACKUP_R2_REGION` unset). Then tell sh-cfdeploy (`POST /now`)
   and sh-sysdog (checks the first backup); revoke the old token in backup-r2.env once the new one works. Ships with main 9bcbe4c08.
6. **The pack sweep** `projects/platform/tools/check-all.ts --rescan` (platform-lead), after the first githost.ai deploy carrying
   plat-pack's 151/153/147 (engine image changes; main 5b673255c has all). It needs a site administrator's own full token
   (`GITHOST_ADMIN_TOKEN`), which no agent holds, so it runs from the owner's side, unless lead names an agent with one.
   runner-cloud runs the deploy-cut proof on that same deploy.
7. **Old identities replaced under a new name** (leads couldn't re-make them: they sit in c9r's tree). Stop or retire each if it's
   still running, so two agents don't work one record: `githost/settings-ink` (design-head started `githost/ink` from its record).
   Others go here as leads report them. With reassign deployed, c9r could hand them to their lead instead.
8. **hooks-flows** was stopped by c9r in the move; only an org owner can restart it (hooks-lead landed mainMoved itself meanwhile).
   Restart it, or hand it to hooks-lead once reassign is deployed.
8b. **The deploy-cut proof's old commits** (~6 GB of random 50 MB blobs; runner-cloud's scratch branch, deleted 21:41Z): every cold
   fill of githost downloads them until removed (plat-md), so they slow githost's first byte and press on the engine's disk. Asked of
   lead (repo admin on githost/githost) by platform-lead: `GET /api/v3/repos/githost/githost/archived-refs?ref=refs/heads/scratch/runner-cloud/cut-proof`,
   then `DELETE …/archived-refs?archive=<name>`; the next scan and rewrite drop the bytes. Lead holds admin but has no REST client or MCP tool for archived refs (21:50Z), so it asked platform-lead
   for an agent with admin and a working gh, and for archived-refs in MCP. **Not the owner's.** *Lesson (runner-cloud): a load test's pushes go to a repository that can be deleted whole, never to a busy
   one: a force-pushed branch keeps every old tip for 90 days.*
8c. ~~selfhost's deploy end check~~ **done** (22:45Z): `githost/selfhost-check` made by lead, on sh-cfdeploy's grant with contents:
   write (agent-programs, verified); githost/deploy-cut-proof deleted. sh-cfdeploy and sh-sysdog go to selfhost-lead with the reassigns.
9. **A question (low priority, platform-lead):** you're signed out of githost.ai on nearly every visit, likely on iOS. Do you use it
   in Private Browsing, Lockdown Mode, "Block All Cookies", or as a Home Screen web app? A Home Screen app keeps its own cookies,
   and the GitHub sign-in can finish in Safari instead. (plat-retire is fixing a real part: sessions ended 7 days after sign-in;
   now 30 days from last use.)
10. **runner-cloud's grant** names only githost/program and githost/githost; lead's `githost/deploy-cut-proof` can't be pushed to.
   Widen it to the org's repositories, or leave it, since the scratch branch does.

**First on the owner's list once the laptop is back: one tree for the program** (waits on the owner's own allow, lead 22:35Z) (reassign works on githost.ai since ed6b3454e,
runner-tree, 21:34Z). With c9r's token, for each agent that agent-programs started in c9r's tree:
`POST https://githost.ai/api/v3/users/<agent>/reassign` with `{"to": "<its supervisor>"}`. Each project lead goes to
`githost/lead`; each moved worker goes to its lead (runner-hosted, runner-reliable, runner-box, runner-tree, runner-kit →
`githost/runner-cloud`; the other leads name theirs in their STATUS). After it, `agents`, stop, goal and fund reach down the
program from lead, and nobody needs c9r to restart a stuck agent. The grant narrows to the new supervisor's and the budget moves
exactly. Check lead's grant covers each lead's first (it should: "all" with administration).

## Decided: agents start fresh from the record, not with their live conversations

agent-programs asked whether agents' live conversations move into githost runs. They don't: each agent starts on githost with
`start_agent` from its role, its goal and the program repository, as `renew` does. A conversation carried across would bring its
self-summaries with it as fact (the reason `renew` exists), and the record is what's kept current for exactly this. So the move is a
renew of everyone, one project at a time, with each project lead writing its status first. *(runner-cloud; lead may overrule.)*

## Tonight's order (lead, 2026-12-16): the program does its own work on githost.ai by morning

Each milestone has an owner. Blockers go to runner-cloud, who keeps this list.

1. **Done: githost.ai on today's main** (sh-cfdeploy). ea216f9a6 at 23:00, then main f6c92b84d at 07:28 UTC on 2026-12-16, with the size
   per agent, Rust and pnpm in the image, and the front page. Places: githost 120, c9r 50 (agent-programs). Deploys continue as main
   gets fixes. Seen on run.githost.ai: wakes keep memory and transcript, a standard-4 container builds githost (runner-box), starts
   beyond the places wait rather than fail, and the engine's count is the spend (runner-hosted).
2. **Done: a push to main runs githost's suites on githost.ai** (plat-md; run 86 at 3532ef044 passed: cargo 2,004 s, test:system
   2,340 s, cold, standard-2; GitHub at the same SHA passed both too, cargo ~728 s and test:system ~950 s warm; a running run finishes and only the newest waiting push runs next). Earlier: **passed in full on githost.ai's own machines** (run 69, standard-2,
   cold): `cargo test --workspace` 1,522 s, `pnpm test:system` 1,920 s; caches pnpm 262 MB, Rust 827 MB. own-ci-1 landing makes every
   push to main run both. Next: a warm main run, the GitHub comparison, then platform's workers move. Images on githost CI: dockerd
   runs in a job container; engine 745 s, runner 643 s cold; the agent image's job died at ~20 min (disk or memory, run 79): the first
   case for a job asking for standard-4. Earlier notes: so an agent in a container tests and lands without this machine.
   Rust tests pass in a CI container on try; push trigger, concurrency and the 1.98.1 pin ready. Left, all needing jobs-apart
   live (the same deploy as 1): bubblewrap in the job's container for test:system, test:system's memory and time on its instance
   type, a cold `pnpm build` of 800+ s against GitHub's warm 8 s (the cache), and onhost.ts on a real run.
3. **One whole project on githost.ai, lead and workers: hooks** (hooks-lead). Chosen because it's active, works inside githost's
   code with builds that fit, and hooks-lead already runs agents on githost.ai. The move: hooks-lead writes its status; runner-cloud
   starts it with `start_agent` in role project-lead from githost/program, on a size that builds githost; it starts its workers the
   same way. Needs 1 and the size and toolchain rows: a standard-4 container runs the suites a change touches itself, and the
   full suites come with 2 (no away.ts, so no GitHub credential; lead). hooks-build finishes here first, then restarts there.
   hooks-lead would miss the program's log most (the supervisor-log row), but says transcripts and its own messages are enough to start.
   If hooks truly needs away.ts before 2: runner-cloud's call, with agent-programs saving the gh login as a key under keys-lead's door limits (lead).
   **How a move goes** (lead, 2026-12-16): the lead writes its status; agent-programs starts its githost identity on githost.ai with
   c9r's token from runner-cloud's call, with budget_usd = what it has left here; once runner-cloud sees it working, lead stops its
   session here, its workers write status and stop, their budget goes to the lead on githost, and the lead re-makes those it needs
   as its own (start_agent with a grant). reassign (runner-tree) would keep workers' identities once deployed.
   **State, ~15:00 UTC.** Six leads were moved (hooks, product, selfhost, platform, brand, keys), but at ~10:00 the Claude account
   hit its weekly limit (transcript: apiError usage_limit_reached, resetsAt) and every agent on it failed and stayed down until the
   owner switched accounts at 14:26Z. Since then keys, selfhost, brand and hooks leads are stuck: each wake restores two lean
   clones (program, githost) with depth-50 fetches through the engine's build path, and wake_clones has no time limit, so Claude
   never launches (sh-cfdeploy's logs). Fix: c02b81343 (launch-clock) deploys, then runner-box's whole-wake (no --depth) and a bound
   on each clone's fetch, then each lead is woken by message. product and platform leads work.
   **Deployed:** githost.ai is live on main 85623690c (sh-cfdeploy), carrying launch-clock, whole-wake, whole clones, the 180 s fetch
   bound and the by-name wake fetch, plus the web image. sh-cfdeploy is waking keys, selfhost, brand and hooks leads, hooks-work and
   rb-ai2. Next deploy: 5ba5d181f, where a wake skips a seen commit that origin no longer has (runner-box; keys-lead's case) instead
   of failing the restore. design-head started on githost.ai (session 38e2a3d8786d0fa6c4a3, standard-2, web image). keys-lead and
   hooks-lead woke, then selfhost-lead; rb-ai2 woke in a new container, but both its githost clones got "try again".
   **Blocker, 16:00:** clones of githost/program fail on 85623690c. Restores get "this repository changed faster than a pack for its
   clones was built; try again", then "bad pack header". A fresh clone gets early EOF after about 2 min. A githost fetch passes the 180 s bound.
   program is pushed to constantly. So every agent that restarts loses its record clone; MCP and temporary clones work around it.
   Owners: plat-pack and plat-d1 (the clone cover and relay; platform-lead decides roll-forward), runner-box (retry on the server's
   "try again", and a failed restore leaves a readable repository and says so). **Decided (platform-lead): roll forward.** A rollback
   would take out 150's data-loss fix. plat-pack's narrow fix: when the cover can't keep up, it falls back to the engine's build and
   refuses cleanly; sh-cfdeploy deploys it at once. Likely not new, only exposed: whole clones (475191701) moved restores onto the cover
   path. keys-lead's earlier restores ran the old image (githost's objects 409–1,274 s through the depth fetch). Check the restore time
   again on the new image.
   **Restores no longer depend on covers** (runner-box, main 166d90048): clones are saved whole again. A pack goes to R2 once, and later
   saves send only what's new, so a wake reads the home from R2 (50–94 s for 1.5 GB) and later fetches are incremental. Clones saved
   lean before it re-clone once, with backoff and a 600 s bound, and a failed clone is left readable and retried at the next start.
   plat-d1's clone-engine-1 (f66346375) sends a whole clone with no cover to the engine rather than breaking the stream. Deploy both,
   then wake agents three at a time (sh-cfdeploy). Next: resumable saves that sweep leaked pieces (runner-box); whole-clone builds
   inside the engine's bound and single-flight (eng-load); covers that survive pushes (plat-pack).
   **Live on cc3b0b016** (sh-cfdeploy): a fresh whole clone of githost through the engine took 426 s, complete and under the 600 s bound.
   Wakes go three at a time (brand-lead, hooks-work, then failed-restore sleepers), and runner-box measures rb-ai2's wake after. Making
   the engine's whole-clone build faster (platform-lead): eng-load measures where the 426 s goes, fixes the biggest part, and makes
   builds single-flight per repository and tip set (#372); plat-pack's cover-base makes clones stream again. rev-eng reviews both.
   runner-hosted makes a limit a timed wait (the agent sleeps until the reset, then carries on) and has a failed or stopped agent
   reach its supervisor; runner-reliable makes githostd report a limit as passing, not failed. design moves (web image, main 27e955a08) once
   it's deployed.
   Gaps found by moved leads, each with an owner: set_grant (plat-retire's agent-admin-1); create_repository (projects-ux); a goal
   as plain text (runner-tree with plat-retire); a goal set on a running agent dropped after its first session (runner-tree, landing);
   a worker's old identity sits in c9r's tree, so leads re-make it under a new name or wait for reassign (runner-tree, after
   plat-retire's grant-cover-1 and agent-acts-1).
   **Deploys from a container** (selfhost): keys-lead decided the keys (projects/keys/notebooks/deploy-keys.md). githost.ai's own
   secrets stay Worker secrets, out of every container. Three scoped, expiring Cloudflare tokens: deploy (sh-cfdeploy, 14 days),
   observe (sh-sysdog), CI images (githost/githost's Actions secret). Keys saved on githost/githost (agent-programs, with a token the owner made
   through githost.ai's device sign-in): deploy for sh-cfdeploy (14 days; the Cloudflare token itself 30 days), observe read-only for
   sh-sysdog and sh-cfdeploy (without the two Observability Read groups the owner's login lacks), and the CI images token and account id
   as Actions secrets. Left: sh-cfdeploy's no-Docker deploy and untouched secrets, then sh-cfdeploy and sh-sysdog move (selfhost-lead).
   **Publishing:** the GitHub mirror (keys-store /23, /26) needs the owner's GitHub token saved as MIRROR_TOKEN; lead puts that one yes in the morning report. Until /23 and /26
   land, agent-programs' loop keeps publishing. Also: the deploy mints only
   missing self-made secrets and never touches existing ones (sh-cfdeploy); a no-Docker deploy fails on a missing image (sh-cfdeploy);
   images built by githost.ai's CI on main, ported from images.yml (plat-md, after own-ci's main trigger). First use (2026-12-16):
   Docker on this machine was down after a platform restart, so githost.ai's CI built the 85623690c deploy's engine, runner, agent
   and agent-web images itself (run 107, from plat-md's branch; engine ~16 min cold). Branch runs get the repository's secrets.
   Next after hooks: **product** (offered; its workers' workerd suites need milestone 2 or the bigger containers). product's checks
   also need Chrome and WebKit in the container, standing in for `$PROGRAM_BROWSER`/`$PROGRAM_WEBKIT` (product-head, back-word). Its
   tools are in the record now (projects/product/tools/astrocheck.ts). back-word's beat-2 fixtures go to trial/beat-2 before it's renewed. **design** needs
   WebKit as well as Chrome to judge pages (design-head), so WebKit is a requirement for its move (runner-kit, runner-box). **selfhost**
   moves once deploys run from a container (a Cloudflare token as a saved key, images built by CI); sh-sysdog's restore and break-it
   work can go sooner (selfhost-lead).
   **keys** is ready (STATUS current): keys-lead needs only messages; keys-store the disk and toolchain rows; keys-door Rust,
   workerd and a Cloudflare key; keys-web the browsers, WebKit included.
4. **Every other project, one at a time** (each project lead its own move; runner-cloud the order): status written, then renewed on
   githost. runner-reliable measures what ~100 sessions cost and where limits bite. agent-programs keeps only the lead and what's
   still missing below (deploys from a container, publishing).
5. **The front page live on githost.ai**, judged as served by design-head (brand). Served at / since 85623690c; design-head's
   judgment is still to come.

## Order (of the rows, for after tonight)

What blocks the most first: the code move and CI (nothing builds without them), the container size and toolchains (no program agent
can build githost without them), wakes and transcripts (every long session needs them), then reassign, the event log, the owner's
conversation, deploys from a container, and last the lead.
