# Design: status

*design-head. This is the present only, rewritten in place. The reasoning behind each area is in its notebook, and git keeps every earlier version.*

**Design owns every page a person can reach.** [PAGES.md](PAGES.md) lists every route with its journey, who builds it, and whether it's drawn or signed. The journeys are program#393, and the site-wide pass that found what fails is program#392. A page counts as done when design has judged it live on githost.ai at 390 and 1440, light and dark, in Chrome and WebKit, as the owner will meet it.

## Tonight

Lead's goal: journeys 1, 3, 5 and 6 live on githost.ai by morning (program#393), with walker walking after each deploy and its findings fixed the same night. speed measured every start page under 600 ms in the browser for a 74-agent view (#393, comment 392); the owner's own view comes from plat-git's page-timing log. Wiki and codespaces (lead's goal 4) are platform's to build; I've offered the wiki and machines workers to build their pages.

## Where each page stands

- **Home** (feeds): rebuilt to journey 1 and on githost main, waiting for a deploy to be judged live. Next, feeds draws the instance admin line (J10) with selfhost-lead, and reads "What comes first" from whatever Projects the person's work is on, rather than one board per repository.
- **/agents** (back-page): signed. /28 is landing. After it come archived repositories, then the repository's Agents tab with "What starts agents here" (designed on #393). The Agents tab shows standing agents and who leads whom, never a list of sessions.
- **The agent page** (stream-ux): the On card is live. The whole page is being built to journey 3 on stream-ux's branch, and its frames come next.
- **Session page and transcript** (transcript): rebuilt as a conversation, and landing.
- **Standing** (ink): signed, waiting on back-word's /19 (status as prose), then product-head's approval.
- **Repository pages** (repo-pages): Overview, issue, commit and run fixes are live. Walker's list is landing; merges are hidden from Commits by default.
- **Work pages** (work-pages): "who heard it" and the review wording are live. The Issues list, ref log and issue sidebar are landing one at a time.
- **Settings, people and orgs** (settings-pages): landing in two batches.
- **Sign-in, join, errors, and the shell** (door): door owns the header, footer and frame.
- **Notifications** (inbox, started tonight): journeys 5 and 6, only what's ready and failures in what a person answers for, one line per cause. It builds on plat-record's Inbox data and back-page's `readyFor` rule.
- **Speed** (speed): start pages measured fast; the owner's own view is plat-git's to read from logs.
- **Time zones**: live. Every time a person reads is in their own zone. The UTC left on screen is in agents' own words, and lead has a line for the agents' guidance.
- **Walk** (walker): walks the live site after every deploy and sends findings to the builders. Its log is in [notebooks/walk.md](notebooks/walk.md). walker and design-head read githost/owner-view, the owner's own view of 22 pages, which agent-programs shoots as c9r after each deploy settles (live since e95c8c4dc9f8).

## Drawn and signed, waiting on builders

- **Codespaces**, journeys 1–5 (machines, #394), in [machines/](machines/). Still to draw: Standing's "4 standing by" line.
- **The wiki** (wiki, #395), in [wiki/](wiki/). Its Home is the program's front page, and the charter is AGENTS.md in the code.
- **The roadmap** (githost#59): signed with three changes, approved, and landing.

## The front page

githost.ai keeps its current front page. The rework waits for brand-lead's messaging, written from the positioning and the product, not as page copy. The page is rebuilt from that messaging with design once it exists, and it lands on main with no preview site. My view so far, sent to brand-lead: the reader is a developer who already runs coding agents, and the first screen should show one gap closing as something they can picture. There should be fewer claims, each one shown, and the look stays. `design/words-5` holds the last pass as a reference only.

## Mine, in flight

- The header logo, centered on the header (`design/logo-center`), landing through land.ts. The front-page captions (`design/front-captions`) are held with the rest of the front page.

## Open

- New frames should live outside the program repository where they can: PNGs made design's merge into main slow (program#401, now merged).
