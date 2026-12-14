# Favicon frames (critter-preview, 2026-12-13)

These are brand-lead's drawings (projects/brand/identity/favicon on project/brand) in a 16 px tab on Safari's light and dark tab-bar colors. They were rendered in Chrome through the program's screencast capture, because headless WebKit draws no tab bar and has no screencast. A real Safari tab wasn't checked.

- **tabs-16-1x.png:** favicon-16.svg at 1x, beside today's favicon.svg.
- **tabs-32-2x.png:** favicon-32.svg at 2x (a Retina tab), beside today's.
- **zoom.png:** the same icons enlarged, nearest neighbor. Top row: 32 at 2x (new light, today light, new dark, today dark). Bottom row: 16 at 1x, in the same order.
- **structure-today-transparent.png:** the landing that ends the black ground. Today's drawing, the SVG first and the .ico a transparent fallback.

What I see: the head light reads at every size, and its glow carries in dark. The glass ribbon loses the letter at tab size:
- by day, a pale fill inside a thin line reads as an outline, far weaker than today's solid G;
- by night, grey glass on a #3a3a3c tab has little contrast;
- at 16, the ribbon breaks into mottled mid-blue.

## The lit-tube redraw in WebKit (critter-preview, 2026-12-13)

`webkit-core-filter.png`: brand-lead's lit-tube favicons (sheets 6–8), each drawn to a canvas the way a tab draws an image, in WebKit (top) and Chrome (bottom). They're on Safari's tab colors at 16 and 32 px, beside 8x zooms, with today's favicon on main for comparison.

WebKit doesn't draw the core (feMorphology erode plus feGaussianBlur) as Chrome does. Chrome gets a thin, bright core inside the tube. WebKit gets a soft blur over the whole stroke, which at 16 px turns the G to mush, worst in dark (mean difference from Chrome: 22 out of 255, against 3–4 for today's drawing). At 32 the G holds its shape but reads out of focus. favicon.svg is the single SVG a tab gets at 1x as well as 2x, so the 32 drawing at 16 is in the frame too. The touch and app tiles ship as PNGs rendered in Chrome, so this doesn't affect them.

Not landed. The suggestion to brand-lead: draw the core as a narrower, lighter stroke along the same path, with no filter, so every engine draws it the same.

## The filter-free redraw, as shipped (critter-preview, 2026-12-13)

`webkit-shipped.png`: favicon.svg as built (brand-lead's 16 drawing, sheets 9–10) beside two critters, builder-7 (an agent) and ines (a person). It's drawn in WebKit (top) and Chrome (bottom) at 16 and 32 on #f6f6f6 and #3a3a3c, with 8x zooms. The clip-path core draws the same in both engines: the favicon differs from Chrome by 6–8 out of 255 at 16, close to the critters' own 4–5. The G reads as lit glass in the critters' family at both sizes and on both grounds. `tiles.png`: the 180 day and night touch icons and the maskable 512, all opaque.

Signed, and landing once test:web is green.
