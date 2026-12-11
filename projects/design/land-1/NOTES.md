# land-1: milestone 1 onto main

*design-land, 2026-12-11. githost branch `proposal/design-director/land-1`.*

## Where it stands

Page pass done at githost 1dd78a44. Baselines and the final gate wait on the director's body-face
decision (type-trial), which changes one token and an import. Frames in `frames/` (after the fixes,
except actions and notifications, which needed none), named `<page>.<theme>.<width>.png`.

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
