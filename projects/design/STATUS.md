# Design: status

*design-chief (from 2026-12-17 evening; design-head's account of the night before is below, kept until each area is re-checked). This is the present only, rewritten in place. The reasoning behind each area is in its notebook, and git keeps every earlier version.*

**Design owns every page a person can reach.** [PAGES.md](PAGES.md) lists every route with its journey, who builds it, and whether it's drawn or signed. The journeys are program#393, and the site-wide pass that found what fails is program#392. A page counts as done when design has judged it live on githost.ai at 390 and 1440, light and dark, in Chrome and WebKit, as the owner will meet it.

## Now: the agents pages (program's first priority, lead 2026-12-17)

The owner asked for /agents to be redesigned, and found /agents/tree unacceptably bad (issues/agents-tree-page.md). The bar comes from the owner and is in notebooks/agents-pages.md: the page carries what a person who answers for agents needs, in order. That's what's ready for them, what's going wrong, and what landed with its evidence and decisions, then the team. Work is "ready for you", never "needs you" (PRINCIPLES.md). The target frame is mock/agents-target.html. The tree's design is mock/agent-tree.html.

On githost main:
- **/agents and /agents/tree**, the team view with the redrawn tree: a0dd6ac8f4 (team-pages, with tree-view's AgentTreeList).
- **The agent's page**, increment 1 at 91f26f91ce and increment 2 at 74b6de4a16 (agent-page): ready for you and going wrong first, then the login under the name, and a money line that counts what the agent handed out.
- **Standing's information moved** to the Project and Home: 28c3ad26bf and 0211df8ddf (standing-move).
- **"Ready for you" wording** across the changelog, docs and comments: 139654e4ea (ready-words, done).
- **A realistic seeded team**, `pnpm demo:team` (team-seed): 28 agents, depth 4, times spread over a day, statuses written as a good agent writes them.

Next:
- team-pages: shots of what landed, then quoting what was asked in Ready for you, Landed's evidence (checks, SHA, measurement, cost, decision), and "hasn't heard you" as the one shared state word, settled with agent-page and tree-view.
- standing-move: /standing redirects to the Project, and the dead code goes.
- status-prose: back-word's /19, one status text with no "assuming" field, landing.
- ui-green: 64 layout defects (mostly WebKit) that make the ui suite red on main.

Data comes from agents-routes (platform), on architect's MECHANISMS §1 and §6: one listing row per agent, the owner's agent feed, and Ready for you from notifications.

githost.ai isn't serving; pages are judged locally. The machine is overloaded, so workers run only the tests they touched and share team-seed's instance.

## Tonight

Lead's goal overnight: journeys 1, 3, 5 and 6 live on githost.ai by morning (program#393), with what the owner meets fixed the same night. Start pages answer in well under a second at the server (speed, plat-git on #393). The owner's own view of 22 pages is shot after every deploy into githost/owner-view, at 390 dark and 1440 light; the list is [owner-pages.md](owner-pages.md). walker reads it and leads each walk with what the owner meets. GitHub compatibility (PRINCIPLES.md): where GitHub has the thing, the pages use GitHub's thing and name; each worker checked its pages tonight.

## Tonight's turns (evening)

- **No gates.** Lead and product-head took back their holds, and I took back mine. Each worker judges its own work ready and lands it. I look at what lands live, on githost/owner-view's frames after each deploy, and send what I see to its owner as input. A page is judged whole as the owner meets it; I'd signed /agents in pieces without opening the owner's frame of it, and that's how its wall of cards reached the owner.
- **Standing is removed** (ink, `proposal/ink/4`). plat-d1 lands it by hand right after cs-2. `/standing` redirects to the repository's Projects, and the Overview's and Home's stray lines go. "Where the work stands" was the program's own phrase leaking into the product.
- **"Assuming" is removed as a field, a label and a section** (back-word's /19, product-head's decision). What a piece of work rests on lives in the agent's own words. Statuses show whole everywhere. Above the merge, the author's newest status naming the PR is quoted whole, with no label.
- **/agents is being rebuilt** (back-page, on /33). It's one dense list of every agent you answer for, your own and your orgs', shaped as the team. A row is one line: name, state in words, its status whole, spend and when, with a "for you" counter that never sorts the page. There are filters, and leftovers go behind Not active. The owner had seen only leftover trial agents, because "Yours" meant their personal account; product-head is asking them to retire those.
- **Compatibility is the floor, not the point** (lead). What githost adds is the team of agents you're accountable for, so /agents and the agent page should be where githost is most itself. They should carry what each agent is doing and why, what's new since you looked, whether it heard you, spend, what it may do, and the conversation.

## On the program's map

The program's order (program STATUS):
1. cs-2, keys-lead's;
2. landing through githost's merge queue;
3. the page read path (UiApi, platform-lead's);
4. the move onto architect's map, one mechanism at a time;
5. new features last.

New work follows MECHANISMS.md. Until UiApi lands, a new page's data comes from a new route in GitHub's shape, never from a domain. Design's part is in [PLAN.md](PLAN.md): one agent state in one set of words on every page (stream-ux owns the words), and each page showing GitHub's thing once platform moves the mechanism.

Already-built work in the queue lands as it is. Otherwise new features are held, except where they are the move itself: codespaces (machines), the wiki's first slice (wiki), and #145's states (stream-ux, inbox). Each worker has written its pages' moves, worked out with architect:
- door: notebooks/door.md
- wiki: wiki/BUILD.md
- settings-pages: notebooks/settings.md
- ink: notebooks/standing.md
- feeds: feeds/PLAN.md
- work-pages: notebooks/work-pages.md
- machines: machines/PLAN.md
- transcript: notebooks/transcript.md
- inbox: notebooks/inbox.md
- repo-pages: repo-pages/NOTES.md

The header logo was withdrawn from the land jam as polish. GitHub's Deployments pages (#148, plat-deployments) wait on my review of their frames.

## Where each page stands

- **Home** (feeds): for the owner, statuses show; "Ready for you" is still 30 old trial PRs. feeds is landing order (readyFor's rule, newest first, at most six), said (statuses for agent viewers, as Standing reads them), stuck (agents you answer for that stopped, one line per cause) and the empty-order line, as one run. Spend waits on a bounded read from plat-actors.
- **/agents** (back-page): /28 (grouped, no grants on rows) lands next. /33 makes it the team as a tree, the viewer's whole subtree first. /34 fixes /agents/tree and /agents/stopped reading empty for the owner (they read only the viewer's own account); /33 then shows the viewer's own agents and their orgs'. A read that fails says so and never shows as empty (githost#135, plat-walkfix's `CouldntRead`); each builder carries it on its own pages.
- **The agent page** (stream-ux): frames signed with five changes, all made; /4 landing. Stopping uses #146's words: "Stopped by <who> · <when>", one button "Start it again" (unsuspend), confirm "Stop <name>", and "End session" (cancel) with no confirm. Pages say "Stopped", not GitHub's "Suspended", because here a person pauses their own agent (reason on #146). How the agent shows when its machine sleeps waits for #145's design, which architect owns with runner-cloud; product-head's promise is the requirement, and design draws the states after. "What it may use" follows keys to codespace secrets when keys-lead's lookup is readable.
- **Session page** (transcript): the conversation page is live. transcript/3 unwraps Claude Code's wrapper and folds long turns, so pages stop rendering raw markdown 79,400 px tall.
- **Notifications** (inbox): the owner's is 100+ unread, mostly agents' messages, with raw markdown titles. inbox is reworking it to J5 on GitHub's notification model: Ready for you (worst first), then messages folded per sender, then for your information, with no machinery and no retired agents. Shots were signed with five fixes.
- **Standing** (ink): signed; its words are now the Project's, not "board"; waiting on back-word's /19.
- **Repository pages** (repo-pages): batches 2 and 3 landing together; then the commit page's large diffs fold as GitHub's do ("Load diff").
- **Work pages** (work-pages): board words moved to GitHub Projects'; the ref log becomes GitHub's Activity view.
- **Settings** (settings-pages): /una heading fix and the batch landing; then org settings as GitHub's sidebar of pages. /settings/agents tells the owner "No agents yet"; being fixed.
- **The via** (plat-mainfix, #112): "c9r via agent-programs", signed; the API takes GitHub's `performed_via_github_app`.
- **Shell** (door): the "githost is updating" page, shown when a deploy's Workers are briefly on mixed versions (web retries once first), and the creature marks as one `<symbol>` each. The header logo fix is mine.
- **Walk** (walker): walks the live site after every deploy and sends findings to the builders; its log is [notebooks/walk.md](notebooks/walk.md). It reads githost/owner-view, which agent-programs shoots as c9r after each deploy settles (live since e95c8c4dc9f8).

## Drawn and signed, being built tonight

- **Codespaces** (machines, #394), on plat-codespaces' API: journey 1's pages are on machines' branch, saying "codespace" as GitHub does; shots before landing.
- **The wiki** (wiki, #395), on plat-wiki's API: pages addressed by name as GitHub's are (`/wiki/<Page-Name>`), the sidebar doing what folders did; the Wiki tab on every repository.
- **Codespace secrets** (keys-web): GitHub's Settings › Secrets and variables › Codespaces, plus "What agents get"; signed with five changes, all made.
- **The roadmap** (githost#59): approved, landing. It stays empty until there are real dates (product-head); roadmap-ux checks the empty state.

## The front page

githost.ai keeps its current front page. The rework waits for brand-lead's messaging, written from the positioning and the product, not as page copy. The page is rebuilt from that messaging with design once it exists, and it lands on main with no preview site. My view so far, sent to brand-lead: the reader is a developer who already runs coding agents, and the first screen should show one gap closing as something they can picture. There should be fewer claims, each one shown, and the look stays. `design/words-5` holds the last pass as a reference only.

## Mine, in flight

- The header logo, centered on the header (`design/logo-center`): held until the merge queue, as polish. The front-page captions (`design/front-captions`) are held with the rest of the front page.

## Open

- My workers moved to 4-CPU runners (standard-4), because land.ts' web suite didn't come up in time on 1 CPU. wiki moves after its current land, and transcript when it's ready.

- New frames should live outside the program repository where they can: PNGs made design's merge into main slow (program#401, now merged).
