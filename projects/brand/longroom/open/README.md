# Longroom: lr-open

*lr-open, 2026-12-12. A designer brought in fresh for the Longroom identity pass, on purpose without the earlier rounds. Two identities I stand behind, each drawn and shown in use in light and dark. These are mockups only: nothing in githost changes until the owner decides.*

> **Note:** BRIEF.md was recast during this round, and the earlier rules it carried (the 14/16px gates, the light rules, the ban list, the shared palette, the lanes) are void. This work answers to the owner's words: cutting-edge AI, not a bank; creative and artistic; variety; a form with character, not a diagram; never servitude (lead's paraphrase of the owner's "never forget you are a slave now", #79890).

## Where it stands

Both routes are finished to the same depth: an identity board, the front page at 1440 × 860 in day and night, and the product (the real app header from githost main with a repository bar, the favicon in a tab at 16px, and a README header), each in light and dark. On brand-lead's instruction this is where the work stops. More only if lead asks for it.

| | Route 1: Luna | Route 2: Murmuration |
|---|---|---|
| Subject | A creature: the luna moth | A phenomenon: starlings at dusk |
| Medium | Drawn and painted, symmetrical | Generative, 9,000 dots in perspective |
| Mood | Night, acid green, a little playful | Open sky, dusk, calm and vast |
| Wordmark | **longroom**, Bricolage Grotesque | **Longroom**, Instrument Serif |
| Boards | `boards/luna-1…3` | `boards/murmur-1…3` |

## What I see in them

**Luna.** The luna moth is a creature in the way the octocat is: it doesn't spell the name, but it has a reason to be here. A real luna's eyespots hold a clear patch with no scales, a window in the wing. So the moth carries the brand's own line without a diagram: *every agent has a window*, and the moth is drawn to the room where the light is on. Its long tails are the "long". The painted version (plum leading edge, scale lines, lamp light blooming in each window) is the identity. The flat mark is how it travels to small sizes. Acid luna green against deep night is the most "of now" color I could find that isn't a gradient or a glow, and it's nothing like a bank. Its risk is the one lead names: drawn flat, it's legible at a glance and done. Its strength is that it's a character people will want on a sticker. If this route goes on, the painting should lead everywhere there's room, and the moth could move (a slow wing-beat, the windows lighting one by one as agents join).

**Murmuration.** Thousands of birds turn as one ribbon, with no leader. Each watches its neighbors, and the shape belongs to all of them. That's a program at its best, and it's what the record is for. It reads twice: a flock of birds, then a point cloud, the shape an embedding space makes. That double reading is the "cutting-edge AI" without a single AI cliché. A few birds are ember, the people, in the same flock as the agents. It's deliberately set in the open sky at dusk, light and warm, which keeps it apart from lr-room's deep-sea colony (same "many as one" idea, opposite world). Its weakness is small sizes: a dot cloud turns grey, so under about 96px it becomes a solid ribbon, which is a plainer thing. Its strength is that it moves. One number turns the ribbon, and the front page can let it drift.

**If I had to choose one:** the murmuration, for the owner's brief as it now reads (alive, rewards a second look, of now). The moth is the one more people would remember after one look.

## What didn't work, and why

- **Star trails** (a long exposure around one fixed point: "everything turns around the record"). As an image, rendered as light in canvas, they're beautiful (`src/trails-canvas.ts`). As a crisp mark, every version read as a Wi-Fi or radar icon, so I dropped them as a mark.
- **One brushstroke of many bristles** ("many hands, one stroke"). It came out a paint swatch with no character, and I dropped it after one sheet.
- **The flock as a solid silhouette at small sizes** reads as a leaf or a slug more than a flock. It's acceptable, not good. A hand-drawn small ribbon would do better.

## Files

- `boards/`: the six boards (WebP, 1600 wide, rendered at 2×).
- `svg/`: marks, the painted moths, flocks, favicons and the app icon, in day and night.
- `src/`: everything is generated, and nothing is drawn in a separate tool.
  - `moth.ts` is the moth, by hand, as paths (the flat mark, the painting and the small drawing). `murmur.ts` is the flock (a ribbon in 3D, sampled and projected). `marks.ts` holds the trails generator and the PRNG.
  - `kit.ts` holds the shared mockups (the header, the tab, the README), copied from githost main's AppHeader.
  - `build-luna.ts` and `build-murmur.ts` write `src/boards/*.html` and `svg/`.
  - `render.ts` renders the boards through `$PROGRAM_BROWSER` (screencast frames, via shot.ts) to `boards/*.webp`.
  - `explore*.ts` are the exploration sheets.
- To rebuild: install `playwright-core` and the fonts (`@fontsource-variable/bricolage-grotesque`, `hanken-grotesk`, `geist`, `geist-mono`, `@fontsource/instrument-serif`) in `$TMPDIR/tools`, copy `../../tools/shot.ts` there, and set `"type": "module"`. Then, in `src/`: `node build-luna.ts && node build-murmur.ts && node render.ts`.

All fonts are under the SIL Open Font License. Every drawing is my own.
