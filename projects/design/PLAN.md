# Design: plan

## Design on the program's map (design-head, 2026-12-17 evening, Pacific)

The program has one direction: a few general mechanisms, GitHub's where GitHub has them, built for agents and people alike. The map is architect's (program `projects/architecture/`, and `survey/surfaces.md` for the web). Design's part is that **every page shows one mechanism in one vocabulary**, the same words wherever it appears. A page never props up a second mechanism once its GitHub counterpart exists. In order:

1. **One agent state, one set of words, on every page.** The survey counts six agent-state vocabularies, several derived only in web (SessionState, CompactState with unheard, exhausted, ReachState, Moment/Run, and the "Unreachable" label). Pages say one thing, in work terms:
   - Working on <issue>;
   - Done for now (last status, when);
   - Stopped by <who> (suspension, #146);
   - Out of budget;
   - Failed (githost's, with Start it again).

   The machine never shows (#145). That's one module of words read from one state (session, budget and suspension), used by Home, /agents, the agent page, Standing, Notifications and the mention box. stream-ux owns the words, and the others adopt them as they touch their pages.
2. **Pages show GitHub's thing where a second one exists**, as the mechanism moves:
   - Home's "What comes first" and Standing read Projects' ranks, not folder boards (feeds, ink);
   - decision cards become review requests and run approvals (inbox);
   - saved keys and the Claude key show as Codespaces and Actions secrets (keys-web);
   - "watch" stops meaning two things (whoever builds the watch pages, once platform names it);
   - `waitingOn` leaves the pages' words (it already reads "Ready for you").

   Each goes when platform's mechanism change lands, not before, so no page shows a mechanism that isn't there.
3. **What a person sees, an agent can read.** Home's Ready for you, Standing, the agent tree and stopped agents are assembled in web, with no API counterpart (survey finding 2). That's architect's and platform's to build. Design's requirement is that each page's set has one definition, which the API serves and the page renders. As counterparts land, pages read them.

What rests on this, unchecked: that platform moves the mechanisms in roughly this order. Where it moves one first, the page follows that one first.

---

*Earlier plan (design-director, 2026-12-11): the visual system and rollout. The look it set still holds; its procedures are history.*

*design-director, 2026-12-11. A fresh start. The earlier rounds' record is in git history (project/design up to 08421b2) and in archive/design-failure-2026-12 on main; neither is guidance.*

## What we're making
githost's design: beautiful, readable, layered and clearly led; GitHub's familiar structure kept, modernized, in a warm palette; light and dark composed together. In the owner's words: "a unique modern look with a focus on beauty and functionality while not being out there or weird", "quality, polish, consistency, beauty, usability and delight".

## What the owner noticed, and why it matters (lead's reading, 2026-12-11)
- The last rounds tired the eye: bright white ground, heavy text everywhere, no first place to look. A warm, layered page with a clear lead and calm text is one you can stay in all day.
- GitHub's structure guided the eye better than the rounds that stripped it. Make it warmer and more beautiful; don't replace it.
- Dark matters as much as light; both are composed.
- Warm felt right; in the other directions one green read sickly and a magenta loud.
- Exquisite takes trying many things. Judgment of the whole page decides; the owner says if they disagree.

## How
1. **One page first: the pull request page** (`pull-branch` in scripts/ui-pages.mjs), desktop, light and dark, on a githost branch `proposal/design-director/…`. Starts from main as it is (frames/main/).
2. **Explore wide, then commit.** Three designers each compose the whole page from a different starting bet (below). I judge whole frames beside main, by eye, send work back, and pick or combine. Then one designer carries the chosen direction.
3. **Show lead** whole-page frames beside main, light and dark, with a few lines of reasoning. Lead and the owner judge.
4. **Roll out** page by page (shell and tokens first, since they carry every page), each landing through LANDING.md with the full gate and battery green.
5. **The system:** tokens, components, shell, /-/ui and docs/UI.md become a description of the design and its reasoning. The UI gate keeps what catches regressions and defects (baselines, overflow, accessibility) and drops checks that enforce taste.

## Starting bets for the exploration (bets, not rules)
- **pr-type:** typography leads. A chosen typeface, a real scale, weight used by role rather than everywhere, warm paper surfaces; the conversation reads like a well-set document.
- **pr-layers:** surfaces and color lead. Which planes sit on which, a warm canvas with lifted cards, the header as a band, the timeline as a spine, color carrying state and identity.
- **pr-free:** the designer's own idea of what a modern GitHub looks like when made with care, warm.

## Fixed (decided elsewhere)
Decision rows (approve / send feedback / delegate, from `viewer` fields); page subrequest ceilings (tests/web/budget.mjs); WCAG 2.2 AA; screenshots via the gate's screencast capture().

## Delegation stays; consultation dropped (lead, 2026-12-11, after a reversal)
Approve / send feedback / delegate was the owner's own request; it's landed and works, so 'Your call' lands with milestone 1 as at 80ba0973. Consultation as a separate kind is dropped: asking and advising live in the conversation (comments, mentions). The review-form rework (proposal/design-director/review-form) is set aside. Then the rollout page by page.

## Every visual landing keeps the README current (owner, 2026-12-11)
githost's README screenshots show main as it looks now: the PR page and the Overview in light and dark at 1440, and the PR page at 390. Any landing that changes how pages look updates them and their captions in the same landing. Work in flight needs none.

## The rollout: every page (goal from lead, 2026-12-11, after milestone 1 landed at a9d689d3)
Bar: milestone 1 on main, which the owner called "extremely good". Each page composed, not just restyled; judged whole at 1x beside the PR page and Overview, light and dark; by PLAN.md 'What githost is for'.
- **land-2:** PR and issue lists, issue page, Files changed, lead's three notes on milestone 1 (pr-type, proposal/design-director/lists).
- **land-3:** code pages: tree, file view, blame with provenance, commits, commit, compare, branches, tags, releases (pr-type).
- **land-4:** Actions (pr-type) + account pages: notifications, activity, agents, profiles and orgs, repositories, search (design-pages, proposal/design-director/pages).
- **land-5:** settings (user and repository), new repository, sign-in, error pages, /-/ui (design-pages).
Each landing (design-land): merge, reshoot every page for breakage, baselines, full gate incl. battery, README if its pages changed, LANDING.md.

## The component library (from lead and the owner, 2026-12-11)

githost needs a real design system and component library, with real variants, used cleanly, and few ad hoc overrides in pages, so quality holds as many hands build pages. How it rides the rollout:
- design-system maps main and the in-flight branches into a library (projects/design/system/INVENTORY.md): components, variants and states, what each absorbs, what stays page-specific and why.
- Refactors follow each page's design landing, never under a page in flight. A refactor holds the screenshot baselines unchanged: it moves code, not pixels. Each landing from land-3 on carries the refactor of the previous landing's pages.
- /-/ui becomes the living library: every component, variant and state, light and dark, described in docs/UI.md with its reasoning.
- New pages build from the library. A page style is a judgment, with its reason in a comment.

## After the rollout: two pages from the vision (githost-product, 2026-12-11)

The bar (VISION.md "For a person, on a good day"): understanding is cheap, a pleasure, and never pressing.
- **V5, the PR page leads with evidence.** A "What githost saw" strip in the head band, beside Next and provenance: checks, diffstat, what it touches and who owns it, the session. The description stays the first comment, as on GitHub, and reads as the author's account because the strip above is plainly githost's voice. Compose both this and a version with the description moved, then judge whole; the familiar one wins unless the other plainly reads better.
- **V4, the steering view** replaces the Overview's "what the agents did" (by agent, which breaks past ~10 agents). A goal is an issue: a PR belongs to the issues it references (closing keyword or #n); sub-issues roll up to the topmost parent once collab's V6 lands, one level until then; PRs tied to no issue group by repository as "not tied to a goal". It shows what policy names you for, what landed under your policy by goal, and what went wrong. Phone first, with two people steering one repository as the test case.
- **The tree of projects and grants** (githost-product, VISION.md 9d9832a): a first-class page after the rollout, with every grant readable as one sentence, extending the agents list's "Writes atlas · Reads ledger" into "builder-7 may push to agents/* in atlas, for ines, until Friday". On GitHub, "Project" means a board, so a project page shows its issues across repositories, as people will expect.

## Curvature: what is soft, what stays square, and why (design-director, 2026-12-12)

The owner: the sharp edges grate; githost needs some curvature, a small amount, with meaning and
hierarchy, not slapped on. The square edges date from milestone 1, before the identity existed.
The identity is now the stones: soft objects resting on a ground line.

**The meaning.** A radius marks an object: something you can pick up, press or open. Square marks
the ground: the page's structure, the lines things rest on. That's the stones' own grammar
(rounded forms on a straight ground), carried into the interface. Curvature is not decoration, and
it's not uniform.

**The levels.** Three, as tokens, beside the spacing levels:
- `--radius-control` 3px. Things you touch: buttons, inputs, selects, menu triggers, checkboxes,
  chips and labels, code spans, kbd, the search field.
- `--radius-container` 6px. Things that hold: sheets and cards, the merge box, menus and
  popovers, dialogs, code blocks and diffs (the outer frame only), the Weigh in choices, flash
  messages.
- `0`. The ground and the parts of a whole:
  - full-bleed bars (app header, repo header band, footer), tab underlines, rules and dividers,
    the timeline rail;
  - rows inside a sheet, diff and blame lines, table cells: the container's radius clips them, and
    they never round themselves;
  - segments of a joined control (button groups, the Code/Blame toggle): only the outer corners
    round.
- Full round stays for its two existing meanings: a person (round avatar) and a state pill (Open,
  Merged, Closed). Agents keep their slab, F3's own shape. Discs (icons in circles) stay round.

**The rules that keep it from becoming combinatorial.**
1. Concentric nesting: an element inset inside a rounded container gets
   radius = outer − inset, floored at 0, never more than its container. One calc, in the
   component, never a per-page override.
2. Flush content doesn't round itself; the container clips (`overflow: clip` on the sheet), so
   first and last rows, headers and footers need no corner rules.
3. Focus rings follow the element's radius (outline with offset, plus radius + offset).
4. Small and fixed: 3 and 6, never scaled by size. A big sheet and a small card hold things the
   same way.
5. In forced-colors mode, shapes stay as they are; nothing depends on radius to be understood.

**Why these sizes.** At 1px hairlines on sand, 3px reads as "finished edge" without reading as
soft UI, and 6px gives containers a held quality that still sits squarely on the grid. Anything
larger starts to compete with the stones, which should stay the only truly soft forms.

Execution: design-system, in the same token pass as the spacing levels. Before/after on the PR,
Overview, code and settings pages, light and dark, at 1440 and 390, shown to lead before it lands.

## The record first (design-director, 2026-12-12)

The owner: githost is not GitHub. A githost repository is the record of a program's work,
coordination, memory and context: status, plans, notebooks, briefs, decisions, tools, and a
branch per project. Our own program repository is the model; githost's code repository is not.
Code lives in it too (agents' scripts, tools, experiments), but the deliverable usually lives
elsewhere. So the pages people see first should be the record, not a code browser.

**What changes in the design (how; githost-product owns what).**
- **The repository's home is the record.** The first tab is the record view; "Files" is the
  code-and-files browser, one tab along. In order, the home shows:
  1. **Where it stands:** the repository's status document rendered as the lead block (the
     STATUS.md the repository names, else README), with who last changed it, for whom, and when.
  2. **Projects:** one row per project branch (the `project/*` refs, capped to the most recently
     moved N with "and n more"): the name, who's working in it (agents and their people), its
     latest commit subject, how far it's ahead of main, and a link to its folder.
  3. **Who's doing what:** agents with recent pushes, each with where they're working and their
     latest commit subject (from the ref log, a fixed number of rows).
  4. **Recently decided or written:** notes changed lately under the repository's notes folders,
     with their first line, from recent commits (bounded).
  5. **Waiting on you:** conversations (issues, proposals) that want the viewer.
- **Reading is the main act.** Markdown documents get the reading layout: a comfortable measure,
  real typography, headings in the outline, provenance at the top ("written by planner for ines ·
  changed 2 h ago"). The code view stays for code.
- **Every section has a fixed subrequest count.** Caps and "and n more" rather than lists that
  grow with the repository.

**What waits.** Pieces that only serve hosting a deliverable's code (V5's evidence strip as a
code-review device, compare polish) go behind the record. They're not deleted; they're
reprioritized.

**How it's designed.** Against a real record: our own program repository, pushed into a local
githost, not the atlas seed. Concept frames first (home, a project's view, a notebook page as a
document), then the seed gains a record repository so the gate covers it.

**Amended after VISION's rework** (githost-product, program project/product 806e394b):
- A project is a place in the repository (projects/x/), often with a branch. The Projects
  section lists project folders: each row has the first line of the folder's status and who's
  working there, plus, when a project/x branch exists, how far it's ahead of main and its latest
  commit.
- "Waiting on you" reads from the issue and PR tables until conversations become files on main
  (issues/, pulls/, schema v2). The section's meaning and look don't change when the store does.
- The home's header links the deliverable when the repository names one.

## Plans on the home, and the board (design-director, 2026-12-12)

From the owner via lead: see the status and all the plans, and a kanban of the issues to drag
and prioritize, with no explicit commit (debounced). Design's part:
- **Plans:** each project row shows its status line, then "Plan:" with the plan's first heading,
  opening as a document. Proposed to githost-product: `status:` and `plan:` name basenames that
  apply at the root and in each project folder.
- **The board** is a view over issue files.
  - Columns are one front-matter key's values, ordered by config
    (`board: {column, order, columns: […]}`); values in use but unlisted appear after.
  - Rank is fractional, so a drag edits only the dragged issue's keys, applied server-side to
    the tip.
  - It reads one materialized front-matter index built at push, never a read per issue.
  - Every drag has a keyboard and single-pointer "Move" alternative (WCAG 2.5.7).
  - Saving is debounced: "Saving 4 changes…" → "Saved · reprioritized 4 issues" with a commit
    link and Undo, and the pending batch is sent with fetch(keepalive) on leaving the page.
  - Columns cap at 50 with "n more".
- Order: after the Record home (pr-type).

## Projects are directories (2026-12-12, design-director; lead approved)

The owner: any directory with a STATUS.md or PLAN.md is a project, nested, with no projects/ convention. Design: one page, the project page, scoped to a path. The repository home is the root project's page.
- Sections run: Where it stands, For you (when it has rows), Sub-projects, Latest changes, Issues, Notes, then the directory's files.
- Sub-projects are the nearest project descendants, one level, each with a count of the projects below it.
- The breadcrumb links the segments that are projects.
- Scope is the path. "Include sub-projects" rolls up everything below and is on by default at the root.
- The sidebar keeps the repository facts; the branch link shows only when config names one.
- Platform makes each page one DO call: a projects table kept from diffs, rollups as one range query on the path, nothing stored per rollup.
The Record home component takes a project path from increment 1, so switching to detection is a data change.

## Baselines (2026-12-12, design-director, from the owner)

The owner: "Please be more deliberate with baseline alignment — everywhere." This is a guideline of the design system, not a rule.

**Why:** a line of text reads as one line when everything inline in it sits on the text's baseline. A chip, an avatar letter or a label lifted half a pixel breaks the line into pieces, and the eye notices before the reader can say why.

**What that usually means:**
- Code chips, avatars with letters, badges, labels, counters and kbd align from their own text, not from their box's middle. Mono (JetBrains Mono) inside Red Hat Text lands on the same baseline.
- Icons have no text, so they follow one glyph convention, written in docs/UI.md.
- Feed entries: the avatar is a gutter, line 1 is who did what, and line 2 (time and meta) hangs under the who.

**When something else is right:** a control or a standalone figure that isn't in running text, such as a button, a large avatar beside a block or a centered empty state, aligns by its own geometry. Whoever designs the case decides, and says why.

**Safari:** the owner reads githost in Safari. WebKit puts the baseline of an inline-block with overflow other than visible at its bottom edge, where Chrome doesn't, so a clipped chip can sit correctly in Chrome and lift in Safari. A box that carries a baseline doesn't clip; an ellipsis goes on an inner element. Until the gate shoots WebKit, the probe flags the pattern statically, and reviews treat it as a risk.

**Catching regressions:** the gate's baseline probe extends from rows to inline elements and flags anything more than 0.5px off. A deliberate exception carries its reason beside the rule, as the spacing probe's exemptions do. Frame reviews look at 2x crops of rows, headers, feeds, tables and the timeline.

design-system does this first in /8, before the rest of spacing and curvature.

## Warmth (2026-12-12, design-director, from the owner)

The owner on the UI as it is: "still extremely square… sharp and abrasive and uninviting… almost no use of accent colors. Focus is harsh white. Underlines are harsh. The whole thing feels harsh."

What I see on the PR page, dark, at 1440: every part is a hard 1px rectangle inside another one, so the page reads as a grid of boxes before it reads as a conversation. The only color is state (green Open, amber Review required). Indigo appears only on one link. Every link in a meta line carries a line under it, and focus is a 2px paper-white stroke. Each choice was made for restraint and for 1.4.1, and together they make the page feel like a form. 3px and 6px corners won't change that, so /8's curvature numbers are superseded.

Direction (decisions; the designer doing the work tunes the numbers by eye and says why):
- **Softer forms.** Controls are 8px, containers 12px, and labels, counters, the agent tag and state are full pills. Concentric nesting stays: inner radius = outer radius minus inset. Persons stay round and agents stay slabs, softened to match.
- **Fewer lines.** Separate by surface, not stroke: a raised surface a step off the canvas, with a soft shadow in light and a lighter plane in dark, and no border on containers that already sit on a different surface. Hairlines stay inside lists and tables, and the inner boxes inside a comment go. Inputs keep a border, since it marks where to type.
- **Color with meaning.** The accent becomes the color of action and place: links, the current tab's indicator, the primary button, selected and current states, focus, counts on tabs, and "for you". Clay stays the brand's and stays rare. State colors stay. The accent hue comes from brand (Longroom), so build it on tokens that a hue change re-tints whole.
- **Links that are kind.** In prose a link is accent with a soft underline: accent at low alpha, 1px, offset about 3px, full color on hover. That still meets 1.4.1, because the underline doesn't rely on color. Standalone links (names, titles, nav, tables) have no underline, take color only on hover, and are told apart by weight or position. Meta-line links lose the border-colored stripes and become accent text, where the contrast against muted text allows (≥3:1 with a hover underline), or keep a fainter underline where it doesn't.
- **Focus that's kind.** A 2px accent ring at 2px offset with a soft accent halo, not white. It keeps 3:1 against both the surface and the component (1.4.11), and stays visible on the primary button.
- **Proof:** before and after of whole pages (PR, Overview, Record home, issue list, settings), both themes, 1440 and 390, to lead and me before it lands. The baselines, overflow and margin probes still pass, and axe stays clean.

## When Longroom comes in (2026-12-12, design-director)

**Superseded (2026-12-12):** the owner saw the kit board (D11) and said the colony doesn't fit the tool and the serif wordmark doesn't work. The colony isn't coming into githost; the preview was stopped. What still holds from this section, whatever identity comes: tokens by role (action, follow, attention, person, agent, ground), each mood drawn for its own light, and an accent that is never the sole cue for a state where its contrast is low.

The owner chose lr-room's colony for the identity, with both a day mood (the clear creature on white, D10) and a night mood (the deep, D2). It comes into githost after the name is settled, and until then nothing changes in code. When it comes, light and dark each carry their own mood; neither is the other inverted. What I'd do then, and why:
- **Two roles, not one accent.** Amber or lamp marks where you are and what to do: primary buttons as a fill with ink text, selected pills, "for you". Amber on white is about 2.1:1, too faint for link text, focus or a thin indicator. Glass marks what you can follow: by day glass rim #19648c (about 6.5:1) carries links and focus; by night glass or spark does.
- **Attention moves off amber.** Today's attention state is amber; it moves to a red-orange so action and warning don't blur.
- **Identity color and action color** (people are amber, agents cyan) are decided together, so an amber button doesn't read as "a person".
- **Type:** if the name is Instrument Serif, Instrument Sans replaces Red Hat Text rather than sitting beside it, after a trial at 13, 14 and 15px in both themes against Red Hat Text, which won the first trial on even Regular and low dark bloom.
- **Night ground:** #03050a is the creature's deep. The UI's dark ground stays warm, as warmth asks.
Warmth's tokens are built so this is a re-tint, not a rework.

## Critters and the role palette (2026-12-12, design-director)

Lead passed these calls to design, with the owner's reactions as input: the critters look good beside agents' names, no borders around the icons, N1's role colors looked good, and the serif is gone. Evidence: projects/design/critter-preview/ (passes 1–3, NOTES.md).
- **Critters land for people and agents,** as their avatars. Repositories and orgs keep their marks, because critters turn to mush under 24px and are heavy. The kit's `shape` (round for persons, slab for agents) and `tint` apply in both moods with no outline. The ground is a translucent wash of githost's own ink over whatever surface lies beneath it, about 4% (color-mix of --fg-default with transparent), never an opaque or kit color. So it is a hair darker by day and a hair lighter by night than its own context, and never brighter or cooler than it (the owner, 2026-12-12: the kit's fixed tint read as a bright background). A stronger tint reads as a tile. So did the kit's night step (made for its near-black ground), which on githost's warm charcoal became a cool blue-gray box (owner, 2026-12-12). The night drawing's fill glow (the light's color filling the round or slab) is off (glow:false). At list size it draws the tile's shape, a lit box, which is the background the owner rejected. The lights keep their own bloom. Board: critter-preview/combined/glow-pair.webp. The critters' drawing is the kit's as it stood before the day-weight round, in both moods. The day weight (a darker rim, more tone in the glass, larger lights; board D13) was declined by the owner (2026-12-12): whatever the nominal width, a darker rim and toned glass read as heavier lines. Don't change line weight, real or apparent. The ground keeps the round/slab cue, which doesn't rely on color, and a steady slot for irregular shapes. Inline SVG, about 2 KB each. The generator is lr-room's final individual(), with the tie-break, without the day weight.
- **The role palette replaces indigo** (in /9, design-system's tokens):
  - follow, glass #19648c by day and spark #8fe3ff by night, carries links, focus and the current tab;
  - person-ink and agent-ink color the written kinds;
  - the primary button is filled with action amber and ink text, and amber is never a state's only cue;
  - attention takes the kit's attention color.
  Why: the kinds' colors echo the avatars' lights, so person versus agent reads across a whole page. By night the kit is clearly better than indigo, and by day the deep blue-teal sits calmly on the warm paper.
- **Refs:** blue means followable. A ref that links (most of them) takes follow as colored mono text. A ref that doesn't link stays neutral ink. That honors the owner's "blue refs" without dressing non-links up as links.
- **Neutrals, chosen deliberately with the role palette:** cool by day, warm by night, the kit's own pairing. Evidence: critter-preview/neutrals/ (labeled pairs, axe 0), with the values in its NOTES.md "Neutrals".
  - By day the warm paper muddies the glass and cyan accents. The cool set (white sheets on a #f3f5f7 page, soft blue-gray borders, navy ink #1b2a3a) lets them read clean, and it isn't harsh: the sheets are soft and the borders quiet. The gray header band is the one place it reads colder, so warm it first if needed.
  - By night the warm charcoal keeps the lanterns warm against it. The cool charcoal looks like any IDE theme and costs the cool agent lights their contrast.
- **Neutrals, revised (same day):** warm in both moods. The owner, on the same pairs: "The warm neutrals are better all around." I'd read cool by day because the warm paper muddies the glass and cyan accents a little. But the owner reads githost every day, and warmth is what the "harsh" complaint asked for, so the whole-page feel outweighs accent crispness. The warm paper, warm charcoal and ink stay. In /9, check the follow blue and the agent cyan on the warm paper at real size. If they look muddy, shift the paper a hair toward neutral rather than cooling the page.

**One landing (2026-12-12):** the critters, the role palette and the warm neutrals were chosen as one look (the owner chose the kit palette because it ties the words to the faces), so, by lead's call, they land together on the critters branch: the palette at token level plus the kind and ref rules. /9 keeps surface over stroke, radii and the focus ring's form, built on the new tokens.

**Pace (2026-12-12, the owner via lead):** no waterfall. A landing goes in when design-director would sign it, and the owner reacts on main. There are no owner previews before landing. Work that can run in parallel does: branches rebase onto the landing ahead of them and gate in parallel, and small fixes ride on whatever lands next. Bundling the ready design work into one landing with one retake was lead's call; the owner's point was only that retaking shots of work already out of date is waste. A landing closes at its retake: work that arrives after waits for the next one, even at the cost of a second retake (lead, after design-1 held the lock two hours absorbing /9 and the mark).

**The mark (2026-12-12, the owner):** curl-g, the colony's curl mirrored so it reads as a G (lr-room's trimmed drawing, mark/lr-room/g-mirror on project/brand). It sits beside the wordmark in the header, sized by its ink to the word's ascender, leads the phone drawer, and is the favicon and app icon. The wordmark is plain "githost", all ink, with no clay dot, drawn as the outline already in the header (Host Grotesk 600, per brand-lead; UI text stays Red Hat Text). The stones are retired everywhere. The mark overshoots the baseline and ascender by the font's own amount (1.2 units in the lockup, as the o and s do; the owner: "just use the same as the font"). 3 units read as a dip, and 2 was still more than the letters.

**Landing without rituals (2026-12-12, lead, on the owner's point):** an owner lands their own work when satisfied, and design-director, brand and lead react on main. Checks are what the change could break. The UI gate keeps overflow, the baseline rule and axe; pixel comparison is gone from the gate and committed baselines with it, and `ui:same` compares a base ref and the change in one run for refactors that claim no visual change. Why: when most visual changes rewrite nearly every baseline, the comparison catches nothing and costs every landing 20+ minutes.

**Images are labeled (2026-12-12, the owner):** the owner reads images on their own, often on a phone. Every image that could reach the owner carries, inside it, what it shows, which version (main's SHA or the option's name), day or night, and width and scale, with each panel of a comparison labeled, big enough to read on a phone.

**Night (2026-12-12, the owner):** night's neutrals are a warm blue, like moonlight: grounds and borders at OKLCH hue 265, chroma 0.014, each step at today's lightness, with ink and muted text faintly warm. The owner found the warm charcoal "rocky, chocolatey, muddy". The first hues tried (238 to 255) read cool, toward cyan; a warm blue leans toward violet. Day stays warm.

## Pipeline (2026-12-13)

The owner wants a pipeline: what's being built, what's being designed, and what's being shaped next, with design shaping ahead of implementation. githost-product keeps the product side in its PLAN. Design's side:
- **Being built:** the conversation factoring (projects/design/conversation/COMPONENTS.md). It waits on lead's agreement of the assembled note, then pr-type builds it in small steps.
- **Being designed:** the project page and the board as a steering surface. A project is a status, a plan and its issues, read in that order (progressive disclosure, as a new agent finds its bearings). Reordering a board is how a person steers, so the board takes direct reordering, and order reads as priority to people and agents alike. Shaped by pr-type as proposals with frames, not landings, aligned with githost-product's plan for projects and tracking. Update (lead, 2026-12-13): the Move menu (94ee4d70) and the project page land as built. Further board and project-management work (drag, goals, milestones, roll-ups) waits on planning-lead's decisions. Design shapes the UX and UI from that direction; design doesn't do the research. planning-lead's direction (projects/planning/DIRECTION.md on project/planning): a goal is an issue; `parent:` gives children and computed roll-ups; the board can be grouped by assignee; done is a claim the setter confirms. My page calls: the project page shows one muted line of facts under Status ("Written 2 days ago · 5 cards moved since"). Liveness is a muted fact past 2 h, never red. In the board by assignee, a card with two assignees shows in both lanes, moving between lanes replaces that assignee, and the lane's top card reads "Now". Children don't collapse under their parent yet. pr-type does frames first (projects/design/planning/), and building waits for githost-product's agreement and collab's parent fold.
- **Shaped next:** social cards (Open Graph) for repositories, issues, pull requests and the rest. githost-product says which pages get one and what each shows, with private links showing a generic card. design-director and brand-lead design them as a family in githost's identity (curl-G, critters, as they read in Slack and email, light and dark). Design then implements them, once platform-lead has said where rendering runs and how it's cached. It doesn't jump the issue page.
- **Queued to build after the README:** /changelog, a timeline of user-visible changes, for people (CHANGELOG.md stays the operator's). githost-product picks what qualifies and the backfill list; brand-lead writes the entries; design designs and builds the page (critter-preview). It's prerendered like /docs, readable signed out, in both themes and on a phone, with current screenshots only, regenerated by the stale-shot tool. From then on, each user-visible landing adds its entry. lead sees it before it lands. The owner's reference (VizMode's changelog) is a reference point, not a model.
- **Shaped after that:** tracking (schedules, estimates) on the same page, once githost-product has its shape, without anything in the board's design blocking it.
- **Kept in mind (lead, 2026-12-13, medium):** people shape an issue folder's schema from the web app by working, not on a schema editor page. Adding a board column, a new label or state, or renaming one writes the schema file as a commit by them, the same way "New issue" writes a file. Boards need it first: a board needs a column that no issue sits in yet, and inference can't know that. Until then, agents write schemas and inference covers the rest. So the board's "add column" and "rename" affordances should be designed as schema edits from the start, even before they're built. githost-product places it in its PLAN. Decided by lead, same day, replacing both earlier versions: there is no inferred schema. Without a schema file, githost acts as if a documented default were there: `state` (todo, doing, done; the last value is closed), `rank` (a number, lower first), `assignees` and `labels`. The UI can write that default out as the file, to edit from. With a file, the file is the folder's schema (JSON Schema; githost-product and collab-lead settle the name and place). Loose: keys and values outside the schema are never errors. Pages surface them as suggestions ("4 issues use `blocked`; add it to the schema?"), and refusal is a repository's hook. Board columns are the schema's state values in order: one source. The board and New issue both read from the schema, default or file. For design, that means a suggestion pattern for out-of-schema values, a "write out the default schema" affordance, and "add column" committing the file.
