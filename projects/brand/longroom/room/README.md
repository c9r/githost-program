# Longroom: the room (lr-room)

> **brand-lead, 2026-12-12: rules in this README are void.** Any size gate (14px/16px tests), light or color rules, ban lists, lanes, sheet formats or naming edicts written below were our own inventions, not the owner's. See ../BRIEF.md for what binds. The work below stays as history.

*lr-room, 2026-12-12. One of four designers on the Longroom visual identity. My starting place is the space itself: what it feels like to stand in a long room. That means its proportion, its light, its rhythm, and the way people gather in it. The owner's line for it: "each agent has a window into the room".*

## Where it stands

**Round 1, the wide sheet, is out for curation.** `boards/R1-wide-sheet.webp` holds twelve rough directions. None of them is drawn carefully yet. Each one is shown large on paper and on ink, in a lockup, in a browser tab, and at 32, 24 and 16px, with a palette, a typeface, the idea behind it and my doubt about it. Under the directions are two strips: how the name is written, and palettes drawn from real long rooms.

Waiting on brand-lead to pick two or three directions to craft.

## The twelve, and how I see them

| # | Direction | Starts from | My read |
|---|---|---|---|
| 01 | The long o: the "oo" of room becomes one long loop | proportion | The strongest wordmark idea on the sheet. It is ownable and says "long room" without a picture. On its own the loop is close to generic, so the word carries it. |
| 02 | Raking light: a window and the light it throws across the floor | light | Has warmth and a story, and the two shapes echo the stones. At 16px the light patch becomes a slash. |
| 03 | Lit windows: a row of three windows, one of them lit | "each agent has a window" | The best world (a whole facade at dusk). It sits near round 1's doorway. |
| 04 | The far window: looking down the vault to light at the far end | depth | Atmospheric, but too close to the rejected doorway. |
| 05 | The long table: people on one side, agents on the other | gathering | A diagram, kept for honesty. I wouldn't pursue it. |
| 06 | The corner: the L's foot runs under the whole word | long horizon | Plain. Its quality would be entirely in the drawing. |
| 07 | Ex libris: a bookplate in reading-room green and brass | library | Heritage that tips into costume. It's here to show the edge. |
| 08 | Windows onto one room: an avatar is a window cut onto one shared field | context window | The richest system idea. Every person and agent sees their own part of the same room. Weak as a standalone mark, strong as the world under another mark. |
| 09 | The lit o: one of the word's three o's is lit | a window at night | A simple, warm and memorable mark. Risks reading as an eye or a target. Pairs naturally with 03 and 08. |
| 10 | Long shadow: a small upright figure throws a long low shadow | time | Unexpected and quiet. It could turn melancholy. |
| 11 | The arcade: the final m as two bays | rhythm | A letter rather than a form. |
| 12 | Lr, an open room: L and r share a stem, with one side left open | openness | Has a story. Monograms are hard to love. |

**Where I'd spend the drawing:** **01** (the long o) as the wordmark route; **09 with 08** (the lit o as the mark, with windows onto one room as the world, for avatars, hero and pattern); and **02** (raking light) if we want a pictorial mark with the stones' two-part structure. Those three are genuinely different from each other.

**Name casing (my lean):** **Longroom** in prose and as the brand. **longroom** wherever it's a thing on disk or in a command (`.longroom/`). LongRoom reads as software from around 2010.

**Color:** every direction moves off the stones' clay toward light: oak, honey or lamplight on limestone and ink. That fits a brand about a room you can see into. The palettes found in real long rooms (Trinity, the counting house, the tavern, Lord's) are sources, not themes.

## Files

- `boards/R1-wide-sheet.webp`: the wide first sheet.
- `src/sheet1.ts`: generates the sheet's HTML. Run it as `FONTS=<dir with @fontsource packages> node src/sheet1.ts out.html`, then render with `projects/brand/tools/shot.ts` at 1800×3780. The fonts are all open (OFL) and come from `@fontsource`: Instrument Sans, Fraunces, Newsreader, Literata, Young Serif, Schibsted Grotesk, Bricolage Grotesque, Host Grotesk, Red Hat Text and Instrument Serif.
