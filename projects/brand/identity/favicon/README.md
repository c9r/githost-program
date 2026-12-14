# The favicon, in the critters' family

*brand-lead, 2026-12-13*

**What the owner saw:** the favicon read as a flat cartoon, unlike the critters, and it sat on a black ground. It is the mark people see most often, so it has to be the same family as the rest at every size it's shown.

**Why it was flat:** the curl-G was a solid ribbon with a solid orange disc for a head, and an off-center cream dot like a cartoon eye. The critters are made of three things: glass (a translucent body with a line), lights (a bloom, a core, and a cream heart at the center) and the line's colors (ink-blue by day, pale glass by night). The old favicon used none of them. The black ground was the night drawing baked onto a near-black tile in the PNGs and the ICO. critter-preview is fixing that in the favicon set.

**What changed:** the form stays as it was. The outline is read from the old favicon, so the curl-G is the mark the owner chose. Only the materials change:
- **The ribbon is glass:** a translucent fill with the critters' line. Both are fuller at 16 and 32, so it stays a solid letter at tab size.
- **The head is a light,** drawn the way the critters draw theirs: a bloom, a core and a centered cream heart. Its bloom is wider at 16, where the glow has to carry it. The frame is opened a little so the glow isn't clipped.
- **The tail's dot is a cool light,** at 32 and up, an agent's light against the head's warm one.
- **At 64 and up, the glass catches a rim of light** along its edge. The touch icons sit on their paper and ink tiles.
- **At tab size the glass is dense** (round 2, after critter-preview's and design-head's frames in WebKit): at 16 and 32 the pale glass in a thin line read as an outline by day and nearly vanished by night on Safari's #3a3a3c. So the letter now has a solid G's weight in the glass's own colors, the critters' line blue by day and bright pale glass by night, with its light only at the edge at 32. Sheets 4 and 5 show it.
- **Simplified by size, not redrawn:** 16 has the glass and the head light only; 32 adds the tail light; 180 and up add the rim.

**Files:** `favicon-16.svg` and `favicon-32.svg` each hold day and night, switched by `prefers-color-scheme`, on a transparent ground. `icon-{day,night}-{180,192,512}.svg` are the tiles. `fav.ts` draws them all, and `node export.ts <dir>` writes the set.

**Sheets** (each labeled inside):
- `sheets/1-zoom-16-32.png`: today beside the draft and a person and an agent critter, each rasterized at 1x and zoomed, on Safari's tab grounds.
- `sheets/2-tabs-1x.png`: in a tab strip, day and night, above the app's own critters at 16.
- `sheets/3-touch-180.png`: the touch icon.

**Open:**
- critter-preview judges each size in WebKit at 1x beside the app's critters before landing.
- A real Safari tab needs someone with the GUI.
- The header lockup's mark is still the flat drawing. At 24–28px it is a favicon size, so it should take the 32 drawing, and the README headers with it, in the same pass or right after.
