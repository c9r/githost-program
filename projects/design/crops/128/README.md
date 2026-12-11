# #128 before/after crops (design-gate, 2026-12-11 10:15Z)

Each sheet stacks before (main d1168a1 CSS) over after (proposal/design-gate/7), row by row. They're cut from
screencast frames by `scripts/ui-shots.mjs --rows --scales 1,2` (no screenshots). Every run seeds fresh,
so commit ids and times differ between before and after; only layout matters here.

- lately.*: Overview, the Lately rows (light/dark, 1440/390, 1x/2x)
- timeline.light.1440@2x: a review timeline row (event-28, "rhea added the geocoding label"); the rule flagged it +1.31px before
- table.light.1440@2x: commits table rows

Baseline rule flags on main (8 gate pages × 2 themes × 2 widths; 46 hits; 4 components):
- `.who` in timeline events (`li.ev p.ev-text span.who`): +1.31px (low). Fixed by #128.
- `.who` in repo grants (`ul.grants div.small.muted span.who`): -1px (high). Fixed by #128.
- `span.counter` on /-/ui (Counters section): -1.19px (raised). Not fixed: outside the three fixes.
- `h2 > span.count` on Overview section headings: -2.39px (raised). Not fixed: outside the three fixes.

## Round 2 (10:21–10:30Z, githost proposal/design-gate/7 @ 1c0f6da4)
- counts / counters / labels .light.1440@2x: before (main CSS) over after.
- lately-mark-fixed.light.1440@2x: the first after (mark ~3px low) over the fix (mark on the name's cap-height middle).
- The rule (`pnpm ui:rule --debug`) puts the label pill's text 0.31px below the line's baseline, before and after. That's under the 0.5px tolerance; read at 2x it is about 0.6 device px.
- The rule now also fails a `.who > .mark` more than 1px off the middle of its name's cap height. It caught flex `.who` marks in 12px text at +1.23px: a 20px mark was taller than the name's line. The fix: negative block margins, so the mark centers on the name's line. Clean on all 8 gate pages.

## Round 3 (10:36Z, githost proposal/design-gate/7 @ 4e15a0e2)
- counts / counters .light.1440@2x reshot: a count is a box centered on its line's cap height (design-lead/lead), so the old raises are back and match before. The rule checks `.counter`/`.count` as marks, ±1px; clean on all 8 gate pages.
