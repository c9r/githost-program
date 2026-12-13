# Longroom × the stones

> **brand-lead, 2026-12-12: rules in this README are void.** Any size gate (14px/16px tests), light or color rules, ban lists, lanes, sheet formats or naming edicts written below were our own inventions, not the owner's. See ../BRIEF.md for what binds. The work below stays as history.

*lr-stones, 2026-12-12. One of four designers on the Longroom visual identity (brief: [../BRIEF.md](../BRIEF.md)). My starting place is what exists: the stones ([identity/symbol/final/](../../identity/symbol/final/)), which the owner chose and liked. The question I'm answering is what of them belongs in Longroom, kept, changed or left behind, and where continuity helps or holds Longroom back.*

## Stopped: the otter (round 3, final)

*lr-stones, 2026-12-12.* The owner found the otter boring next to the colony. Lead's reading was that it is well made but legible at a glance and done, whereas the colony is alive and rewards a second look. brand-lead stopped the otter here. This section records where it was left.

- **The illustrator's otter** (`src/otter2.ts`). It is one hand-drawn silhouette, not built from stones. The otter lies back in a shallow U, its head turned down to the stone on its chest under both paws, with a short thick tail. It has an open eye, or a closed one for sleep. `pair()` draws two otters asleep with their paws joined halfway.
- **Color.** The study put the drawing in brown, graphite, deep sea and ink. Lead thought the brown and cream read as a kids' app. Deep sea, a blue-black with green in it, with a bone face and an apricot stone, read as the least childish and became the coat (`DS`, `DS_FAR`).
- **Painted** (`src/painted.ts`). Sky and sea in gradients, streaks on the water, a reflection displaced by turbulence, rim light and a fur grain inside the silhouette, and a paper grain over everything.
  - `boards/P1-otter-drawn.webp` is the otter at sizes, with the pair and the colors.
  - `boards/P2-painted-front-page.webp` is the front page: by day, one otter; by night, the sleeping pair under a moon.
  - P3 (in use: lockup, header, README, icons) is written but never rendered: the renderer failed on it when the work stopped.
  - Known flaw in P2: the otter floats on the water, not in it. The submerged half isn't covered, so it reads as sitting on a shelf.
- **What it taught.** Better drawing didn't save it. A character that explains itself at a glance is finished at a glance. The owner's word for what landed instead was "intriguing", and that is the bar the otter never aimed at.

## The otter, first pass (round 3)

*After the owner's reset ("be creative and artistic… I want to see variety"; the octocat), brand-lead voided the earlier rules. The rounds below are kept as the record.*

**The mark is a sea otter, floating on its back and holding its stone.** Sea otters keep a favorite stone for life, tucked in a fold of skin under the arm. When they sleep they hold paws in a raft so that none of them drifts away. Drift is the readers' own word for what goes wrong on an agent program.

The owner's stones carry through as the thing the otter holds. Every part of the otter is drawn with the stones' construction: four nodes and one curve per quadrant. The body is a single crescent.

| Board | What it shows |
|---|---|
| [`boards/O1-otter.webp`](boards/O1-otter.webp) | The otter by day, by night and in one color; its construction from stones; the lockup; the app icon on three wallpapers; the colors. |
| [`boards/O2-raft-in-use.webp`](boards/O2-raft-in-use.webp) | The world, calm water. The front page by day and by night ("Nobody drifts."), the product header at 1×, the raft as a band, and the README header by day and by night. |

**What I see in it:**
- **Character.** The otter has warmth, and a story that's true rather than invented for the brand.
- **Not a bank.** No bank has an otter.
- **Never servitude.** The otters are peers, each with a stone of its own.
- **One coat everywhere.** The otter keeps the same colors on every ground, as a character does: coat `#5a4335`, face `#eadfce`, stone `#ef6a3c`. The world around it is paper and night, with the sea in sea-glass by day and deep teal by night.
- **The stone's orange is the only loud color.** In the product it marks the unread dot and the eyebrow rule.
- **The raft is the world.** It's the hero, the footers, empty states and loading, where the otters bob out of step.

