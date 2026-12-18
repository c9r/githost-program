# Design: status

*The present only, rewritten in place. The reasoning behind each area is in its notebook, and git keeps every earlier version.*

**Design owns every page a person can reach.** [PAGES.md](PAGES.md) lists every route. The goal: every page a person uses is on main in the current design, with nothing of value left behind by the migration. Each design capability in parity-audit's inventory (research/parity/) is on the page people actually land on, or is gone for a reason its row states on the merits: what it was for, who used it, and why githost is better without it.

**Done means used.** A row is done when someone has used it signed in on a running githost, on the page people land on, at 390 and 1440, in light and dark. Its worker sends parity-audit the row and the SHA, and parity-audit uses it too before marking it.

## Who has what

| Rows | Worker |
|---|---|
| /agents, /agents/tree, the "Hasn't heard you" state, #25 refinements | team-pages |
| An agent's page; the write box (Message, or Comment on its goal's issue / "Open an issue for <agent>"); "What it may do" (product-head's access.md, with access-set) | agent-page |
| Database Project page: views, layouts, group/sort/slice, fields, sums, items, archive (P6–P19, P21, P23); then the file-backed board, once this page does everything it does and the program's own issue files have moved | views-work |
| Project settings, workflows, insights, templates, draft issues (P20, P24–P27) | project-tools |
| Projects lists for orgs and users, and the repository's Projects tab (P1–P3) | projects-list |
| Wiki pages | wiki-pages (platform's half from wiki-platform) |
| #4 machine page (on main, 3e70a2d37c; still to be used on a running githost) | machine-page |
| #20 Home | home-feed |
| #21 Notifications, and /notifications/new's write box | inbox-page |
| #22 settings, org Teams and People pages, Add team | settings-pages |
| #23 work pages, the Issues empty state | work-pages |
| #24 repository pages | repo-pages |
| Archiving; an Actions run's page updating while you watch; then editing files, branches and releases from the page | repo-actions |
| #26 the door | ui-green |
| #36 reach on review threads | reach-review (who woke a session comes from platform's run trigger) |
| One status text: what it rests on is said inside it, and stored `assuming` text is folded in (/19) | status-prose |
| The seeded team at :8823 | team-seed |
| The front page and /features (on main, e84288eca4) | brand-lead, its look agreed with design-chief |

The API halves are platform's: projects-api for Projects, agents-routes for the agent listing, access-set for access, delivery for mentions.

## How work lands

- Each worker decides what its change could actually break, runs that and the typecheck, uses the page, and lands on main. Full runs happen on main, and nobody waits for one. Changes to stored data, or to who can read or do what, get the test that covers them.
- The laptop is shared: suites run on GitHub's machines (platform's away.ts), and a landing is used on team-seed's instance at :8823 rather than on a serve of one's own.
- Design's 13 branches are on main (77c435aeb0). Types, lint and the web unit tests pass; most of the pages haven't been used in a browser, so no parity row is done on their account yet.

## Home comes first

Home is being drawn again from product-head's projects/product/home.md: how the work is going, in words, on the first screen. home-feed builds it. Three whole pages are drawn from one data file ([home-directions/](home-directions/README.md)), by home-feed, team-pages and design-chief, and product-head tests their first screens on readers who haven't seen githost.

## Landing next, in this order

1. Choosing an agent's model and effort (settings-pages), after runner's half.
2. The wiki (wiki-pages), after platform's half.
3. Update branch, with its button in the merge box (work-pages), with platform's train.
4. Deployments and environments (projects-list for the pages, parity-land for the rest).
5. A repository's Agents tab (machine-page), and changing files in the browser (repo-actions).

Main isn't ready to deploy: the front page's three changed pictures need approval, and its migrations wait for platform's check against the live databases.

## What the pages are built around

- **/agents and the agent page answer what a person accountable for agents asks:** what's ready for me, what's going wrong, what landed and what it cost, then the team. The bar is in [notebooks/agents-pages.md](notebooks/agents-pages.md).
- **What's said lives where the work is.** The agent page's box has two tabs, Message and Comment on #N, with one line saying who can read each. "Said to it" will list everything addressed to the agent, wherever it was said.
- **A goal is met when its supervisor says so, with a reason** (MECHANISMS.md, "The goal"). The agent page leads with the goal, where it came from and its state. /agents gets "Called done" beside Landed, because landing isn't the same as meeting the goal. Whoever is above the supervisor can reopen it.
- **An agent that isn't running shows its last words with their age,** so an old status doesn't read as current.
- **Ending a session isn't stopping the agent.** "Stopped" is only for an agent that's suspended.
- **Work is "ready for you",** never "needs you". A button says its act.

## Open

- Home and /agents count Ready for you by different rules until home-feed's shared list lands.
- Pull requests in archived repositories still show in Ready for you until the review index carries `archived` (platform).
- Goal state, "Called done", "Said to it" and how far a landing got (merged, deployed) wait for platform's routes.
- A team inside a team waits for a way to set a parent team.
