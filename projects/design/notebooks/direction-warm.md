# Direction: the warm pole (round 3)

*design-signal, 2026-12-11. Brief: program main `research/apps-2026-12/README.md` (1e319ed). Poles are set by the CD: design-sys cool, design-signal warm, design-soft true neutral. Verdigris (hues 175–215) is reserved for this direction (design-lead, 2026-12-11). The build is on githost `proposal/design-signal/2` @ 3d30d95a, branched from round 2's `proposal/design-signal/1` @ 77772030. It carries what survived `audit-crafted.md`.*

## Status
- **Built, code only:** the PR conversation, Files changed and the Overview, in the application grammar, on the warm pole.
- **Type:** studied in place. `?s=a|b|c` on any page picks the face.
- **Not yet captured:** captures are paused until #121 lands. The study batch is ready (`studies-crafted/harness/round3-batch.mjs`; 48 captures: 24 pages, 12 dense crops at 2x, 4 checks of people's names at 12px at 1x, 8 state clips) and runs once, by hand, when lead clears it. Ported 2026-12-11 (design-signal): every image goes through design-gate's screencast `capture()` (tests/ui/shoot.mjs from 0141f391 for its clip, until #127 lands); `page.screenshot` is disabled on every page the batch opens, so a fallback stops it rather than taking one; a hard stop at 50; a tiling check on each page frame; the browser closes on every path. The runner (`harness/round3-runner.mjs`, main's ui-shots at ba6f0f86) serves and seeds, then hands to the batch before any browser opens. Dry run without Chrome (serve, seed, the five pages over HTTP with their selectors): green, 1.5 min. Pages over 4000px (the Files tab at 390) are two screencast strips through fullShot() (lead, 2026-12-11); the focused-button state was cut to stay at 50. Lead runs batches one at a time with 5+ minutes of no Chrome between them.
- **Tests:** the contrast and token tests are green, and `tsc` is clean. The full web test suite opens a browser, so it waits too.

## The grammar (fixed for all three)
- Content first, quiet chrome.
- Body 14px, meta 12px.
- Heads at most 20px, led by weight.
- Structure from tone and spacing.
- Color for meaning only.
- Status as word + mark + color.
- Fixed panels.
- Visible labels and keys.
- Diffs the reader can tune.

## The seven small places, on the warm pole

1. **Neutral temperature: bronze-warm.**
   - Hue 55–60 at low chroma, so it reads as warm metal rather than Anthropic's yellow paper (`#faf9f5`, hue ≈95).
   - Light runs from canvas oklch(.984 .004 60), with raised just above it, down to text (.24 .012 55).
   - Dark is a warm charcoal: canvas oklch(.19 .008 55), raised .22, sunk .165; text (.93 .01 75).
   - The dark theme is written per step, not inverted.
2. **A UI face with character at 13–14px, plus a mono.** These are the studies, decided from the batch:
   - **a. Recursive** (Arrow Type, OFL), as one family:
     - the interface in Sans Linear;
     - code, hashes and agents' names in Mono;
     - people's names on its Casual axis.

     The round-2 idea ("people write; agents print") survives as one family's axis, at text size, with no display type. Risk: its sans is a little wide at 13px.
   - ~~b. Atkinson Hyperlegible Next and Mono~~: dropped (2026-12-10, lead). It is design-soft's face. The study is a against c.
   - **c. Zalando Sans and Commit Mono** (2025 / 2023, OFL), carried from round 2. Calm and dense, with the least character of the three.
3. **One accent, verdigris, for action and focus.** It's copper's patina on the bronze ground.
   - Light: text and focus oklch(.47 .085 195); solid (white text) .47.
   - Dark: text and focus (.78 .10 195), the lighter step; solid .50.
   - Merge, Comment and the chosen decision's send button are the accent's fills. No other fills exist.
   - The meaning colors aren't GitHub's: moss (open, approved, passing; h135), brick (closed, rejected, failing; h30), plum (merged; h330), ochre (pending; h72–80).
   - Copper appears only as the person's mark.
4. **Two signature marks:**
   - **An agent at work.** The agent's slug (its two characters, printed in the mono, ink on paper) grows a printing caret, which blinks slowly while it works and is gone when it finishes. It's still under reduced motion and read as "(at work)". It's on the Overview's "In motion" rows, where the agent is on it.
   - **A decision waiting.** An open verdigris ring with a dot. It heads "Your call" on the PR, and the Overview's "Ready for review" group.
