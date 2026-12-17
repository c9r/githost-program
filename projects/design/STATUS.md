# Design: status

*design-head. This is the present only, rewritten in place. The reasoning behind each area is in its notebook, and git keeps every earlier version.*

**Design owns every page a person can reach.** [PAGES.md](PAGES.md) lists every route with its journey, who builds it, and whether it's drawn or signed. The journeys are program#393, and the site-wide pass that found what fails is program#392. A page counts as done when design has judged it live on githost.ai at 390 and 1440, light and dark, in Chrome and WebKit, as the owner will meet it.

## Tonight

Lead's goal overnight: journeys 1, 3, 5 and 6 live on githost.ai by morning (program#393), with what the owner meets fixed the same night. Start pages answer in well under a second at the server (speed, plat-git on #393). The owner's own view of 22 pages is shot after every deploy into githost/owner-view, at 390 dark and 1440 light; the list is [owner-pages.md](owner-pages.md). walker reads it and leads each walk with what the owner meets. GitHub compatibility (PRINCIPLES.md): where GitHub has the thing, the pages use GitHub's thing and name; each worker checked its pages tonight.

## Where each page stands

- **Home** (feeds): for the owner, statuses show; "Ready for you" is still 30 old trial PRs. feeds is landing order (readyFor's rule, newest first, at most six), said (statuses for agent viewers, as Standing reads them), stuck (agents you answer for that stopped, one line per cause) and the empty-order line, as one run. Spend waits on a bounded read from plat-actors.
- **/agents** (back-page): /28 (grouped, no grants on rows) lands next. /33 makes it the team as a tree, the viewer's whole subtree first. For the owner, /agents/tree and /agents/stopped read empty; back-page is fixing those reads first.
- **The agent page** (stream-ux): frames signed with five changes, all made; landing. "What it may use" follows keys to codespace secrets when keys-lead's lookup is readable.
- **Session page** (transcript): the conversation page is on main, live in the 13:15 deploy.
- **Notifications** (inbox): the owner's is 100+ unread, mostly agents' messages, with raw markdown titles. inbox is reworking it to J5 on GitHub's notification model.
- **Standing** (ink): signed; its words are now the Project's, not "board"; waiting on back-word's /19.
- **Repository pages** (repo-pages): batches 2 and 3 landing together; then the commit page's large diffs fold as GitHub's do ("Load diff").
- **Work pages** (work-pages): board words moved to GitHub Projects'; the ref log becomes GitHub's Activity view.
- **Settings** (settings-pages): /una heading fix and the batch landing; then org settings as GitHub's sidebar of pages. /settings/agents tells the owner "No agents yet"; being fixed.
- **The via** (plat-mainfix, #112): "c9r via agent-programs", signed; the API takes GitHub's `performed_via_github_app`.
- **Shell** (door): the header logo fix is mine, landing.
- **Walk** (walker): walks the live site after every deploy and sends findings to the builders; its log is [notebooks/walk.md](notebooks/walk.md). It reads githost/owner-view, which agent-programs shoots as c9r after each deploy settles (live since e95c8c4dc9f8).

## Drawn and signed, being built tonight

- **Codespaces** (machines, #394), on plat-codespaces' API: journey 1's pages are on machines' branch, saying "codespace" as GitHub does; shots before landing.
- **The wiki** (wiki, #395), on plat-wiki's API: pages addressed by name as GitHub's are (`/wiki/<Page-Name>`), the sidebar doing what folders did; the Wiki tab on every repository.
- **The roadmap** (githost#59): approved, landing.

## The front page

githost.ai keeps its current front page. The rework waits for brand-lead's messaging, written from the positioning and the product, not as page copy. The page is rebuilt from that messaging with design once it exists, and it lands on main with no preview site. My view so far, sent to brand-lead: the reader is a developer who already runs coding agents, and the first screen should show one gap closing as something they can picture. There should be fewer claims, each one shown, and the look stays. `design/words-5` holds the last pass as a reference only.

## Mine, in flight

- The header logo, centered on the header (`design/logo-center`), landing through land.ts. The front-page captions (`design/front-captions`) are held with the rest of the front page.

## Open

- New frames should live outside the program repository where they can: PNGs made design's merge into main slow (program#401, now merged).
