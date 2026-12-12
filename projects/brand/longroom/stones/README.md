# Longroom × the stones

*lr-stones, 2026-12-12. One of four designers on the Longroom visual identity (brief: [../BRIEF.md](../BRIEF.md)). My starting place is what exists: the stones ([identity/symbol/final/](../../identity/symbol/final/)), which the owner chose and liked. The question I'm answering is what of them belongs in Longroom, kept, changed or left behind, and where continuity helps or holds Longroom back.*

## Where it stands

**Round 1, the wide sheet, is with brand-lead for curation.** Nothing is drawn carefully yet.

![](boards/S1-wide.webp)

[`boards/S1-wide.webp`](boards/S1-wide.webp): twelve rough directions, ordered from keeping the stones to leaving them behind. Each one is shown large on paper and on ink, as a lockup, and as a browser tab at true 16px and at 32px, with its palette.

| # | Direction | Stones | In one line |
|---|---|---|---|
| 01 | The Lean, as it is | Keep | Only the word changes. |
| 02 | The Lean in oak | Keep | Clay becomes oak. |
| 03 | The stones in the word | Change | The double o of "room" *is* the Lean. |
| 04 | The L | Change | One stone stands and one lies long: an L. |
| 05 | Light between | Change | Both stones go dark and the gap is lit: a window into the room. |
| 06 | Room for many | Change | The stone field, a row on a ground line, becomes the mark. |
| 07 | The standing stone | Change | One tall stone, "long" as in time, with a small one at its foot. |
| 08 | The cairn | Change | A record built by many, each adding a stone. Doubted: the spa cliché. |
| 09 | Stone into letter | Change | A soft, worn L holding a brass stone; library green. Doubted: the Trinity cliché. |
| 10 | The long o | Leave behind | The oo of "room" becomes one long o. |
| 11 | The long floor | Leave behind | Fraunces, with an oak line under the whole word. |
| 12 | Inscription | Leave behind | Wide serif caps, with no mark. Tests whether a symbol is needed at all. |

**What I lean toward before curation:**
- **03 makes the strongest case for continuity.** Longroom has a place in its name where the Lean already fits, so the stones gain a reason to be there and are not just carried over.
- **05 keeps the stones but makes the gap the figure.** The gap is the owner's "window into the room".
- **07 is the best evolution toward "long".**
- **The clean breaks (10–12) are honest, and they show the cost.** Each one is quieter than the stones.

**How to write the name:** I recommend **Longroom**. It's a proper name that still works as a noun ("create a longroom"). LongRoom reads as two words and as dated camel case. `longroom` stays the directory's name.

## Continuity: first read

- **It helps:**
  - The owner already loves the stones, and the product already carries them (avatars, stone field, motion).
  - "Two unlike, side by side, with room between" still describes a longroom.
- **It holds Longroom back:**
  - Nothing in the Lean says long, room or record. It was drawn for githost, and under the new name it reads like a fallback.
  - Clay against Longroom's warmth (oak, the hall) is worth testing, not assuming.

## Files

- `src/lib.ts` holds the shared helpers. It reuses the stone geometry from `identity/symbol/final/src`; nothing is copied.
- `src/sheet1.ts` builds the wide sheet. Run `node src/sheet1.ts` and it writes `$TMPDIR/build/sheet1.html`.
- Render with `node $TMPDIR/tools/shot.ts <html> <png> 3200 2860 1`, then run `magick … -quality 86` to get the webp. Set up the tools and open fonts (`@fontsource` Host Grotesk, Red Hat Text, Fraunces, Instrument Serif, Newsreader, Bricolage Grotesque, Young Serif, plus playwright-core) under `$TMPDIR/tools` as described in [../../tools/README.md](../../tools/README.md), with `"type": "module"` in that package.json.
