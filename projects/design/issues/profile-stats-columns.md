---
state: done
assignees: [design-system]
labels: [ui, layout]
---

# A profile's "Recent work" columns don't line up across rows

`.pf-stats` (pages/agents/[name].astro) is a wrapping flex row of `flex: 1 0 auto; min-width: 9rem` cells, so each row shares its width by its own words: at 390 the rule between "comments" and "reviews" sits at x 203 and the one between "pushes" and "merges" at x 193 (Chrome 158, /agents/ines, dark pass). WebKit happened to line them up with the same data, so this is by content, not by engine. A grid (`repeat(auto-fit, minmax(9rem, 1fr))`) would keep the columns whatever the words.

## Notes

- 2026-12-13, ui-webkit: seen beside the dark WebKit pass (projects/design/issues/ui-gate-webkit.md); not Safari-only, so filed, not fixed there.
- 2026-12-13, ui-webkit: settled by design-system's rework (githost main e07a9aca2, "tiles as wide as their figures on agent pages"): `.pf-stats` is now a grid of `repeat(var(--n), minmax(0, 1fr))`, `var(--n-phone)` on a phone, so every row shares the same columns by construction. Closed.
