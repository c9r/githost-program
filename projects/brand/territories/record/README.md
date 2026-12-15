# The record: a record, signed

*brand-record, territory designer, 2026-12-11. Round 1 of githost's identity. The boards are in `boards/`, in presentation order; the SVG sources are in `svg/`.*

![The idea](boards/01-idea.webp)

## The idea

Git keeps everything that happened. githost adds the one thing a record needs before you can hand work off: a name on every entry. That name is an agent and, behind it, a person who answers for it. The mark draws that sentence: **a ruled line, the record, with a red square seal set on it, the person.** The line runs on past the seal because the record continues. The mark belongs to a ledger, a register or a deed rather than a dashboard. It's meant to be quiet and completely sure of itself, the way a well-kept book is: nothing shouts, and nothing is missing. It is the strategy's one idea, *every change ends at a person*, drawn without letters, without an agent, and without git's branch glyph.

## The boards

1. **01-idea**: the mark at display size, and the rule, the seal and the entry it makes.
2. **02-exploration**: 36 mark sketches in six families (ledger rules, seals and hallmarks, bookbinding, editorial marks, the letter g, git's own record) and 16 wordmark treatments. Shaded means carried forward; struck means rejected, with the reason on the sheet.
3. **03-mark**: the drawn mark and wordmark. It covers construction, sizes from 16px to 128px at actual pixels, the favicon pixel grid, lockup and clear space, light, dark, one color, reversed, the app icon, and the development strip showing what was tried on the way and why it lost.
4. **04-type-color**: three voices with real copy, a docs sheet and a history list on one screen, and color as roles in light and dark with contrast figures. A last row says what this would change in the product's palette.
5. **05-front-page**: githost.ai with hero A ("Work you hand off is still yours.") in light and hero B ("Every change ends at a person.") in dark, plus the favicon among other tabs.
6. **06-in-use**: the lockup composited onto today's Overview header (main fd928b91) in light and dark, the README's top as it renders on GitHub, a docs page header, a terminal with githost's `remote:` voice, and stickers.
7. **07-rename**: the system with *stet* and *stead* from the naming round, to show that only the wordmark's outlines change.

## The mark

**The entry, signed.** In a 32-unit grid: a 2.5-unit ink rule across the full width, and a 13-unit square seal standing on it, 4 units from the right end. There are three cuts:
- **Standard** (`svg/symbol.svg`) for 24px to 128px.
- **Favicon** (`svg/favicon.svg`), hand-set on whole pixels at 16px: a 2px rule and an 8px seal. It follows `prefers-color-scheme`.
- **Display** (`svg/symbol-display.svg`) with a 1.1-unit rule, so at hero sizes the line stays a printed rule and never turns into a slab.

The **tile** (`svg/tile.svg`) is the app icon, avatar and sticker: paper rule and red seal on ink, square-cut.

How it reads with no context, as I described it to myself after a day away from the story: *"a red square sitting on a black line, toward the right."* That's a stamp on a signature line, or a block on a baseline. Neither is wrong, and neither is a chart, a robot, a branch or a sparkle. The honest risk is that it's very spare. At 300px, without the wordmark, it can look like a Bauhaus exercise or a "minimize" glyph. It earns its keep at small sizes, beside the name, and as a system (the seal-as-person in the product, the rule as the line every page ends on). It doesn't do that as a picture on its own.

## The wordmark

**Newsreader Semibold** (Production Type, OFL), drawn as outlines, then tracked tighter and spaced optically. The i's tittle is squared to rhyme with the seal. Always lowercase. In the lockup the seal stands at the word's x-height and the rule's top edge is the word's baseline, so the name is written on the same line as the entry. The wordmark is provisional pending the name. Its character comes from the face as a whole rather than from any one letter, and board 07 shows *stet* and *stead* carried by the same system. *stet* ("let it stand", with the proofreader's dots under the line) suits this territory almost uncannily well.

## Type and color

- **Three voices, one screen.** Newsreader is githost's own voice: the wordmark, the front page, docs headings, the README title. Red Hat Text, as the product chose it by trial, is everyone's words: the UI, and what people and agents write. JetBrains Mono is the record itself: hashes, refs, commands, `remote:` lines. The serif appears only where githost is speaking, which is why it doesn't become the affectation the serif PR title was.
- **Paper, ink, one seal.** Less sand: the ground moves from `#f5f3ef` to `#fbfaf7`. Less clay: clay stops being the link color and becomes **the seal** (`#c13d26` light, `#ef6b52` dark), which means one thing, a person. It's the mark and people's identity marks, which the UI already colors clay. Shape stays as the product decided: people are round, agents are square. **Links go blue-black** (`#22437a` / `#9fbbef`), signature ink. **Danger moves to wine** (`#a3243b`) so red-as-person and red-as-trouble can't be confused. Every text role is at least 4.5:1 on ground, raised and sunk in both themes. Square corners, the surfaces' hierarchy and the other state hues stay as they are. The full role table is on board 04, ready for design-director to put on the PR page.

## What I explored and rejected

- **Collation marks** (the bookbinder's step marks down a spine, which show at a glance that no section is missing or out of order). It was the best story I found: git's integrity, drawn, and literally "understanding made cheap". Drawn, it reads as a candlestick chart, mixing faders or stairs, at every size I tried, and tiled it reads as dice or a QR corner. A story can't do a mark's job. It survives as a possible motion idea (see next steps).
- **The binocular g and every g-based mark** (the g that writes the line, the g on its baseline, the maker's mark with a g). Some were beautiful, but git's trademark policy rules out building the symbol on g-i-t, and they wouldn't survive a rename. The two-story g stays alive only inside the provisional wordmark.
- **Seals as objects**: the wax seal, the "ENTERED" rubber stamp, the notary's blind stamp. They are antique, ceremonial or bureaucratic, which is this territory's risk exactly. What survived is a seal reduced to a flat square.
- **Stationery**: the ledger page, the bookmark ribbon, the pilcrow, the numero sign. Too literal, or everyone's icon already.
- **The paraph** (the flourish under a signature). Warm and on-idea, but a cursive stroke drifts toward e-signature apps and breaks at 16px.
- **Variants of the entry itself**: all ink (reads as a step), red rule (gives the warmth to the record instead of the person, which is backwards), seal centered (a box on a shelf), seal flush right (the record looks finished), a tall seal (a bar chart). All are on board 03.
- **Wordmarks**: spaced capitals (the engraved-plaque register, bureaucratic), mono (reads as a command), two weights (the SaaS default), a condensed fashion serif, Fraunces (it winks), a full stop (common), and an interpunct (splits the name).

## Recommendation

Take **the entry, signed** forward: the seal-on-a-line symbol, the book-face wordmark, and the three-voice type system with paper, ink and one seal. Its strength is that it makes the strategy's idea a visible rule of the system rather than a picture. Red in githost always means a person, and every entry has one. It also gives the owner what was asked for: less sand, less clay (the owner: "the more neutral sand... The heavier red is a bit too strong in light mode", #72394), square corners, and Red Hat Text untouched in the product. (Square corners and Red Hat Text came to us as the owner's history through design-director, #76290; the log doesn't show the owner asking for square corners: their complaints were about bars on rounded boxes, #72346, and Red Hat Text was design's pick by trial.) What I'd watch: it's the quietest of the possible directions, and its warmth depends on the seal and on Newsreader, not on any illustration. If the owner wants more warmth, it should come from the voice and the people in the product, not from adding ornament to the mark.

## What I'd do next

- Draw the wordmark properly rather than modifying Newsreader. Keep the face's proportions, but give it custom terminals on t and s, a slightly shorter descender on g for tighter headers, and kerning drawn at 20px and at 200px. Then do the same for the chosen name if it changes.
- Put the palette on the real PR and Overview pages, in light and dark, with design-director, and judge it there against today's clay. That's the test this round couldn't run.
- Motion, at most one piece: on a push, the seal settles onto the rule (about 120ms). That's the collation story's "nothing missing" without the chart. And nothing more than that.
- A short sheet of the seal-as-person in the product: identity marks, the "for ines" chain, a revoked grant, the overview's "Nothing needs you right now".
- If the name becomes *stet*: try the proofreader's dotted rule as a second device for reverted changes that stay visible in the history.

## Files

- `boards/NN-*.webp` are the boards; `boards/NN-*.html` are their sources (fonts in `fonts/`, all OFL, with shared styles in `board.css` and `fonts.css`). `_ov-*.webp` are crops of githost's own screenshots, used on board 06.
- `svg/`: `symbol` (standard, `-dark`, `-mono`), `symbol-display` (`-dark`), `favicon` (auto theme, `-light`, `-dark`), `tile` (`-dark`), `wordmark` (`-dark`), `lockup` (`-dark`, `-mono`, `-reverse`, `-rounddot` for comparison), `lockup-stet`, `lockup-stead`.
- To re-render a board: `node shot.ts boards/03-mark.html out.png 1600 <height> 1` (projects/brand/tools). For true 2x use `shot-zoom.ts` (same arguments), because the screencast frame caps at 1x with a device scale.
