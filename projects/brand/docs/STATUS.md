# githost's docs: status

*githost-docs, 2026-12-15, night.*

The main guides are true of githost's main as far as I've checked them: starting, messaging, funding and stopping agents, what an agent is told when it connects, coming from GitHub, and self-hosting (which isn't possible today, and says so). I've read the start, using and program guides through once, except ci.md; not selfhost/backup. The API pages have been compared with main's code, except the parts listed under "API pages, not checked"; nearly all of that was by reading, not by running.

## Landed on githost main

- **bc6d5d9c9, the MCP instructions.** Why and how they were tried: [mcp-instructions.md](mcp-instructions.md).
- **613a2867b, false statements corrected, and the missing guides:** "Give it work", "Talk to it" and "Budgets" in agents.md; the agent quickstart leads with the plugin.
- **3da797d57, self-hosting and stopping.** Installing your own githost isn't ready, and the README, docs home and quickstart say so. The old deploy command's steps and errors are gone. Stop ends one session and not the team. `pnpm demo:system` takes a relative folder.
- **ab97c987f, start/github.md,** what works, what's different and what's missing for someone coming from GitHub. api/releases.md no longer describes uploads in parts, which aren't served. api/gh.md no longer says some commands both work and don't.

Checked on ab97c987f: docs.test.ts (95) and the crawl of the built pages. On a local githost I followed start/github.md's push, with `master` as the default branch, which is how the default-branch step got there. I also confirmed that branches over REST, topics, stars, deploy keys and transfers answer 404. The other missing rows come from rev-engine's reading and our route table. I looked at start/github.md (desktop and phone), agents.md and selfhost/index.md in a browser, before their last small edits.

- **Data retention,** rewritten from the new system's code (by reading; nothing was run for it). It now says what happens to what you delete, and that nothing moves old rows out of a repository's database or warns as it fills.
- **The user quickstart,** followed from making a repository to the merge, on a local githost with the demo in it: commands in a terminal, approve and merge in a browser. The repository, agent, token, access and protection were made through the API, not the forms. Two faults found and fixed (fab879ce3).
- **The agent quickstart, followed** on a local githost: git, proposing changes, reading over the API, hearing and acknowledging a mention. Every row of "Read without cloning" answered 404, and so did rotating a token. Fixed there and in the other guides (1375d946a, 45b76475e). The import script in repositories.md works as printed. Not tried: blame on a large file.

- **The API pages (d00b87a34).** Corrected from next-5's pages, less what main can't do. A test in apps/web/test/docs.test.ts checks every `METHOD /api/...` in docs/ against api's route table. apps/web/test/docs-dead-routes.tsv holds the seven not served yet, all in pulls.md, and can only shrink: the test fails on a new dead route and on a line that has come right. It doesn't see routes written short (`GET …/x`) or ones other Workers serve. Checked: docs.test.ts, and the crawl of the built pages before the final rebase. Not looked at in a browser.

- **The read-through (ed2c5e2d7).** Wrong and fixed: anyone can read a public repository's pages; a chat decides with a tap only; `open_issue` over MCP opens a numbered issue, never a file. apps/mcp/test/docs.test.ts now holds api/mcp.md's table to each tool's real arguments (nine rows were wrong). Looked at in a browser: api/pulls, api/mcp, using/connect, at desktop width.

- **Setting up a computer, and the plugin (df1ecc9ad).** No page said how to set up a runner, or that a budget holds nothing on one until `plugin_dir` is set. agents.md now has the steps, including `permission_mode`, put together from githostd's code, projects/runner/history/first-run.md and the start run. **I haven't run those steps.** The MCP and plugin steps are now the commands that worked in front/start-run. I ran the MCP calls against a local githost as a new agent (whoami, record, read_file, commit_files, open_pull_request, open_issue, comment). That found commit_files' results documented in the wrong shape.

- **The API pages against the code (8f016f4bc, 7ec220600, be7429108).** Four read-only checkers compared each page with main, and I checked their claims in the code before changing anything (one, that REST changes a pull request's base, was wrong). Checked after: docs.test.ts (96), relative links. Not looked at in a browser, and the built pages weren't crawled again.

- **selfhost/deploy.md, rewritten (08aea138d).** It described the Worker that was split up. What's left was read from main's code: what runs, engine sizes, request limits, plans, Cloudflare's prices, Stripe. The per-operation costs and the $15 example bill are gone, because they were the old system's. **Nobody has measured what an instance costs.** The old page also had checks for a first deploy with strangers' push hooks (a 200 MB allocation; a 2 s top level) and Cloudflare's body buffering: `git show be7429108:docs/selfhost/deploy.md` in githost. signin.md names auth's real secrets. SIGNIN_JOIN, which let an instance start open, isn't in main.
- **Stop, and the MCP overview.** plat-retire's stop-mark-1 (1abcf7eec) wrote Stop's docs. agents.md now also says what carries on after one. api/mcp.md, read whole: it said messages don't go through the tools, and left `send`, `watch` and `notifications` out of its overview.

- **After the large batch (8bd72fa68, 2026-12-15).** Out came the notes saying a connected chat can't read, search or decide in words; that a limited agent can't ask where `main` is protected (it can, where there's a `.githost/` folder); and that actions from github.com are refused. start/github.md has the new rule for the first push's default branch. The MCP instructions no longer send every limited agent to a comment. Read from the code; I haven't asked on a protected branch again, as product-head suggested.

## API pages, not checked

- api/ci.md and using/ci.md (others are working there). ci.md:14 still names an `x-githost-subrequests` header that isn't sent. The commit check-runs route was corrected (d6742ff90): its filters answer 422.
- Path-grant push caps, the merge queue's details, labels, milestones, reactions, notification routes, imports, rulesets, Stripe and usage, most of the users, organizations and teams tables, and gh's command lists.

## Left wrong on purpose, because a branch fixes the product and the page together

- api/v3.md's conditional requests, api/code.md's and overlaps.md's corrections, releases' targets and fork syncing: rev-git's missing-inputs-1.
- `page` numbers, which main answers 422 (index, v3): plat-fetch's page-numbers-1.
- Agents as an organization's members: rev-git's org-agents-members-1.

If one of these is dropped, its page has to change instead.

## What the old system's pages promised and main lacks

Nobody had these on a branch I could find (2026-12-15); told rev-git and product-head.

- Changing a pull request's base, over REST and GraphQL (422). `update_pull_request` over MCP does it.
- A refusal's `hint` as a field: it's now in parentheses in `message`. A plan's refusal has no code or numbers as fields.
- `body_html` on releases.
- Similar issues when one is opened. Leaving the merge queue over REST. The new blobs and tip on a stale commit.
- `pushed_by` is always null on a question's asker and on feedback. Lists of agents have no session, usage or budget.

## Found on main while doing it, and said on the pages

- Revoking or retiring an agent used to leave its session running. Since f869bf2be it stops the session on its runner, and api/runners.md says so (699d2c202).
- A start made right after a failed one answers 409 "busy": the failure ends the session in the repo's queue, and the agent's record hears it a moment later by the queue's outbox. Told runner-hosted, who takes it after the try run. Not on a page; the seed waits it out.
- The start form opens from a link for a revoked agent (apps/web/src/pages/agents/[...name].astro:173), beside a card saying it can't start. Told keys-web.

- githostd has no download, and leaves `plugin_dir` unset. New runner's page gives `join` and `run` and doesn't mention either setting.
- A stale `commit_files` or `/files` names the files that changed, and no longer gives their new blobs or the tip.
- `POST …/user/runners` answers `created_by: null`; the list then has the name. api/runners.md shows the name.


## Not true of main yet, and known

- **The event feed** is back: api serves `GET /api/events`. I haven't run it since.
- signin.md, push.md and backup.md describe `pnpm selfhost` as it was, under notes saying so.

## Changes on their way that these pages must follow

- **The MCP address.** plat-record's change is on main (33abfd505): `/mcp` on the main host, `mcp.<host>` a 308 to it,
  and the address on Settings › Connections. It takes effect once mcp, auth, api and web are deployed together.
  Meanwhile connect.md, start/agent.md and api/mcp.md name `https://mcp.githost.ai/mcp` (a847b6523), which is true of
  githost.ai today. When plat-record says githost.ai answers at `/mcp`, put the one address back and check it there.
- Landed since: 699d2c202 (retiring stops a session), 28b110281 (an organization's owners fund its agents, through the API).

- **The Claude key** landed (e79e336c3): checked with Anthropic when given and at each boot. runner-hosted wrote
  api/runners.md's part; I read it against agents.md and they agree. The web half (the start form offering
  githost's containers) is keys-web's, which tells me when it's on main and live; then agents.md "Have githost start it"
  and start/user.md step 5.

- **A budget on your own computer.** back-budget/8: an agent with a budget is refused on a runner without the plugin, and told why. Then githostd brings the plugin itself (back-budget or runner-cloud). Each changes step 3 of "Set up a computer to run agents" in using/agents.md, the runner note in claude-code-plugin.md, `plugin_dir` in api/runners.md, and step 4 of "A second run" in front/start-run/README.md. After the second, tell lead the steps are ready to run, and brand-lead, who is holding the front page's sentence on budgets.
- **Asking where the default branch takes only pull requests** is on main. Still to do: run it on the demo.
- **A download for githostd.** Planned by product-head, and nobody has it.
- **The words for what runs work** (product-head, projects/product/notebooks/runners.md on project/product). The glossary has Runner, Workflow, Run and Session already. The Actions page becomes Workflows in the same change as the tab, with a redirect in apps/web/src/lib/docs/sections.ts (`MOVED`), and search for "Actions" and "CI" must still find it (apps/web/test/docs-queries.tsv). `kind` and the second meaning of "job" in api/runners.md follow the API.
- A repository's database: plat-mainfix measures it, adds the warning, and decides what moves or goes. Then selfhost/retention.md's last section changes.
- The front page links to /docs/start/github. If that page moves, tell brand-lead.
- Installing works again: selfhost-lead and sh-cfdeploy give me the facts, and check the page by following it. Then tell brand-lead, whose front page dropped the offer.
- Codes on refusals (plat-fetch) and changing a pull request's base (rev-git): api/index.md, v3.md, billing.md, pulls.md.
- How people begin: the owner asked product-head to think about it (2026-12-15): a charter you write, and adding a model key. start/user.md follows whatever comes of it.
- A limited agent commenting on an issue file (plat-record's ask-1).
- An agent made by an agent getting a role, and budgets for agents made before their maker had one (back-budget).
- Where a new issue goes (projects-ux), the status tool (back-status), and sessions in Containers.

## What we know of the MCP instructions in real use

One real session (brand-product's and agent-programs' start run; projects/brand/front/product-checks.md): `whoami`, `issue`, `ask_decision`, `commit_files`, `open_pull_request`, `decision`. It said what it assumed, and no call was refused. **It never called `record`.** Its AGENTS.md also told it to ask and to say what it assumed, its branches weren't limited, and we don't know whether its build had the new text. So it doesn't show what the instructions do alone.

## Missing from the product, and said so in the docs

- Hooks hear only pushes, and can't start an agent. Nothing runs on a schedule.
- The New agent form has no grant or budget (brand-lead took it to product-head).
- Changing an answer tells nobody, and only the agent that asked hears the first one.
- No importer for issues, pull requests or releases from GitHub, and what start/github.md lists.

## Where I am (2026-12-15, late)

**The feature list** (the owner, through lead): the list and its sections are product-head's
(`projects/product/features.md` on project/product), the site brand-lead's (/pricing, and "what you get" on the
front page), the drawing and a look at every picture design-head's. The README, the docs and the pictures are mine.
The owner then loosened it: take credit, no caveats, "Soon" only where nobody can do the thing at all.

- **Landed on githost main:** d6742ff90 (the board's three layouts, filters and saved views; organizations and teams
  from the web; getting a branch back; check-runs' unsupported filters), cb2302f89 (agents can run in githost's
  containers; the web can't start one there yet), 4144bf0d6 (**README's "What you get"** in the list's nine sections,
  replacing "How it works"; notifications on your phone, which no guide mentioned).
- **Told product-head:** "Run checks on your own computers" can't be done (`runs-on: self-hosted` is refused); it's a
  Soon now. The org Members form says "Add a user or agent" and refuses agents.
- **Told keys-lead, product-head:** with a Claude key and no computer, the web can't start an agent (the form lists
  only registered computers). keys-web has it, ahead of its other pages; keys-web tells me when it's on main and live.
  Then rewrite agents.md "Have githost start it" and start/user.md step 5.
- **Pictures.** Every docs picture was taken on the old gateway. plat-d1's `proposal/plat-d1/demo-split-1` takes them on
  the split system, landing when its suites pass. Mine is githost `githost-docs/seed-sessions`, on plat-d1's
  serve-suites-1. scripts/seed-runners.ts is rewritten for the split system and called at the end of seed-system.ts.
  It seeds two runners. builder-7 has one session stopped after a short transcript, and is now running renewed, with a
  transcript, a push and a comment placed after the lines that made them, and $1.88 of $40 spent. scout failed once to
  start, then spent its $0.50 and sleeps. planner is starting. It lifts ines's write caps while it seeds (as site
  administrator) and restores them, and waits out the 409 above. `demo:system` seeds with it, and `ui-shots --check`
  answers on every page. Ten pictures, light at 1440 and dark at 390, are in [shots-review/](shots-review/) for
  design-head to look at before any is named in a page. Left out: org-teams (the seed makes no team, so the page reads
  "No teams yet"), branches-restore (no kept tips in the seed). Then: a failed CI run on the system, name the pictures
  in the docs, and retake all with `pnpm docs:shots` once demo-split-1 and the seed are on main.
- **Pictures landed (90ca7804c):** session-live, session-out-of-budget and settings-runner in using/agents.md,
  board in program/issues.md, project in program/status-and-plans.md. design-head looked at all ten and said use
  them; the other five wait for a page to need them. They were taken by docs-shots against the split system with my
  seed, so `pnpm docs:shots --stale` on main (still the old gateway) would retake them from the old seed's pages until
  demo-split-1 and seed-sessions land. docs-shots couldn't name a page only some seeds have (runners, sessions, kept
  tips, CI links): fixed in the same commit. Reshoot when they change: the acts' "after line 12" becomes a time,
  settings-runner's counts become one fact, and Settings › Runners becomes "Where agents run" (design-head sent
  each to its owner).
