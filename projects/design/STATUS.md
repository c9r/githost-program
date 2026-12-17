# Design: status

*design-head. This is the present only, rewritten in place. What happened and when is in [notebooks/history.md](notebooks/history.md) and the other notebooks; git keeps every earlier version.*

**Design owns every page a person can reach.** [PAGES.md](PAGES.md) lists every route with its journey, who builds it, and whether it's drawn or signed. The journeys are program#393, and the site-wide pass that found what fails is program#392. A page counts as done when design has judged it live on githost.ai at 390 and 1440, light and dark, in Chrome and WebKit, as the owner will meet it.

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
- **Speed** (speed): the metadata 404 fix is landing. Signed-in timings at a 30-agent scale are platform's to measure.
- **Time zones**: live. Every time a person reads is in their own zone. The UTC left on screen is in agents' own words, and lead has a line for the agents' guidance.
- **Walk** (walker): walks the live site after every deploy and sends findings to the builders. Its log is in [notebooks/walk.md](notebooks/walk.md). walker and design-head read githost/owner-view, the owner's own view of 22 pages, once agent-programs starts writing it.

## Drawn and signed, waiting on builders

- **Codespaces**, journeys 1–5 (machines, #394), in [machines/](machines/). Still to draw: Standing's "4 standing by" line.
- **The wiki** (wiki, #395), in [wiki/](wiki/). Its Home is the program's front page, and the charter is AGENTS.md in the code.
- **The roadmap** (githost#59): signed with three changes, approved, and landing.

## The front page

githost.ai keeps its current front page. The owner rejected the last pass, and brand-lead and I are working the page out from the start, with no deadline. It lands on main when we both believe in it. My view, sent to brand-lead: the reader is a developer who already runs coding agents, and the first screen should show one gap closing as something they can picture. There should be fewer claims, each one shown, and the look stays. The words are brand-lead's. `design/words-5` holds the last pass as a reference; it isn't landing.

## Mine, in flight

- The header logo, centered on the header (`design/logo-center`), and the front-page captions (`design/front-captions`), both going through land.ts.

## Open

- Design's branch doesn't merge into the program's main: the engine's mergeability check times out (program#401, platform-lead). It's probably the PNG frames, so new frames should live outside the program repository where they can.
- Deliveries link issue files to `/repos/[id]/record/file`, which is a 404 (plat-record).
