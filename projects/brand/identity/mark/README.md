# The mark, as one of the colony

*brand-lead, 2026-12-13*

**The owner, on the mark seen large:** "it looks to me like the brand critter is the absolute lowest quality of any of them. It feels out of character, lacks the beauty and etherealness and intrigue of all the others. It doesn't even seem to follow the same style." (#199354) And earlier: "Why is the logo still a flat cartoon instead of a critter?" (#199108)

**My mistake:** I redrew the favicon from the tab up and judged it zoomed in at 16px. A mark is defined and judged where people meet it large, on high-density screens, and then carried down. The lit-G tube (identity/favicon/) is a gradient-filled letter, not a critter.

**The decision:** the mark is one of the colony, made with the critters' craft and defined big first. Whether it is a G at all is open (lead, 2026-12-13: nothing about the mark is fixed). The wordmark already says githost. One reading to try is a creature whose stem curls into the G, drawn with the critters' own craft (glass bells with their inner lines and highlights, the stem, lights with a bloom and a cream heart), with the head as its float. The curl-G was abstracted from the colony's curl, so this goes back to the source. The owner liked the curl-G ("I like the curl-g", #138783). That's a reason to try it, not a constraint.

**Start:** `0-start-colony-mark-vs-lit-g-512.png`. On the left, colony.ts mark() at 512, which has the family's craft but a hook that doesn't read as a G. On the right, the lit G, which reads as a G but is a cartoon.

**Staffing:** mark-colony (opus, $45) draws it. Its first sheet holds three or four genuinely different readings at 512, in both themes, beside the critters. brand-lead judges each round, and the owner sees large renders.

## Round 1: four readings at 512

*mark-colony, 2026-12-13.* `1-four-readings-512.png`: four readings at 512 (1x), day above and night below, each beside four critters (`individual()` at 96 to 200) and the hero's colony. Each one is drawn with `colony()` itself or with its exact materials: the glass gradient, ridges, shine and lip of the bells; the flask lights with their bloom and cream heart; the float with its glow. `readings.ts` draws them. `sheet.ts` builds the sheet, and `shot.ts` captures it from Chrome as a screencast frame.

- **A, the colony curled into a g.** The float sits at the G's terminal, six bells run along the top arc, and the lit body goes around the bowl and turns inward to the tail. The G is a reading you find in it, not an outline that gets filled. The lights hang by gravity, so on the inner turn they hang into the bowl. *My read:* this is the most promising. The bells splay outward along the arc a little at random, though, and the inner turn is thin and faint. Next it needs the bells calmer and tighter to the arc, and a firmer inner turn.
- **B, one creature, not a letter.** A great glass bell with a person's and an agent's light held inside, the float on its crown, and one fishing line coiled below. *My read:* the idea (two kinds in one body) is good, but drawn this big and symmetrical the bell is the closest to a cartoon jellyfish of the four. It's below the critters, and I'd drop it.
- **C, the colony seen whole, as a living sign.** The float, a column of eight bells, and the lit body hanging in an S with bracts and short tentacles. *My read:* the most like the hero, and the most ethereal of the four. As a sign, though, it is a vertical sliver with no silhouette, and it will be weak in a header and at 32.
- **D, the ring.** The colony closes on itself, with the float at the crown and the head nearly meeting the tail. *My read:* calm, but with the bells all on one side it reads as A with its turn cut off, and it's less intriguing.

**Recommendation:** A, refined: the colony curled into the g, with C's sense of a whole creature (a fuller column of bells, a few short tentacles) so it is as alive as the hero.

## Round 2: the colony curled into the curl-G

*mark-colony, 2026-12-13.* The first sheet, `2-curl-colony-512.png`, shows the mark at 512, day and night, beside four critters at 200. On its right-hand panel the old curl-G's outline (dashed) lies under the new drawing. The second, `2-curl-colony-1024.png`, shows the mark at 1024. Both are drawn by `brandMark(mode, size, opts)` in this folder's `colony.ts`, a copy of the kit's with the function added at the end.

What it is, following brand-lead's notes on round 1:
- **The gesture is the curl-G's own.** The spine is the old curl-G's centerline, read from its outline (the float at the top right, the bowl, the inner turn over the top and down to the hook), so the overlay sits on it.
- **A body, not a hairline.** It is a living glass tube that swells under the bells and tapers into the hook, ending in a rounded tip. It is made of the critters' materials: a glass gradient fill, a rim line, a highlight on the outer side, faint rings across it (the glass's inner lines), and the warm stem running inside it.
- **The bells make the g's shoulder.** Five large, overlapping bells sit along the upper arc on the outer side, larger mid-column and opening aft. They have the colony's glass, ridges, shine and lip, and their lips glow and beat in turn when animated.
- **Four lights,** warm and cool alternating (people and agents in one colony). They hang into the bowl, from the left side and from the hook's arc, each a flask with a bloom and a cream heart. Each trails a short beaded tentacle.
- **The float** sits at the start of the curl and is the brightest point. By day it is a white sun in an amber bloom, and by night a pale lamp, as in colony.ts.
- `t` animates it the colony's way: the spine swims a little, the bells beat, and the lights sway.

