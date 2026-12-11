# land-1: milestone 1 onto main

*design-land, 2026-12-11. githost branch `proposal/design-director/land-1`.*

## Where it stands

Landed on githost main as d5ed81dd (LANDING #140). land-1 holds milestone 1 with every page checked, the director's clay and weight rounds,
Red Hat Text, the README current, and the UI baselines retaken, at githost 51ada655, which contains main 618c3675. The full gate's results are at the
end of this file. Frames in `frames/` are after all fixes: `overview.*` and `pull-branch.*` are
the Overview and PR page on Red Hat Text, and `clay/` holds the clay round.

## Face and weights (githost a6f27a86)

- Red Hat Text 400/500/600 (latin, `@fontsource/red-hat-text`) replaces Hanken Grotesk; the token
  and three imports.
- Weight by role: names (`.who > a`, feeds, `.ov-agent-name`, profile owner, agents panel), the
  current tab, section, menu and drawer item, row titles (PR, issue, commit, run, job and step
  titles in lists; the merge panel's rows and checks; Weigh in's answers), Next and its sentence,
  reaction counts and table row heads are 500. 600 stays only for page and section heads (titles,
  panel headlines, Weigh in, sheet and box heads, column heads, the brand and repo name).
- A thread's Reply button is secondary.
- **The baseline rule (kept) failed 30 times on the new face**: `.label` and `.state-sm` were
  `vertical-align: middle`, which centers the box on the parent's x-height, so the text lands
  where the face's metrics put it: 0.53-0.58px off the line on code, pull, pulls and pull-files.
  Fixed by aligning them to the baseline (their swatch or icon centered on its own); the rule
  unchanged.
- README: five WebPs from land-1's seed (Overview light/dark, PR page light/dark at 1440, PR page
  dark at 390), captions describing the page as it is now, no `ui-review/` pointer;
  `scripts/ui-shots.mjs` regenerates this set on a whole shoot.
- **A flaky 390 baseline, fixed at its cause (githost 229bd68b).** The first gate on the new face
  failed only `pull.light.390`, 992 px in the repo tabs. The tab strip (Layout) and the sub-nav
  (SubNav) center the current item when the page loads, which ran before Red Hat Text arrived,
  so the scroll offset depended on font timing. Both now center again on `document.fonts.ready`,
  unless the reader has scrolled in between. Six 390 baselines retaken. The same front-page unit
  test now expects "Weigh in" (with its sr-only "on <title>"), not "Approve".
- Then main moved (five API/collab commits, no web files) and was merged in (ed39c1b2).

## Meta-line links

The director asked for color, not weight, to set meta-line links apart. Ink on muted is 2.42:1 in
light and 2.14:1 in dark, under the 3:1 at which color alone may mark a link (WCAG 1.4.1, axe
link-in-text-block), and no muted value clears both that and 4.5:1 on the dark surfaces. So they are
ink at regular weight with a hairline underline in `--border-default`, clay on hover and focus.

## What the branch is

pr-type 5c791069 rebased onto main 724ba21a (clean: main's commits since f3282f8b were provenance
backend only), then merged in: gate-audit dca85848 (the UI gate without its taste rules), framing
96e172f7 (the decision card's copy, "Weigh in"), provenance 1c6820bb (session links, `for ines`,
a new seed person). On top: the reaction control, the page-pass fixes below, and docs/UI.md.

## Clay round (githost d0e5d8ea), the director's decisions

Seen whole, clay was everywhere off the PR page (every PR title and Lately count on the Overview,
every file name and a solid clay Files segment on the repo page). Now:
- Titles and names that stand as a list's, table's, feed's or sidebar's item are ink, and turn
  clay with their underline on hover and focus. One zero-specificity rule in base.css over the
  containers that already counted as "standalone links" (plus `aside` and `.panel`), excluding
  prose (`.markdown`, `.body-text`), so "Fixes #6" in a comment and README links stay clay.