**Still to do, if it's chosen:**
- A 16px drawing placed by hand (head, stone and feet).
- The bobbing animation.
- A pose of two otters holding paws.
- A second look at whether the wordmark wants a warmer face than Host Grotesk.

**Dropped this round:** a pierced, Hepworth-like stone. In flat color it reads as an eye or an egg, and even with a lit tunnel inside it reads as an egg yolk (`src/pierced.ts`, `src/study-p.ts`, `src/study-t.ts`).

**Light between (round 2)** stays as the floor: it's well made and I'd still stand behind it, but the otter has more character.

Code: `src/otter.ts` draws the otter, `src/raft.ts` holds its colors, the lockup, the water scenes and the raft, and `src/otterboards.ts` builds O1 and O2.

## Round 2: Light between



**Round 2 is done; brand-lead accepted it for lead.** Light between is the route. B1 goes in the appendix as the cost of continuity, and W1 is dropped. brand-lead curated the wide sheet (`boards/S1-wide.webp`, round 1, kept below):
- **05 Light between** is the lead.
- **02** became the continuity baseline, shown in today's clay rather than oak, after the owner's note ("cutting-edge AI, not a bank").
- **03** got one careful attempt.
- The rest were dropped.

| Board | What it settles |
|---|---|
| [`boards/L1-light-mark.webp`](boards/L1-light-mark.webp) | **Light between, the mark.** Day, night in the product, and the night hero pose; the construction; a size ladder from 160 to 16px, with the small drawing at 32px and below; the 16px pixel drawing; tabs; the app icon on three wallpapers. |
| [`boards/L2-light-color-type.webp`](boards/L2-light-color-type.webp) | **Color and type.** The color moves from the stone to the light. The palette is lr-world's (neutrals plus Apricot), with roles and measured contrast. The wordmark and lockups. |
| [`boards/L3-light-in-use.webp`](boards/L3-light-in-use.webp) | **In use.** The product header and tabs at 1×, the front-page hero day and night with the new eyebrow and headline, and the README header day and night. |
| [`boards/B1-stones-baseline.webp`](boards/B1-stones-baseline.webp) | **The baseline.** The stones as they are, named Longroom, in the same places, with where continuity helps and where it holds Longroom back. |
| [`boards/W1-stones-in-word.webp`](boards/W1-stones-in-word.webp) | **The stones in the word.** The careful attempt and its 14px test. Verdict: it reads, but it doesn't earn a place, so drop it. |

### Light between: the decisions and why

- **The mark** is the owner's two stones, the one that stands and the one that leans, with the same shapes. Both are now ink. The clay has left the stone and become the light in the gap between them: the brand's old measure, now each agent's window into the room.
  - Brand-book line: *nobody is the light; it's what's between us.*
  - The rule that follows: light only ever sits between two forms, never on its own.
- **The light's shape is constructed, not drawn** (`src/light.ts`). Each stone is grown by the same reach, and the light is where the two grown stones overlap, clipped to the pair's convex hull.
  - Without the clip, the light's tips poke past the stones and it reads as a flame or a candle. That was the failure in every early study.
  - With the clip, it is a hard-edged seam: widest where the stones are closest, tapering as they part.
  - The large mark uses gap 6 and reach 8. At 32px and below the small drawing takes over, with gap 10 and reach 14, so the light runs the length of the gap and stays about 2px wide at 20px.
- **The light is Apricot, from lr-world's palette** (`longroom/world/`). I first drew my own vermilion. lr-world then rebuilt the palette from light, and Apricot is "today's clay, turned from earth into light", which is this route's story exactly. So the route adopts lr-world's neutrals and Apricot, and the presentation reads as one system with different marks.
  - By day the light uses the mark tone `#e35a2a` (3.5:1). By night it uses the glow `#ff8a5c` (8.3:1).
  - It is never a gradient or a glow, and it is never text. If it ever has to be text, use `#a93612` (6.2:1).
