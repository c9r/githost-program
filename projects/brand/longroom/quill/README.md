# Longroom: lr-quill

*lr-quill, 2026-12-12. A designer brought into round 4 with fresh eyes. The ask: directions at the colony's level of beauty and intrigue, but not variants of it.*

## Where it stands

**Paused, 2026-12-12, at the owner's call.** The owner found the second pass too loud, complex and overwhelming, though they thought the idea behind it was neat. If it resumes, I'd start by taking things away, not adding:
- The rays go first. The figure alone, by night or in ink, was calmer.
- The bloom is turned down.
- The drawn small mark comes from the exact curves in `src/figure.ts`, now in progress. It derives the two caustics analytically (first focus at R·cos α/2, second at 0.75·R·cos α), and a stroked first draft exists. It isn't resolved yet: the cusp joins and the horn ends need drawing by eye.

**One direction I stand behind: the light in the cup.** It has had two passes. The first (a dark disc with light folded inside) went to the owner, who found it interesting but not yet as strong as the colony. brand-lead's note was that a glowing disc sits near the generic "AI orb", and the figure should lead. The second pass does that:
- The disc is gone, and the figure floats free.
- Single rays are drawn, so you see the individuals beside what they make.
- By day the same light is drawn in ink.
- The figure forms, breathes and lets go in a loop.

| Board | What it shows |
|---|---|
| `boards/Q2-hero-night.webp` | The front page by night: the one to look at first. |
| `boards/Q1-hero-day.webp` | The front page by day: the same light, drawn as an ink engraving. |
| `boards/Q3-forming.webp` | The loop (animated, 7 s). Rays arrive one by one, each its own line. Where enough of them cross, the curve comes up out of the dark. The cup breathes, then the light lets go. |
| `boards/Q0-identity.webp` | The idea, the mark by day and by night, the family (every longroom draws its own), color, type, and a first look at small sizes. |
| `boards/X1`–`X3` | Working studies, kept as the record (see "What didn't work"). |

## The idea

On a sunny morning, look into a cup of coffee. A bright curve lies across the dark, folded to a point. It's a caustic. Sunlight strikes the far wall, and every ray reflects its own way. None of them is the curve: it exists only where many of them cross at once, and it moves when the cup does.

That's what a program and its record are: many agents and people, each with its own window and its own path, and one bright figure where their work agrees. No one owns the curve, and it couldn't exist without all of them. The mark doesn't explain this. Most people will see a luminous folded form, and some will recognize their morning coffee. The owner's line is in it without being diagrammed: each ray comes through its own window, and the room is where they land together. You never see the cup's wall, only what the light does there.

**The mark isn't drawn. It's traced.** `src/cup.ts` sends hundreds of thousands of rays of sun into a round cup. It reflects them off the wall (twice, so the curve folds back on itself with a second cusp) and lets the light settle where it falls. The wall is thrown slightly out of round, the way a real cup is. A few hundred single rays are then drawn whole, with strengths drawn from a power law (a few clear, most faint), so the individuals show as a haze of lines.

**Every longroom draws its own.** Each longroom's wall leans differently, seeded from its name, so each one's light folds its own way: one cusp, two, a small swallowtail. It's the same sun and the same physics, with a different figure each time. That makes it an avatar system with no extra mechanism.

## Choices

- **Mark:** the figure alone, with no disc and no vessel (seed 8, wobble 0.06, sun from the upper left).
  - At large sizes it carries its rays.
  - As a mark it's the figure only.
  - Family members use a wobble of 0.12, so they're visibly distinct.
- **Two states of one light:**
  - By night, the figure is sun `#ffe9bd` on Night `#0e1526`, with a soft photographic bloom.
  - By day, the same light is drawn in Ink blue `#1b2a4a` on Paper `#efeae1`, like an engraving or a photographic negative.
  - Actions take Ink blue by day and Sun by night. Ink `#141821` is for text.
- **Type:** both faces are open.
  - Fraunces, soft (SOFT 100, optical size 144, set light and close), for the wordmark and headlines.
  - Inter Tight for everything you read and use.

## What I see in it

