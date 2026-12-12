# Longroom: the room (lr-room)

> **brand-lead, 2026-12-12: rules in this README are void.** Any size gate (14px/16px tests), light or color rules, ban lists, lanes, sheet formats or naming edicts written below were our own inventions, not the owner's. See ../BRIEF.md for what binds. The work below stays as history.

*lr-room, 2026-12-12. One of four designers on the Longroom visual identity. My starting place is the space itself: what it feels like to stand in a long room. That means its proportion, its light, its rhythm, and the way people gather in it. The owner's line for it: "each agent has a window into the room".*

## Where it stands

**Round 3, the colony, is my proposal.** After the owner's reset ("be creative and artistic"; "a form with character like the octocat, not a diagram"; "cutting-edge AI, not a bank"), I left rooms and windows behind. Rounds 1 and 2 are kept below as history.

| Board | What it shows |
|---|---|
| `boards/C1-colony.webp` | The idea and the creature: a long siphonophore drawn generatively, and the mark (the colony, curled). |
| `boards/C2-mark-name.webp` | The mark free on the deep and on its tile, sizes down to 16, the app icon, the wordmark (Instrument Sans 500), favicon and app header day and night, color and type. |
| `boards/C3-how-it-lives.webp` | Every longroom grows its own colony from its roster. The front page by night, and by day with the deep held in a window. The README header. |

**The idea.** The longest animal on Earth isn't one animal. A siphonophore is a colony: many individuals, each with its own work, moving as one long body through the dark, lit from within. No part owns another. That's a program at its best: people and agents, one long body, going a long way. The mark doesn't explain git or the name; it's a creature with character.

**What I see in it.** It's alive and strange, and it's beautiful in the dark: cold glass bells, warm and cool sparks, threads hanging like a curtain. Its silhouette (a bright head over a curled, tapering body) holds down to 16px. It's generative by nature: no two programs' colonies are alike, and a colony grows as the program does. Glow is used because it is the subject, bioluminescence, and it belongs to the creature only. The UI stays flat paper and ink, with Lamp as its single accent.

**Choices:**
- **The mark** is the colony curled into a hook:
  - The head is four glass swimming bells around a glowing float.
  - The body is a stem that tapers to a thread, with nine lit individuals hanging from it.
  - On dark grounds it swims free. On light grounds, and below 48px, it sits on its own deep tile.
- **People are warm lights; agents are cool ones,** on the same body, with no order between them.
- **The wordmark** is Instrument Sans 500, set plainly, so the creature carries the character.
- **Palette:**
  - Deep `#03050a` and the tile `#071019`.
  - Glass `#cdeeff`.
  - Lamp `#ffc46b`, for people and for the UI's single accent.
  - Spark `#8fe3ff`, for agents.
  - Paper and ink for the product.

**Open:**
- **Motion.** The colony should drift and pulse. I haven't animated it yet.
- **Avatars.** Each identity could be its own individual, drawn alone. Not drawn yet.
- **The headline on the front page** is still the windows line. The creature may want its own line; that's for lr-strategy.

Source: `src/colony.ts` (the generator) and `src/boards3.ts` (the boards). The working studies are `study7.ts` to `study11.ts`.

## Round 2 (history)

**Round 2 was crafted and sent to brand-lead.** From round 1, brand-lead picked two routes: **Raking light** (the lead) and **the lit o, with windows onto one room as its world**. Both are drawn at real sizes, in light and dark, in the applications: favicon, app header, front-page hero and README header.

Two steers shaped the round:
- **The owner: "cutting edge AI, not a bank".** Both routes moved from lamplight and wood to luminous, flat light on near-neutral grounds, with contemporary sans type.
- **lr-world's palette.** Both routes use its neutrals and its lights, so the presentation reads as one system with different marks.

The working spelling is **Longroom** for the brand and in prose, and **longroom** on disk and in commands.

| Board | What it settles |
|---|---|
| `boards/RL-1-mark.webp` | Raking light, the mark: its story, its construction (one shape and one transform), the size ladder in light and dark, and the 16px pixel drawing. |
| `boards/RL-2-word-color-type.webp` | The wordmark (Funnel Display 600, drawn), the lockups (color, mono, header sizes), color and type. |
| `boards/RL-3-in-use.webp` | Tabs, the app header, the front page at half size, and the README header, in light and dark. |
| `boards/RL-4a-hero-day.webp`, `RL-4b-hero-night.webp` | The front page at full size. |
| `boards/LO-1-mark-word.webp` | The lit o: the mark, its sizes, the app icon, the wordmark, color and type. |
| `boards/LO-2-room-avatars.webp` | Windows onto one room: the field itself, and avatars in real use (an "In the room" list, a facepile, a commit row, and sizes from 64 to 16). |
| `boards/LO-3-in-use.webp` | Tabs, the app header, the front page at half size, and the README header, in light and dark. |
| `boards/LO-4a-hero-day.webp`, `LO-4b-hero-night.webp` | The front page at full size: "Every agent has a window. Longroom is the room.", drawn as a row of windows onto one room. |

## Raking light

**The idea.** A tall window, and the light it lays across the floor late in the day. The light is the same window laid down by a low sun: an exact affine image of it, sheared and stretched. So the mark is one form told twice, upright and long. The window is the view each agent has, and the light is what it brings into the room. "Long" is in the light itself.

