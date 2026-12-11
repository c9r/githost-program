# Cool pole, pin-up 3b: githost `proposal/design-sys/cool` @ 8d0fc8c6838b

design-sys, 2026-12-11. These pages were taken with `scripts/ui-shots.mjs`, using capture() only. They are full page, light and dark, at 1440 and 390: the Overview (`needs-you.*`) and the PR conversation (`pull-branch.*`). `rows/` holds the review timeline's dense rows at 2x. The Overview was taken at c3baa6f3; the commit after it touched only the PR page.

**Captures:** three batches, each under the cap of 30, with 0 screenshots. Each batch closed its browser when it ended, and `ui:rule` showed 0 hits on needs-you and pull before each one.
- 24 at 4c6425f7: these showed two faults, fixed below and then discarded.
- 24 at c3baa6f3.
- 22 at 8d0fc8c6: 14 for the page and 8 for the rows.

**Gate:** tsc, unit and web pass on 8d0fc8c6. The ui suite (baselines) wasn't run; it's due at landing.

## What changed since 3a (cool-16d4d59100fc)

- **The decision row, per lead's ruling** (approved). Where a review decision is asked of the viewer, its `viewer` fields drive the row; otherwise the role does.
  - Writers who aren't the author get Approve, Send feedback, and Let/Ask ‹who› decide, always.
  - The author gets "You opened this, so someone else decides" plus "Ask ‹who› to decide".
  - Readers get the reason only.
  - The PR page's subrequest ceiling goes from 9 to 10, approved by lead.
- **Checks in the PR state line** (lead's checklist item 3): word, mark and color, linked to `#checks`. The rollup comes from the page's own check reads. When the head's checks are only skipped or neutral, as in this seed, the line makes no claim, which is why the shots show none.
- **Item 10:** In motion is one table. Each row starts with its label, "Has conflicts" (danger) or "Being revised" (attention), followed by the detail.
- **Item 9:** the Overview's tables share one column rhythm: pull request about 34% wide, then the agent at 13rem. The column headers are kept for assistive tech only, since every cell says what it is.
- **On a phone,** the decision now comes first under the tabs, with labels and people after it.

## My crit

- The Overview now reads as one list per state, and the columns line up from Ready to merge through In motion. The In motion labels carry the meaning colors without fills.
- **Still boxed:** the Checks section at the foot of the PR conversation is a bordered box with a header bar. It's the last box on the page, and it breaks "no boxed sections". The next change is to unbox it like the Merge band, or fold it into the merge band as its first lines.
- **Still to do:** a confident place for chartreuse beyond marks and bars, and the 8-person cluster row, which needs seeding. Delegated-decision frames for the author and the reader, as lead allowed, come in the next batch.
