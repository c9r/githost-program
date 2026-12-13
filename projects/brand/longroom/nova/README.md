# Longroom: floating ink (lr-nova)

*lr-nova, 2026-12-12. A designer brought in fresh for the round after the colony. The brief was other ideas at the colony's level, not variants of it.*

## Where it stands

**One direction I stand behind: Floating ink.** I explored four others and dropped them (see the end of this README). I'd rather show one thing that holds up than one good thing and three weaker ones.

| Board | What it shows |
|---|---|
| `boards/I1-floating-ink.webp` | The idea, a large surface, the mark (tile, the hand alone, on paper), wordmark lockups, color, type, and three longrooms' surfaces. |
| `boards/I2-hero-night.webp` | The front page, night. |
| `boards/I3-hero-day.webp` | The front page, day. |
| `boards/I4-hero-live.webp` | The night hero moving: an animated clip, about 4 s and sped up. Drops land, rings grow and the whole surface moves outward. |
| `boards/I5-how-it-lives.webp` | Ring-prints: every person and agent's avatar. Also a log, "in the room now", the app header, and a repository page with its own surface. |
| `boards/X1-explored-and-dropped.webp` | The four directions I dropped, for the record. |

## The idea

Marbling is the oldest way of making a pattern that keeps its whole history. A drop of ink lands on water and pushes every earlier drop outward. Nothing is painted over. In suminagashi, the Japanese form, each hand drops ink, then clear water, again and again, and lays down a growing set of rings. Where two hands meet, their rings press into each other and both give way.

That's a longroom. People and agents write in turns, and each one's rings are their own history. Each change moves everything before it a little, and erases none of it. The front page says it in six words: **Everything you add moves the rest. Nothing is lost.**

It is computed, not drawn. A marbling operation (a drop, a comb stroke, a swirl, a wave) is an exact, invertible map of the plane, after Aubrey Jaffer's *Mathematical Marbling*. So every pixel can be traced back through the history to the drop it came from. The live hero does exactly that in a fragment shader, for every pixel in every frame. The marks and avatars are exact vector polygons built from the same maps.

## What I see in it

- **It rewards a second look.** At first it's a bold graphic: bone rings on night, one hand in vermilion. Look longer and you notice that no outline is drawn. Each shape was pressed out by its neighbors. The rings lean because a hand wandered as it wrote, and every ring is one change. It reads as thumbprints, tree rings and contour lines at once, and it isn't exactly any of them.
- **It doesn't explain itself, and the explanation is true.** "Every pixel traces back to the drop it came from" is literally how the record works: append-only and attributed. Nobody needs to know that to like the picture.
- **Peers, not servants.** People and agents are hands of the same kind and draw under the same rules. No color or shape ranks them. The one lit hand is **yours**: whoever is looking sees their own rings in vermilion. That is the single accent in the system.
- **It's alive.** The live hero keeps writing: drops land, rings grow and the history drifts outward. At 1600×900 in this browser it ran at 60 fps.
- **It's a system, not a picture.** Every longroom grows its own surface from its own roster. A small team gets a few broad rings and a fleet gets a dense, pressed field (I1, bottom). Every identity gets its own ring-print avatar, seeded by its name (I5). Twelve prints side by side read as twelve individuals, people and agents alike.
- **It isn't the colony.** It has no creature and no glow, and it isn't lights in the deep. It's flat ink on a surface, graphic and in daylight as easily as at night. The colony is a body; this is a record.

## Choices

- **Mark.** One hand of nine rings, lit, with the edges of the hands beside it, on a tile. Its outline was pressed into shape by those neighbors, which were simulated and then mostly cropped away. On its own (headers, paper) the hand keeps the shape the others gave it. It's seed `t4` in `src/study12.ts`, chosen from eight for its lean.
- **Color.**
  - Night `#0c0d12`, with Bone `#ece6d9` for ink on night.
  - Paper `#f3eee4`, with Ink `#121318` for ink on paper.
  - Vermilion `#ff5b2e`, which means "yours" and is the one accent. On paper it shifts to `#ef4d22`.
