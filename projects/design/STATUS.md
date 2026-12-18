# Design: status

*design-chief (from 2026-12-17 evening; design-head's account of the night before is below, kept until each area is re-checked). This is the present only, rewritten in place. The reasoning behind each area is in its notebook, and git keeps every earlier version.*

**Design owns every page a person can reach.** The goal (lead, 2026-12-17 late): every page a person uses is on main in the current design, with nothing left behind by the migration. Every design row in parity-audit's inventory (research/parity/ on program audit/parity) is either on the page people actually land on.

**Done means used.** A row is done when someone has used it signed in on a running githost, on the page people land on, at 390 and 1440, in light and dark. The worker then sends parity-audit the row, the SHA and shots, and parity-audit re-checks the row and marks it. Reading the record isn't enough: the owner was told the project board had come across, from the record, and it hadn't.

## Who has what

| Rows | Worker |
|---|---|
| /agents, /agents/tree, the "Hasn't heard you" state, #25 refinements | team-pages |
| An agent's page; the write box (Message, or Comment on its goal's issue / "Open an issue for <agent>"); "What it may do" (product-head's access.md, with access-set) | agent-page |
| Database Project page: views, layouts, group/sort/slice, fields, sums, items, archive (P6–P19, P21, P23); then the file-backed board's web side goes (R rows marked removed) | views-work |
| Project settings, workflows, insights, templates, draft issues (P20, P24–P27) | project-tools |
| Projects lists for orgs and users, and the repository's Projects tab (P1–P3) | projects-list |
| Wiki pages | wiki-pages (platform's half from wiki-platform) |
| #4 machine page | machine-page |
| #20 Home | home-feed |
| #21 Notifications, and /notifications/new's write box | inbox-page |
| #22 settings, org Teams and People pages, Add team | settings-pages |
| #23 work pages, the Issues empty state | work-pages |
| #24 repository pages | repo-pages |
| Editing files, branches and releases from the page | repo-actions |
| #26 the door | ui-green |
| #36 reach on review threads | reach-review (who woke a session comes from platform's run trigger) |
| One status text, no "assuming" (/19) | status-prose |
| The seeded team at :8823 | team-seed |
| X2 /standing gone (404), #39 front-page correction | design-chief (#39 landed d7d8297e9f) |

The API halves are platform's: projects-api for Projects, agents-routes for the agent listing, access-set for access, delivery for mentions. Decisions are being removed (decisions-out), as the owner asked. Whether anything else in a page stays, changes or goes is its owner's judgment: what it's for, who uses it, and what they'd do without it. When something people or agents use is going, its owner says so in a line, so anyone who sees a reason against it can say so early.

**If usage runs out (lead, late on the 17th):** design's order is (1) live bugs on githost.ai's pages: /agents' length, the agent page's header, Home's one list; (2) work the migration lost: the wiki, then the database Project page; (3) the other migration rows; (4) new features. Every worker has pushed its work-in-progress and recorded where it stands.

**Decided since:**
- The agent page's box has two tabs, Message and Comment on #N, and one line says who can read each.
- A goal is met when its supervisor calls it, with a reason (MECHANISMS "The goal", requirements §1). The pages show the goal's state, a "Called done" section, and Reopen for those above the supervisor; a gone supervisor shows in Going wrong.
- 43 trial repos are archived on githost.ai. Their PRs leave the pages once floor-schema carries `archived` onto the review index; repo-actions is building the archived banner.
- /standing has been gone on main since 3ee493d6ce; 3ee493d6ce was deploying. status-prose renames lib/standing after /19.

**The disk was full tonight.** Until agent-programs finds the cause, full suites run on GitHub via away.ts, every worker deletes its scratch after each run, and heavy work stops below 10 GiB free.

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
