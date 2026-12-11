# Warm, round 3, pin-up 2: batch 3 (design-signal)

githost `proposal/design-signal/2` at `f752e2828b08` (revision 2 and 2b, merged over main e0396bc2).

- **Batch:** taken 2026-12-11, 12:02:50Z to about 12:05Z, over one browser connection. 28 captures, 0 screenshot fallbacks ([captures.txt](captures.txt)), all through design-gate's screencast `capture()`. Pages at 1x; crops and states at 2x. Lossless WebP.
- **Baseline rule:** `pnpm ui:rule` (DOM only) passed with **0 hits** on 16 page views: the Overview, the PR, Files and the study sheet, in both themes and both widths.
- **Face:** c, Zalando Sans with Commit Mono.

Previous pin-up: [9c9271564212](../9c9271564212/README.md). Crit: `projects/design/notebooks/crits.md`. Notes: [direction-warm.md](../../projects/design/notebooks/direction-warm.md).

## The pages

| page | light | dark |
|---|---|---|
| Overview 1440 | [light](needs-you.light.1440.webp) | [dark](needs-you.dark.1440.webp) |
| Overview 390 | [light](needs-you.light.390.webp) | [dark](needs-you.dark.390.webp) |
| PR conversation 1440 | [light](pull-branch.light.1440.webp) | [dark](pull-branch.dark.1440.webp) |
| PR conversation 390 | [light](pull-branch.light.390.webp) | [dark](pull-branch.dark.390.webp) |
| Files changed 1440 | [light](pull-files.light.1440.webp) | [dark](pull-files.dark.1440.webp) |
| Files changed 390 | [light](pull-files.light.390.webp) | [dark](pull-files.dark.390.webp) |
| Study sheet, `/-/study-warm` | [light](study.light.1440.webp) | [dark](study.dark.1440.webp) |

**At 2x:**

| crop | light | dark |
|---|---|---|
| PR head with the decision row | [light](dense/pr-head.light.2x.webp) | [dark](dense/pr-head.dark.2x.webp) |
| githost's icons, at 20 and 16px | [light](dense/icons.light.2x.webp) | [dark](dense/icons.dark.2x.webp) |
| Lately | [light](dense/lately.light.2x.webp) | [dark](dense/lately.dark.2x.webp) |
| Overview rows | [light](dense/overview-rows.light.2x.webp) | [dark](dense/overview-rows.dark.2x.webp) |
| PR timeline | [light](dense/timeline.light.2x.webp) | [dark](dense/timeline.dark.2x.webp) |
| Decision: Send feedback chosen with F (note and named submit open, focus showing) | [light](states/light-decision-chosen-hover-focus.webp) | [dark](states/dark-decision-chosen-hover-focus.webp) |
| Merge box, blocked | [light](states/light-merge-blocked.webp) | [dark](states/dark-merge-blocked.webp) |

## What changed since pin-up 1

**The CD's five points:**
1. **The decision sits under the tabs** on Conversation and Files, as one solid row on the tone. It stays in reach while you read (sticky from 48rem). [PR head 2x](dense/pr-head.light.2x.webp)
2. **No boxes.**
   - Merge and Your call are unboxed.
   - The three choices are equal buttons, with no default. One of them must be chosen.
   - Choosing opens the note and a submit that names the act ("Send feedback to builder-7", "Approve 599bcbce", "Hand the decision off"). "Choose above" is gone. [state](states/light-decision-chosen-hover-focus.webp)
   - The chosen button takes a fill only; its border doesn't change.
   - The composer is a writing ground on the tone, edged below by the control line.
3. **Checks are status:**
   - The check's name leads at body size, followed by its word and a 16px mark in the state's color.
   - "Checks · neutral" also sits in the PR header's state line and links down to the checks.
4. **The quiet wash:** an added file's lines sit on the page and its gutter carries the add, so there's no green slab. "Strong wash on added files" on the Files tab brings the tint back, and the dark diff grounds are lighter. [Files dark](pull-files.dark.1440.webp)
5. **One fill per view:** Code is now secondary.

**Lead's pushes:**
- **The agent's mark is the nicked slug.**
  - Its two letters are in the mono, ink on paper, with the nick a piece of metal type has on its body cut into the right edge.
  - Agents print; people sign with the copper disc.
  - The stamp, a generated pattern, is gone (it was the identicon idea).
- **At work:** a verdigris block caret after the agent's name. It shows on Overview rows, in Lately, and in the PR header when the author has the move ("builder-7▍ wants to merge…"). It blinks; under reduced motion, as shot, it's steady.
- **A decision waiting:** a 1em verdigris ring with a center dot. It appears:
  - on the decision row;
  - as "Your call" in the PR state line;
  - on the Overview's "Ready to merge" and "Ready for review" heads;
  - as the bell's unread mark.
- **Icons are githost's own** ([2x](dense/icons.light.2x.webp)):
  - all 62 the UI uses, drawn on a 16 grid with a 1.5px stroke, square terminals, mitered joins and no curves;
  - a circle is an octagon and a node is a small square, the same cut as the slug's nick;
  - monochrome, colored only for meaning.

  That cut is what tells them apart from a square-capped Lucide. The brass wash and the duotone are gone.

## Seen in these frames, for the next pass

- **Weak icons at 16px:** the open-PR and merge glyphs are busy, because three 2.5px nodes crowd the grid.
- **The decision row at 390** stacks three full-width buttons. It isn't sticky there, but it is tall.
- **Two-column file list:** the Files list still splits into two columns. That's main's defect, already on design-list.md.
- **Overview:** this branch keeps its own one-table Overview. Main's new Overview structure (separate sections, "Being revised") wasn't merged into it; only main's merge-box copy was.

## AA

The accents are unchanged from [pin-up 1](../9c9271564212/README.md#diff-at-13px-and-aa), and `test/contrast.test.mjs` is green.

| step | light | dark |
|---|---|---|
| verdigris text and focus on canvas | 6.3 | 9.6 |
| verdigris text and focus on the subtle ground (decision row) | 6.0 | 9.2 |
| verdigris on selected | 5.8 | 8.6 |
| white on the solid | 6.6 | 5.8 |
| control line (the composer's edge) | 3.5 | 4.0 |

The dark diff grounds changed this round: bg chroma is 0.016, and the gutter is L 0.27 at C 0.045.
