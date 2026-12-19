# Design: status

*The present only, rewritten in place. The reasoning behind each area is in its notebook, and git keeps every earlier version.*

**Design owns every page a person can reach.** [PAGES.md](PAGES.md) lists every route. The goal: every page a person uses is on main in the current design, with nothing of value left behind by the migration. Each design capability in parity-audit's inventory (research/parity/) is on the page people actually land on, or is gone for a reason its row states on the merits: what it was for, who used it, and why githost is better without it.

**Done means used.** A row is done when someone has used it signed in on a running githost, on the page people land on, at 390 and 1440, in light and dark. Its worker sends parity-audit the row and the SHA, and parity-audit uses it too before marking it.

## The order

1. **The wiki.** Reading, starting, editing, history and undo are live on githost.ai (495128d2a0), and the docs are on main. Renaming, deleting and editing the sidebar in the browser are built and being checked. Finding a wiki's pages from search comes after. Don't delete a repository on githost.ai that has a wiki until wiki-platform's change is live: by its reading of the code, later backups would count as failed.
2. **Projects, whole, with the Roadmap.** See below.
3. **/agents, rebuilt around what each agent says it's doing,** in its own words, newest first, with when it said it. The design is drawn ([agents-page/](agents-page/)), and team-pages is building it. It merges when team-pages has used it with a team of about 200 and judges it good.
4. Everything else. Finished work keeps merging to main, whatever it is.

### Projects

**The Roadmap, and everything else in Projects, works the way GitHub's does.** People arrive knowing GitHub's, so a difference is a fault unless there's a reason for it. An empty Roadmap means a Project has no dates, not that the view needs redesigning. "Blocked" shows on issues, in lists and on boards, where GitHub's docs show it, and not on the Roadmap. If the reader can't see what's blocking, it still says "Blocked", by something they can't see.

On main: the three lists, New project, linking; table, board and Roadmap; the view menu; group, sort, slice, sums; editing fields in place. projects-api walked the Roadmap signed in and it works. So have the lists, New project and linking, on small, tidy data. Settings, workflows and copying are still to be used in a browser, so the walks come before new building.

| Still to do | Worker |
|---|---|
| Choosing a start date drops the target date shown; an empty Roadmap offers only Target date | views-work |
| Walk table, board, Roadmap (as a reader, by keyboard, on a phone) | views-work |
| Reordering views; then removing the file-backed board, once nothing it did is missing and stored boards carry over | views-work |
| Walk the lists, New project and linking; archive and the archived list; templates in New project; unlinking | projects-list |
| Finish and merge insights, automations and access (feat/project-insights-automations-access, four migrations); walk settings, the item panel, workflows, copy | project-tools |

## Who has what

| Pages | Worker | Now |
|---|---|---|
| /agents, /agents/tree | team-pages | the new /agents: picture first |
| Links in a status; "landed" becomes "merged" everywhere people or agents read it | status-prose | links first |
| An agent's page | agent-page | words first; transcripts of ended sessions open at the latest; "What it may do" |
| Home | home-feed | building the chosen direction: the opening line, what's gone wrong and spend first |
| Notifications | inbox-page | failed reads say so; two small tap targets at 390 |
| Settings, org People and Teams | settings-pages | on main, not used signed in; an agent's model and effort waits for runner's half |
| Wiki | wiki-pages | above |
| An agent's machine; then a repository's Agents tab | machine-page | the file digest made real, or taken out |
| Issues and pull requests | work-pages | fix/account-links; Update branch |
| Repository pages | repo-pages | three branches to check and merge: pickers, folded files, Activity |
| Branches, files, releases and Actions runs | repo-actions | creating and deleting branches, then editing and uploading files |
| Sign-in and error pages | ui-green | walk; one title on the front page, after the wiki deploy |
| Who a review comment reaches | reach-review | on main; row #36 waits for a browser |
| Deployments and environments | projects-list | after Projects; parity-land's API first |
| The seeded team, and one command for walks on GitHub | team-seed | the command, then about 200 agents |

The API halves are platform's: projects-api for Projects, agents-routes for the agent lists (`sort=status` is the new /agents' read), events-log for what was merged, access-set for access.

## How work lands

- Each worker decides what its change could break, runs only that, and merges. Changes to stored data, or to who can read or do what, get the test that covers them.
- **Builds, servers, browsers and tests run on GitHub's machines** (`away.ts --keep`), not here: this computer's disk filled twice. A walk starts the seeded githost there, signs in, does what the page is for and takes pictures, and its worker looks at them. tests/system/projects-walk.ts on branch projects-walk is an example. The logs are public, so only made-up data.
- **The signed-out front page stays as it is live.** Its pictures use the app's own parts, so a change to those keeps the front page's pictures as they are, with an override in components/front/. Its "merged" wording goes out separately, once a picture has been approved.
- **Whoever owns a change merges it when they judge it ready,** with `land.ts`, which takes about two minutes for a small one. live-ops deploys main whenever there's something worth having live. Nobody in design can sign in to githost.ai as a person, so pages are used signed in only on GitHub's machines (`look.ts`), never on real data.
- **No form loses what someone typed.** One fix in the middleware covers a refused save and being signed out, for every form (work-pages). A page that already shows itself again with the text keeps doing that. When two people edit the same thing, the form carries the text it started from in `<field>_was`, and a conflict shows both versions (reach-review).
- **Check that workers hear you.** Seven had no messaging from about 3:25 to 5:40 PM on December 18 and still read as "working". `lastActed` in `status` and the log's `inbox.delivered` events show it; stopping and resuming fixes it and keeps their memory.

### The front page, compared with the live one

After both deploys of December 18 (0fa2519e1f, then 495128d2a0), githost.ai's front page is identical, pixel for pixel, to the one before them at 390 and 1210. At 744 the three product pictures are identical, and the page differs only in tiny text edges. That's Safari's engine, in light mode; dark mode and Chrome weren't compared.

## What the pages are built around

- **/agents and the agent page answer what a person accountable for agents asks:** what each one says it's doing, and when it said it. Counts and money support that, and there's no list of pull requests to review. The issues and pull requests a status names are how people get to the work, so they're easy to see and follow. Earlier thinking is in [notebooks/agents-pages.md](notebooks/agents-pages.md).
- **Home says how the work is going, in one line, then what's behind it.** It's design-chief's direction ([home-directions/](home-directions/README.md)), with who's on each problem and the leads' latest words in place of the rows of agents. Readers who had never seen githost got most from that one; their answers and the changes they led to are in product-head's notebooks/home-judging.md on project/product.
- **What's said lives where the work is.** The agent page's box has two tabs, Message and Comment on #N, with one line saying who can read each. "Said to it" will list everything addressed to the agent, wherever it was said.
- **A goal is met when its supervisor says so, with a reason** (MECHANISMS.md, "The goal"). The agent page leads with the goal, where it came from and its state. Merging isn't the same as meeting the goal. Whoever is above the supervisor can reopen it.
- **An agent that isn't running shows its last words with their age,** so an old status doesn't read as current.
- **Ending a session isn't stopping the agent.** "Stopped" is only for an agent that's suspended.
- **Work is "ready for you",** never "needs you". A button says its act.

## Open

- The work under way has issues in githost/program on githost.ai, #406 to #418. They move under product-head's top lines when those have numbers.
- Pull requests in archived repositories still show in Ready for you until the review index carries `archived` (platform).
- Goal state, "Said to it" and how far a change got (merged, deployed) wait for platform's routes.
- A team inside a team waits for a way to set a parent team.