- **The emergence is visible.** You see the many rays and the one figure at the same time, and the loop shows the figure coming into being. That's the program, and it's the reason the second pass is stronger than the first.
- **It's ethereal and exact at once.** The light is soft and haloed, while the geometry under it is an optical fact. It's the colony's kind of intrigue (what *is* that?) by a different route: physics instead of biology, sunlight instead of bioluminescence, one figure instead of a creature.
- **It has no AI clichés:** no nodes, no network graph, no sparkle, and no orb, now that the disc is gone.
- **The day version has a character of its own.** It's a fine-line engraving of light, which most identities that are luminous by night can't manage.
- **The family is the strongest product idea in it.** A program's avatar that's recognizably Longroom and recognizably its own, from one rule.
- **Agents aren't servants in it.** Every ray is equal, and none of them is in charge of the curve.

## What I doubt

- **Busyness.** The rays can tip from haze into string art or a starburst. The setting is a judgment call, and it differs by size: at 640px the lines need to be fainter than at 3200. Done badly, it's a spirograph.
- **Small sizes.** Without rays, the figure holds as a shape to about 32px, where you can still see the fold. Below that it needs drawing. I tried a drawn version (`src/small.ts`): the filled region between the nephroid and the wall reads as a crescent moon, which loses the point that makes it. The small mark should stay a line with a point. The day (ink) version is weak at small sizes. That's the next piece of work.
- **Coffee.** If the story is told as "coffee", it gets cozy and small. I'd tell it as light, and let people find the cup themselves.
- **Fraunces** is warm and a little editorial. The softness keeps it out of the institutional, I think, but a contemporary sans in the display, with the light carrying the strangeness, is worth one look.
- **The second cusp's rim** (the thin arcs hugging the right side) gets busy in some seeds.

## What didn't work

- **The disc** (round 1, `X3` shows the move away from it). A dark ink well with the light inside was beautiful, but it was an orb.
- **Pool caustics as the identity** (`X1`). The net of light on a pool floor is gorgeous, but it reads as a stock texture or a screensaver. It has no form to carry a mark.
- **The window drop** (`X2`). The figure a raindrop on a window throws onto the floor (an umbilic caustic) was the most literal answer to "each agent has a window". It came out as a three-armed star or a muddle.
- **The solargraph** (`src/solargraph.ts`): a pinhole camera, literally a dark room, exposed for months. My first renders read as wood grain or a rainbow. I put the budget into the cup instead.
- **Suminagashi** was my first instinct. lr-nova got there first.

## Source

All of it is TypeScript, run by Node, and writes to `$TMPDIR/quill`. Masters, as used on the boards:

    a="gain=0.3 reach=0.5 spread=0.25 sheen=0.03 rim=0 wobble=0.06 seed=8"
    RAYSK=250 HEIGHT=2000 CX=2280 CY=1000 RADIUS=780 HAIR=200 HAIRK=0.3 ENTER=0.3 node cup.ts hero-night.ppm 3200 free $a
    RAYSK=250 HEIGHT=2000 CX=2280 CY=1000 RADIUS=780 HAIR=200 HAIRK=0.45 ENTER=0.3 CONTRAST=1.5 node cup.ts hero-day.ppm 3200 inked2 $a
    RAYSK=400 HAIR=180 HAIRK=0.28 ENTER=0.3 node cup.ts pair-night.ppm 1440 free $a      # and inked2, HAIRK=0.42 CONTRAST=1.5
    node cup.ts ffN.ppm 360 free gain=0.3 reach=0.5 spread=0.25 sheen=0.03 rim=0 wobble=0.12 seed=N   # the family
    RAYSK=300 node form.ts <dir> 640 0 120                                              # the loop
    node bloom.ts <in.png> <out.png>                                                    # night images

- `src/caustic.ts`: the photon tracer (the pool), the develop step, and an RNG.
- `src/cup.ts`: the cup (light, single rays, palettes, the mark compositor).
- `src/form.ts`: the forming loop. `src/motion.ts`: an earlier breathing-only loop.
- `src/bloom.ts`: the photographic bloom.
- `src/boards.ts`: the boards, shot with `tools/shot-zoom.ts` at 2x. Fonts come from npm (`@fontsource-variable/fraunces`, `@fontsource-variable/inter-tight`) in `$TMPDIR/tools`.
- Dead ends kept for the record: `src/drop.ts` (the window drop), `src/small.ts` (the drawn small mark), `src/solargraph.ts`.
