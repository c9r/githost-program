# The host

*brand-host, 2026-12-11. Territory 2 of 3 in round 1 of githost's identity. For the owner and brand-lead.*

![The idea](01-idea.webp)

## The idea

**The light is on. Someone is home.** A host keeps a house: they open the door, say who may go where, and answer for what happens under their roof. That's exactly the job githost gives a person. You invite agents in, your grants are the house rules, git is the guestbook every guest signs, and every change ends at someone with a name. So the identity is a doorway with the light kept on over it. The arch is the house and its rules, drawn with an architect's exactness. The fanlight is the one warm thing: the sign that someone is in and answers for it. Ink holds the structure, and clay is only ever that light. It's the strategy's one idea, *every change ends at a person*, drawn as a place. In a category of factories, fleets and mission control, where the person is an operator at a console, githost would be the only identity that looks like a place a person keeps. It's warm without being cozy, because a well-run house is a serious thing.

## The boards

1. [01-idea.webp](01-idea.webp): the idea, and how the house maps onto the product.
2. [02-exploration.webp](02-exploration.webp): thirty-seven marks, each at drawing size, 32 px and 16 px, light and dark, and the word set in ten faces.
3. [03-mark-wordmark.webp](03-mark-wordmark.webp) ([2x](03-mark-wordmark@2x.webp)): the fanlight's construction, three candidates from 16 to 64 px in light, dark and one color, the drawn wordmark against the typed one, and the lockups.
4. [04-type-color.webp](04-type-color.webp): type, and color as roles in light and dark, set on a product surface.
5. [05-in-use.webp](05-in-use.webp): the app header composited onto the real Overview, the favicon in a tab strip in light and dark, the githost.ai hero with both of the strategy's lines, the README's top as GitHub renders it, a docs header, a terminal, and stickers.

## What I explored, and what I rejected

