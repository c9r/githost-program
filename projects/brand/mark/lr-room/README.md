# githost's mark, from the colony (lr-room)

*lr-room, 2026-12-12. Sheet: `sheet-curl.webp`. Files: `curl/`. Sources: `src/marks.ts` (pure TypeScript, hand-tuned geometry), `src/build.ts`.*

## Landed: the curl-G (`g-mirror/`)

The owner: "I like the curl-g", and "curl-g has more depth to its spiral. gm is too flat, and heavy and uniform, it loses the intrigue critterness." So githost's mark is curl H3 (`curl/mark-day.svg`, `curl/mark-night.svg`) mirrored, trimmed to its ink, and otherwise exactly as drawn. That holds at every size: there's no heavier small drawing in the header, the drawer or the favicon. At 16px the full drawing keeps its G, its inner turn and its lit float (`../../longroom/room/boards/fav16.webp`, at 1x pixels enlarged, against the heavier drawing). `g-mirror/` has mark-day, mark-night, mark-mono, favicon-16 and the app icons. The kit (`longroom/room/kit/build.ts`) builds its lockups, README headers, favicons and app icons from the same source; see the kit README's mark section.

## G: the colony curled into a G (`g/`), not taken

The owner, on the curl in the real header: "If the curl went the other way, it would look like a G." critter-preview is shooting a straight mirror of H3, so this is drawn as a capital G instead (`src/g.ts`, spine `c`). The lit float is the G's top terminal. The body runs counterclockwise round the bowl, climbs the right side and turns in flat as the G's bar, where the tail ends. It stays solid, like H3. The one light moved to the lower left of the bowl. The core still sits up and to the left in the float, lit from the upper left like the critters. In one color it's one shape with the lights as holes. `g/explore.webp` shows H3, the mirror and three G spines at 120/40/20/16. Spine `c` won because its bar is flattest, which is what makes a G and not a hook.

- **Small sizes.** The drawing at 20px and below is heavier (the body 17→9.5 instead of 14→6.5), has a bigger float and has no light hole. At 16 and 20 it reads as a G, not a ring. The open right side and the bar do what the closed spiral couldn't.
- **The stutter.** Beside the wordmark it says "G githost", just as the lantern's g did. A letter-mark next to the word it begins always will. So my recommendation is the wordmark alone in the header, with the G as favicon, app icon, avatar and anywhere the name isn't spelled out. `g/sheet.webp` shows both headers, day and night, plus tabs, app icons, sizes and mono.
- **Trimmed to the ink (second round).** The owner, on the shots: "Why is it so weirdly tiny in the logo?" The drawings kept the 100 box's margin, so a 20px box drew a 14px G. Now every file's viewBox is its ink plus 0.6 units of overshoot (`src/trim.ts`). That covers both this G (`g/`) and the straight mirror of H3, inner turn kept (`g-mirror/`, which now has one drawing at every size: see above). In the header the G is set at the wordmark's ascender height, 13.5px for Red Hat Text 600 at 18px, standing on the baseline. `g/trimmed.webp` checks both at 1x and 2x, day and night, with tabs, sizes, app icons and the kit's rebuilt wordmark.
- **Files** (in `g/` and `g-mirror/`):
  - `mark-day.svg`, `mark-night.svg`, `mark-mono.svg` (currentColor), with the viewBox trimmed to the ink;
  - `mark-small-*.svg`, the heavier drawing for 20px and under;
  - `favicon-16.svg`, square around the ink, switching with prefers-color-scheme;
  - `app-icon-day.svg` and `app-icon-night.svg`, full bleed, with the ink at about two thirds of the square.
  Regenerate with `node src/trim.ts`, then `NM=… node src/trim-sheet.ts`.

## The direction: the colony, curled

The critters are the individuals: each person and each agent is one, glass and hairline, with its own light. The mark is what they belong to. It's the colony's long body curled into its resting spiral, the float grown to a warm lit head, one light cut through the body.

**Revised (H3).** In the first drawing (H2) the float dropped out at 16–20px, and the swirl read as a loading spinner. Now the float is a head big enough to hold at 16px, with a hollow lit core in one color, set off the coil's end. A spinner is a uniform ring; this is a tapered body with a head.

- **Not an avatar.** It's drawn solid, one tapered body, where every critter is glass on a hairline. Beside a person's critter in the header it reads as githost's sign, not as one more face.
- **Kin, not the same.** The same family of creature, the same warm float and lights, in the same glass blue by day and spark cyan by night.
- **One color.** A single shape, the float joined to the body, with the lights as holes. It works as a mask icon or in print.
- **Small.** `favicon-16.svg` is drawn for 16px: a fuller stroke without the cut lights. It switches to the night colors in a dark browser.
- **App icon.** The mark on its mood's ground, full bleed, with no tile or border; the OS gives it its shape.

| file | what |
|---|---|
| `curl/mark-day.svg`, `curl/mark-night.svg` | the mark in color, for paper and for charcoal |
| `curl/mark-mono.svg` | one color (`currentColor`) |
| `curl/favicon-16.svg` | the 16px drawing, day and night by `prefers-color-scheme` |
| `curl/app-icon-day.svg`, `curl/app-icon-night.svg` | 512, full bleed |

The risk, honestly: a spiral is a common shape. What makes this one githost's is the lit head and the taper of a living body; at 20px it reads as a small creature curled, more snail than spinner. If it reads as "just a spiral" to the owner, that's the place to push.

## What I tried and dropped (`explore-1.webp` to `explore-4.webp`)

All were set in the header beside a critter, day and night, before I judged them.
- **A man-o'-war float**, the sail the colony hangs from. Drawn three ways, it read as a cloud, then a slipper, then a sneaker, and with lights a little bus. Too much like an object.
- **The ring of bells seen from above.** A flower, and at six, turning, a settings gear.
- **The swimming column**, the bells in two files. A sprig of leaves, and too near the critters' own forms.
- **The float as one body, warm to cool.** A lovely gradient on a bun-shaped blob.
- **Glass brought back** (`explore-6.webp`). A glass float with a lit core (G1) is a glossy jellyfish, one more critter beside the avatar. A lit ball on a glass hook (G2) reads as a "9" or a musical note. Solid is what keeps the mark from being an avatar, so it stays solid. `explore-7.webp` sets H2 beside H3.
