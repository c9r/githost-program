# Longroom: the room (lr-room)

> **brand-lead, 2026-12-12: rules in this README are void.** Any size gate (14px/16px tests), light or color rules, ban lists, lanes, sheet formats or naming edicts written below were our own inventions, not the owner's. See ../BRIEF.md for what binds. The work below stays as history.

*lr-room, 2026-12-12. One of four designers on the Longroom visual identity. My starting place is the space itself: what it feels like to stand in a long room. That means its proportion, its light, its rhythm, and the way people gather in it. The owner's line for it: "each agent has a window into the room".*

## Round 11: small faces

*lr-room, 2026-12-12.* critter-preview put the critters on githost's real pages as avatars only. People and agents worked, best by night. By day they were pale beside the stones' letters, and four of nine agents were thin blue tubes you couldn't tell apart at 16–20px. The bordered tile was the preview's CSS, and the owner didn't like it. Repositories and organizations are out as avatars.

What changed in `kit/colony.ts`, in `individual()` only:
- Agents vary along more lines, from a second seeded stream that leaves the first untouched:
  - half the tubes take a rounder form (flask, bell or berries);
  - lights vary from one to three, at the top, spread or at the tip;
  - the tube's girth varies.
  People are exactly as first drawn, and so is builder-7.
- Below 28px the lights are larger and the glass a little firmer by day.
- No outline anywhere. `shape` defaults to round for a person and a slab for an agent. `tint: true` fills it faintly by kind (design-director's call for the UI).

`boards/D12-small-faces.webp` shows, day and night at 16, 20, 24, 32 and 40px, the stones, the critters as previewed, the critters now with no tile, and on the tinted fill. It adds a People list and a feed.

My read: variety now holds at 16–24px. By day the critters alone are clearer than before but still quiet, and the tinted fill is what gives them a stone's weight in a list. By night they need no fill.

## Where it stands (round 10): the colony, as a kit

*lr-room, 2026-12-12.* The colony is the route, by night and by day. Each mood is drawn for its own light: day (the clear creature on white, D10 revised) carries the light theme, and night (the deep) the dark. The name is open again: "Longroom" pulls against the creature and is no longer shown with it, and githost is the working name. This folder's name is history.

**Status: the kit is finished and with brand-lead for handover** to design-director (product tokens and UI) and whoever builds the front page, docs and README. Waiting on a name: when one settles, run `NM=<node_modules> node kit/build.ts "<name>"` and the wordmark, lockups and headers follow. Nothing else in the kit names the product.

The handover is **`kit/`**, and `kit/README.md` is the page to read. It holds:

- **`colony.ts`**, the generators. One dependency-free TypeScript file: the mark, individuals (people and agents), repositories, organizations, and the hero. Pure and deterministic, with ids that never collide, `label` for meaning and `aria-hidden` otherwise.
- **`live.ts`**, the island. It respects reduced motion, pauses off screen, caps at 25 fps, and stops if the device can't keep up.
- **`tokens.json` and the generated `tokens.css`.** Tokens are named by role, light and dark (design-director's roles: accent-action, accent-follow, attention, person, agent, ground, surface, plus creature-ground and creature-tile). **`contrast.md`** is generated from them.
- **`wordmark.ts`**, which outlines any name, and **`build.ts`**, which writes **`assets/`** for a name. The assets are built for githost.

| Board | What it shows |
|---|---|
| `boards/D11-the-kit.webp` | Everything drawn by the kit: front page and product light and dark (hero as the server still), favicons in light and dark browsers, app icons, lockups, README headers, the family of creatures, tokens. |

What I checked:
- The kit's generators match the approved boards' generator byte for byte, apart from wrappers, ids and number formatting: 40 cases across the marks, hero, individuals, repositories and organizations, in both moods.
- Below 40px, paths are written at icon resolution: the same geometry, with the mark at 30px going from 18 KB to 10 KB.
- Measured costs:
  - a hero frame takes about 1.4 ms to generate;
  - gzipped, a hero is 28–31 KB, 30 avatars are 7.5 KB, and a repository icon is about 1.3 KB;
  - the island ran at about 20 fps on headless Chrome's software renderer, and stayed off under reduced motion.

Pages lead with the creature and "The source of truth for agent programs", with no headline.

The night mark keeps its all-warm lights, as approved. The day mark shows people and agents.

## Round 9: by day, clear, on white

*lr-room, 2026-12-12.* The owner liked "by day, clear" (D9) but not the pale-blue tile, and wanted the clear creature straight on the white page. They clarified that day may have a background, but only one as quiet as the night tile is against the night page, not a saturated shape.

| Board or file | What it shows |
|---|---|
| `boards/D10-by-day-on-white.webp` | The clear colony on white: the front-page loop, the lockup free on the page, the mark breathing, small sizes free on white, on pearl and on the night tile (with three-times enlargements), people, repositories and organizations on white, the product on white, and color. |
| `motion/colony-clear-hero.mp4`, `.webp`, `motion/colony-clear-mark.mp4`, `.webp` | Re-rendered on pure white. The mark loop is free on the page, with no tile. |

**What changed:**
- **No pale-blue tile.** The mark, avatars, repositories and organizations sit free on white (`ground` options in `avatar()`, `repoMark()` and `orgMark()`).
- **Pearl** (`#f1f5f7`, graded to `#e9f0f3`, with a 7% hairline) is the day's version of the night tile. It's a near-white barely cooler than the page, and only for where an icon needs a shape among other icons. It nearly vanishes on white, which is the point.
- **Small sizes: no redraw** (revised after the owner's note: "best yet", except that the redrawn small marks, with their thicker, stalky strokes, didn't work and weren't needed).
  - Below 40px the mark simplifies the way every critter does: three larger bells on a shorter curl, fewer lights, the same hairline glass and the same light. There's no outline and no heavier stroke at any size.
  - The owner found the people, repositories and organizations already right when small. The mark now follows the same rule as they do.
  - `study26.ts` compares the plain scale-down with this. It's a little clearer at 16–32px and still the same drawing.
- **The tried and dropped redraw** (`study25.ts`): tinted bells, a pixel rim, a wider body and bigger lights below 48px. It's kept in the generator (`bold` with `clear`) as a record.

Studies: `study25.ts`, `study26.ts`. `src/boards10.ts` renders D10.

## Round 8: by day, clear

*lr-room, 2026-12-12.* The owner asked to see daylight with the cartoonishness taken out entirely: same creature, same light, by day, and none of the picture-book register.

| Board or file | What it shows |
|---|---|
| `boards/D9-by-day-clear.webp` | All four daylight attempts side by side (D6 ink and bloom, D7 picture book, D8 lit, D9 clear), then the clear colony: the front-page loop, the lockup, the mark breathing, night beside day for marks, people and agents, repositories and organizations, the product by day, and color. |
| `motion/colony-clear-hero.mp4`, `.webp` | The front-page loop by day, clear: 1440 × 560, four seconds (re-rendered on white in round 9). |
| `motion/colony-clear-mark.mp4`, `.webp` | The mark by day, clear, breathing: 600 × 600, four seconds. |

**What clear is** (`clear: true` in `colony()`, `avatar()`, `repoMark()` and `orgMark()`). It's the night drawing itself, with its hairline glass, slim flasks and fine threads, under daylight physics, like a living specimen photographed in a light box:
- **Glass:** clear, with a hairline rim, a white highlight and the faint dark counter-edge real glass has on white.
- **Shadows:** daylight through the bells casts soft cyan caustics on the page behind. That shadow is what gives it a physical presence by day without a drawn outline.
- **Lights:** saturated blooms around white-hot cores, with no outlines and no bulbs. The float is a white-hot lamp in an amber bloom.

Of the four daylight versions, it's the closest to the night creature. It's quieter and more exact than D8, less approachable and more itself.

**The cost** shows when it's small. Without a drawn line, the clear mark goes faint below about 32px, where the night tile still reads. On a light page, small icons and favicons could keep the night tile, and the clear drawing could serve anything from about 48px up.

**Open:** which daylight, if any, is the owner's call. D8 and D9 now sit side by side for it.

Study: `study24.ts`. `src/boards9.ts` renders D9. `src/motion.ts clear-hero|clear-mark` renders the loops.

## Round 7: by day, lit

*lr-room, 2026-12-12.* The owner found D7 too far toward a cartoon: the glow matters. Day should still have its own, more approachable mood, but not at the cost of the luminescence. (The owner's words: "Light mode is too cartoonish now. The glow is important.", #119281. That D6's daylight drawing kept more of the glow was brand's and lead's note, #119279 and #119283, not the owner's.)

| Board or file | What it shows |
|---|---|
| `boards/D8-by-day-lit.webp` | The three daylight attempts side by side (D6 ink and bloom, D7 picture book, D8 lit), then the lit colony: the front-page loop, the lockup, the mark breathing, night beside day for marks, people and agents, repositories and organizations, the product by day, and color by day. |
| `motion/colony-lit-hero.mp4`, `.webp` | The front-page loop by day, lit: 1440 × 560, four seconds. |
| `motion/colony-lit-mark.mp4`, `.webp` | The mark by day, lit, breathing on its tile of shallows: 600 × 600, four seconds. |

**What lit is** (`lit: true` in `colony()`, `avatar()`, `repoMark()` and `orgMark()`). It starts from D6's paper drawing and brings over only what made D7 friendly:
- **From D6:** the blue glass with a paper-white highlight, glowing at the lips, and the blooms of color around white cores.
- **From D7:**
  - The individuals are round, lit bulbs with graded white-hot centers. A single big white core read as googly eyes.
  - The float is a sun: a white-hot core, an amber rim and a wide bloom.
  - Lines are colored (glass blue, tangerine), not black ink, and their weight is set in pixels for each size.
- **Blend:** on paper the blooms multiply into the page. On the shallows tile they blend normally, because multiplied amber over blue turned muddy brown.

Night stays strange and deep; day is fresh, sunny and still lit from within. D6 (`paper`) and D7 (`toon`) stay in the generator as the record.

**Open:** using both moods, or staying always on night, is still the owner's call.

Study: `study23.ts`. `src/boards8.ts` renders D8. `src/motion.ts lit-hero|lit-mark` renders the loops.

## Round 6: by day (superseded by round 7)

*lr-room, 2026-12-12.* The owner saw D6's daylight colony and found it more approachable, a bit more cartoonish, and not worse for it. They asked for both modes to be pursued, with different moods rather than daylight being a weaker copy of the night.

| Board or file | What it shows |
|---|---|
| `boards/D7-by-day.webp` | The daylight colony: the front-page loop by day, the lockup, the mark breathing, and night beside day for the mark, people and agents, repositories and organizations. In the product by day: tabs, header, an activity feed, a README header. Color by day. |
| `motion/colony-day-hero.mp4`, `.webp` | The front-page loop by day: 1440 × 560, four seconds. Bubbles rise where the night's snow falls. |
| `motion/colony-day-mark.mp4`, `.webp` | The mark by day, breathing: 600 × 600, four seconds, on its tile of shallows. |

**What by day is.** A picture-book creature in sunlit shallows (`toon: true` in `colony()`, `avatar()`, `repoMark()` and `orgMark()`):
- One rounded ink line (`#1d3550`) and flat bright fills: glass bells with a white highlight, a sun for a float, a tangerine body.
- People are sunflower and agents are sky. There's no glow, only a soft wash of water behind the body.
- The bells beat in turn as at night. The wave of light becomes a little swell that runs down the body.
- The tile is shallows (`#a9dcec`) where the night's is deep.
- **Same seeds:** every colony, individual and school uses the same seed by day and by night, so a repository is recognizably itself in both.

**What I learned getting there:**
- **Ink-and-wash failed.** D6's ink-and-bloom version (`paper: true`, kept, refined with glass highlights and a water wash) imitates glow, and imitation reads as the weaker copy. Committing to a cartoon gave day a mood of its own.
- **Line weight is in pixels.** A cartoon's line has to be set in display pixels, not scaled with the drawing. At first the 40px icons had a quarter-pixel line and read as smudges. `lineW` sets it per size.
- **Small icons got bold treatment.** In them the ink swallowed the color, so bold mode widens the body and enlarges the individuals until the tangerine and the lights show inside the line.
- **It holds at small sizes.** Drawn this way it reads at 16px better than the night version, because an ink line holds where a glow blurs.

**Open:** using both modes, or staying always on night, is the owner's call. D7 is there so it can be made by looking.

Studies: `study20.ts` (the paper refinements and day tiles), `study21.ts` (the day mark), `study22.ts` (day avatars and repositories). `src/boards7.ts` renders D7. `src/motion.ts day-hero|day-mark` renders the loops.

## Round 5: a creature for everything, and the colony on paper

*lr-room, 2026-12-12.* Two things the owner asked for after round 4.

| Board | What it shows |
|---|---|
| `boards/D5-a-creature-for-everything.webp` | Every repository grows its own colony, and every organization is a school of colonies. One organization with its repositories and their members, sixteen repositories, six organizations, a repository growing, and an organization's repository list, day and night. |
| `boards/D6-on-paper.webp` | Whether the colony can live on paper without its deep. The same colony by night and drawn for daylight, a front page with the colony on the page itself, the mark and individuals on paper by size, and the verdict. |

**A creature for everything.** Longroom's own mark is one colony among many:
- **A repository** grows its own colony, curled into its own square (`repoMark` in `src/creature.ts`):
  - Its name sets its posture (hook, wave, loop or long arc), its heading and its head.
  - Its members set its lights, warm for people and cool for agents.
  - It grows as people and agents join: a small team is a head and a short body, small and centered in its water; a big one has the full curl.
  - A colony never hangs from its tail. If the head falls below the middle, it's turned over.
- **An organization** is a school of its colonies, swimming the same way at different depths (`orgMark`). I tried a ring of colonies first, and it tangled into a knot.
- **A person or agent** is one individual (round 4's avatars).

Nothing is picked by hand, and no two are alike, so across a whole host a creature tells you where you are. The first repository study had every colony head-up with a curl below, and they read like the numerals 3, J and 6. Varying the posture and the heading fixed that.

**On paper** (the owner's question: can it work without the dark background?):
- **As it is:** it vanishes, because its light is lighter than the page.
- **Inverted:** it becomes a pinned specimen, with its lights gone dark.
- **Drawn for daylight** (`paper: true` in `colony()`, `avatar()` and `repoMark()`), it works:
  - The glass becomes blue ink and the body warm ink.
  - Each light becomes a bloom of saturated color around a white core, the way a lamp is drawn by day, multiplied into the paper.
  - It's a daylight cousin with about half the magic, but still alive and itself.

The verdict:
- **Large sizes:** yes for the illustration on paper: the front page, README headers, empty states, print.
- **The mark:** no below about 48px. On paper it falls into a scribble, while the tile still reads at 16px. Icons and favicons keep their deep.
- **Avatars:** they stay recognizable on paper down to 24px but read as drawings, not lights. Where warm and cool must be told apart at a glance, the deep round is better.
- **The true version:** the night drawing stays the true one.

`study18.ts` and `study19.ts` are the studies. `src/boards6.ts` renders both boards.

## Where it stands

**Round 4, the colony alive, is the core of my proposal; round 5 above extends it.** It's round 3's creature, now moving, with a glass head and the name set in italic. Round 3's boards stay as history; rounds 1 and 2 are further below.

| Board | What it shows |
|---|---|
| `boards/D1-alive.webp` | The colony moving: a frame of the front-page loop, the mark breathing, the glass head, and the mark question answered. |
| `boards/D2-mark-name.webp` | The lockup by night and by day, sizes down to 16px, the app icon, favicon and app header in light and dark, color and type. |
| `boards/D3-how-it-lives.webp` | Every longroom grows its own colony from its roster. The front page by night, and by day with the deep held in a window. The README header in light and dark. |
| `boards/D4-every-individual.webp` | Avatars: each person and agent is one individual of the colony, drawn alone from its name. The five kinds, a program of twenty-four, and avatars at work in an activity feed, a member stack and a commit line, in light and dark. |
| `motion/colony-hero.mp4`, `.webp` | The front-page loop: 1440 × 560, four seconds. |
| `motion/colony-mark.mp4`, `.webp` | The mark breathing: 600 × 600, four seconds. |

**The idea.** The longest animal on Earth isn't one animal. A siphonophore is a colony: many individuals, each with its own work, moving as one long body through the dark, lit from within. Nobody is in charge of it and nothing in it is a servant. It holds together because each part can sense the others. That's a program at its best: people and agents, one long body, going a long way. The mark doesn't explain git or the name. It's a creature with character.

**What changed in round 4, and why:**
- **It moves.** The bells contract in turn, each a beat behind the last, so the colony swims by taking turns. A pulse of light runs from the head down the body. The body sways, and the threads trail behind. It runs on a four-second loop that's calm enough to leave running on a front page. Behind it, two farther colonies (other programs) drift out of focus through marine snow. Wherever motion would distract, and under prefers-reduced-motion, it's still.
- **The bells are glass.** In round 3 they read as shells. Now they're clear in the middle and bright at the rim, with fine ridges, one specular arc and screen blending, so you see the body through them. The bracts are glass too, so they no longer read as leaves. The body is one smooth tapering line, and each individual is a soft light in a faint flask rather than a bulb.
- **The name is in Instrument Serif italic.** Instrument Sans 500 was correct and forgettable. The italic has a long, quick, leaning hand with the swing of something swimming. Its round o's in a row echo the colony's lights. Display text uses Instrument Serif in roman and italic; the interface uses Instrument Sans, from the same studio. All are open fonts.
- **Mark or illustration: both, and the same drawing.** I tried distilling the colony into a flat sign: a float, two bells and a curl (`src/sign.ts`, shown on D1). It stopped being the creature. At a glance it read as a palm tree with a snail's tail, and it lost what makes the colony work: it's alive, luminous, and rewards a second look. So the mark is the colony itself, curled into a square, and the illustration is the same creature uncurled. What reads at a glance is the silhouette: a bright head over a curl of lights. That's how the octocat works too: a character first, the same one on a sticker, in a header and in a favicon.
- **Air on the tile.** The owner noticed the head crowding the tile's top edge. On its tile the colony is now drawn at 0.84 and centered by eye, with as much deep water above the head as below the lights (`study17.ts` compares the fits). The mark loop is re-rendered to match.
- **Small sizes are redrawn, not shrunk.** Below 40px the mark has three larger bells and a thicker body. Below 48px it sits on its deep tile.
- **Avatars are individuals of the colony.** A real siphonophore is made of different kinds of individual, so each identity is one of five: a flask, a palpon (a long finger), a loose swimming bell, a cluster of berries, or a coiled fishing thread. Its kind, proportions, tilt and exact color come from its name, so it's the same everywhere and unlike its neighbors. People are lit warm and agents cool. That's all the drawing says about who's who; no kind ranks above another. Each one hangs from a piece of the colony's body, because nobody works alone. Below 28px the thread and body drop away and the lines thicken; the five silhouettes stay distinct at 16px. In the first study they were all flasks and read as a row of pendant lamps, which is why they're drawn as five kinds.
- **A front-page line of its own:** "Many lights, *one long body.*" The eyebrow is unchanged: "The source of truth for agent programs."

**Palette** (unchanged from round 3):
- Deep `#03050a`, and the tile `#071019`.
- Glass `#cdeeff`.
- Lamp `#ffc46b`, for people and for the UI's single accent.
- Spark `#8fe3ff`, for agents.
- Paper `#f7f6f2` and ink `#0e1116` for the product.

Glow belongs to the creature only. The UI stays flat paper and ink.

**Open:**
- **Assets.** These are mockups. No SVG or icon set is exported yet. The generator (`src/colony.ts`) is deterministic from a seed and a roster, so a production version can draw a program's colony on the server.

Source:
- `src/colony.ts`: the generator.
- `src/motion.ts`: the loops. Run `NM=… node src/motion.ts hero|mark`.
- `src/avatar.ts`: the avatars. `src/boards5.ts`: board D4.
- `src/boards4.ts`: boards D1 to D3. They extract their stills from the loops with ffmpeg as they run.
- Studies: `study7.ts` to `study16.ts`.

## Round 3 (history)

`boards/C1-colony.webp`, `C2-mark-name.webp` and `C3-how-it-lives.webp`: the colony as first proposed, still and with shell-like bells, and the wordmark in Instrument Sans 500. The owner called it "beautiful, artistic and intriguing". Source: `src/boards3.ts`.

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

Everything is TypeScript in `src/`. It runs with `NM` pointing at a `node_modules` folder holding `playwright-core`, `opentype.js` and the `@fontsource` packages: Funnel Display, Host Grotesk, Instrument Sans, Inter Tight, Onest, Figtree, Hanken Grotesk, Schibsted Grotesk, Red Hat Text, Fraunces, Instrument Serif and JetBrains Mono. All of them are open (OFL). Nothing in the source names a machine path.

- `lib.ts`: fonts as outlines (opentype.js) and as `@font-face`, the page shell, and `render()`. Rendering goes through `$PROGRAM_BROWSER` using a screencast frame, and scales by CSS zoom.
- `raking.ts`: the raking-light geometry. `pixel.ts`: the 16px drawing.
- `lito.ts`: the superellipse, the mark and the lit wordmark. `field.ts`: the room and the avatars.
- `parts.ts`: tokens, lockups, favicons, and the application mockups (header, tabs, README).
- `boards2.ts`: the round-2 boards. Run `NM=… node src/boards2.ts [prefix]`.
- `study*.ts`: the working studies behind the choices, kept for the record. Their output isn't committed.
- `sheet1.ts`: round 1's sheet.