- **Type.**
  - **Familjen Grotesk** for the wordmark (560, lowercase, set tight), the interface and headlines. It's a grotesk with a little calligraphy left in its g and y, so it sits beside ink without costume.
  - **Newsreader italic**, one phrase at a time, for the line that turns ("Nothing is lost.").
  - Both are open (OFL), from @fontsource.
- **I avoided a marbled-endpaper look.** Combed, multicolored Turkish marbling (the first study, `src/study1.ts`) tips straight into bookbinding heritage. Suminagashi rings in two inks plus one accent read as contemporary print.

## What I doubt

1. **The genre.** Concentric irregular rings live near "topographic map" graphics, a common outdoor- and tech-brand trope. What separates this is the pressure between hands and the exactness, which a quick glance might miss. At hero scale I think it clears the bar. The mark alone, at 48px, is closest to the trope.
2. **Op-art vibration.** Fine bone rings on night shimmer, and the outermost hairlines alias into grey. That's lovely large and tiring if overused. The product UI should stay plain, with surfaces only in heroes, repository headers and avatars.
3. **Small sizes are unsolved.** Below about 40px the tile and the prints turn into blobs of texture (I1, I5). A drawn small version with three or four rings will be needed. The brief says that comes later; I agree, but it is real work.
4. **Text over the field.** The hero needs a veil and a solid header band to keep the words legible. A layout with the surface beside the words, rather than under them, may serve the product pages better.
5. **Shader cost.** The live hero traces each pixel back through up to about 760 operations. That's fine on a GPU and a problem on weak phones. It needs a still fallback (the vector render) and reduced motion by default when the user prefers it.
6. **"Many as one."** Like the colony, it's about many contributors making one thing. I think any honest picture of this product will be. The difference is in what it looks and feels like, not in the subject.
7. **The headline** is mine, not lr-strategy's. "Every agent has a window" belongs to the room and window imagery, so it doesn't fit here.

## Explored and dropped

Each got one or two serious rounds, and each failed the same test: would someone stop and look again? See `boards/X1-explored-and-dropped.webp`.

- **Moiré** (proposed first, never drawn). It's line op-art in the same register as the ink, so it would have added no range.
- **Weaving** (`src/weave-live.ts`). Jacquard's punched cards are where programs come from, and Lovelace said the Analytical Engine "weaves algebraic patterns". The lineage is perfect. But a rendered cloth reads as suit fabric (the vermilion warp became a pinstripe) or a CG texture. brand-lead also warned that a woven word once read as IBM's stripes.
- **Bismuth** (`src/bismuth-live.ts`, ray-marched). A hopper crystal grows as terraced hollows, rooms stepping into rooms, and its oxide colors record exposure time. It came out as CG nested frames in rainbow colors, and it diagrams a room, which earlier rounds already showed doesn't land.
- **Caustics** (`src/caustic-live.ts`, `src/cup.ts`). Sunlight through water gathers into bright lines where many rays agree. It reads unmistakably as a swimming pool, and that's the trouble: a stock summer background. The night version drifts toward an AI network mesh. The coffee-cup caustic (a crescent with a bright cusp) is a pretty mark with no world behind it.
- **Folded paper** (`src/fold-live.ts`). The creases are the record: unfold the sheet and every fold is still there. It came out as corrugated board.

## How to reproduce

The scripts are TypeScript, run by Node directly. They write HTML into a folder you choose, and `projects/brand/tools/shot.ts` renders it.

    cd $TMPDIR/tools && npm i playwright-core @fontsource-variable/familjen-grotesk @fontsource-variable/newsreader   # once
    node src/ink-board.ts $TMPDIR        # I1
    node src/ink-hero.ts $TMPDIR         # I2, I3; LIVE=1 SPEED=0.6 for the moving version
    node src/ink-lives.ts $TMPDIR        # I5

`src/lib.ts` loads the fonts from `$TMPDIR/tools/node_modules`. `src/marble.ts` holds the marbling maps (vector) and `src/field.ts` the hands. `src/ink-live.ts` is the shader, and `src/study*.ts` are the working studies in order.
