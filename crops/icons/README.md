# Dense rows at githost fc2b3c455a54

Taken 2026-12-11T12:27Z by `scripts/ui-shots.mjs --rows`: the first 6 rows of each page, light and dark, 1440 and 390, at 2x, each cut out of one screencast frame. Check text on its baseline, marks beside names, and each row's rhythm.

| Rows | Selector | Crops (row.theme.width@scale) |
|---|---|---|
| Two-line rows with a leading icon (/-/ui) | `li.box-row:has(> .octicon:first-child + .box-row-main > .box-row-meta)` | [1.light.1440@2x](icon-rows.1.light.1440@2x.png) · [2.light.1440@2x](icon-rows.2.light.1440@2x.png) · [1.light.390@2x](icon-rows.1.light.390@2x.png) · [2.light.390@2x](icon-rows.2.light.390@2x.png) · [1.dark.1440@2x](icon-rows.1.dark.1440@2x.png) · [2.dark.1440@2x](icon-rows.2.dark.1440@2x.png) · [1.dark.390@2x](icon-rows.1.dark.390@2x.png) · [2.dark.390@2x](icon-rows.2.dark.390@2x.png) |
| A pull request's merge checks | `ul.mb-checks` | [1.light.1440@2x](merge-checks.1.light.1440@2x.png) · [1.light.390@2x](merge-checks.1.light.390@2x.png) · [1.dark.1440@2x](merge-checks.1.dark.1440@2x.png) · [1.dark.390@2x](merge-checks.1.dark.390@2x.png) |
| The Code tab's latest-commit bar (History) | `.box-header.latest` | [1.light.1440@2x](history.1.light.1440@2x.png) · [1.light.390@2x](history.1.light.390@2x.png) · [1.dark.1440@2x](history.1.dark.1440@2x.png) · [1.dark.390@2x](history.1.dark.390@2x.png) |
