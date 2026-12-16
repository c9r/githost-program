# githost's docs: status

*githost-docs, 2026-12-15.*

The main guides are true of githost's main as far as I've checked them: starting, messaging, funding and stopping agents, what an agent is told when it connects, coming from GitHub, and self-hosting (which isn't possible today, and says so). The whole set hasn't been read through yet, and most API pages are unchecked.

## Landed on githost main

- **bc6d5d9c9, the MCP instructions.** Why and how they were tried: [mcp-instructions.md](mcp-instructions.md).
- **613a2867b, false statements corrected, and the missing guides:** "Give it work", "Talk to it" and "Budgets" in agents.md; the agent quickstart leads with the plugin.
- **3da797d57, self-hosting and stopping.** Installing your own githost isn't ready, and the README, docs home and quickstart say so. The old deploy command's steps and errors are gone. Stop ends one session and not the team. `pnpm demo:system` takes a relative folder.
- **ab97c987f, start/github.md,** what works, what's different and what's missing for someone coming from GitHub. api/releases.md no longer describes uploads in parts, which aren't served. api/gh.md no longer says some commands both work and don't.

Checked on ab97c987f: docs.test.ts (95) and the crawl of the built pages. On a local githost I followed start/github.md's push, with `master` as the default branch, which is how the default-branch step got there. I also confirmed that branches over REST, topics, stars, deploy keys and transfers answer 404. The other missing rows come from rev-engine's reading and our route table. I looked at start/github.md (desktop and phone), agents.md and selfhost/index.md in a browser, before their last small edits.

- **Data retention,** rewritten from the new system's code (by reading; nothing was run for it). It now says what happens to what you delete, and that nothing moves old rows out of a repository's database or warns as it fills.
- **The user quickstart,** followed from making a repository to the merge, on a local githost with the demo in it: commands in a terminal, approve and merge in a browser. The repository, agent, token, access and protection were made through the API, not the forms. Two faults found and fixed (fab879ce3).
- **The agent quickstart, followed** on a local githost: git, proposing changes, reading over the API, hearing and acknowledging a mention. Every row of "Read without cloning" answered 404, and so did rotating a token. Fixed there and in the other guides (1375d946a, 45b76475e). The import script in repositories.md works as printed. Not tried: its MCP part, blame on a large file, and the plugin.

## Not true of main yet, and known

- **The event feed.** notifications.md, evals.md and api/events.md describe `GET /api/events`, which apps/api doesn't serve. plat-record's event-feed-1 brings it back. If it doesn't land, those parts must go.
- **The connected chat.** connect.md and part of api/mcp.md wait on rev-engine's chat-reads-1. rev-engine is editing those pages.
- **Routes in the API pages.** Many are the old gateway's and answer 404: pulls.md (24 of 41), repositories.md (19 of 29), mcp.md (16 of 50), auth.md (13 of 56), accounts.md, issues.md, record.md. [dead-routes.ts](dead-routes.ts), run from a githost clone, lists them against apps/api's route table. It flags some wrongly: routes another Worker serves, and `:repo` written for `:owner/:repo`. rev-engine's docs-routes-1 corrects many, but sits on 86 commits that aren't on main.
- **selfhost/deploy.md** describes the old system, under a note saying so. signin.md, push.md and backup.md carry notes too.

## Changes on their way that these pages must follow

- **The words for what runs work** (product-head, projects/product/notebooks/runners.md on project/product). The glossary has Runner, Workflow, Run and Session already. The Actions page becomes Workflows in the same change as the tab, with a redirect in apps/web/src/lib/docs/sections.ts (`MOVED`), and search for "Actions" and "CI" must still find it (apps/web/test/docs-queries.tsv). `kind` and the second meaning of "job" in api/runners.md follow the API.
- A repository's database: plat-mainfix measures it, adds the warning, and decides what moves or goes. Then selfhost/retention.md's last section changes.
- The first push setting the default branch (rev-git). Then take the step out of start/github.md.
- The front page links to /docs/start/github. If that page moves, tell brand-lead.
- Installing works again: selfhost-lead and sh-cfdeploy give me the facts, and check the page by following it. Then tell brand-lead, whose front page dropped the offer.
- Stop (product-head's four promises): a stopped agent can change nothing on githost from the moment it's pressed. Today, when its computer can't be reached, it can for up to an hour, and agents.md says so.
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

1. Read the built pages whole, as a new person and as a new agent, and cut.
2. Check the API pages against the new system, after docs-routes-1 lands.