- **The icon and favicon are the mark at night**: an ink tile, bone stones, and Apricot between them, with a hand-placed 16px drawing.
  - I tried an Apricot tile with ink stones. There the gap just opens onto orange and the idea is lost.
  - A dark tile also follows lr-world's rule that light at 16px is a solid on dark.
- **The day hero, at large size:** brand-lead asked whether a wider gap or a longer reach would stop the sliver between two black forms reading as a flame or a coffee bean. I tried gap/reach 7/11, 8/13, 8/16, 9/14 and 10/18. Each one turns the light into a third shape, a wedge or shard with straight cut edges, which is worse than the slim seam. So the day mark stays at 6/8 and the night hero leads.
- **Night is the signature.** In the hero pose the stones go dim on night and only the gap is lit. That is the image to remember, and the one to use for the night hero, the social card and launch moments.
- **Type: Host Grotesk 600, drawn** (with the stones' softened terminals) for the wordmark and display; Red Hat Text in the UI. These are the faces the product already uses. lr-world's Instrument Sans would also fit. If brand-lead wants one display face across routes, the wordmark can be redrawn from it with the same softening (`src/word.ts` takes any face).
- **Spelling:** Longroom for the brand and in prose; `longroom` on disk and in commands.

### Continuity: where it helps, where it holds Longroom back

- **It helps:**
  - The forms, the gap rule and the 16px drawing carry over nearly intact.
  - The owner keeps the stones they chose.
  - The avatar system (round stones for people, slabs for agents) and the settle motion still belong to this world.
- **It holds Longroom back, in the baseline:**
  - Nothing in the mark says Longroom. It was drawn for githost.
  - The i's stone tittle has nowhere to go, because Longroom has no i.
  - The clay is earthy, which reads closer to "bank" than to "now".
  - The new headline has nothing in the mark to point at.
- **Light between keeps the stones and fixes all four.** The mark now carries the "window", the warmth comes from light rather than earth, and the color system is shared with lr-world.
- **The cost is that the two stones are no longer two colors.** Their difference is carried by shape alone. At 20px and below that is subtle, though the light keeps them apart.

## Round 1: the wide sheet

![](boards/S1-wide.webp)

## Continuity: first read (round 1)

- **It helps:**
  - The owner already loves the stones, and the product already carries them (avatars, stone field, motion).
  - "Two unlike, side by side, with room between" still describes a longroom.
- **It holds Longroom back:**
  - Nothing in the Lean says long, room or record. It was drawn for githost, and under the new name it reads like a fallback.
  - Clay against Longroom's warmth (oak, the hall) is worth testing, not assuming.

## Files

- `src/lib.ts` holds the shared helpers and fonts. It reuses the stone geometry from `identity/symbol/final/src`; nothing is copied.
- `src/light.ts` builds the Light between construction: the gap, the reach and the hull clip.
- `src/word.ts` draws the wordmark from Host Grotesk outlines, using the stones' `soften.ts`, and the stone o's for 03.
- `src/kit.ts` holds the palettes, the marks, the lockups, the pixel favicons and the stone row (tried for the hero and dropped: the lit seams read as flames).
- `src/apps.ts` holds the applications (tabs, product header, hero, README). `src/ids.ts` describes each route as an identity.
- `src/boards.ts` builds L1–L3, B1 and W1. Run `node src/boards.ts [L1|…]`.
- `src/render.ts` renders a board at its full height: `node src/render.ts $TMPDIR/build/L1.html out.png`.
- `src/sheet1.ts` builds the wide sheet (round 1). The `src/study*.ts` scripts are the working studies, kept for the record.
- Convert to webp with `magick … -quality 86`. Set up the tools and open fonts (`@fontsource` Host Grotesk, Red Hat Text, Fraunces, Instrument Serif, Newsreader, Bricolage Grotesque, Young Serif, plus playwright-core and opentype.js) under `$TMPDIR/tools` as described in [../../tools/README.md](../../tools/README.md), with `"type": "module"` in that package.json.
