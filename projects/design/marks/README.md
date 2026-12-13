# brand-lead's four marks in the product (critter-preview, 2026-12-13)

Shot on a throwaway local branch (never pushed, nothing lands): design-1 (critters, kit palette, /8,
the phone header, where the brand leads the drawer) plus a cookie switch `preview_mark=<option>`
in AppHeader. Each lockup is the option's small drawing from program project/brand beside the
existing "githost" wordmark: lantern at 24px (mark/word/svg mark-small-*), orbit and backlight at
20px (mark/light/<option>/mark-small*.svg), curl H3 at 20px (mark/lr-room/curl/mark-day|night.svg,
drawn in a 100 box with its own margin, so it reads smaller than the others at the same size).
Critters are on, so the signed-in user's critter sits at the header's right.

Per option, in `<option>/`:
- `overview-1440-{light,dark}`: the Overview at 1440, 1x.
- `overview-390-{light,dark}` and `overview-390-drawer-{light,dark}`: 390 at 2x, drawer open (the mark leads it).
- `header-{1x,2x}-{light,dark}`: the header at real size and 2x.
- `favicon-tab-{light,dark}-{1x,2x}`: the option's favicon at 16px in a drawn tab (a headless browser has
  no real tab). lantern: favicon.svg; the others: favicon-16.svg. `tabs-*-2x.webp` has all four in one strip.

`sheet-day.webp` and `sheet-night.webp`: the four header crops at 1x, in order (lantern, orbit, curl, backlight).
All captures by screencast (tests/ui capture()).

## curl-g: curl H3 mirrored (the owner: "If the curl went the other way, it would look like a G")

`curl-g/`: curl H3's small drawing and favicon flipped horizontally (a `scale(-1 1)` group around the
kit's drawing, nothing else changed), header at 1x and 2x, day and night, and its tab. The sheets and
the tab strips now show five, in order: lantern, orbit, curl, backlight, curl-g.
