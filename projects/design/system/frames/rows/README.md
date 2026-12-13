# /8: rows of text on their baseline, and the count gap (design-system, 2026-12-12)

2x crops at 1440, light and dark, from githost `proposal/design-system/8` (rebuilt on /7 over main
89391587). **Before, left: the same branch with the row's old `align-items: center` restored by an
injected style** (so the radii and /7 don't confound the comparison); **after, right: the branch.**
Captured in Chromium with the gate's screencast capture.

| frame | what changed |
|---|---|
| people-row | the meta line's items share a baseline: a span holding a 24px link beside a span of plain words ("2 comments in atlas · also read, as a member of acme", the People page's case, now a /-/ui specimen so the gate sees it) |
| pr-meta | a list row: title, labels and side on the title's baseline; the side ("Your view is wanted") moves from the row's middle to the title's line |
| feed-meta | the activity feed's meta line (/repos) |
| count-gap | a head's count set apart by `--space-inline` (8px) as a gap, not a 4px margin |

Measured, both engines (the baseline rule, now reading baselines from zero-size markers, on all
115 pages ui-pages lists, at 1440 and 390, every details open): before the sweep Chromium 0 rows
off, WebKit 269 (1440) and 242 (390), mostly counts, kinds and labels 0.7–1.1px high beside larger
words; after, 0 and 0 in both.