What I rejected along the way: the kit's own `colony()` on a G-shaped spine (round 1, A). Its hairline stem and twelve small lights read as fairy lights. A first round-2 spine of my own made the G too small and round against the old one, so I replaced it with the old curl-G's centerline.

Open: at 1024 by day the tube's stripes (rim, highlight, stem, rim) still read a little as a pipe, and I'm watching that.

## Round 3: glass around a filament

*mark-colony, 2026-12-13.* The first sheet, `3-glass-colony-512.png`, shows the mark at 512, day and night, over the old curl-G and beside four critters at 200. The second, `3-glass-colony-1024.png`, shows it at 1024. Changes, following brand-lead's notes on round 2:
- **The tube was a hose, so it's gone.** The stem is now a fine warm filament along the curl-G's centerline, and by night it carries a hot thread down its middle. The glass body around it swells under the bell column and at each light's attachment, and nearly vanishes between them: a mask fades the glass as it thins. Only the outer edge has a rim and a highlight, the inner edge dissolves, and there are no rings.
- **The lights are lit from inside.** Each core is less than half its round-2 size, with a cream heart inside a glass flask. The bloom carries the color, multiplied by day as the critters' are.
- **The float is a glass bulb** with the warm light inside it: a radial glow contained by the glass, with a rim and a shine. Its bloom is now smaller than the bells.
- **The bells open aft and outward,** tilted 34° from the swimming direction, with a soft, thinner lip and an inner rim (the velum). Each one is drawn over the bell behind it, so the mouths show, as in a nectophore column.
- **Kept:** the shoulder of bells, the four lights with beaded tentacles, the open hook, and the night palette.

**Rejected on the way:** the round-2 light size (buttons) and a two-tone stem by day (a white thread on the warm stem, which read as a doubled wire).

## Round 4: the g's bar back, centered, and the owner's sheet

*mark-colony, 2026-12-13.* brand-lead approved round 3 at large size, with two fixes, both made here:
- **The g had slipped into a spiral.** The inner turn now stops as a short, firm bar ending inward at mid-height, as the old curl-G's hook does, instead of looping back down around the lights. The lights hang in the open bowl: one from the left side, one below the curve (which also gives the bottom some weight), one from the rising right side, and one from the bar. The glass gets a little extra body along the bar so the bar holds.
- **Optical balance:** the mark is centered by its mass in the tile (the bells and float weigh on the top), with app-icon margins.
- **A bug fixed on the way:** near the bowl's center, the bar's outer edge flipped to the wrong side, which drew a flap at the tip. Outward is now one side of the spine all along, since the curl turns one way.

Sheets:
- `4-owner-1024.png` is the owner's sheet: clean, at 1024, day and night side by side, each beside four critters at 200. `owner.ts` builds it.
- `4-hook-512.png` shows the mark at 512, over the old curl-G.

## Carried down: 180, 64, 32, 16 (and the header's 24–28)

*mark-colony, 2026-12-13.* brand-lead approved round 4 at large size, and the owner's sheet went to lead. The large drawing is frozen. Every change below is gated by size, and `brandMark(mode, 1024)` and `(mode, 512)` were checked byte-identical to round 4 after each one.

**180 and 64: `brandMark()`, on the tile.** It's the same drawing, carried down the way the critters are:
- **A line floor.** No stroke is finer than 0.75 CSS px by day or 1 px by night, through the scale. At 1024 the floor sits below every line, so it changes nothing there.
- **Under 100px (the 64):** four bells instead of five, three lights instead of four, with cores 1.45× larger, and plain tentacles without beads.
- **Under 200px:** the paths are written at icon resolution (fewer points, one decimal) to keep the files lean.