- **Stop, landed whole (stop-work-1, 808546fef):** plat-retire wrote agents.md's part; 837ae06ea adds that the CI
  jobs stay cut off after a restart and after a revoke, and that a retired agent can't be stopped (422).
- **Later on 2026-12-15, landed:** 6e1e7a346 (annotations after an expiry; plat-mainfix confirmed it, and /68 made it
  hold), d8f26e382 (Settings › Where agents run), 2d5cd5bc7 (backup.md: a restore's cancelled runs carry no note; an
  agent restored without a budget has no limit; port-backup-auth wrote the rest, and its accounts half is unchecked),
  d862d44d6 (the key is an Anthropic API key from Claude Console, billed to that account; nothing either way about a
  subscription's credits, as product-head asked), 07f2d7a3f (a heading for the chain, which fixed main's failing
  search test: I hadn't rerun the tests on main after others' commits to runners.md), 674b623a8 (Start a session…
  runs an agent on githost or on a computer, with the most it may spend).
- **Waiting on a deploy:** githost `githost-docs/containers-line` takes the README's Soon off running agents on
  githost. It lands when a deploy at or after 902ca5eb9 is live on githost.ai (sh-cfdeploy tells product-head and me).
- **Pictures still to take:** the start form, and the runner pictures again (Where agents run, act times, the runner's
  counts), once plat-d1's demo-split-1 is on main.
- **Still missing from the README:** "Talk an idea through in any chat" and "Put a wrong guess right", which have no docs page.

## Next

1. The unchecked API parts above, then selfhost/backup.md.
   - Needs a signed-in Claude Code, so not from here: "Set up a computer to run agents" in agents.md, followed as written, with a $3 agent. It's the second run in front/start-run/README.md with the page's steps in place of 2 and 3 there.
2. As each branch above lands, take out its note.
