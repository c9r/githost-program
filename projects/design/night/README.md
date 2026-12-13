# Night neutrals: three ladders toward warm moonlight blue

*critter-preview, 2026-12-12.*

**Landed: D.** The owner picked D ("The new by-night neutrals look great"; later, "Exactly right"). It is on githost main at 14a6fea2: tokens.css's night values, the dark theme-color, the night app icon (SVG and its 180/512 PNGs re-rendered) and the dark lockups' ink #ebe8e3. axe was clean in light and dark at 1440 and at 390; contrast is the same as before or a hair better. The README's images were retaken on it (02338b90). brand-lead has the values for the kit. The labeled comparison the owner saw: `night-1-today.png`, `night-2-D.png`, `night-3-B.png`, `night-4-E.png` (main 55d9c89c). What follows is the preview as it was.

The owner on night: "it should feel more like the depths … moonlight is a little blue … a warm blue, not a cool blue." Day is unchanged.

Each ladder keeps every step's OKLCH lightness exactly as today's night, so contrast and hierarchy don't move. Only hue and chroma change:

| | Grounds and borders | Ink and muted text |
|---|---|---|
| Today | warm charcoal (hue ~60) | warm |
| A, a hint | hue 255, chroma 0.010 | today's hue, chroma ≤ 0.006 |
| B | hue 245, chroma 0.016 | today's hue, chroma ≤ 0.007 |
| C, the most | hue 238, chroma 0.022 | today's hue, chroma ≤ 0.008 |
| D, warm blue | hue 265, chroma 0.014 | today's hue, chroma ≤ 0.007 |
| E, warmer | hue 272, chroma 0.018 | today's hue, chroma ≤ 0.008 |

The status tints, syntax colors, follow, the kind inks, attention and the critters stay as they are. Text contrast over every ground moves by at most 0.12 in all three (`contrast.json`, the minimum over page, canvas, subtle, overlay, header, hover, selected and active). `fg-subtle` is 3.8:1, as today. The exact values are in `preview-night.css`, scoped to `:root[data-night=a|b|c]` behind the cookie `preview_neutrals`, built on githost main b519cc42.

Frames, each labeled inside the image:

- `night-overview-1440.webp`, `night-pr-1440.webp` (PR #11), `night-record-1440.webp`: whole pages with the header, 1440 at 1x, with Today, A, B and C left to right.
- `night-overview-390.webp`: the Overview at 390, 1x.

Round 2 (design-director: A to C read cool, slate to teal; warm blue leans toward violet): `night-*-bde.webp`, labeled the same way, compare TODAY | B (cool) | D | E (warm).