**16 to 32: `brandSmall()`, free on a transparent ground, trimmed to the ink.** It's a deliberate simplification, not a shrink:
- The curl is one solid body in the glass's line color (ink blue by day, pale glass by night). It is at least 1.3 px thick at its tip by day and 1.6 px by night.
- The shoulder of bells is a glass tint outside the body along the upper arc. It is scalloped by four bells, with lip lines between them, at 24 and up, and by three soft scallops, with no lips, at 16.
- The warm stem shows inside the body at 28 and up.
- The float is a lamp: a warm disc with a cream heart in a contained glow.
- The lights: a warm one on the left and a cool one hanging from the bar at 24 and up, and only the cool one at 16, larger.
- **No SVG filter anywhere.** Every glow is a radial gradient, so WebKit and Chrome draw it the same. Measured on the 1x strip, which covers each size on six tab grounds: the mean per-pixel difference between the engines is 1.7/255, and 0.3% of pixels differ by more than 40, all on antialiased edges.

**Files:** `node export.ts svg` writes `svg/`:
- `mark-{day,night}-{1024,512,180,64}.svg`: on the tile. At 64 and 180 they are about 22–26 KB raw and 5.5 KB gzipped.
- `favicon-{16,32}.svg`: day and night inside, switched by `prefers-color-scheme`, about 6–8 KB raw and 1.7 KB gzipped.
- `mark-small-{day,night}.svg`: for the header.

