# Longroom: the world (lr-world)

*lr-world, 2026-12-12. One of four designers on Longroom's visual identity. My starting place is material, color and type: what the room is made of, what its light and surfaces are, and a mark that falls out of that world rather than illustrating a concept.*

## Where it stands

**Round 1, wide sheet, sent to brand-lead for curation.** Nothing is drawn carefully yet.

![Sheet 1](boards/01-sheet-worlds.webp)

`boards/01-sheet-worlds.webp`: ten worlds. Each has a palette, a typeface, a rough wordmark, the mark that came out of it, day and night grounds, the favicon at 16, 32 and 64, and the app header. Every row states its doubt.

| # | World | Material and light | Type | Mark sketch | My read |
|---|---|---|---|---|---|
| 1 | Oak | honey oak, paper, ink. The clay grows up into wood | Fraunces 600 | the long L: an ink upright on an oak floor that runs under the word | strong as a wordmark idea; the oak must stay light and clear |
| 2 | Vellum & rubric | vellum, iron-gall ink, a vermilion capital | EB Garamond 500 | the rubricated L | warm and literate; risks reading as heritage or legal |
| 3 | Brass key | brass on baize green | Schibsted Grotesk 700 | the key fob: a long tag with one hole | the best *object* on the sheet. Keys are credentials, so the story is true to the product without being a diagram |
| 4 | The long o | limestone, shadow blue, one patch of sun | Instrument Sans 600 | the name's two o's become one long room | the most *Longroom-specific* idea; lives or dies on drawing the wordmark |
| 5 | Bound volumes | oxblood leather, gilt, cream | Gloock | a spine with gilt bands | the most old-world; the spine is close to a diagram |
| 6 | Cyanotype | Prussian blue and white paper | Spectral 600 | a barrel vault | the color is good, the vault is too near round 1's doorway |
| 7 | Lamplight | walnut and lamp amber, dark-first | Instrument Serif italic | a lamp shade and bulb | a mood more than a system; fights the paper UI by day |
| 8 | Stones, carried | the current paper, ink and clay | Host Grotesk 600 | the stones | the baseline to measure the others against |
| 9 | Cloister | limestone, moss, sage | Hanken Grotesk 600 | an arcade of three | green reads health or sustainability |
| 10 | Chalk & signal | graphite, chalk, signal yellow | Familjen Grotesk 700 | an `lr` monogram tile | the most modern and least warm; tries "LongRoom" camel case |

**What I'd take forward, if asked:** 1 Oak (with its long L), 3 Brass key (with the fob), and 4 The long o. These three are the most different from each other, and each has a mark with a form of its own. A cross is also possible: the long-o wordmark set in the oak world.

**How the name is written:** I've tried all three. My lean is "Longroom" with one capital: it reads as a proper name and still works as a common noun ("a longroom"). "LongRoom" looks like a product of 2010. Lowercase "longroom" suits the grotesk worlds.

## Rules I'm keeping

- Red Hat Text stays the UI face throughout; the change is in display type, color and mark.
- Open fonts only (Fontsource, OFL). Board scripts are TypeScript in `src/`.

## Rendering

    cd $TMPDIR/tools && npm init -y && npm pkg set type=module && npm i playwright-core @fontsource/<faces…>
    FONTS=$TMPDIR/tools/node_modules/@fontsource node src/sheet1.ts > $TMPDIR/tools/sheet1.html
    node $TMPDIR/tools/shot.ts $TMPDIR/tools/sheet1.html $TMPDIR/tools/sheet1.png 1900 2800
    magick $TMPDIR/tools/sheet1.png -quality 86 boards/01-sheet-worlds.webp
