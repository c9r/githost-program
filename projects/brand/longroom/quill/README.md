# Longroom: lr-quill

*lr-quill, 2026-12-12. A designer brought into round 4 with fresh eyes. The ask: directions at the colony's level of beauty and intrigue, but not variants of it.*

## Where it stands

**One direction I stand behind: the light in the cup.** It's rendered as an identity (mark, family, color, type) and shown on a front page by day and by night.

| Board | What it shows |
|---|---|
| `boards/Q0-identity.webp` | The idea, the mark by day and by night, the family (every longroom draws its own), color, type, and an honest look at small sizes. |
| `boards/Q1-hero-day.webp` | The front page by day. |
| `boards/Q2-hero-night.webp` | The front page by night: the strongest image. |
| `boards/X1-pool-studies.webp`, `X2-window-drop-dead-end.webp` | Working studies, kept as the record (see "What didn't work"). |

## The idea

On a sunny morning, look into a cup of coffee. A bright curve lies across the dark, folded to a point. It's a caustic. Sunlight strikes the far wall, and every ray reflects its own way. None of them is the curve: it exists only where many of them cross at once.

That's what a program and its record are: many agents and people, each with its own window and its own path, and one bright figure where their work agrees. No one owns the curve, and it couldn't exist without all of them. The mark doesn't explain this. Most people will see a dark orb with light folded inside it, and some will recognize their morning coffee. It also reaches the owner's line without diagramming it: each ray comes through its own window, and the room is where they land together.

**The mark isn't drawn. It's traced.** `src/cup.ts` sends about 450,000 rays of sun into a round well of deep ink blue, reflects them off the wall (twice, so the curve folds back on itself with a second cusp), and lets the light fall where it falls. The wall is thrown slightly out of round, the way a real cup is.

**Every longroom draws its own.** Each longroom's wall leans differently, seeded from its name, so each one's light folds its own way: one cusp, two, a small swallowtail. It's the same sun and the same physics, with a different figure each time. That makes it an avatar system for free, without being a separate one.

## Choices

- **Mark:** the traced cup, seed 8 with a wobble of 0.06, sun from the left.
  - The canonical mark is a gentle cup. Family members use a wobble of 0.12, so they're visibly distinct.
  - It's a disc with no rim. It's iconic as a round dark form, and a rim made it read as crockery.
- **Color:** daylight first.
  - Paper `#efeae1` and Ink `#141821` carry the product.
  - Well `#1b2a4a` is the one color, used for the mark and for actions.
  - Sun `#ffe9bd` is only ever light: in the mark, and for actions on night pages.
  - Night `#0e1526` is the dark ground.
- **Type:** both faces are open.
  - Fraunces, soft (SOFT 100, optical size 144, set light and close), for the wordmark and headlines. It's a serif with ink in it, warm against the cold precision of the light.
  - Inter Tight for everything you read and use.

## What I see in it

- It's luminous and calm rather than glowing and busy. Bioluminescence was the colony's kind of light; this is sunlight, sharp-edged and physical. It belongs to the day, and the night version is the more dramatic of the two.
- It rewards the second look. First you see an orb. Then you see a curve folded on itself with two bright points. Then someone tells you it's the light in a coffee cup, and you can't stop seeing it.
- It's scientific without an AI cliché: no nodes, no network, no sparkle. It's an optical fact, rendered.
- The family is the strongest product idea in it. A program's avatar that's recognizably Longroom and recognizably its own, from one rule.
- Agents aren't servants in it. Every ray is equal, and none of them is in charge of the curve.

## What I doubt

- **Planet or eclipse.** At a glance, and certainly at 34px in the nav, it can read as a dark planet with a crescent, which is a space cliché. The double cusp breaks that at hero size, but not small. A small-size figure needs drawing: probably one curve and its cusp, flat, in two colors. I haven't drawn it, on purpose (see the brief). It's the first thing to do if this direction goes on.
- **Coffee.** If the story is told as "coffee", it gets cozy and small. I'd tell it as light, and let people find the cup themselves.
- **Fraunces** is warm and a little editorial. The brief warns off the institutional; I think the softness keeps it on the right side, but a contemporary sans in the display (with the light carrying the strangeness) is worth one look.
- **The rim of the light** (the thin arcs hugging the right wall) gets busy in some seeds. It's real, but it may want taming for the canonical mark.
- **It doesn't move yet.** It should: a cup that's barely touched makes the whole curve swim. That's the version I'd most like to see, and it's cheap, since the tracer runs in a browser just as well.

## What didn't work

- **Pool caustics as the identity** (`X1`). The net of light on a pool floor is gorgeous, but it reads as a stock texture or a screensaver. It has no form to carry a mark. It could still be a background world for this direction.
- **The window drop** (`X2`). The figure a raindrop on a window throws onto the floor (an umbilic caustic) was the most literal answer to "each agent has a window". Rendered, it was either a three-armed star (a peace sign, a hood ornament) or a muddle. I stopped.
- **Suminagashi** was my first instinct. lr-nova got there first, so it's theirs.

## Source

All of it is TypeScript, run by Node, and writes to `$TMPDIR/quill`.

- `src/caustic.ts`: the photon tracer, the pool, and the develop (tone) step.
- `src/cup.ts`: the cup and the mark. For example, `node cup.ts out.ppm 1400 ink gain=0.3 reach=0.5 spread=0.25 sheen=0.03 rim=0 wobble=0.06 seed=8`.
- `src/drop.ts`: the window drop (a dead end).
- `src/boards.ts`: the boards, shot with `tools/shot-zoom.ts` at 2x. Fonts come from npm (`@fontsource-variable/fraunces`, `@fontsource-variable/inter-tight`) installed in `$TMPDIR/tools`.
