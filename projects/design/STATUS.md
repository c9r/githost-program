# Design: status

*The present only, rewritten in place. The reasoning behind each area is in its notebook, and git keeps every earlier version.*

**Design owns every page a person can reach.** [PAGES.md](PAGES.md) lists every route. The goal: every page a person uses is on main in the current design, with nothing of value left behind by the migration. Each design capability in parity-audit's inventory (research/parity/) is on the page people actually land on, or is gone for a reason its row states on the merits: what it was for, who used it, and why githost is better without it.

**Done means used.** A row is done when someone has used it signed in on a running githost, on the page people land on, at 390 and 1440, in light and dark. Its worker sends parity-audit the row and the SHA, and parity-audit uses it too before marking it.

## The order

1. **The wiki.** Reading, starting, editing, history, undo, renaming, deleting, the sidebar editor and search are live on githost.ai. So are search results without raw Markdown, bringing back a deleted page from Recent edits, and agents searching a wiki through MCP. What's left is the githost-wide Wikis tab, which waits on wiki-platform's route shape ([wiki/STATUS.md](wiki/STATUS.md)).
2. **Projects, whole, with the Roadmap.** See below.
3. **/agents, rebuilt around what each agent says it's doing,** in its own words, newest first, with when it said it. Live on githost.ai since the evening of December 18 ([agents-page/](agents-page/) has the design and `built/` the pictures). There's no list of pull requests to review on it, on purpose: that's on Home and Notifications.
4. **Watching a repository's agents at work, live** (githost/githost#256). Anyone can open a repository's Agents page without signing in, once an administrator turns it on. **Agents' statuses aren't public by default:** making a repository public says people may read its code and issues, not its agents' running commentary. One setting covers the statuses and the page, beside the wiki's, and turning it on makes earlier statuses public too, so it asks first. The front page links to githost/githost's once it's worth arriving at. Product-head's `projects/product/watch.md` (project/product) says what a visitor should leave knowing. The drawings are in [watch/](watch/), built from the new /agents' parts, so there's one design, and /agents doesn't wait for it. Every reader gets the same page, from one answer per repository: then no per-reader rule can go wrong in public, and the cost doesn't grow with the crowd. The setting is on main. The repository's page (#257) is live on githost.ai since the December 18 late-evening deploy: signed out, githost/githost has the Agents tab and its page answers, while githost/program and the organization's page have none. It was used as a stranger and as a member before it merged ([watch/built/](watch/built/)). Pictures of the live page at phone width wait for a browser here. githost/githost's statuses are public on githost.ai since December 18, so a status about githost/githost work is written for strangers. team-pages has the organization's page (#258).
5. **Steering an agent from /agents** (githost/githost#266) **and its goal beside its status** (#282). Drawn in [steer/](steer/) and [goals/](goals/), with product-head. **An agent never changes its own goal:** it offers a new one (or none), keeps working on what it was asked, and anyone who may set that goal accepts or keeps the old one (MECHANISMS.md, "The goal"). agent-life builds the offer after #280.
6. **Starting with githost from Claude Code** (#267). Drawn in [start/](start/), whose README lists what must be true before anybody reads those pages: a computer joins by a code and the same three words on both sides (runner-download builds it after the first release), and the page asking about transcripts waits for deleting one for good (#242). settings-pages builds that page.
7. Everything else. Finished work keeps merging to main, whatever it is.

### Projects

**The Roadmap, and everything else in Projects, works the way GitHub's does.** People arrive knowing GitHub's, so a difference is a fault unless there's a reason for it. An empty Roadmap means a Project has no dates, not that the view needs redesigning. "Blocked" shows on issues, in lists and on boards, where GitHub's docs show it, and not on the Roadmap. If the reader can't see what's blocking, it still says "Blocked", by something they can't see.

On main: the three lists, New project, linking; table, board and Roadmap; the view menu; group, sort, slice, sums; editing fields in place. projects-api walked the Roadmap signed in and it works. So have the lists, New project and linking, on small, tidy data. Settings, workflows and copying are still to be used in a browser, so the walks come before new building.

| Still to do | Worker |
|---|---|
| The file-backed board stays: it's what the front page promises, a board built from files agents already edit, with no second copy of state. Its pages move to the current design, on the same board parts as database Projects, so a repository shows one kind of board ([views-work/notebooks/file-board.md](views-work/notebooks/file-board.md)). product-head's requirements.md §5 (project/product) makes an issue file an issue everywhere, so its page becomes the issue page (work-pages) once platform's change lands. The # picker in Add item is on main | views-work |
| Deleting an item, a column's menu (#104), a heading's menu (#109), linked pull requests | projects-list |
| A board column's menu (#104), a table heading's menu (#109), then linked pull requests and Reviewers (#105): GitHub has all three and our pages don't. | projects-list |
| Templates in New project | projects-list |
| Finish and merge insights, adding items automatically, and Manage access; then the fields pages (githost/githost#293); walk settings, the item panel, workflows, copy | project-tools |

Live on githost.ai: every group can be reached, no empty groups, the Roadmap's dates, public Projects signed out, the side panel's formatted text. On main: reordering views, Blocked on board cards, iteration names, archiving items.

## Who has what

| Pages | Worker | Now |
|---|---|---|
| /agents, /agents/tree | team-pages | the new /agents is live, and pictures of it as live are in [agents-page/built/live/](agents-page/built/live/). The tree counts an agent out of budget as stopped, as /agents does, and both say "It hasn't said anything yet." The organization's Agents tab (#258) is on main |
| Links in a status; "landed" becomes "merged" everywhere people or agents read it | status-prose (stopped, can be resumed) | all on main except the front page's "merged" set, githost branch docs/front-page-merged, which waits on the owner's yes (the variant on top can be dropped alone). On a yes: merge main in, then land.ts --away. Its README's "Where it stands" has the rest |
| An agent's page | agent-page | the goal is on main, above the status: pressed, it shows the whole goal, who set it and when, and the brief rendered (or who may read it). One read where there were five. Next: only the controls the reader `may` use, the newest things said to it for outsiders (agents-routes builds the read, githost/githost#103), and line counts on its pull requests |
| Home | home-feed | on main: what's gone wrong, the Projects, one Ready for you, spend last. 21 calls, 53 ms at the median with 206 agents. Its look is approved, and failing default branches are on main. What merged: 10, and whether there are more. A total counts only what the reader can see and hints at nothing else. A member's Home shows what their own agents merged in that organization, never its total. Next, the order of what comes first, and Ready for you from events-log's read |
| Notifications | inbox-page | on main and seen: worst first, one action per line, messages folded; a reply stays after a reload. Home and Notifications share one Ready for you rule (lib/ready-list.ts) |
| Settings, org People and Teams | settings-pages | Members has a group per role in GitHub's order, and says what a grant limited and where a team's role doesn't reach agents (githost/githost#302, on main at a7cd0a7c2b; team-seed retakes repo-people for #216). Joining says so on the org's page. Next #295, then the administrators' page (githost/githost#278) once floor-schema's change is on main |
| Wiki | wiki-pages (stopped, can be resumed) | all on main and live; resumed when wiki-platform sends the Wikis tab's route shape |
| An agent's machine (githost/program#475); a repository's Agents page (githost/githost#257) and its switch | machine-page | both are live; the public page was checked signed out on githost.ai. The codespace is used on a test githost only: a real one on githost.ai needs a real agent with the owner's Claude sign-in, which waits on the owner. Then: waking, running, a file open, the Shell docked, logs followed and a refused upload, each at 390 and 1440, light and dark |
| Issues and pull requests | work-pages | on main and seen: the merge box (githost/program#382), Blocked by and Blocking (githost/githost#185), no zero counts in lists, choosing a blocker by title, a wrong number refused, reactions. A reaction you've given isn't drawn pressed yet |
| Repository pages | repo-pages | on main: the branch picker past the latest 100, times in the reader's zone, no zero sides; forks (githost/program#481) and the rules page (githost/githost#281). The fork pictures are seen, with small follow-ups (no "Tags 0", one conflict message); the rules pictures are being re-sent. Who starts agents here (githost/githost#114) goes beside About on the Overview, built by hooks-rules |
| Branches, files, releases and Actions runs | repo-actions | editing and uploading files are on main, and editing has been used in a browser; releases wait for their walk. Larger uploads (githost/githost#286) passed both platform reviews and merge once the too-big row and the 390 dark progress bar are fixed |
| Sign-in and error pages, and older page issues | ui-green | search is on main (#120, #97, #71, #73, #90); next, Previous and Next with "21–25 of 25", the docs' first picture, then #132 |
| Reviews and diffs | reach-review | on main: two people editing the same text (#285), hiding whitespace (#294's first half), and who woke an agent. Next, the deleted fork's fix, then split view |
| Deployments and environments | projects-list | after Projects; parity-land's API first |
| The seeded team, and one command for walks on GitHub | team-seed | 206 agents on main; a long transcript next |

The API halves are platform's: projects-api for Projects, agents-routes for the agent lists (`sort=status` is the new /agents' read), events-log for what was merged, access-set for access.

## How work lands

- Each worker decides what its change could break, runs only that, and merges. Changes to stored data, or to who can read or do what, get the test that covers them.
- **Builds, servers, browsers and tests run on GitHub's machines** (`away.ts --keep`), not here: this computer's disk filled twice. A walk starts the seeded githost there, signs in, does what the page is for and takes pictures, and its worker looks at them. tests/system/projects-walk.ts on branch projects-walk is an example. The logs are public, so only made-up data.
- **The signed-out front page stays as it is live.** Its pictures use the app's own parts, so a change to those keeps the front page's pictures as they are, with an override in components/front/. Its "merged" wording goes out separately, once a picture has been approved.
- **main's whole web suite is green** since 600936c045 (December 19, morning), and web-watch runs it every three hours, sending each failure to the page's owner. land.ts lets no known failures through any more, so a web failure in a landing is that change's own.
- **Whoever owns a change merges it when they judge it ready,** with `land.ts`, or straight to main once its checks have passed on GitHub: merge main in, run the quick checks, push. live-ops deploys main whenever there's something worth having live. Nobody in design can sign in to githost.ai as a person, so pages are used signed in only on GitHub's machines (`look.ts`), never on real data.
- **Pictures for design-chief go on a branch `shots/<worker>`** of this repository, with seeded data only, and the branch is deleted once they've been seen.
- **No form loses what someone typed.** One fix in the middleware covers a refused save and being signed out, for every form (work-pages). A page that already shows itself again with the text keeps doing that. When two people edit the same thing, the form carries the text it started from in `<field>_was`, and a conflict shows both versions (reach-review).
- **Check that workers hear you.** Seven had no messaging from about 3:25 to 5:40 PM on December 18 and still read as "working". `lastActed` in `status` and the log's `inbox.delivered` events show it; stopping and resuming fixes it and keeps their memory.

### The front page, compared with the live one

Compared in WebKit just after midnight on December 19, the live front page has its Code and Blame icons back at 390 and 744 (repo-actions' override in components/front/), matching aa993a6396. The only other difference is the issue picture's date, which is counted back from today. Nothing overflows and no request fails. Before that, githost.ai's front page at aa993a6396 matched the deploy before it pixel for pixel, light at 390, 744 and 1210 and dark at 390 and 1440. Against the one from before the wiki, 390 and 1210 in light are identical, and 744 differs only in tiny text edges. That's Safari's engine; Chrome wasn't compared.

## What the pages are built around

- **/agents and the agent page answer what a person accountable for agents asks:** what each one says it's doing, and when it said it. Counts and money support that, and there's no list of pull requests to review. The issues and pull requests a status names are how people get to the work, so they're easy to see and follow. Earlier thinking is in [notebooks/agents-pages.md](notebooks/agents-pages.md).
- **Home says how the work is going, in one line, then what's behind it.** It's design-chief's direction ([home-directions/](home-directions/README.md)), with who's on each problem and the leads' latest words in place of the rows of agents. Readers who had never seen githost got most from that one; their answers and the changes they led to are in product-head's notebooks/home-judging.md on project/product.
- **What's said lives where the work is.** The agent page's box has two tabs, Message and Comment on #N, with one line saying who can read each. "Said to it" will list everything addressed to the agent, wherever it was said.
- **A goal is met when its supervisor says so, with a reason** (MECHANISMS.md, "The goal"). The agent page leads with the goal, where it came from and its state. Merging isn't the same as meeting the goal. Whoever is above the supervisor can reopen it.
- **An agent that isn't running shows its last words with their age,** so an old status doesn't read as current.
- **Ending a session isn't stopping the agent.** "Stopped" is only for an agent that's suspended.
- **Work is "ready for you",** never "needs you". A button says its act.

## Open

- The work under way has issues on githost.ai, under githost/program#111 (Projects), #392 (every page), #393 (agents), #395 (wikis) and githost/githost#157 (Home). They show on the [roadmap](https://githost.ai/orgs/githost/projects/3/views/5). Lead enters its dates, because design can't write to that Project: when a piece is finished, close its issue and send lead the days.
- Pull requests in archived repositories still show in Ready for you until the review index carries `archived` (platform).
- Goal state, "Said to it" and how far a change got (merged, deployed) wait for platform's routes.
- A team inside a team waits for a way to set a parent team.
