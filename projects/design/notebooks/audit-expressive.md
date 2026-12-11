# Audit: Expressive, move by move, marketing or app

*design-sys, 2026-12-11. Lead stopped the three directions after the owner's verdict: "You also seem to be applying marketing site design trends to an application, which is very bizarre. None of the designs you have sent look good." This audit covers what Expressive built (githost proposal/design-sys/expressive @ 43e8a0d7, pin-up 2) and what I had planned next (pin-up 2b, not built).*

**marketing**: it works on a poster or a landing page, and wears out by the fiftieth view.
**app**: it survives in a tool someone works in all day (density, scanning, diffs, states, small places).

## How I got here
I researched expression where it gets marketed, not where it gets used:
- M3 Expressive's launch material and its "4× faster" claim, which was measured on single-screen mobile tasks, not on eight hours of reviewing diffs.
- Type-trend roundups ("character is in").
- Studies judged on one PR fragment at a time, at 1x, on a board next to rivals. A board rewards whatever looks different at a glance. That is the poster's test, and I used it for every verdict.

The point of view ("quiet until it's your call") is an app idea. The execution put the poster on the one place you look most often.

## Built (pin-up 2)
| # | Move | Verdict | Why |
|---|---|---|---|
| 1 | The decision as a hi-vis lime plate (#cde736, full color fill) | **marketing** | A road sign is built to be seen once from a car. On the fiftieth review it's the loudest thing on the page and says nothing new. An app marks the primary action with weight, not with a slab of fluorescent color. |
| 2 | Chamfered (clipped) corners on the plate and the Overview's Approve | **marketing** | Ornament that means "special". It fights focus rings (clip-path cuts outlines), needs forced-colors workarounds, and appears in no tool people live in. |
| 3 | Science Gothic condensed uppercase, tracked, for signage (group heads, header sections, state word, plate title, table column heads, repo facts) | **marketing** | Poster and wayfinding type. Caps and condensed widths slow word-shape reading, and on every head it stops meaning anything (the CD's crit 5). |
| 4 | Display numerals (28px counts beside group heads) | **marketing** | A dashboard hero stat. A count in a list is read in passing; it needn't be shouted. |
| 5 | Mozilla Text for body and titles | **app** | A readable text face at 14–15px. Choosing it for "character" was the wrong reason, and the owner read it as GitHub-like, which is fine in a tool. |
| 6 | Titles at 28px, 700, −0.02em | mostly **app** | A working title size that survives 90-character agent titles at 390. The tight tracking is a display habit, harmless at this size. |
| 7 | Intel One Mono at 13px for diffs | **app** | Measured for legibility and density, where people actually read code. |
| 8 | Cool neutral ground (#f8f9f8) and near-black dark (#101211) | **app** | Calm for hours. No color competes with content. |
| 9 | Ink primary button, tonal secondaries | **app** | One clear primary, the hierarchy every good tool uses. |
| 10 | Pill buttons that square to r10 on press, on an overshooting spring | **marketing** | A demo of motion. On the hundredth click the overshoot is lag and wobble. Tools give instant, flat feedback. |
| 11 | Springs on the plate's width and the chosen glyph's dot | **marketing** | Delight once, then latency. (Reduced motion turns it off, but the default should be calm.) |
| 12 | States as commit-graph glyphs plus a word (ring open, half changes, dot ready, joined dots merged, square closed), with no filled pills | **app**, with a risk | Quiet, scannable, and never color alone. The risk: novel glyphs must be learned; GitHub's state icons are already known. Keep the word and the quietness, and reconsider the glyph set. |
| 13 | Plain numeral counters (no capsule) | **app** | Less chrome, same information. |
| 14 | Identity marks as letterless suns and framed suns | **marketing** | Abstract brand marks. In a tool you recognize who by face or initial. The CD saw them as status dots, and they are. |
| 15 | Name hues derived from the name, skipping lime | **app** | The same identity looks the same everywhere. (Skipping lime only mattered because of move 1.) |
| 16 | The graph thread: turns hang on a 2px rule, the speaker's mark on the rule, no cards | **app** | It's GitHub's own timeline form with the card chrome removed: denser, easy to scan. Baseline and alignment need care (lead's new rule). |
| 17 | Line threads in the diff without cards, on the same rule | **app** | Keeps the code and the talk about it together, and quiet. |
| 18 | Wordmark as a commit-graph glyph (ring, rule, dot) | neutral | Brand, small. Fine in an app. |
| 19 | Header sections in uppercase condensed signage | **marketing** | Navigation is read hundreds of times a day. Sentence case reads faster. |
| 20 | Repo facts as caps signage ("PRIVATE · YOU: ADMIN") | **marketing** | Meta set as a headline. It should be the quietest text on the line. |
| 21 | Repository and PR tabs: ink, a 2px bar on the current one, icons | **app** | GitHub's map, unchanged, as it should be. |
| 22 | Overview as one boxed table per group, each with its own header band | **neither: a regression** | Generic round-1 structure, and it broke the settled one grid (CD crit 1). |
| 23 | Overview: lime chamfered Approve, gray Send feedback | **marketing**, and wrong | It makes approval the primary act and drops the third choice. |
| 24 | Lately: blue underlined links | **app-hostile** | A wall of links makes the row unscannable. Link the object names in ink. |
| 25 | After the call: the decision collapses to one line, "You approved f66f042b · Change your call" | **app** | The page reflects what's true now, and the noise goes away once you've acted. |
| 26 | Merge tonal until you've decided, ink after | **app** | One primary action at a time, in the order the work happens. |
| 27 | Decision sticky at the bottom of Files changed | **app**, with a check | The act is in reach while you read the diff. At 390 it must stay one row, or it eats the screen. |
| 28 | Three equal choices; the act button names its effect ("Approve 6eae840b"); parallel factual hints | **app** | Honest, scannable, no default pushed. This is the program's settled substance, not an Expressive move. |
| 29 | Chosen choice turns paper with a filled glyph; "Choose one" at rest | **app** | One indicator per state, readable. |
| 30 | Choices and hints at 15px inside the decision | **app** | Readable. The problem was the slab around them, not the text. |
| 31 | Diff rows: full-width add/delete tints, as GitHub | **app** | Familiar and proven for scanning changes. The CD called it generic, but in a tool, "familiar" is a feature. |
| 32 | Token contrast test, axe in a real browser, 24px targets, link underlines in text | **app** | The floor for working all day. |

## Planned for pin-up 2b, not built (and now I'd drop most of it)
| Move | Verdict | Why |
|---|---|---|
| The chamfer as the corner of every container | **marketing** | It would spread the poster move to every surface. |
| Science Gothic as the body face | **marketing** | A display family pushed into body text for "voice". |
| Buttons as 3px "keys", and tabs as a row of keys | mixed | Square-ish buttons are app-normal. Tabs as filled keys trade GitHub's known tab bar for a look. |
| The Overview's decision bar as a lime sub-row under each ready row | **marketing** in form, **app** in substance | Three equal choices that open on intent belong there. The lime slab doesn't. |
| Neutral tonal plates instead of bordered boxes | **app** if quiet | Tonal grouping is calmer than hairline boxes, if done at low contrast. |
| Check annotations hung on the thread rule as turns | **app** | What's said about a line stays with the line, in one form. |

## What I'd keep from Expressive, for whatever comes next
- Quiet chrome: no color in the frame, an ink primary, state color only where a state is.
- State as a word, with a small mark, never a filled pill. Plain counts.
- The graph thread, in the conversation and in the diff.
- The decision as three equal choices: the act named by its effect, collapsing to one line once you've decided, reachable while you read.
- 13px mono diffs, tested contrast, and baselines that hold at 2x.

## What goes
The lime slab, the chamfer, caps condensed signage, display numerals, letterless suns, springs on every press, and judging work on single fragments at 1x. The next round is judged on a full working session: long lists, long diffs, the fiftieth view.
