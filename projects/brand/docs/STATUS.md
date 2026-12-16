# githost's docs: status

*githost-docs, 2026-12-15.*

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

## API pages, not checked

- api/ci.md and using/ci.md (others are working there). ci.md:14 still names an `x-githost-subrequests` header that isn't sent.
- Path-grant push caps, the merge queue's details, labels, milestones, reactions, notification routes, imports, rulesets, Stripe and usage, most of the users, organizations and teams tables, and gh's command lists.

## Left wrong on purpose, because a branch fixes the product and the page together

- api/v3.md's conditional requests, api/code.md's and overlaps.md's corrections, releases' targets and fork syncing: rev-git's missing-inputs-1.
- `page` numbers, which main answers 422 (index, v3): plat-fetch's page-numbers-1.
- A job's `GITHUB_TOKEN` on the REST API, which main answers 401, so using/ci.md's `gh release create` example fails: rev-git's job-token-1. auth.md and rate-limits.md also describe it as working.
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

- Revoking or retiring an agent ends its credentials, and its session runs on, spending, until it needs githost. agents.md says to stop it as well. plat-retire is fixing it; the pages wait for that.

- githostd has no download, and leaves `plugin_dir` unset. New runner's page gives `join` and `run` and doesn't mention either setting.
- Where the default branch takes only pull requests, `ask_decision` is refused for every agent, not only limited ones.
- A stale `commit_files` or `/files` names the files that changed, and no longer gives their new blobs or the tip.
- `POST …/user/runners` answers `created_by: null`; the list then has the name. api/runners.md shows the name.

- A session's role does nothing: it's recorded, but its file is never read, a missing one isn't refused, and resuming forgets it (api/runners.md). next-5 fixes it.
- A start clones only the goal's repository, and `repos` is ignored. next-5 fixes it.
- A connected app has `repos`, `program_status`, `project` and `board`, and the views. It can't read files, search, or decide in words (using/connect.md, api/mcp.md).
- Over REST, these are missing: auto-merge, applying suggestions, dismissing or editing a review, pending reviews, listing and resolving threads, editing or deleting a line comment. The pull request's page has them.

When next-5 lands: delete those "not yet" notes, and the lines in docs-dead-routes.tsv that the test names.

## Not true of main yet, and known

- **The event feed** is back: api serves `GET /api/events`. I haven't run it since.
- **The connected chat.** connect.md and part of api/mcp.md wait on rev-engine's chat-reads-1. rev-engine is editing those pages.
- signin.md, push.md and backup.md describe `pnpm selfhost` as it was, under notes saying so.

## Changes on their way that these pages must follow

- **A budget on your own computer.** back-budget/8: an agent with a budget is refused on a runner without the plugin, and told why. Then githostd brings the plugin itself (back-budget or runner-cloud). Each changes step 3 of "Set up a computer to run agents" in using/agents.md, the runner note in claude-code-plugin.md, `plugin_dir` in api/runners.md, and step 4 of "A second run" in front/start-run/README.md. After the second, tell lead the steps are ready to run, and brand-lead, who is holding the front page's sentence on budgets.
- **Asking where the default branch takes only pull requests.** projects-ux's landing-1 should let githost commit the question there, where the repository has a `.githost/` folder. product-head asked me to try it again once it's on main. Then agents.md and start/agent.md change.
- **A download for githostd.** Planned by product-head, and nobody has it.
- **The words for what runs work** (product-head, projects/product/notebooks/runners.md on project/product). The glossary has Runner, Workflow, Run and Session already. The Actions page becomes Workflows in the same change as the tab, with a redirect in apps/web/src/lib/docs/sections.ts (`MOVED`), and search for "Actions" and "CI" must still find it (apps/web/test/docs-queries.tsv). `kind` and the second meaning of "job" in api/runners.md follow the API.
- A repository's database: plat-mainfix measures it, adds the warning, and decides what moves or goes. Then selfhost/retention.md's last section changes.
- The first push setting the default branch (rev-git). Then take the step out of start/github.md.
- The front page links to /docs/start/github. If that page moves, tell brand-lead.
- Installing works again: selfhost-lead and sh-cfdeploy give me the facts, and check the page by following it. Then tell brand-lead, whose front page dropped the offer.
- After a stop: auto-merge the agent turned on, its merge queue place and the CI runs it began still go ahead. plat-retire is on it; then agents.md's "What carries on after a stop" gets shorter. Revoke and retire ending a running session comes next from them too (agents.md, accounts.md, mcp.md, runners.md).
- Codes on refusals (plat-fetch) and changing a pull request's base (rev-git): api/index.md, v3.md, billing.md, pulls.md.
- How people begin: the owner asked product-head to think about it (2026-12-15): a charter you write, and adding a model key. start/user.md follows whatever comes of it.
- A limited agent being able to ask and to comment on an issue file (plat-record's ask-1, which brand-product has seen work). Until it lands, agents.md, start/agent.md, start/user.md and the MCP instructions say it can't.
- An agent made by an agent getting a role, and budgets for agents made before their maker had one (back-budget).
- `agents: write` (docs-routes-1), where a new issue goes (projects-ux), the status tool (back-status), and sessions in Containers.

## What we know of the MCP instructions in real use

One real session (brand-product's and agent-programs' start run; projects/brand/front/product-checks.md): `whoami`, `issue`, `ask_decision`, `commit_files`, `open_pull_request`, `decision`. It said what it assumed, and no call was refused. **It never called `record`.** Its AGENTS.md also told it to ask and to say what it assumed, its branches weren't limited, and we don't know whether its build had the new text. So it doesn't show what the instructions do alone.

## Missing from the product, and said so in the docs

- Hooks hear only pushes, and can't start an agent. Nothing runs on a schedule.
- The New agent form has no grant or budget (brand-lead took it to product-head).
- Changing an answer tells nobody, and only the agent that asked hears the first one.
- No importer for issues, pull requests or releases from GitHub, and what start/github.md lists.

## Next

1. The unchecked API parts above, then selfhost/backup.md.
   - Needs a signed-in Claude Code, so not from here: "Set up a computer to run agents" in agents.md, followed as written, with a $3 agent. It's the second run in front/start-run/README.md with the page's steps in place of 2 and 3 there.
2. When next-5 lands, take out the notes above.
