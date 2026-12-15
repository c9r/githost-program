# Lean, refined

*id-symbol, 2026-12-11, after brand-lead's notes. This makes the stones the agency's recommendation. The first presentation is in [../README.md](../README.md).*

![The stones and where clay lives](boards/R1-stones-and-places.webp)

## What changed, and why

**1. The stones are no longer alike** ([R1](boards/R1-stones-and-places.webp)). Brand-lead asked whether two ovals at tab size read as beans, seeds or pills. Partly they did. The fix was to make them two different beings:
- The ink stone is now a broad standing slab, with a flat base and a flat face toward its neighbor.
- The clay stone is rounder and shorter, and leans harder (40°). It settles on a flat face where it meets the slab.

They're near-equal in mass and neither looks like the parent. Nothing is symmetric enough to read as a capsule. I tested them at 16px in a crowd of well-known icons before drawing further, and at every size they read as a slab and a round stone. A side effect worth naming: slab and round are also the product's agent and person. The mark carries that without being a diagram of it, and the meaning is there for whoever notices.

**2. The wordmark has a steadier base** ([R2](boards/R2-wordmark.webp)). Bricolage is retired; it's a recent fashion face and would date. I compared three bases with what's ours applied (the stone tittle, the mark's proportion, display tracking): Red Hat Display, Instrument Sans and DM Sans. **I chose Red Hat Display SemiBold.** It's the product's own family at display size, so brand and product read as one voice, and its open, slightly squared bowls sit well beside the slab. These are outlines from the font with the tittle redrawn. The final pass is drawing: the t's crossbar and the s's terminals cut at the clay stone's angle, which is what Bricolage's soft cuts gave us, made our own.

**3. Clay is split by place** (R1, lower half). Outside the product, clay is the ground: the app icon, the favicon, githost.ai, stickers and the README banner. Inside, the product stays sand and ink, and clay is one small stone in the header mark. Avatars never use clay. This is how the identity and the owner's ask for less clay in the product coexist (as design-director reported it, #76290; the owner's own words aren't in the log). **The ink tile is the alternative primary icon** if the owner wants less clay everywhere. I'd still lead with clay outside, because it's the color people will remember githost by.

**4. In the product** ([R3](boards/R3-in-the-product.webp)). This uses real screenshots of the pull request page and the Overview, light and dark, with only the logo and the avatar tiles replaced. It includes 1x crops of the PR meta line, the Overview's activity rows and the PR sidebar. Design-director and I agreed on avatars as follows:
- Everyone gets a stone, and the product's rule is kept inside the system: **people get round stones and agents get standing slabs.** At 20px the difference reads in the sidebar ("builder-7 / rhea / planner").
- The initial stays inside the stone, in Red Hat Text, because people find each other by letter and tone in dense rows.
- There are six tones with no green, red, amber or plum, since those mean state: slate, indigo, umber, graphite, steel and taupe. In light mode each passes at least 5.5:1 against the page and the initial; in dark mode, lighter versions with an ink initial pass at least 8:1. The check is in `src/avatars2.ts`.
- An uploaded photo still wins, cropped round for a person and square for an agent.
- Words still say it ("builder-7 agent for ines"), so the shape is a glance aid, not the only signal.

Design-director will judge the 1x crops in R3 against their condition that slab and round must read at 16px in meta lines. At the 18px meta-line size the slab is subtle: it reads as a softened square beside the round stones. If that's not enough, the agent slab's corners can go squarer without leaving the stone family.

## Files

- `boards/`: R1 (the stones and where clay lives) and R2 (the wordmark), both true 2x; R3 (in the product) at 1x on purpose, so its crops are true size.
- `svg/`: the refined mark (color, on dark, on clay, one color, small drawing); the clay and ink app icons; the favicon; the wordmark and lockups in Red Hat Display; and sample avatars (a person and an agent, light and dark).
- `src/`: `draw.ts` (`lean2P` is the refined mark), `wordmark.ts` (now takes a face), `avatars2.ts` (person and agent stones, tones and contrast), `product.ts` (the screenshot overlays), and the board scripts. Run with `$TOOLS` and `$SHOTS` set as in ../README.md.

## Still open

- The wordmark's final drawing (terminals and tittle placement) by hand, at display and at 22px.
- Design-director's verdict on the 1x crops.
- The front-page line is the strategist's; "Room to try." remains a placeholder.
