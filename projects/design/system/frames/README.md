# /6 before/after frames (design-system, 2026-12-12)

githost `proposal/design-system/6` @ cd078f1c against main c50e6208 (brand),
`pnpm ui:same origin/main`, light 1440. Each PNG is a crop of the first changed
band: **main above the red bar, /6 below**. Frames come from the gate's
screencast captures.

Measured on cd078f1c:
- `--rule baseline --every-page`: passed, 0 flags on 500 page views (audit 1, before the fix, had 594 row flags across 19 rows).
- ui:same against main: 356 shots differ (expected: these rows appear in most page shells).
- Step 2 (06e6611c, ListRow/NextBand onto Disc/MetaLine) against its parent c7758236: same, 500/500 (activity.light.1440 flaked on first load, then matched).
- `--rule margins`: the only outer margin that added to a parent's gap was Pagination in /-/ui (16 px + 12 px gap); it's fixed. SubNav (`.code-nav`) gives up its own margin, and the Code views' `.page` now provides it (no pixel moves).

| frame | rows |
|---|---|
| repo.png | `.repo-title` / `.repo-title-row` (icon, owner/name, chips) |
| issue.png | `.page-header-title` StateLabel (md), `.item-head-meta`, `.comment-head`, NextBand |
| pull-files.png | header sentence with refs and Session chip (`.session`) |
| review-approved.png | page header state and the merge box's `.also-paths` |
| run-ok.png, job-ok.png | `.run-list li`, `.box-row`, `.sec-head` |
| needs-you.png | `.sec-head`, agent rows (avatar centered, text on baseline) |
| settings-profile.png | `.pr-name` |
| activity.png | `.act-where li` |