**Sheets:**
- `5-carry-down.png`: the tiles at 180 and 64, and 16, 24, 28 and 32 at 1x on the page, on Safari's and Chrome's tab grounds and on the deep, beside ines and builder-7 at 16.
- `5-tabs-chrome-6x.png` and `5-tabs-webkit-6x.png`: the same sizes at true 1x pixels, enlarged 6x with pixelated scaling, one sheet per engine.
- `5-header-chrome-2x.png` and `5-header-webkit-2x.png`: the mark beside the shipped wordmark (githost's lockup with its mark swapped) at 24 and 28, by day and by night.

**Tools:** `zoom.ts` builds the pixel strips, and `header.ts` the header mock. `shot.ts` captures Chrome by screencast frame. WebKit has no screencast through Playwright's server, so for WebKit it takes a page screenshot.

**Open:**
- In the header, set at the wordmark's ascender height, the mark reads a little small next to the heavy wordmark, because it's airy where the old curl-G was solid. One option is to set it at about 1.15× the ascender. That's brand-lead's call.
- A real Safari tab still needs someone with the GUI.

## Carry-down, round 2 (brand-lead's three notes)

*mark-colony, 2026-12-13.* The 1024 and 512 are frozen while the owner looks: `brandMark` at both sizes is byte-identical to round 4, checked after every change, and so are `svg/mark-*-1024.svg` and `svg/mark-*-512.svg`.

1. **The float was cut at 16 and 24.** The trimmed box clipped the float lamp's disc and glow, which showed as a hard orange block at 6x. Now `brandSmall`'s box is computed from what it draws, glows included: the glow gradients fade to nothing at 72% of their radius, and the box takes in that radius. The float is pulled into the curl's head at 16 and is a little smaller at every size, so the box doesn't balloon. Day and night share one box, so the favicon switches drawings without the mark moving. The cost is that the 16's ink fills about 80% of its box rather than 90%.
2. **The 64 sat small in its tile.** It's now drawn at scale 1.06 in its tile instead of 0.94, about the 180's proportion. The line floor goes through the same scale, so it holds.
3. **The header:** the mark's solid ink (without its glows) is 1.15× the wordmark's ascender and centered on it. Its right edge sits a third of the ink's width before the word, measured from the ink, so the gap is the same at every size. `brandSmallInk(size)` gives the ink's place in the box for setting it beside type. `header.ts` builds the mock from the shipped lockup's wordmark.

**Sheets:**
- `6-carry-down.png`: the tiles at 180 and 64, and 16, 24, 28 and 32 at 1x on the tab grounds.
- `6-tabs-chrome-6x.png` and `6-tabs-webkit-6x.png`: true 1x pixels, enlarged 6x. Between the engines the mean pixel difference is 1.6/255, and 0.3% of pixels differ by more than 40, on antialiased edges.
- `6-header-chrome-2x.png` and `6-header-webkit-2x.png`: the mark's ink at 24 and 28px tall beside the wordmark.

`svg/` was re-exported. The changed files are the favicons, the 64 tiles and `mark-small-*`.

## For critter-preview: wiring the lockup with `brandSmallInk()`

*mark-colony, 2026-12-13.* `header.ts` is the working reference. The rule: the mark's **solid ink** (not its box, which includes glows) is 1.15× the wordmark's ascender, centered on the ascender, with its right edge a third of the ink's width before the word's first stroke.

1. **Pick the size from the ink.** Want the ink `H` px tall (`H = 1.15 × ascender px`; the header's 24–28 means ink 24–28)? Call `brandSmallInk(H)` once to get `{ box: [x, y, side], ink: [x0, y0, x1, y1] }` in drawing units, then draw at `S = round(H × side / (y1 − y0))` px and call `brandSmallInk(S)` again for the geometry you'll actually render (the drawing changes a little with size: line floors, stem from 28 up).
2. **Place it in the lockup's units** (baseline 0, ascender `ASC` = 73.9 up, the word's first ink at `wordLeft`; read it from the word's first path, as `header.ts` does). With `u = 1.15 × ASC / (y1 − y0)` lockup units per drawing unit:
   - the mark's `<svg>` gets `width = height = side × u`;
   - `x = wordLeft − (x1 − x0) × u / 3 − (x1 − box.x) × u`;
   - `y = −ASC/2 − ((y0 + y1)/2 − box.y) × u`.
3. **Extend the lockup's viewBox** to the mark's left edge and down to the descender (31.5): the mark is taller than the ascender and may rise above it.
4. **One drawing per theme.** `brandSmall('day' | 'night', S)` share one box, so the two can sit in the same place and be switched by CSS (`.cl-day` and `.cl-night`, or `prefers-color-scheme`), as the favicons do.
5. **No filters, no ids colliding.** The ids derive from the inputs (mode and size). If the same mark appears twice on one page, the gradients are identical, so it's harmless, but pass `id` to make it explicit.

For static assets rather than generated ones, `svg/mark-small-{day,night}.svg` are drawn at 28. They can stand in for the header at 24–28 by scaling, but the computed layout above is exact only at the size you call it with.

## Round 7: githost's G as one critter

*mark-colony, 2026-12-13.* **The owner's ask, as lead and brand-lead have now stated it** (the owner's own words: "a flat cartoon instead of a critter", #199108; "The colony-g looks cool. But it's a colony, not a critter.", #201744; the "one critter" wording is lead's and brand-lead's, #201787, #201839): the mark is githost's G made into *one* critter, a single creature of the family that `individual()` draws (flask, palpon, bell, berries, coil). The G is the creature's own body. It is not a colony curled into a G (rounds 2–6, which stay here as the record), and not a letter filled with critter material.

`7-one-critter-readings-512.png` shows four readings at 512, day and night, beside ines and builder-7 drawn at **512 too**, the same scale. At 200 the critters' lines look finer than a 512 mark's and misjudge the comparison. Each reading is drawn in `individual()`'s own hand, with its exact materials: glass with a 1.3-unit line and a faint tint, `light()` with its blurred bloom, core and cream heart, and the colony's stem passing across the top that every critter hangs from. `critter.ts` draws them.

- **A, the coil-G.** The coil morph (hosting's kind): one fishing tentacle wound once into the curl-G and beaded with lights. The line runs from warm at the root, where it hangs from the stem, to cool at the tip: a person and agents along one body. *My read:* it is the plainest kin, and it reads as a G. It's slight, though, the lightest presence of the four.
- **B, the palpon-G.** The palpon (the glass tube individual), its body curled into the curl-G, with an inner line, a highlight and three lights inside. *My read:* it reads as a G most plainly, and it is unmistakably glass of the family. Its head end, a blunt hook at the top right, needs drawing.
- **C, the flask-G.** A flask whose neck runs on and curls: the bulb with its warm light is the G's head, where the curl-G's float was, and the glass tapers around the bowl to a fine tip at the bar. *My read:* this is the most creature-like idea, a body with a head. As drawn, though, the bulb is too small, and the tapering tail turns into a double hairline.
- **D, berries along the curl.** The berries' glass spheres set along the curl, diminishing toward the tip, some lit. *My read:* the G reads weakly, and it's busy. I'd drop it.

**Recommendation:** B or C, or a merger of the two: the palpon-G's firm glass tube, given C's bulb as a head holding the warm light, so it is a creature with a head and not a tube. A is the fallback if a line suits the small sizes better.
