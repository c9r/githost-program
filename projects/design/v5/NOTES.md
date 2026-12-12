# V5: the PR page leads with evidence (pr-type, 2026-12-11)

githost branch `proposal/design-director/v5` (c86c5d17), from the repo branch (d4b5d3c0). Frames: `frames/`, 1440, from the demo seed (pull #11 "Match queries without diacritics").

## What it is
`components/collab/Evidence.astro`, "What githost saw": four facts githost measured itself, in githost's voice (a small uppercase heading with the brand mark, like NEXT above it, on the inset surface):
- **Checks:** the roll-up as the lead ("1 failing", "2 passing, 1 neutral"), then up to two checks, failing first, each with what it said ("gate · Gate failed").
- **Changes:** +/− and GitHub's five blocks; "1 file in 1 commit", linked to the Files and Commits tabs.
- **Touches:** the CODEOWNERS pattern that decided the changed paths, owned by whom; an owner whose approval counts at the head gets a check. `*` reads "Default owners". More sets: "· 2 more paths" in the band, all of them in the card.
- **Session:** the latest push's session, "pushed by builder-7 for ines", "· n earlier".

Costs no calls: GET pull's `code_owners`, `provenance`, `additions/deletions/changed_files/commits`, and the head's check runs and statuses the page already loads. The sidebar's diffstat and "Agent sessions" sections are gone (said once, in the strip), and the meta line drops its session link when the strip carries it.

Only what githost knows is said: a cell with nothing measured is left out (a merged pull's counts are null; a closed one's owners were never checked), and the strip with it when no cell has a fact. So a merged pull has no strip; its Merged card tells it.

## A (chosen): the band, description stays first
The strip sits in the head band under Next, above the tabs, one row of four cells. The eye goes title → state and author → Next → the facts → the author's account. The description is still the first comment with the author's mark, as on GitHub; with the facts plainly githost's above it, it reads as the author's side of the story. Frames: `a-band.*`, `a-blocked.light` (failing required check: red disc, "gate · Gate failed"), `a-merged.dark` (no strip).

## B (alternate, `?v=b`): the facts lead the conversation, description moved down
The same facts as the conversation's first entry, a card with githost's mark on the rail, one fact per row; the description comes after it. Frames: `b-lead.*`.

Why A wins: B spends ~330px of the first screen on four facts set as a form before anyone has said anything, and the author's account drops below the fold of attention; the timeline starts with the machine, not the people. In A the facts take one row (~130px) in the head, where they read as the state of the thing, and the conversation keeps its familiar start. The plan's rule ("the familiar one wins unless the other plainly reads better") and the frames agree.

If A lands, remove `?v=b` (the `lead` flag in pull/[n]/index.astro and Evidence's `card` look) unless the card finds another home (e.g. the phone, where the band stacks 2×2).

## Seed
atlas gets `.github/CODEOWNERS` in its scaffold commit (`* @rhea`, `/docs/ @docs-writer @rhea`, `/src/geocode.ts @planner @rhea`), so owner sets show. It changes atlas's tree, so the code pages' baselines move when V5 lands: keep V5 off land-3. The engine now asks rhea/planner for reviews as owners, which adds a "requested a review" row to pull #11's timeline.

## Checked
tsc clean; axe clean at 1440 light/dark on #11, #11?v=b and #12. At 390, axe's target-size flags the reviewer link in a line thread's head (`#line-thread-*-h .who a`, 21px tall), not part of V5 (ReviewThread, from main).
