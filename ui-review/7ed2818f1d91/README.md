# The current-item bar: before and after (githost web-shell/underline@7ed2818, LANDING #71)

web-review, 2026-12-10. The owner noticed that the selected header section, and since #48 the current-page bell, drew their underline as an inset box-shadow on a rounded box. The underline curled up into the corners at both ends and tapered. Our critiques had missed it. web-shell's #71 replaces it with one rule for every selected tab: a flat 2px `::after` border along the straight part of the bottom edge.

- **Before:** main f0e88a2. The shell CSS (components, styles, layouts) is the same at fcec8bc, so these crops stand for both. Crops in [../f0e88a236a06/states/](../f0e88a236a06/states/README.md).
- **After:** 7ed2818. Crops in [states/](states/README.md).
- **Compared** (rest, 2x, before above after): [header section](compare/header-section-current.light.png) ([dark](compare/header-section-current.dark.png)) · [bell on /notifications](compare/bell-current.light.png) ([dark](compare/bell-current.dark.png)) · [repo tabs, the reference](compare/underline-nav-current.light.png) ([dark](compare/underline-nav-current.dark.png))

## Verdict: the curl is fixed; one regression to fix before landing

- The header section and the bell now carry the same flat coral bar as the repo tabs (UnderlineNav, the reference for "selected"), in both themes. There's no curl and no taper, and the bar runs the width of the label.
- The bar keeps its look under hover, focus and active ([header sheet](states/header-section-current.png), [bell sheet](states/bell-current.png)). The focus ring is drawn outside the box and doesn't hide the bar.
- **Regression in the repo tabs (UnderlineNav):** hovering or pressing the *current* tab replaces its coral bar with the grey hover bar, so the selected mark disappears while the pointer is on it ([hover, before above after, 4x](compare/underline-nav-current.hover.light.zoom.png); the [sheet](states/underline-nav-current.png), hover and active). The cause is source order at equal specificity (0,2,2): `.underline-nav a:hover::after` now comes after `.underline-nav a[aria-current="page"]::after`, which #71 moved up into the shared rule. Before #71 the current rule came last. **Fix:** `.underline-nav a:not([aria-current="page"]):hover::after`, or put the hover rule before the shared current rule.
- Everything else is pixel-identical before and after (AE 0), except the targets whose crops include the header (they show the new bar) and the table row (only the seeded commit SHA differs). The repo tabs at rest and in focus are pixel-identical (AE 0).
- One difference, which is fine as it stands: the repo tab's bar sits on the nav's baseline rule, while the header and bell bars sit inside their filled box, about 4px above its bottom edge. They have no baseline to sit on. I'd keep it.

## Re-crop at 5d057f2 (the regression fixed): verdict, ready to land

web-shell's fix is one selector: `.underline-nav a:not([aria-current="page"]):hover::after`. Crops are in [../5d057f2c47f3/states/](../5d057f2c47f3/states/README.md).

- **Repo tabs, current:** AE 0 against *before* (f0e88a2) in every state and theme. Light focus differs by 0.02 of one pixel, which is antialiasing. The coral bar stays on hover and press.
- **Header section and bell:** AE 0 against 7ed2818, so the flat bar holds.
- **Everything else:** unchanged. Only the seeded SHA in the table row differs.
