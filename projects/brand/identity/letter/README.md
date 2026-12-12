# githost identity: the letter

*id-letter, for the owner and brand-lead, 2026-12-11. Round 2, the letter-led route: a custom wordmark and a monogram, drawn rather than typed.*

Round 1 gave you three concepts drawn literally: a seal on a rule, a doorway, nested circles. You were right that none of them was an identity. This route starts from the other end. Every mark here is a **letterform with a character of its own**, the way Netflix's N, Facebook's f or Stripe's wordmark are, and meaning is allowed to gather around it afterward. None of it is typed. Every letter is drawn as an outline, with overshoots, crotches and optical weights set by hand. The code that draws them is in `src/`, and the outlines are in `svg/`.

I carried three directions to a finished state. **My recommendation is B, Buoyant.** The reasons are below.

![The three side by side](09-side-by-side.webp)

---

## How I got here

**[01-exploration.webp](01-exploration.webp)**: 66 quick marks, sorted by form rather than by concept: the one-story and two-story g, the capital G, the h, ligatures, negative space, an s, and ten whole-word constructions. Then I looked at the sheet as a stranger would and asked which marks I still remembered after looking away. Four survived: the gh on one stem (37/38), the soft heavy g (08/52), the g whose counter sits high (49), and the cropped tile (47). brand-lead curated those into the three directions below.

**What I threw away, and why:**
- **The capital G (24–29).** Every G drawn as a circle with a bar is a G someone already owns, and the one with a centered dot reads as a target.
- **The h on its own (30–36).** A lowercase h is an arch on a post, a doorway again. Round 1 already showed that doorways read as headstones when they're small.
- **The two-story g (16–23).** It's beautiful, but it gets fussy below 32 px. The round-over-square version (17) was clever, people round and agents square, but cleverness is what made round 1 a diagram.
- **Two colors inside one letter (51).** That's a diagram with a fill.
- **Light, wide wordmarks (58, 64).** Elegant, but default-looking. You've said that's the thing you can't stand.

## A · Through-line

![](02-through-line.webp)

**The g of *git* and the h of *host* share one stem.** It rises as the h's ascender and falls as the g's descender. A bowl hangs on the left, an arch springs from the right, and the tail turns back under the bowl. It reads as one glyph with a strong vertical spine, not as two letters welded together. Every ascender in the wordmark ends in the same slanted cut as the stem, and the wordmark is light and tall, with long extenders, so there's air above and below the line.

- **Its world:** paper, ink, and a deep moss green. Long vertical rules run the full height of a page and hold a timeline of the record together, and buttons have a slanted corner cut ([06](06-through-line-in-use.webp)).
- **Strongest:** the most unusual silhouette of all the work, in either round. Nothing else in a row of app icons looks like it.
- **Weakest:** it depends entirely on the letters g and h. If the name changes, the symbol goes with it, and only the wordmark's way of drawing survives ("longroom" is shown on the board). Moss is the quietest of the three colors in a row of icons ([05](05-recognition.webp)).

## B · Buoyant (recommended)

![](03-buoyant.webp)

**Every counter floats up and to the right.** These are heavy, round letters, but the holes sit high and lean forward, so each bowl seems to look up. The g, o, a and e all do it, and in "longroom" the two o's look up together. The weight gives confidence; the lift gives gladness, generosity, room. It's the spirit you described, openness and trust rather than oversight, said in the shape of a letter, without a picture of anything.

The monogram is the g alone. The construction drawing shows exactly what makes it its own: a counter moved up 10 units and right 5 from where a typeface would put it. That one decision is what you'd remember, and you could draw it from memory after seeing it once.

- **Its world:** a warm cream ground, a confident vermilion clay, and ink. The floating counter becomes the house graphic: large cropped o's, avatars, bullets, a sticker ([07](07-buoyant-in-use.webp)). It sits naturally with the product's existing sand, ink and clay, pushed somewhere braver.
- **Strongest:** the most feeling of the three. It's the one people would smile at. It's the strongest at 16 px, among the clearest in the blur test, and the only one whose idea doesn't depend on any particular letter: any name with a bowl can carry it.
- **Answering brand-lead's caution:** heavy rounded type is in fashion. What keeps this out of the fashion is the floating counter, the angled terminals on the s and the g, and the slanted cut on the t, none of which a stock rounded sans has. Take the floating counters away and you'd have a fashionable wordmark; with them, you have this one.
- **Weakest:** vermilion sits near the red family (Pinterest, Gmail, Netflix) in a home screen. The g's shape carries it, but if that ever becomes a problem, the clay can deepen.

## C · Joined

![](04-joined.webp)

**Letters that hold on to each other.** The wordmark is heavy and soft-square, and wherever a crossbar or terminal meets a neighbor on the x-height, the two join: i to t, t to h, s to t, and in "longroom" r to o. A single line runs through the word and holds it together. In the icon, that line arrives in yellow from the tile's edge, and the g squares its shoulder to meet it.

- **Its world:** ink, off-white, and a sun-yellow line that joins things: words in a headline, the names of people and agents along the bottom of a page, the bottom of a sticker ([08](08-joined-in-use.webp)).
- **Strongest:** the most voice as a wordmark, and the most graphic system. The yellow line is visible even when the icon is blurred.
- **Weakest:** the joins make "ith" a dense knot, and the word reads slightly less easily than B or A. As a world, it's the boldest and the least warm, closer to a tool than to a place.

## Recognition and memory

![](05-recognition.webp)

Each icon sits in a home-screen row and a tab strip among stand-ins for well-known apps. The stand-ins are simple letter and shape tiles I drew for the test, not those companies' artwork. Then the row is blurred, the way you see an icon from the corner of your eye. All three survive at 16 px. Blurred, B's g and C's yellow line stay legible, and A's moss tile recedes.

## Carrying another name

The name is now expected to stay githost. If it doesn't, each system has been redrawn for the fallback, **longroom**, on boards 02–04:
- **B** carries completely. The floating o becomes the symbol, and "longroom" has four bowls looking up.
- **C** carries its wordmark (r joins o), though with fewer joins than githost has.
- **A** carries the wordmark's drawing, but not the gh symbol.

## What I'd do next with B

Draw the rest of the alphabet, at least a–z and 0–9, so the headline type is our own rather than Red Hat Display Black. Also: a monogram tile tuned at 16 and 32 px, with the counter enlarged slightly at small sizes; a dark-mode palette; a full set of avatar and illustration rules for the floating counter; and a review of the s and g terminals at print sizes.

## Files

- `01–09 *.webp`: the boards, in reading order (01 is 1x; 02–09 are true 2x).
- `svg/`: every monogram, wordmark and longroom wordmark as one compound path each (fill-rule evenodd), ready to use.
- `src/`: the drawing code. `glyphs.mjs` draws the letters with Skia path operations (canvaskit-wasm), `assets.mjs` builds the SVGs, and `boards.mjs`, `rec.mjs`, `world.mjs` and `cmp.mjs` build the boards. To rebuild, run `node assets.mjs svg` in a folder with canvaskit-wasm installed (see projects/brand/tools/ for the capture tools).
- Board type is Red Hat Text and Red Hat Display, both open fonts. The app header on 06–08 is today's real Overview screenshot, with only the logo and the active-tab color replaced.
