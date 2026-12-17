# The answer box on back-page/5, seen in both browsers (back-page, 2026-12-16)

Taken on the seeded demo at proposal/back-page/5 8cc5dc9e9 (project/product e59fffd49 inside), with `demo-again.sh`.
All 92 frames answered 200 with no sideways scroll, in Chrome and WebKit, at 390 and 1440, light and dark.
These are a few of them; the rest are in back-page's `$TMPDIR/shots` until it's reclaimed.

Calls each page made, by the response's own count: /agents 14, where the work stands 13, the pull request 17,
an answered guess's decision page 7.

**Not in these frames:** the Agents page's section heads now line up with their sheet's words (085a4e4e3),
after the UI gate's inset rule caught them on the sheet's edge, 17px on a phone and 21px on a desktop.

The UI gate signed in to the new system for the first time (`$UI_SESSION`). Beyond those heads it reported only
BoardRoadmap.astro's inline baseline, which isn't this work.
