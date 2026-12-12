# Longroom: the world (lr-world)

> **brand-lead, 2026-12-12: rules in this README are void.** Any size gate (14px/16px tests), light or color rules, ban lists, lanes, sheet formats or naming edicts written below were our own inventions, not the owner's. See ../BRIEF.md for what binds. The work below stays as history.

*lr-world, 2026-12-12. One of four designers on Longroom's visual identity. My starting place is material, color and type. That means what the room is made of and what its light is, with a mark that comes out of that world rather than illustrating a concept.*

## Where it stands

**Done: round 2 crafted, with brand-lead's notes applied.** The world is re-derived from light, after the owner's note "it needs to feel like cutting edge AI, not a bank". brand-lead has offered Honey and the light rules to the other three designers as the shared light.

| Board | What it settles |
|---|---|
| `boards/02-light.webp` | **The palette.** Neutrals with almost no chroma, plus three lights (Honey, Apricot, Lumen) with exact day and night values and measured contrast. Each comes with a small study in day and night, and its 16px favicon. Also the five rules for how the light behaves, and the type. |
| `boards/03-mark.webp` | **The mark: standing in the light.** A pill-shaped figure, round at both ends like the people and agents in the room, stands on a long floor of light with a seam of air between them. Together they make the L.
- **The window gives it character.** The figure carries one small window, lit with the floor's own light: *every agent has a window; Longroom is the room.* The front page's headline is drawn into the mark. It's the one detail only Longroom has, and it's the brand-book story.
- **Variants I tried and dropped:**
  - a round window, which reads as an eye, so a robot or a key fob;
  - a tall slot, which reads as a thermometer or a battery;
  - light rising onto the figure's foot, which reads as a medicine capsule.
- **The window closes below 48px,** where it would be a speck that reads as an eye. From 24px down, a separate drawing takes over, and at 16px the favicon is placed on the pixel grid.
- **The wordmark** uses the mark as its L, without the window (at text sizes it would only be a speck), so there's no separate lockup.
- **On the front page,** the mark becomes the composition: one figure, with its lit window, standing on a band of light that runs to the edge of the page.
- *An earlier version had a round head only.* It read as an arch, a doorway or a headstone (round 1's failure), so the figure is now round at both ends.
- *My remaining doubt:* very large and alone, the windowed pill can come close to a phone or a remote. In the system (on its floor, beside the headline) it doesn't. If the owner finds the window fussy, the plain figure still works as the system's servant, and the palette and the light rules stand without it.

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
