# Longroom: the long dog (lr-world)

*lr-world, 2026-12-12. Round 3, after the owner's reaction to round 2 ("the 'L' icon is ugly and too literal… be creative and artistic"). The only brief now is the owner's: cutting-edge AI, not a bank; creative and artistic; a form with character, like the octocat, not a diagram; variety; never servitude (lead's paraphrase of the owner's "never forget you are a slave now", #79890). The rules from earlier rounds are void, including the light rules, the 16px gate, the ban lists and the shared palette.*

## Where it stands

**Round 3 is crafted and sent to brand-lead.** It's one character, drawn properly, in use.

| Board | What it is |
|---|---|
| `boards/05-the-long-dog.webp` | **The long dog.** Longroom's mark is a dachshund cut from paper with scissors. The board shows it large on cobalt, then how it stretches to fit, its sleeping pose, the icon (its head looking into the tile), the cut-paper wordmark, and the paper colors. |
| `boards/06-long-dog-in-use.webp` | **In use.** The front page by day and night, with the dog running the width of the screen under the headline. The app header at 1:1, as it stands on githost main (only the brand changes). A README banner on a code host's light and dark themes. The app icon, an empty state with the dog asleep, and a sticker. |

Earlier rounds are kept for the record: `01-sheet-worlds` (round 1, material worlds) and `02-light` to `04-in-use` (round 2, the light and the L figure, rejected by the owner).

## Why this

- **A character, not a diagram.** The owner pointed at the octocat, which says nothing about git and is loved anyway. A dachshund is a warm pun on the name, a dog that's mostly room. It doesn't explain agents or repositories, and it isn't servile: it's company, someone you'd be glad to find in the room when you open it in the morning.
- **The hand is scissors.** Every piece is cut. The outlines are smooth curves resampled into short, slightly wandering cuts, with a sharp turn where the scissors would turn (the tail tip, the paws). The pieces overlap with a faint paper lift, and the ground has a fine grain. It's Matisse's cutouts as a spirit, not a quotation. No other route in this round has this hand, and it's what keeps the dog from being clip art.
- **It's as long as the room.** The body stretches while the head, legs and tail stay the same, so one character makes the favicon (short), the README banner (long) and the front page (screen-wide). That's the whole system, with nothing to learn beyond it.
- **It moves.** brand-lead found the first hero dog stiff, with legs like stumps, so each leg is now cut as one articulated piece (thigh, wrist and a forward paw) and swung from its hip. That gives the dog four things to do:
  - **Trot:** the hero pose. Diagonal pairs move together, the ear flies back, the head comes up and the tail is up in a sickle with a flick.
  - **Stand:** it listens.
  - **Play bow:** chest down on its forearms, rump up on straight hind legs. On a body this long the bow becomes a long slope, which only this dog can do. It's for invitations: "Create a longroom", a first push.
  - **Sleep:** chin on paws, for waiting and overnight runs.
- **The word is cut from the same paper.** Bricolage Grotesque 800 (OFL) is run through the same scissors as the dog. Red Hat Text stays the interface face.
- **The colors are paper colors:**
  - cobalt `#2340c4` and coral `#ff6a4d`, with blush `#ffd5c2`, for brand moments: the README, stickers, the icon;
  - in the product, the dog is ink `#1b1a1f` with a vermilion `#ff5a36` ear on paper `#f3ede2`, or coral on night `#141318`;
  - the colors are cut flat and never blended. It's bold enough to be "not a bank", and handmade enough to be warm.
- **The headline** is the front page's current line, which doesn't name the dog. The dog runs under it like part of the room. If the owner likes the dog, the copy could meet it halfway, but that's strategy's call.

## What I tried and dropped this round

- **Generative line fields** (a field of hairlines, converging threads, a dragged long stroke): they came out as a waveform, a network diagram and a smudge.
- **A heron** (the patient watcher) and **a caterpillar** (many segments, one body), in the same cut paper. The heron is elegant but reads as a flamingo in coral, and herons are common in logos. The caterpillar is a picture-book character. The dachshund has the most warmth and the best joke.

## Still to do if it's chosen

- The 16px favicon, placed by hand on the pixel grid. For now it's the head drawing scaled down.
- A few more seeds of the cut, so the dog isn't identical everywhere: the same dog, cut again.
- A motion study: the trot as a loop, and the dog waking, stretching longer and settling. The legs are already separate pieces on hips, so it's a matter of animating angles.

## Source

All of it is TypeScript in `src/`. It runs with `NM` pointing at a node_modules holding `playwright-core`, `opentype.js` and the `@fontsource` packages (Bricolage Grotesque, Red Hat Text). Nothing in it names a machine path.

- `paper.ts`: the scissors (smoothing, the cut, corners, grain and lift, glyph contours);
- `creatures.ts`: the dog (stretch, and the stand, trot, bow and sleep poses), plus the heron and caterpillar studies;
- `pword.ts`: the cut-paper wordmark;
- `dogapps.ts`: the colors, icon, hero, app header and README banner;
- `b05-dog.ts`, `b06-dog-in-use.ts`: the boards;
- `gen.ts`: the dropped generative studies and the seeded random generator;
- `shot.ts`: renders through `$PROGRAM_BROWSER` with screencast frames, scaling by zoom.

The round 1 and round 2 sources are kept beside them for the record.

To build a board:

    export NM=$TMPDIR/tools/node_modules
    node src/b05-dog.ts > $TMPDIR/b5.html && node src/shot.ts $TMPDIR/b5.html $TMPDIR/b5.png 1800 1900 2
    magick $TMPDIR/b5.png -quality 84 boards/05-the-long-dog.webp