The sheet went wide on purpose: doors and thresholds, the house, keys (a grant is a key you hand someone), letters, and hospitality.
- **The hospitality props (cup, desk bell, welcome mat, open hand, place setting)** are exactly the "cozy and unserious" risk. A tech lead won't stand behind a coffee cup. A bell says service, not stewardship.
- **Houses and roofs (gable, roofline, a tag as a house)** are real-estate generic. A roof over a dot on a line is too close to git's own glyph.
- **Keys and keyholes** carry the grant idea well, but they read as security products: padlocks, password managers.
- **Four panes with one lit** is too close to a well-known operating system's logo. **The exit icon** (a door swung open in perspective) is the log-out glyph.
- **Letters (an h as a doorway, g under a roof, the i's tittle as a lamp)** were cut when the trademark question came up. git's policy bars "git" as a syllable in another product's name, so the symbol has to stand on the idea and not on the letters. The lamp survives in the wordmark as a bonus, not as the idea.
- **The enfilade** (doorways one behind another, authority narrowing) was the best concept on the sheet and turned to mush at 16 px.
- **Ten faces for the word.** The warm serifs (Fraunces, Young Serif, Instrument Serif) were each either someone else's 2023 or a costume. Newsreader and Gloock belong to the record territory. So the warmth is carried by the mark, the color and the words, and the type stays exact.

**Sketch 04 (a lamp over a door) led, and then had to change.** An arch with a dot centered above it is the generic "user" icon: a head over shoulders. Moving the lamp beside the door (C, Porch light) fixed that, but the lamp then floats free of the building. Moving it into the architecture, as a fanlight, gave the final mark. Then a second problem showed up at size: beside the word, a squat arch reads as a lowercase n ("ngithost"). So the door got taller (the opening is 2¼ times as high as it is wide) and stands on a step. A letter never has a threshold.

## The recommendation

**A · Fanlight**, with the drawn wordmark.
- **The mark** is drawn on a 32-unit grid with a 4-unit stroke, every edge on an even unit, so at 16 px each edge falls on a whole pixel. It comes in three cuts:
  - small, pixel-fitted, for 32 px and under (favicon, header);
  - large, with lighter jambs and step, for about 48 to 200 px;
  - the drawing, a fine architect's line with glazing bars in the fanlight, for heroes and print.

  It works in one color: the fanlight simply becomes ink.
- **The wordmark** is Red Hat Display Semibold, the display cut of the product's own family, redrawn as a single outline. The spacing is closed for display sizes, and the i's tittle becomes the clay lamp. The brand speaks in the display cut and the product reads in Red Hat Text: one voice at two sizes. It's lowercase, always.
- **Color** is a lit house at evening. Ground moves from sand to a warm white (#fbfaf7), and clay (#b4481f, #e8875c in dark) means only the light: the mark, focus, the current place, and the one invitation on a marketing page. Links leave clay for a painted-door blue (#2c5378, #9fc2e3 in dark), and the primary action in the product is ink. That answers the owner's "less sand, less clay" without going cold. Ink, the dark theme, the state hues and square corners stay as design-director has them. Every text role is at least 4.5:1 on its grounds: clay is 5.2:1 on ground and 4.7:1 on sunk.
- **The alternate is B · Open door,** the boldest silhouette on the sheet and the strongest in a row of tabs. It says "come in" more than "someone answers", so it's less of the idea.

**Where the territory is weak, candidly.** "Host" means a server to most developers. The idea works because the picture is a house rather than the word: a doorway needs no name. A heavy, solid door at large size reads like a monument, which is why the large and drawing cuts exist. And the warmth depends on restraint. Add a second warm color, a rounded corner or a cup of coffee, and it tips into cozy.

## If the name changes

Nothing in the symbol depends on "githost". The door, the fanlight, the step, the colors and the rule that clay means only the light all carry to any short name. The wordmark is drawn from Red Hat Display by the same method (src/draw.mjs takes any `text`). If the new name has an i or a j, the lamp becomes its tittle; if not, the lamp stays in the mark alone and the word is all ink. A name that sits naturally beside a doorway (house, home, porch, keep) would make the system sing, but that's the naming round's call, not mine.

## What I'd do next

- Hand-correct the wordmark's outlines: the g's ear and the t's terminals drawn to sit with the door's square-cut jambs, and a lighter tittle stem gap at 20 px.
- Test the 16 px favicon on real Windows and Chrome tab strips at 1x, and draw a 16-unit hinted version if the step blurs.
- Draw the fanlight's glazing-bar drawing as a small family: the door in plan for docs diagrams, a lit window for empty states ("Nothing needs you right now"). The house as an illustration system, used sparingly.
- With design-director, put the role palette on the real PR page in light and dark, and judge the warm white against the sand there, not on a board.
- A die-cut door sticker, printed, to see whether people pick it up.

## Sources

- `svg/`: marks (each cut, dark and one-color variants, a scheme-aware `favicon.svg`) and wordmarks, as outlines. `mark-fanlight.svg` is the small cut, `mark-fanlight-large.svg` the large one, `mark-fanlight-drawing.svg` the drawing.
- `src/`: `marks.mjs` (the 37 sketches), `draw.mjs` (the marks and the wordmark), `build-sheet.mjs` and `build-boards.mjs` (the board HTML), and `fonts.css`. See `src/README.md` to regenerate.

## Revisions (board 06, after brand-lead's first read)

[06-revisions.webp](06-revisions.webp). **At 16–32 px the slab read as a headstone,** so three ways out were tested at 96, 32 and 16 px and in a tab. I'd carry **1 · Threshold line**: the slab becomes a 2-unit sill (one pixel row at 16 px), so the door still stands on a floor and never reads as an n. 2 · Open base is an n again beside a word, and 3 · Lintel reads as a π or a shrine gate. **The drawing loses its glazing bars and its double step,** so it's the same door as the mark at every size, not a Georgian front door. **Beside "stet"** (the naming round's first choice) the lockup holds, but the pairing is borrowed: stet's native symbol is the proofreader's row of dots, which the record territory owns. With "stead", the second choice, the door would be native. Sources: `svg/mark-rev-*.svg`, `svg/mark-drawing-barless.svg`, `src/build-06.mjs`.