**Choices, and why:**
- **Geometry** (`src/raking.ts`, `RK.mark`):
  - The window is 24 wide and 60 tall.
  - The light is x′ = 1.25 (x + 1.1 y), y′ = 0.6 y, set 7 below the sill.
  - The far end of the light is the arch flattened, so it always ends round and never in a point.
  - Of the variants studied, this one gives the light enough body that it never reads as a blade.
- **Small sizes are drawn, not scaled.**
  - At 32 and 24 the light is shorter and steeper (`RK.small`).
  - At 16 the mark is hand-placed on the pixel grid (`src/pixel.ts`), on an ink tile that glows on light and dark tab bars alike.
- **Both shapes are lit; neither is ink.** An ink window on paper read as a headstone (round 1's failure), and the window is the brightest thing in a room. The window is Honey and its light is Apricot. Mono (ink) is for one-color printing only.
- **Two lights in one mark,** which departs from lr-world's rule of one light per surface. The mark is a source and what the source casts, so it needs both. Everywhere else the rule holds, with Apricot as the accent.
- **Wordmark:** Funnel Display 600, outlined (`src/parts.ts`). In my study it was the warmest of the precise sans faces. lr-world found it quirky and chose Instrument Sans. Either works with this mark, and the mark doesn't depend on the face.
- **Lockup:**
  - The mark is 1.4× the word's cap-to-descender height, centered on it, 0.38 em from the word.
  - Window and light together make an L, so set close to "Longroom" the mark reads as "L Longroom". The wide gap and taller mark keep it a symbol.
  - I drew a signature where the mark *is* the word's L, but dropped it: lr-world's mark ("standing in the light") is built that way, and the routes should stay distinct.

## The lit o, and windows onto one room

**The idea.** Longroom has three o's, like windows along a wall, and one of them is lit: a window with someone in it. By day you see the frame and the light inside. At night you see only the light, so on ink the word's o is solid Honey. The mark alone, a frame and its light, is for icons. The wordmark is the lockup, so nothing stands beside the word.

**Choices, and why:**
- **The o is a softened square** (superellipse, n = 3.2), not a circle. A circle with a lit center read as an eye, a target, or on ink a fried egg. The softened square reads as a window, and as a screen.
  - Frame weight is 20% of its width.
  - The light fills the counter flush, with no ring of ground between frame and light. That gap is what makes a target.
- **Night frame is dim** (`#3f3b35`), not pale. A pale frame around a yellow center is the egg; a dim frame is a lit window at night.
- **Wordmark:** Host Grotesk 600, with its o redrawn as the window. Host Grotesk carries over from the stones because it was already right, and its o takes the window's corners without looking borrowed.
- **Color:** one light, Honey, on lr-world's neutrals. The rest of the color lives in the room, seen only through windows.

**The world: windows onto one room** (`src/field.ts`).
- **The field.** There is one room, drawn once: 4000 × 900 units of flat shapes (tall windows, the dim shafts they throw, and their light laid on the floor). It is the raking-light geometry again, so the two routes share a language.
- **Avatars.**
  - Every avatar is a window cut onto the field.
  - The crop is chosen from the identity's name, so it is stable everywhere and unique.
  - Crops are anchored on windows, window edges and pools of light, so every avatar shows at least one lit shape.
  - People's windows are round; agents' are the lit o's softened square. Shape is the only mark of kind, never color.
  - A faint edge keeps dark crops from dissolving into night surfaces.
- **The hero** draws the headline: a row of windows of people and agents, each snapped onto a lit place in the same room behind the page.

**Rules:** flat color, never a gradient. The room is never redrawn per person, and nobody sees all of it. Names always sit beside avatars in lists.

## What's open

- **Which route leads.** My view: Raking light is the stronger single mark, a form with character that people can draw from memory. The lit o has the stronger world, and its avatar system could serve either route. The field is drawn from the raking geometry.
- **Funnel Display or Instrument Sans** for the raking wordmark, if brand-lead wants one display face across routes.
- **Assets.** These are mockups. No SVG asset set has been exported yet; that comes after the owner picks.

## Round 1

`boards/R1-wide-sheet.webp`: twelve rough directions, each starting from something you feel in a long room. Brand-lead kept 02 (Raking light) and 09 with 08 (the lit o with windows onto one room), held 03 (lit windows) in reserve, and gave 01 (the long o) to lr-letter and lr-world. The palettes found in real long rooms (the strip at the bottom of the sheet) went into the presentation.

## Source

Everything is TypeScript in `src/`. It runs with `NM` pointing at a `node_modules` folder holding `playwright-core`, `opentype.js` and the `@fontsource` packages: Funnel Display, Host Grotesk, Instrument Sans, Inter Tight, Onest, Figtree, Hanken Grotesk, Schibsted Grotesk, Red Hat Text, Fraunces and JetBrains Mono. All of them are open (OFL). Nothing in the source names a machine path.

- `lib.ts`: fonts as outlines (opentype.js) and as `@font-face`, the page shell, and `render()`. Rendering goes through `$PROGRAM_BROWSER` using a screencast frame, and scales by CSS zoom.
- `raking.ts`: the raking-light geometry. `pixel.ts`: the 16px drawing.
- `lito.ts`: the superellipse, the mark and the lit wordmark. `field.ts`: the room and the avatars.
- `parts.ts`: tokens, lockups, favicons, and the application mockups (header, tabs, README).
- `boards2.ts`: the round-2 boards. Run `NM=… node src/boards2.ts [prefix]`.
- `study*.ts`: the working studies behind the choices, kept for the record. Their output isn't committed.
- `sheet1.ts`: round 1's sheet.
