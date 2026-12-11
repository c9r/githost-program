# Warm, round 3: batch 2 (design-signal)

githost `proposal/design-signal/2` at `9c9271564212`. Taken 2026-12-11 between 10:55:45Z and 10:58:15Z over one browser connection: 46 captures, 0 screenshot fallbacks ([captures.txt](captures.txt)). Every frame came through design-gate's screencast `capture()` (main 4e15a0e2): pages at 1x, dense rows and states at 2x. Lossless WebP.

Before the batch, `pnpm ui:rule` (design-gate's baseline rule; DOM only, 0 captures) went from 68 hits to **0**. That covered 24 page views: the Overview, the PR conversation and Files, in both faces, both themes and both widths.

**Brief:** program main `research/apps-2026-12/README.md` (1e319ed), the warm pole: verdigris on a bronze-warm ramp. Notes: [direction-warm.md](../../projects/design/notebooks/direction-warm.md) on project/design.

## What makes it current

It's an application, not a poster. 14px text and 12px meta, heads no larger than 20px and led by weight, and structure from tone and hairlines. One warm voice runs through it: a bronze-tinted neutral ramp, and verdigris, copper's patina, as the single color for action and focus.

## The pages

Face **a** is Recursive (Sans Linear for the interface, Mono for code and agents). Face **c** is Zalando Sans with Commit Mono. Both run on the same build, switched with `?s=`.

| page | a light | a dark | c light | c dark |
|---|---|---|---|---|
| Overview 1440 | [a](a.needs-you.light.1440.webp) | [a](a.needs-you.dark.1440.webp) | [c](c.needs-you.light.1440.webp) | [c](c.needs-you.dark.1440.webp) |
| Overview 390 | [a](a.needs-you.light.390.webp) | [a](a.needs-you.dark.390.webp) | [c](c.needs-you.light.390.webp) | [c](c.needs-you.dark.390.webp) |
| PR conversation 1440 | [a](a.pull-branch.light.1440.webp) | [a](a.pull-branch.dark.1440.webp) | [c](c.pull-branch.light.1440.webp) | [c](c.pull-branch.dark.1440.webp) |
| PR conversation 390 | [a](a.pull-branch.light.390.webp) | [a](a.pull-branch.dark.390.webp) | [c](c.pull-branch.light.390.webp) | [c](c.pull-branch.dark.390.webp) |
| Files changed 1440 | [a](a.pull-files.light.1440.webp) | [a](a.pull-files.dark.1440.webp) | [c](c.pull-files.light.1440.webp) | [c](c.pull-files.dark.1440.webp) |
| Files changed 390 | [a](a.pull-files.light.390.webp) | [a](a.pull-files.dark.390.webp) | [c](c.pull-files.light.390.webp) | [c](c.pull-files.dark.390.webp) |

**Dense rows at 2x** (beside the pages, per the owner's baseline rule):

| row | a light | a dark | c light | c dark |
|---|---|---|---|---|
| Lately | [a](dense/a.lately.light.2x.webp) | [a](dense/a.lately.dark.2x.webp) | [c](dense/c.lately.light.2x.webp) | [c](dense/c.lately.dark.2x.webp) |
| Overview rows | [a](dense/a.overview-rows.light.2x.webp) | [a](dense/a.overview-rows.dark.2x.webp) | [c](dense/c.overview-rows.light.2x.webp) | [c](dense/c.overview-rows.dark.2x.webp) |
| PR timeline | [a](dense/a.timeline.light.2x.webp) | [a](dense/a.timeline.dark.2x.webp) | [c](dense/c.timeline.light.2x.webp) | [c](dense/c.timeline.dark.2x.webp) |

**States at 2x, face a:** the decision hovered and chosen with F, with focus showing ([light](states/light-decision-chosen-hover-focus.webp), [dark](states/dark-decision-chosen-hover-focus.webp)); the header section focused ([light](states/light-header-focus.webp), [dark](states/dark-header-focus.webp)); the merge box blocked ([light](states/light-merge-blocked.webp), [dark](states/dark-merge-blocked.webp)).

## The seven places

1. **Neutral ramp: bronze-warm.** Light canvas oklch(.984 .004 60) and dark canvas (.19 .008 55), with hue 55–60 throughout. It is warm without going paper or clay.
2. **Face (the open call):**
   - **a, Recursive.** It has the most character; the interface and code are one family. But at 13–14px its Sans and Mono are close in shape, so an agent's name (Mono) barely separates from the sentence around it ([a Lately](dense/a.lately.light.2x.webp)).
   - **c, Zalando Sans with Commit Mono.** Crisper and denser. Agents' names stand clearly apart from the running text, and figures sit tight ([c Lately](dense/c.lately.light.2x.webp)).
   - **My recommendation is c**, because agent against person in name and mark is one of the seven places, and c makes that split without any help. Recursive is reserved to me, so dropping it frees nothing for anyone else.
3. **One accent, verdigris (hue 195), for action and focus.** Meaning colors are not GitHub's: moss (open, passing), brick (closed, failing), plum (merged), ochre (waiting).
4. **Signature marks.** An agent at work is a blinking caret in its slug (the Overview's "In motion" rows; steady under reduced motion, as shot). A decision waiting is an open verdigris ring with a dot ("Your call" on the PR; also the Overview's "Ready for review" group, which this seed doesn't have).
5. **Agent against person, in name and mark only.** Agents get mono names and an ink slug (`b7`). People get sans names at 600 and a round copper disc. Copper appears only in that disc. Revision 1 dropped the Casual hand for names: at 12px it didn't read as casual, so it wasn't earning its place.
6. **Icons: Phosphor regular** (MIT), one drawing hand with rounded terminals.
7. **Motion only on state change:** 100–160ms, with no scroll fades. The caret is the one loop, and reduced motion stops it.

## Diff at 13px, and AA

The code is set at 13px with 1.55 line height. Added and deleted rows sit on low-chroma moss and brick grounds, with stronger gutters and word highlights ([Files 1440 light](a.pull-files.light.1440.webp), [dark](c.pull-files.dark.1440.webp)). `test/contrast.test.mjs` is green.

| accent step | on | light | dark |
|---|---|---|---|
| verdigris text (`fg-accent`; light .47, dark .78) | canvas | 6.3 | 9.6 |
| | raised | 6.5 | 9.0 |
| | subtle ("Your call" ground) | 6.0 | 9.2 |
| | selected (a chosen tile) | 5.8 | 8.6 |
| | inset | 5.8 | 10.0 |
| | hover | 5.7 | 8.4 |
| focus ring (`focus-color`, same steps; needs 3:1) | canvas | 6.3 | 9.6 |
| | raised | 6.5 | 9.0 |
| | inset | 5.8 | 10.0 |
| | header | 6.1 | 9.8 |
| white on the solid (`bg-accent-emphasis`; light .47, dark .50) | | 6.6 | 5.8 |

On canvas, light / dark: text 15.7 / 15.0; muted 6.2 / 8.0; moss 5.5 / 9.6; brick 5.7 / 7.1; plum 6.8 / 7.9; ochre 5.4 / 9.8; control line 3.5 / 4.0.

## Known faults in these frames, fixed after

- **Merge and "Your call" are still boxed.** In both themes they keep a border; Merge also keeps its raised ground. The unboxing in `crafted.css` lost to the components' scoped styles; Checks did unbox. The fix is in the components themselves, githost `63f85f67`, and is not in these frames.
- **The chosen decision tile shows both a fill and a verdigris border**, with focus on top. The border should go, leaving the fill as the one indicator. That's for the next revision.

## Slop test

- No gradients, glows, glass, grain or display type.
- No pills: labels are square-cut, and small states are a word with its mark.
- No icon-in-a-circle feature tiles and no centered heroes. The blankslate sits left with no box.
- One accent, used only where you can act.
- Every element on these pages is GitHub's map, set calmly.
