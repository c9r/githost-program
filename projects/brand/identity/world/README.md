# githost: the slide, in marigold night

*id-world, round 2, 2026-12-11. For the owner, via brand-lead.*

![githost.ai hero, stickers, README and docs](11-in-use.webp)

## The work

**A world first, then a mark that couldn't come from anywhere else.**

**The world is marigold night:** deep night-indigo and saffron. No one in developer tools owns this pair. GitHub is black and white, GitLab orange and purple, and Linear, Vercel and the AI tools sit in grays and violets. It's warm without being soft and confident without shouting, and it belongs to the hour githost lives in: work handed off in the evening, landed by morning, all of it in the open.

**The mark is the slide:** the world's sun, cut once above its middle, with its halves stepped apart. Night over saffron, the sun at the horizon in the moment it moves. You could draw it from memory after one look: a half-moon cap, a bowl, and a step between them. It isn't a picture of git or of hosting. It holds the spirit the way a swoosh holds motion. Something moved, in plain view, and it can move back. The story (a step taken that can be slid back, room to try, trust in what lands) belongs in the brand book. The mark doesn't need it to work.

![The mark](07-mark-the-slide.webp)

- **Drawn from four numbers:** a disk of radius r, a cut 0.28 r above center, a gap of 0.086 r, and a step of 0.83 r. Below 32px a second drawing opens the gap and step so the cut never fills in (`svg/mark-small-16-24.svg`).
- **Two colors by default:** night cap over saffron by day, paper cap over saffron at night. One-color versions work in night, paper or saffron. The app icon and favicon are a night tile, which keeps the dusk on any background.

## The world, as a system

![The world](08-world-marigold-night.webp)

- **Color roles, day and night:** Night, Saffron, Paper, Dusk, Twilight, Haze, and Amber, which gives saffron a voice in text by day. Saffron is never used as text on a light ground. Every text pair is measured: night on paper 15.4:1, twilight on paper 5.3:1, amber on paper 5.4:1, haze on night 7.9:1, saffron on night 9.2:1.
- **Type:** Bricolage Grotesque for display and the wordmark: warm, upright, a little handmade in the curves, modern without being odd. Red Hat Text stays as the product's text face. Both are open fonts.
- **A way of drawing:** the slide works on anything, not only the mark: a headline, a card, a chart, history drawn as a stack of stepped slices. The rules are one cut per surface, and the step is always horizontal, to the right below the cut. That single move is what makes a page feel like githost without the mark on it.
- **Pattern and motion:** the sun in every phase as a pattern. The mark moves once, on arrival or when something lands: it cuts, steps and settles in 240 ms, and undo plays it backward.

## It holds up among real brands

![Recognition](09-recognition.webp)

I drew stand-ins of well-known marks at real sizes: a home screen at 64px and 29px, light and dark, and browser tabs at 16px. Night-indigo is the only dark-blue tile on the screen and the only one with a step in it, so it's easy to find again in the shuffled row. brand-lead asked for tests against the readings it could be mistaken for, so they're on the board:
- **A lowercase "e":** the high cut and wide step leave no closed upper loop, so there's no letter to read.
- **A burger:** a burger is three symmetric layers. The slide is two unequal pieces out of line, and it reads as one disk moved. The thin cut and wide step from sheet 06 are what fixed this.
- **Pepsi's globe** is the closest family, a divided disk in two colors. But Pepsi divides the inside of an intact circle with a wave, while the slide breaks the outline. The silhouettes differ, even at 16px.
- **An honest weakness:** on a near-black wallpaper the night tile loses its edge, and the mark carries the icon alone. It manages.

## In the product, and out in the world

![Product, day and night](10-product-day-and-night.webp)

The overview is redrawn with the world's colors as roles. Saffron appears only where something matters: the active place, the chip that asks for your view, a person's avatar. Agents are night squares and people saffron circles, as the UI already draws them. Status keeps its own green. The measured contrast of every text pair is printed under each page, and all of them are at least 4.5:1.

Board 11 (top of this page) shows the githost.ai hero, which is built from the world rather than placed around the mark: a huge sun, cut and stepped, rising off the edge of the page, under product's new claim. It also shows stickers, the README's top on GitHub, and a docs page.

## The alternate: the sail, in saffron day

![The sail](12-alternate-the-sail.webp)

A quarter disk sweeping into its own hollow, drawn from two circles of one radius. Its world flips the first: saffron is the ground and night the ink, more poster than dusk. It's ownable and holds at every size, so it's a real alternative. But it says less: it has energy and no story, and at size its sharp tail can read as a fin. I recommend the slide.

## Another name

![Carrying another name](13-carrying-another-name.webp)

The symbol never touches the letters, so a rename only resets the wordmark. Shown with githost, longroom (the naming fallback) and stet.

## What I explored and threw away

The exploration sheets are kept so you can see the range. **01** has eight worlds by form, 64 marks generated from color and shape, not from concepts: open rings, soft squares, overlaps, steps, lines, g monograms, petals, windows. Seen cold, most were generic (pinwheels, quads, g's, flowers). Three stuck after looking away:
- **The open ring with a guest dot** (01 1.1, 02, 03): warm, but it always read as a C with a dot, a letter and a fintech cliché. Dropped.
- **The loop in the line** (01 5.4, 02, 03): the most memorable gesture on the sheet. id-gesture found it independently and is carrying it, so I left it to them. This world is built to carry their mark if it wins.
- **The echo** (01 3.5): too weak as a mark. It's kept as a drawing device.

What did survive was the color. Saffron on night-indigo was the strongest idea on the first sheet, and brand-lead asked me to build the world from it. **04** has 24 marks made only from that world's parts (disks, open rings, dots). Two of them stood out from the rest: the slide (W22) and the sail (W21). **05** and **06** refined the slide against the "e" and burger readings: a thinner cut, a bigger step, an off-center cut, a ghost of the starting position (too fussy), and the two-color dusk version, which is the one.

## Files

- `svg/`: `mark-dusk-on-light`, `mark-dusk-on-dark`, `mark-one-color-{night,paper,saffron}`, `mark-small-16-24`, `app-icon`, `favicon`, `lockup-githost-{light,dark}`, `lockup-{longroom,stet}-light`, `alt-sail-mark`, `alt-sail-app-icon`. The wordmarks are outlined from Bricolage Grotesque 600 (OFL).
- `src/`: the generators. `slide.mjs` is the mark's geometry, `marks.mjs` holds the palette, lockups and wordmark outlining, and `build-svg.mjs` writes `svg/`. `b07`–`b13` and `sheet*` build the boards. They need `opentype.js`, `@fontsource/bricolage-grotesque`, `@fontsource-variable/*` and `@fontsource/red-hat-text` in `$TMPDIR/tools`, and render through `projects/brand/tools/shot-zoom.mjs`.
- The brand stand-ins on board 09 are rough drawings made for an internal recognition test, not the real artwork. They aren't for use anywhere else.