- SubNav's current segment and the settings nav: `--bg-selected`, ink, medium weight.
- Folder icons muted, not clay.
- Merged is a warm plum (light #7c3b77, dark #d9a3d3; fills #7c3b77 / #864a81; tints #f6ebf2 /
  #2e1f2c), 6.7–8.9:1 on every surface, white on the fill 7.6 / 6.3.
- Dark Danger-zone border: the danger color mixed 50% into the hairline; the button keeps full red.
- A flash focused after a post rings in its own state's color.
- Identity tones 55/85 (umber, stone: read olive and tan) are now 200 and 345 (teal-slate,
  rose-mauve).
- Left: syntax colors (code-page rollout). Remaining clay that is meta-line links (the repo
  toolbar's "8 branches", "tar.gz"/"zip", oids in event sentences) is running text and stays.
Frames: `frames/clay/`.

## How the pages were checked

Every page in `scripts/ui-pages.mjs` (101 ids), light and dark, 1440 and 390, shot against one
held, seeded host (`work/hold.mjs` in the design-land agent dir: serve with a fixed state dir, seed
once into a separate dir, restart on a file). The machine ran at load 50–75 throughout, and the
platform Chrome then often sends no screencast frame at all (even for example.com), so
`ui-shots.mjs`, which aborts the whole run on the first failed capture, never got past the sign-in
page. A throwaway shooter retried each view up to four times on a fresh context; 393 of 404 views
came. The 11 that didn't are signin, signin-next and search: each focuses an input on load, and
under load the blinking caret keeps two frames from agreeing. Not a design matter; nothing on
those pages changed beyond tokens.

Three reviewers read the frames by area (collab/CI, code, global) against pull-branch as the
reference, light 1440 first, then dark and 390; I checked their findings in the frames and the
source before acting, and reshot the fixed pages.

## What the new system broke, and the fix

- **Reaction smiley under every comment** (director's request): the add control shows on its
  comment's hover or focus-within, always where reactions exist, and stays in the tab order
  (focusing it shows it). With no reactions it sits out of the flow in the comment's bottom-right
  corner, so the card ends at its text; touch screens keep it shown in the flow. `Reactions.astro`.
- **Merge panel, other states** (only the review-required state was composed): the open panel
  has `padding: 0`, so on Ready to merge the merge method, the Merge button and its hint sat on
  the box's left and bottom edges, and on a conflict "Ask … to rebase" did too. The form and the
  reason now keep the card margin. `MergeBox.astro`.
- **An empty band under "No conflicts"** on every PR without checks: the checks row rendered
  with its rule and padding though the slot was empty; hidden when it holds nothing.
- **The rail's merge station edge was amber in every state** (`--station-tone` never set): now
  green when ready, red when blocked or closed, violet once merged. `pull/[n]/index.astro`.
- **Decision cards:** a long name in one card made the row tall and pushed the others'
  descriptions down away from their titles (`align-content: start`). The "In this conversation"
  kind ("agent · author") wrapped under a long name; it stays on one line.
- **Merge is the one green button**, but the Overview's Merge (`.btn.merge`) had been folded
  into the ink primary; it is green again, its icon white (it was dark on green on the PR page).
- **Identity hues in the activity feed:** the React island used the raw 0–359 name hash, so
  builder-7 was brick there and plum everywhere else, and some marks came out green or red, state
  colors. The eight identity tones now live in `lib/format.ts` (`identityHue`), used by both.
- **A file's name as the page title was 12px** (blob, blob-binary): `.mono`'s 0.857em beat the
  h1 size. `h1.mono` keeps the heading size. (Old bug, but it reads broken in the new type.)
- **Checkboxes beside long names** shrank and fell out of line (issue-new assignees):
  `.choice input` doesn't shrink.

Checked and fine: dark holds on every page (sheets keep their step on charcoal, hairlines show,
no light-theme color left behind, no GitHub blue in the chrome); no page is wider than 390.

## For the director: colors raised in the first pass (since decided, see the clay round)

- **Done violet** (`--fg-done` #7343c4, filled Merged/Closed pills, the merged station) is the
  one saturated cool color left; every reviewer flagged it. It's GitHub's merged purple.
- **Syntax constants** are a sky blue in dark (#8cc4ea) and steel in light; beside clay they read
  as GitHub's blue.
- **Danger zone border** in dark is the full button red, the loudest edge on any page.
- **Flash focus ring:** a flash focused after a post gets the clay focus ring, clay on green.
  Deliberate a11y behavior from before; a quieter treatment is a call to make, not a bug to fix.
- Identity tones 55 and 85 (umber, stone) read olive/tan on some names (auditor, reviewer-sam).

## Rollout notes, by page

- **Overview:** PR titles and Lately's counts are all clay, so rows read as blocks of link.
  The flash sits flush on what follows (notifications-done too: scoped `.note` margin misses the
  Flash root).
- **Issue:** close to the PR page but no rail; event icons are grey discs. issue-new/-edit: the
  form sits bare on the ground, no sheet. Inline code breaks mid-token at 390 (`overflow-wrap:
  anywhere` reaches code).
- **Lists (issues, pulls, reviews):** titles start wherever the state badge ends (no state
  track); list badges are square outlined chips while headers use round filled pills; the
  selected segment is a heavy solid clay; at 390 the Open/Closed switch doesn't fill its row.
- **PR, other tabs/states:** Commits loses Edit; the Files tab's inline comment textarea stops
  short of the thread, its suggestion block isn't mono; at 390 the sidebar splits in two and Edit
  sits 8px off its label (`.side-top .side-edit > summary` keeps its padding).
- **Repo / code pages:** the Code sub-nav's current item is solid clay; the About sheet's clone
  field is too narrow at 1440 (URL shows its tail); tree's table header row is weak; commit title
  sits on its sheet with no gap and the two sheets touch; release tag icon and sizes off their
  line; blob-binary's toolbar starts with an empty slot; `pushedBy` has no kind, so a person who
  pushed (rhea) gets an agent's square tile (needs the API to send kind).
- **Actions / runs / jobs:** run titles all clay; the selected workflow barely stands out;
  step headers are a grey bar on the ground, not sheets; the earlier-attempt banner touches the
  details sheet; "Re-run all jobs" is primary on some states and not others. The run-live and
  job-live seeds show finished or contradictory states, so live wasn't really seen.
- **Activity / agents:** "Pause updates" sits on the feed's top edge (`.list { margin: 0 }` beats
  `.stack`); comment excerpts show raw markdown fences; the big agent tile is rounded; the org
  mark is a flat saturated violet (`--mark-org`), not per-name.
- **Settings / notifications:** the current side-nav item is a grey tile with no clay; long
  segment labels touch their borders at 390.
- **/-/ui:** the identity swatches show `--mark-agent|human`, which real marks no longer use.

## The full gate (githost 51ada655)

On ed39c1b2 (land-1 with main 618c3675 merged), `pnpm gate:quick` passed: build, cargo, tsc, unit,
api/1, api/2, web, battery (skip-large), gh and serve. ui failed only on the PR page (4 shots, 38px
taller at 390): main's `agent_owner` on comment authors now puts "for ines" under planner in the
sidebar's people list. That is correct content and renders well, so the four PR baselines were
retaken (51ada655). Then `pnpm test:ui` (all pages) passed on 51ada655: 36 shots match, overflow
clean on 396 page views, baseline rule clean. The commits after ed39c1b2 changed only baselines.

The README's PR images predate that sidebar line (one "for ines" more); the next whole shoot
(`scripts/ui-shots.mjs`) regenerates them.

## Landed (githost d5ed81dd)

The README's PR images were reshot from a fresh seed on 51ada655 (planner's "for ines" in the
sidebar) in d5ed81dd. Then, on the director's go: main was still 618c3675, which land-1 already
contained, so no rebase was needed; LANDING #140 (quick); may-push.sh 0; fast-forward push
618c3675..d5ed81dd. No rerun, since the only commit after the green ui run was README/docs.
