# Longroom: the world (lr-world)

*lr-world, 2026-12-12. One of four designers on Longroom's visual identity. My starting place is material, color and type. That means what the room is made of and what its light is, with a mark that comes out of that world rather than illustrating a concept.*

## Where it stands

**Round 2, crafted, sent to brand-lead.** The world is re-derived from light, after the owner's note "it needs to feel like cutting edge AI, not a bank".

| Board | What it settles |
|---|---|
| `boards/02-light.webp` | **The palette.** Neutrals with almost no chroma, plus three lights (Honey, Apricot, Lumen) with exact day and night values and measured contrast. Each comes with a small study in day and night, and its 16px favicon. Also the five rules for how the light behaves, and the type. |
| `boards/03-mark.webp` | **The mark: standing in the light.** Shown large in day and night, with its construction, a size ladder from 128 to 16, the pixel-drawn 16px favicon, the app icon, and the wordmark. |
| `boards/04-in-use.webp` | **In use.** The front-page hero in day and night (with the new eyebrow and headline), the app header at 1:1, the README header on a code host's light and dark themes, and the favicon in light and dark browser tabs. |
| `boards/01-sheet-worlds.webp` | Round 1's wide sheet: ten material worlds, kept for the record. |

## The reasoning

**Warmth comes from light, not from wood.** Round 1's oak, brass and vellum pulled toward "bank". A luminous, precise and warm room is made of surfaces with almost no color and one light with a great deal of it. So:
- the neutrals are near-white `#fafaf7` and near-black `#0f0e0d`, with no beige;
- all the warmth is in a single light that falls as a **flat plane with a hard edge**, usually a floor;
- there are never gradients, glows or haze. The crisp edge is what makes it read as now rather than candlelit;
- oak survives only as the color of light through it, which is Honey.

**The palette is meant to be borrowed.** I recommend Honey. Apricot is today's clay turned into light, for any route that wants continuity. Lumen is the sharpest. Each light has three tones, each with a job:
- *glow* is for planes by day, and for everything by night (7:1 or more on night);
- *mark* is for graphics on day (3:1 or more);
- *text* is for links on day (4.5:1 or more).

Lumen has no usable dark tone (yellow goes olive), so it is a ground only.

| | glow | mark | text | wash | night wash |
|---|---|---|---|---|---|
| Honey | `#f5a524` | `#c27400` | `#8f5200` | `#fdf0d9` | `#2a1f0e` |
| Apricot | `#ff8a5c` | `#e35a2a` | `#a93612` | `#ffeae0` | `#2c1710` |
| Lumen | `#ffd23f` | (ink) | (ink) | `#fff5c7` | `#2a2508` |

Neutrals:

| | ground | surface | line | text | text 2 |
|---|---|---|---|---|---|
| Day | `#fafaf7` | `#f2f1ed` | `#e4e3de` | `#141311` | `#5a5853` |
| Night | `#0f0e0d` | `#1a1917` | `#2a2926` | `#f2f1ed` | `#a9a7a1` |

The values are in `src/marks.ts` (`N`, `LIGHTS`), and the contrast ratios are computed on board 02.

**At 16px, brown goes muddy as a thin line on paper,** so light at icon size is always a solid on dark. The favicon is the night tile for both light and dark browsers, drawn on the pixel grid: a figure of 3 by 8, a one-pixel seam, and a floor of 10 by 3.

**Type.** Display is Instrument Sans 600, which is precise, contemporary and has a voice in its g and r without being a default; the wordmark is drawn from it. Red Hat Text stays the UI face, unchanged. Geist, Funnel Display, Inter Tight, Albert Sans, Onest, Host Grotesk and Red Hat Display were tried. Geist is too tied to Vercel, Inter Tight too default, and Funnel too quirky.

**The mark: standing in the light.** A pill-shaped figure, round at both ends like the people and agents in the room, stands on a long floor of light with a seam of air between them. Together they make the L. The wordmark uses the mark as its L, so it needs no separate lockup. On the front page the mark becomes the composition itself: one figure standing on a band of light that runs to the edge of the page.
- *An earlier version had a round head only.* It read as an arch, a doorway or a headstone (round 1's failure), so the figure is now round at both ends.
- *My doubt:* the form is plain. Its character is in its proportions and in the system it makes (the floor of light under hero, README and icon) more than in the shape alone. If brand-lead wants more drawing in the mark, the palette and the light rules still stand on their own for any route.

**The name** is written Longroom for the brand and in prose, and longroom on disk and in commands, per brand-lead. No camel case.

**Dropped:** the brass key, the vellum and rubric, and Oak as a wood palette (brand-lead, after the owner's note). The long o belongs to lr-letter.

## Source

All of it is TypeScript in `src/`. It runs with `NM` pointing at a node_modules holding `playwright-core`, `opentype.js` and the `@fontsource` packages (Instrument Sans, Red Hat Text). Nothing in it names a machine path.

- `marks.ts`: the palette, the mark `stand()`, the tile and contrast;
- `type.ts`: glyph outlines from open fonts;
- `word.ts`: the drawn wordmark;
- `apps.ts`: the hero, app header, README, tabs and favicon;
- `b02-light.ts`, `b03-mark.ts`, `b04-apps.ts`: the boards;
- `sheet1.ts`: round 1's sheet;
- `shot.ts`: renders through `$PROGRAM_BROWSER` with a screencast frame. It scales by zoom, because frames come at CSS pixels.

To build a board:

    export NM=$TMPDIR/tools/node_modules
    node src/b03-mark.ts > $TMPDIR/b3.html && node src/shot.ts $TMPDIR/b3.html $TMPDIR/b3.png 1800 1660 2
    magick $TMPDIR/b3.png -quality 84 boards/03-mark.webp
