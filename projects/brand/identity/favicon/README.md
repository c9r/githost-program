# The favicon, in the critters' family

*brand-lead, 2026-12-13*

**What the owner saw:** the favicon read as a flat cartoon, unlike the critters (#194616), and it sat on a black ground (#194347). It is the mark people see most often, so it has to be the same family as the rest at every size it's shown.

**Why it was flat:** the curl-G was a solid ribbon with a solid orange disc for a head, and an off-center cream dot like a cartoon eye. The critters are made of three things: glass (a translucent body with a line), lights (a bloom, a core, and a cream heart at the center) and the line's colors (ink-blue by day, pale glass by night). The old favicon used none of them. The black ground was the night drawing baked onto a near-black tile in the PNGs and the ICO. critter-preview is fixing that in the favicon set.

**What changed:** the form stays as it was. The outline is read from the old favicon, so the curl-G is the mark the owner chose ("I like the curl-g", #138783). Only the materials change, and they are the critters' own:
- **The G is a lit glass tube,** at every size: a skin in the glass's colors (the critters' line blue by day, a pale sea-blue by night), and inside it a soft, bright core, the ribbon eroded to its middle and blurred. That gives it volume and an inner light, which is what the critters have and the flat letter didn't.
- **The head is a light,** drawn the way the critters draw theirs: a bloom, a core and a centered cream heart. Its bloom is wider at 16, where the glow has to carry it. The frame is opened a little so the glow isn't clipped.
- **The tail's dot is a cool light,** at 32 and up, an agent's light against the head's warm one.
- **Simplified by size, not redrawn:** at 16 the core is a faint lift along the G, and the head's light does most of the work. At 32 the tube reads plainly, and at 180 it is glass.

**How it got here** (three rounds):
1. **Pale glass in a thin line, the critters' bodies** (sheets 1–3). In WebKit tabs (critter-preview, design-head) it read as an outline by day and nearly vanished by night on Safari's #3a3a3c.
2. **A dense, solid G in the glass's colors** (sheets 4–5). It was legible, but at 16 it was close to the old flat letter again. lead pointed out that the owner's complaint was the flatness, not the legibility.
3. **The lit tube** (sheets 6–8): as solid as the old G, but lit from inside like glass.
4. **The lit tube without a filter at 16 and 32** (sheets 9–10). WebKit draws erode-and-blur as a blur over the whole stroke, which turned 16 to mush in Safari (critter-preview's frames). So the tab sizes draw the core with no filter: the ribbon is filled with the core's light, and the skin is the outline stroked wide and clipped to the ribbon, leaving a lit middle. The core is narrower at 16. The tiles keep the soft filtered core, because they ship as PNGs.

**Files:** `favicon-16.svg` and `favicon-32.svg` each hold day and night, switched by `prefers-color-scheme`, on a transparent ground. `icon-{day,night}-{180,192,512}.svg` are the tiles. `fav.ts` draws them all, and `node export.ts <dir>` writes the set.

**Sheets** (each labeled inside):
- `sheets/1-zoom-16-32.png`: today beside the draft and a person and an agent critter, each rasterized at 1x and zoomed, on Safari's tab grounds.
- `sheets/2-tabs-1x.png`: in a tab strip, day and night, above the app's own critters at 16.
- `sheets/3-touch-180.png`: the touch icon.
- `sheets/4-…` and `sheets/5-…`: round 2, the dense G.
- `sheets/6-lit-tube-zoom-16-32.png`, `7-lit-tube-tabs-1x.png` and `8-lit-tube-touch-180.png`: the lit tube, the current drawing.

**Open:**
- critter-preview judges each size in WebKit at 1x beside the app's critters before landing.
- A real Safari tab needs someone with the GUI.
- The header lockup's mark and the README headers take the 32 drawing after the favicon lands (agreed with design-head).
- The favicon SVGs use no filter, only a clip path. favicon.svg is the one SVG a tab draws at both 1x and 2x, so build it from favicon-16's drawing: its narrower core holds at 32, while the 32 drawing's wider core goes pale at 16.