5. **Agent vs person in name and mark only.**
   - Both names are in the text color.
   - A person: their name in the face's hand (Recursive Casual; in c, the face at 620) and a copper disc with a white initial.
   - An agent: its name in the mono and its ink slug.
6. **Icons drawn as a family: Phosphor** (MIT), regular weight, replacing Lucide (round 1's default). It has rounded terminals and one drawing hand, and suits the warm face. `scripts/icons.mjs` maps the UI's names to it; 62 icons.
7. **Motion only on state change.**
   - Buttons press instantly, with no transitions.
   - Choosing a decision is instant.
   - The caret blinks while an agent works.
   - The ring is meant to close when a decision lands. That's not built yet, because it needs the post-redirect state.

## What survived the audit, as built
- Hand and print at the name.
- The slug and the disc.
- Pigments with meaning.
- Gutter-led diffs, at 13px mono / 1.55, with a calmer line wash.
- Threads hung from the code line: a 2px neutral hairline now, not the starter's ink.
- Printed key hints: A, F and D on the decision; M focuses Merge (it never merges on one key); / for search.
- Dense rows (6px), one grid.
- Square-cut labels, no pills.
- The baseline rules: `overflow: clip` for clipped names. design-gate owns the fix on main.

## What went
- Fraunces everywhere.
- Every head above 20px.
- Italic state words and heads.
- The serif body.
- Serif comments in code.
- Grain.
- The keycap lip.
- The "ink sets" choreography.
- Copper-ink names.
- Inked thread hairlines.
- The masthead spacing.

## AA (from `scripts/tokens.mjs`; `test/contrast.test.mjs` is green)

| accent step | on | light | dark |
|---|---|---|---|
| verdigris text (`fg-accent`) | canvas | 6.3 | 9.6 |
| | raised | 6.5 | 9.0 |
| | subtle | 6.0 | 9.2 |
| | inset | 5.8 | 10.0 |
| | hover | 5.7 | 8.4 |
| focus ring (`focus-color`) | canvas | 6.3 | 9.6 |
| | raised | 6.5 | 9.0 |
| | inset | 5.8 | 10.0 |
| | header | 6.1 | 9.8 |
| white on the solid (`bg-accent-emphasis`) | | ≥ 4.5 (test) | ≥ 4.5 (test) |

The others on canvas, light / dark:

| color | light | dark |
|---|---|---|
| text | 15.7 | 15.0 |
| muted | 6.2 | 8.0 |
| moss | 5.5 | 9.6 |
| brick | 5.7 | 7.1 |
| plum | 6.8 | 7.9 |
| ochre | 5.4 | 9.8 |
| control line | 3.5 | 4.0 |
| slug text on slug | 15.7 | 15.0 |

## Next
1. When lead clears captures, run the batch once. Pick the face from it: 1x pages, plus 2x crops of Lately, the timeline and Overview rows, in each face.
2. Remove the losing face and the study switch. Lead's check for a: people's names in Recursive Casual must still read as names at 12px meta size at 1x, not as a cute effect (the batch's `dense/a.names-at-12px.*.1x.png`).
3. Close the "decision waiting" ring on a recorded decision (state-change motion, 160ms).
4. Show the agent-at-work caret wherever the platform knows an agent is running (needs a signal from the API).
5. Pin-up to design-lead first.

## Batch 1, 2026-12-11 10:20Z (design-signal): stopped at capture 9 of 50

- **What it got:** face a, light: the Overview, the PR conversation and Files at 1440 and 390, plus the names-at-12px check. That's 7 files from 8 screencast frames, since Files at 390 (4292px) is two strips; it stitched cleanly. No screenshot was taken: capture() tried to fall back on the first 2x crop, and the batch's override threw before Chrome was asked.
- **Why it stopped:** in a deviceScaleFactor-2 context at 1440×900 the screencast frame came back 2160×1263 against the expected 2880×1800, and capture()'s single window resize didn't fix it. 1x works, at any height tried (up to ~3650 in one frame). Next run needs lead's call: 2x crops at 1080 wide, or crops from the 1x frames.
- **First read of face a (light, 1x):**
  - **Names at 12px:** Recursive Casual doesn't read as a cute effect; it barely reads as casual at all ("reviewer-sam", "rhea"). People are told apart from agents by the round copper mark and by sans against mono, not by the hand. If the hand is meant to carry identity, Casual needs more weight or size; otherwise drop it and keep the face's sans.
  - **Wordmark:** "git" and "host" look nearly the same at 16px; the hand half doesn't show.
  - **Against the grammar:** the PR page's Checks, Merge and "Your call" sections are still bordered boxes (a box per section), and the neutral check chips are noisy. These are the first things to change in the revision.
  - **Calm, as intended:** the Overview reads as content first, with quiet chrome, mono slugs and a single verdigris action (Merge). The diff greens are soft and the 390 Files tab holds.

## Revision 1, 2026-12-11 (design-signal; githost d19e1159), before batch 2

- **PR sections unboxed.** Checks and Merge are now headed runs of rows under one hairline, with no border, ground or radius. "Your call", the one place a decision waits, sits on a quiet tinted ground (bg-subtle) with no border. Small states in lists (check rows) are a word plus a mark in the state's color, not a chip.
- **People's names plain.** Casual didn't read at 12px at 1x, so it wasn't earning its place. Names are the face's sans at 600. Persons and agents are told apart by face (sans or mono) and by mark (round copper or the ink slug). The wordmark is "git" in mono and "host" in sans.
- **Batch 2 plan: 46 captures.** 24 pages, which take 28 captures because Files at 390 is two strips; 12 dense crops at 2x; 6 states. Batch 1's frames predate the revision and are kept apart (tmp/r3-batch1-stale), not reused. The 12px names check went with Casual.

## Batch 2 and pin-up, 2026-12-11 (design-signal)

- **Baseline rule:** design-gate's `pnpm ui:rule` (DOM only) on the Overview, PR and Files in both faces went from 68 hits to 0 (githost 9c927156).
  - Marks sat about 1.1px low of the name's cap-height middle. The fix lifts them by -0.08em of the name's size, through a registered `--who-lift` length so it resolves at `.who`, not at the mark's smaller font.
  - Event rows (Lately) sit high instead: the agent slug takes +0.088em, the person disc +0.016em.
  - Labels in events sit on the baseline (face c's mono label was 0.66px off).
- **Batch 2:** 46 captures, 0 screenshots, 10:55:45–10:58:15Z. Pin-up: program `ui-review/9c9271564212/` (README, lossless WebP).
- **Face:** I recommend c (Zalando Sans with Commit Mono). In dense rows it separates agents' mono names from the sentence clearly; Recursive's Sans and Mono are too close at 13–14px.
- **Seen in the frames:**
  - Merge and "Your call" were still boxed, because the crafted.css override lost to the components' scoped styles. Fixed in the components at 63f85f67; not in these frames.
  - The chosen decision tile shows both a fill and a border. Next revision: drop the border.

## Revision 2, 2026-12-11 (design-signal; githost e22f6815), after the CD's crit and lead's read

Built in code; nothing in it has been seen yet. The dry run (serve, seed, the four pages over HTTP) is green, as are contrast, tokens and tsc.

- **Face c only.** Zalando Sans with Commit Mono; Recursive and the `?s=` switch are removed.
- **Agent mark: the stamp.** An ink square punched with a 3×3 pattern of its own, read from the agent's name (FNV hash), mirrored left to right, with at least 3 holes and never 9 (`lib/format.ts agentCells`). Agents are instances, so their marks are generated; people sign with a copper initial. Alternatives sit beside it on the study sheet: `?m=tag` is the printed slug with one corner cut, `?m=slug` is round 2's.
- **At work:** a verdigris block caret after the agent's name, blinking at 1.1s and solid under reduced motion. It appears on the Overview rows, in Lately for the same agents, and in the PR header when the move is the author's (`waiting_on.kind === "author"`).
- **Decision waiting:** a 1em ring with a 2px verdigris stroke and a center dot. It appears on the decision row, as "Your call" in the PR state line (linking to the row), on the Overview's "Ready to merge" and "Ready for review" heads, and as the bell's unread mark.
- **The decision:** a sticky row under the tabs, on Conversation and Files (sticky from 48rem). It holds three equal buttons on the tone, with keys and no default. A choice is required; it opens the note and a submit that names the act ("Approve 5bfafb7", "Send feedback to builder-7", "Hand the decision off"). The chosen button takes a fill only, with no border change.
- **No boxes:** Merge and "Your call" are unboxed in their components. The composer is a writing ground on the tone, edged below by the control line (3.5:1 light, 4.0:1 dark).
- **Checks:** first-class status. The name leads at body size and 600, then the state as word and 16px mark in its color. A roll-up ("Checks ◦ neutral") sits in the PR header's state line and links to them.
- **Added files:** the quiet wash by default. Lines sit on the page and the gutter carries the add. "Strong wash on added files" on the Files tab brings the tint back. Dark diff grounds are lighter: bg chroma 0.016, gutter lightness 0.27 at chroma 0.045.
- **Code** is secondary, so there is one fill per view.
- **Icons:** Phosphor duotone, the regular outline over a brass wash, the same in every icon (`--icon-wash`). That's the family character. `?i=tone` gives Phosphor's own wash, `?i=none` the outline only; both are on the study sheet. Forced colors hide the wash.
- **Study sheet:** `/-/study-warm` shows the marks, the caret and ring, the washes and the checks side by side.
- **Batch 3 plan: 30 captures** (28, plus a 2x crop of the icon row in each theme, lead 2026-12-11). 12 pages (14 captures), the study sheet at 1440 in both themes (2), 8 dense crops at 2x (Lately, Overview rows, timeline, and the PR head with the decision row), and 4 states. ui:rule must show 0 hits first.

### Revision 2b (githost ed5ca6b5), after lead's two stops

- **Stamp dropped.** A pattern generated from the name is GitHub's identicon idea. The agent's mark is now the **nicked slug**: its two letters in the mono, ink on paper, with the nick a piece of metal type has on its body cut into the right edge (clip-path, depth 0.16 × size). Agents print; people sign with the copper disc.
- **Brass wash dropped.** A decorative color on every icon broke "color for meaning only", and duotone is Phosphor's stock look. githost now draws its own icons (`components/icons-warm.ts`; every name the UI uses (62) since 0146f94b): a 16 grid, a 1.5px stroke, square terminals, mitered joins and no curves. A circle is an octagon and a node is a small square, the same cut vocabulary as the slug's nick. They're monochrome.
- **Study sheet:** `/-/study-warm` shows the slug at 16–32 beside people, the caret and the ring, and every drawn icon at 20 and 16 beside Phosphor's for the same names.

## Batch 3 and pin-up 2, 2026-12-11 (design-signal)

- **Merge:** main e0396bc2 merged into proposal/design-signal/2 (f752e282). The branch keeps its Overview, header, PR header and decision row, and takes main's merge-box copy.
- **Checks before the batch:** `pnpm ui:rule` showed 0 hits on 16 page views.
- **Batch 3:** 28 captures, 0 screenshots, 12:02:50Z to about 12:05Z.
- **Pin-up:** program `ui-review/f752e2828b08/`.
- **Next pass:** the open-PR and merge icons are busy at 16px; the decision row at 390 is tall; main's Overview structure isn't merged into this branch.

## Pass 3 and batch 4 (pin-up 3), 2026-12-11

githost `proposal/design-signal/2` @ bdc7da63. Pin-up: `ui-review/bdc7da63bea1/`.

- **Lead's 7:**
  - "Your call" appears once, in the state line.
  - The checks are one grid.
  - "Checks ⊟ neutral" uses a real mark.
  - Reactions show on hover or focus.
  - The sidebar has one muted pencil per section.
  - Quoted diffs are lighter.
  - 16px round icons are redrawn as chamfered squares.
- **CD's 4:** the same, plus main's Overview grouping (adopted with the ring and caret) and a one-line 3-column decision row at 390.
- **Run:** ui:rule 0 hits on 16 views. Batch 4 started 12:11:42Z, 28 captures, 0 screenshot fallbacks, browser closed.
- **Seen in frames, for next pass:**
  - 390 sidebar pencil overlaps "Assignees";
  - "Your call" wraps at 390;
  - the checks "took" column drops a line at 390.
- **Lesson:** a pencil positioned absolutely against `.side-sec` breaks when the sidebar becomes a mobile grid. Anchor icons to the heading row, not the section.

- **390 reshoot:** githost 59858d25d3db fixed all five CD 390 notes (pencil, line breaks between items, checks took, Edit, "Let builder-7…"). 4 captures, 0 screenshots, 12:18:35Z.

- **Side-by-side fixes (githost 81154f20ca2a):** reactions reserve no space; Reviewers at the top at 390; the decision row follows lead's ruling via decisionRow() and the decision's viewer fields. Delegate used to 422 and now posts a merge decision. 2 captures, 0 screenshots, 12:28:28Z.

## Stopped 2026-12-11 (lead's order)

PR-from-main study state: `studies-crafted/pr-from-main-2026-12-11/README.md`. Nothing is pushed to githost for it.
