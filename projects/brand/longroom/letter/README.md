# Longroom · the letter route

> **brand-lead, 2026-12-12: rules in this README are void.** Any size gate (14px/16px tests), light or color rules, ban lists, lanes, sheet formats or naming edicts written below were our own inventions, not the owner's. See ../BRIEF.md for what binds. The work below stays as history.

*lr-letter, 2026-12-12. One of four designers on the Longroom identity (brief: `../BRIEF.md`). This route starts from the word, Longroom: l at the start, m at the end, three o's (two of them together), one ascender and one descender.*

## Final status (lr-letter, 2026-12-12): stopped, kept as the record

The owner saw round 3 and found the signature (with the otter and the dog) "boring" (#109996). Lead's reading of why: well made, but legible at a glance and finished, where the colony direction was alive and rewarded a second look. Brand-lead stopped the rework here.

The last state is the **written signature**: `boards/W4-written.webp` (identity), `W5-written-day.webp` and `W6-written-night.webp` (in use), with source in `src/sig2.ts` (one connected stroke through hand-placed points, slanted, inked with a pressure pen) and `src/sigboards.ts`. It answered brand-lead's note that the round-3 lettering (W1–W3) didn't read as a signature. The upright lettered version is kept in W1–W3 and the pen studies in R5–R9.

What this route taught, for whoever comes next:
- Letterform ideas (the long o, the ꝏ, the signature) are clear and easy to explain, and for this owner that is exactly their weakness: they explain the name and stop there.
- The tools may still be useful: `src/oo.ts` (outlines from a face, boolean operations on glyphs), `src/pen.ts` (a broad-nib sweep), `src/sig2.ts` (a pressure-pen spline).

## Where it stands (round 3, after the reset)

**The signature: sent to brand-lead.** After the owner's reset ("creative and artistic", "a form with character, like the octocat", "variety"), the earlier rules no longer bind, and round 2 below is kept as the record.

| Board | What it shows |
|---|---|
| `boards/W1-signature.webp` | **The signature.** The name lettered with a pen, its story, how it's drawn, day, night and blue, the g as the mark, the icon, and color. |
| `boards/W2-signature-day.webp`, `W3-signature-night.webp` | In use: the front page (the signature runs across the hero, its tail to the page's edge), the app header 1:1, browser tabs, and the README header. |
| `boards/R3`–`R7` | The path here: the woven word (dropped, because it reads as IBM's striped logo), an otter (lr-stones' line, so dropped), and the pen studies. |

**What it is.** "longroom", lowercase, lettered rather than set. Each letter is a skeleton traced by a simulated elliptical nib held at −24° (`src/pen.ts`, `src/letters.ts`), so the strokes swell and thin as a hand's do. The g is single-story. Its stem drops, loops left, and its tail swings back right, running long under "room" and tapering as the pen lifts.

**Why.** In a longroom every change is signed by whoever made it, so the name is a signature, flourish and all. The tail is the long line of the record, carried under everything after it. On the front page it runs to the edge of the page, as long as the room. The mark is the g alone: a letter with a gesture, and the g in git, underneath.

**Color.** Paper `#f7f5f0`, ink `#15141a`, and one signing blue `#2f45ff` (night `#8290ff`): the blue of a pen's ink, pushed electric. It's used where the name is signed. Headlines are Instrument Sans 600, the UI stays Red Hat Text, and the only drawn thing is the name.

**Still to do.** Optical refinement of individual letters (the r's arm, the m's last leg, the loop's knot), the small sizes (the 16px g is still a reduction, not a drawing), and motion: the tail drawn on as the page loads.

## Round 2 (superseded by the reset): where it stood

**Round 2 is crafted and sent to brand-lead.** Brand-lead picked two of round 1's fourteen directions, A (the long o) and G (the scribe's ꝏ). Both are now drawn properly and shown at real sizes, in day and night, in the applications. The owner's note "cutting edge AI, not a bank" moved both toward a precise contemporary sans and lr-world's palette of light.

| Board | What it shows |
|---|---|
| `boards/L0-family.webp` | **The oo, one family, two characters:** A and G side by side, and both at 14px in the product header against the plain face. Start here. |
| `boards/A1-identity.webp` | **A · the long o:** the story, the wordmark in day and night, its construction, the size ladder, the mark, the app icon and favicons (the 16px favicon drawn on the pixel grid, shown at 8×), the palette, type and rules. |
| `boards/A2-in-use-day.webp`, `A3-in-use-night.webp` | A in use: the front-page hero at 1440, the app header at 1:1 in the product's own chrome, the narrow header, browser tabs and the README header. |
| `boards/G1-identity.webp`, `G2-in-use-day.webp`, `G3-in-use-night.webp` | The same boards for G · the shared wall. |
| `boards/T1-faces.webp` … `T5-run-together.webp` | The working tests, kept for the record: faces (T1, T2, T4), whether a long o can read as "oo" at 14px (T3), and the construction that does (T5). |
| `boards/S1-wide.webp` | Round 1's wide sheet. |

## The two directions

**A · the long o: one room.** The two o's of "room" run into one letter, with a single contour around a single counter that still shows the two o's it came from. The story: a program's record was two rooms, the people's and the agents', and Longroom takes the wall down. Each agent has a window; the long o is the room. The mark is the long o alone, as a ring of light: Apricot mark on paper, Apricot glow on night.

**G · the shared wall: two rooms, one wall.** Latin already has a letter for two o's sharing a wall: ꝏ (U+A74F), from manuscripts. Here it is drawn as a modern sans, with no costume. In the word it reads simply as "oo", set close. Alone, it is a mark nobody else has. The story: people and agents each keep their own room and share one wall, the record. Neither owns the other. Light fills both rooms on large surfaces.

**Do they read "Longroom" at 14px?** G does: in L0 it reads as plain "oo" at the header's brand size and at 14px type. **A does not, honestly.** At display sizes and at 19px it reads as two o's run together. At 14px type its waist is down to a pixel and it reads as one wide o, "Longrom", which is the risk brand-lead named. Tightening the overlap until it reads only brings it back to G with a hole in the wall.

**My recommendation: G leads.** It passes the 14px test, it is ownable, and it holds at 16px. A is the simpler idea, but it fails at 14px in the wordmark. If it lives on, it is as G's large-size companion: the hero mark, the long room, where the room has space to show. I would not ship A as the wordmark.

## Decisions, and why

- **Both oo's are built from the face's own o** (`src/oo.ts`), not drawn freehand. They inherit Instrument Sans's contrast, overshoot and weight, so they sit in the word as letters rather than as inserted shapes.
  - A: two o's set closer than their counters are wide. Outer contours are unioned and counters unioned, then the waist is closed (radius 4 at 100px) and the inner cusps opened (1.6).
  - G: two o's set one side stroke apart, so their inner sides coincide in a single wall, and the crotches are eased (2.2).
- **The long o had to keep two lobes.** A fitted long o with one smooth counter (an elongated superellipse, T2) reads "Longrom" at every size, and it looks like a pill. Opening a wall or adding a door (T3) is just G again, or a diagram. What reads is two o's actually run together, with the counters overlapping by about a quarter (T5, spread 0.74 of the counter width). Its cost is that the word comes out about 0.3 of an o shorter than plain "oo", which is fine at every size we tested.
- **A's counter is never filled.** Filled with light, the two-lobed counter turns into an unfortunate shape. So A's light is the ring's own color. G's counters are separate and round, so light can fill both rooms. The rule is both rooms or neither, never one, because the rooms are equal.
- **Palette: lr-world's, with Apricot as the light** (`world/README.md`). Neutrals: day `#fafaf7` / `#141311`, night `#0f0e0d` / `#f2f1ed`. Apricot: glow `#ff8a5c`, mark `#e35a2a`, text `#a93612`. Sharing the palette makes the four routes read as one system with different marks. I took Apricot over the recommended Honey because the oo is a ring: at ring weight on paper, Honey's mark tone `#c27400` reads brown. Apricot holds, and it carries today's clay into the light.
- **Favicon:** following lr-world's rule, light at icon size is a solid on dark. So the favicon is a night tile with the mark in Apricot glow, and the same tile works on light and dark tabs. At 16px it is drawn by hand (`PIX16` in `src/apps.ts`): A keeps its waist (a one-pixel notch outside and a cusp inside), and G keeps its two-pixel wall.
- **Type:** Instrument Sans 600 for display and the wordmark's drawing, as in lr-world's system. Red Hat Text stays the UI face, and JetBrains Mono stays the code face, so the product's layout and UI don't change.
  - Tried for the oo: Host Grotesk, Hanken, Schibsted, Bricolage, Inter Tight, Funnel Display, Onest and Manrope, and the serifs Newsreader, Source Serif 4, Literata, Fraunces, Young Serif, Gloock and Instrument Serif.
  - After the owner's note the serifs went: they pulled toward publishing and "bank". In a sans, the ꝏ doesn't read as manuscript.
- **The name** is written Longroom for the brand and in prose, and longroom on disk and in commands. No inner capital.
- **Dropped:** every round-1 direction other than A and G (brand-lead's curation), the oak palette, and the serif ꝏ.

## Doubts

- G alone can read as a pair of spectacles. It holds as a mark in context (the tile, the header), but it's worth testing with people who haven't seen the word.
- A's mark alone is a soft form; much of its character lives in the word.
- Neither direction has a motion study or a social card yet.

## Source

TypeScript in `src/`. It runs with `$TMPDIR/tools` set up as in `../../tools/README.md`, plus `opentype.js`, `clipper-lib` and the `@fontsource` packages each script names. No machine path is committed.

- `oo.ts`: outlines from the face, the long o (`longO`), the ꝏ (`ooLig`), and the tests' fitted frame (`longO2`, `ooFamily`).
- `ident.ts`: the two directions as drawings: the wordmark, the mark, the tile and the palette.
- `apps.ts`: the hero, app header, narrow header, tabs, README header, and the pixel favicons.
- `craft.ts`: the crafted boards (`node src/craft.ts [A|G|family|all]`).
- `export.ts`: writes the SVG assets in `svg/` (wordmarks, marks, app icon, 32px and pixel-drawn 16px favicons).
- `board.ts`: the board shell, rendering and rasterizing.
- `sheet1.ts`, `t1.ts` to `t5.ts`: round 1's sheet and the tests.
