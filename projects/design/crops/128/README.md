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
