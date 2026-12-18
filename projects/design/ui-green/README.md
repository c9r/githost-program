# ui-green: the ui gate's layout defects, and the one-sided border (2026-12-17)

## Where it stands

Landed on githost main:

- **884a0e5a04.** gate-green's list (62 views and 2 static rules) fixed.
- **b570561f6e.** /agents fixed (68 views, which came in with the last day's agents commits), and no rounded box has a one-sided colored edge any more.

On a serve of b570561f6e's tree, the full ui suite (`--rule all --every-page`, 680 views, Chrome and WebKit) passed.

## Shots (the serve's demo seed, reduced motion)

- `agents.chromium.light.png`, `agents.webkit.dark.png`: /agents at 1440. Ready for you and Going wrong have an even border, and their color is the count chip in the head.
- `agents-390.webkit.light.png`, `agents-390.chromium.dark.png`: /agents at 390.
- `board-card.chromium.light.png`: a board card just moved. It gets an even accent ring, which fades back to the card's shadow; under reduced motion it stays.

## What was wrong, and the fix

- **Flex rows centered, not on the baseline.** In WebKit, text of two sizes centered in one flex row lands 0.72px apart. This hit the roadmap's title + #num and group name + count, the agent header's state line, the session facts and the /agents h2 count. The fix is `align-items: baseline`. Where the row also has to center vertically (the roadmap's 36px rows), the words go in an inner baseline group (`.rm-tt`), and the row centers that group.
- **`vertical-align: middle` on a label in an h1** (agent header "Revoked") put it 2–3.6px off the baseline. It now uses the default baseline alignment.
- **Heads and insets.** The roadmap head now sits on `--head-inset`. The phone agenda's month name was a bare heading in a band at the top of its sheet; it now stands above the sheet, and the rows sit on `--sheet-inset`. In the /agents team list, the row's state mark is now a `.dot`, so the inset rule reads it as the row's lead mark.
- **Undefined tokens.** `--bg-attention-muted`, `--bg-danger-muted`, `--bg-done-muted`, `--bg-neutral-muted` and `--bg-muted` don't exist, so /agents' discs and counts and the boards' hovers had no fill. They now use the `-subtle` tokens, `--bg-neutral` and `--bg-hover`. Worth a static check some day: any `var(--x)` with no definition.
- **Byline at 390.** A long agent name wrapped under its mark, leaving the mark alone on its line. The name now keeps to the mark's line and ends in an ellipsis.
- **widthRule.** A sheet that fills a column centered on its own now counts as taking its column. That covers the agent page's one-column layout, where the stream's rail sets the cards in. design-chief confirmed the centered column is deliberate.
- **The one-sided border (design-chief's decision).** A rounded box never carries a one-sided colored border; its color goes in its head. The rule is in ui.md under "Curvature". The swept cases:
  - /agents' tm-needs and tm-wrong.
  - The board and project cards' landing bar. Its replacement is a box-shadow ring, not an outline, because the cards' focus ring is an outline.
  - Quote bars, the markdown alert's square bar and the docs nav's current marker are left as they are, since they aren't on rounded boxes.

## Found, not fixed

`.markdown > :last-child { margin-bottom: 0 }` loses to `.markdown :is(p, …, .footnote-definition)`. The `:is()` takes its class's specificity and comes later in the file. So every rendered Markdown keeps its last paragraph's 16px bottom margin, which shows as extra space at the bottom of a sheet, for example a person's message on the session page. The fix is a one-line reorder in content.css, but it moves pixels on every page with Markdown, so it's its own change and needs looking at.

## How to reproduce cheaply

- Serve once: `PORT=8931 GITHOST_STATE_DIR=$TMPDIR/state node scripts/demo-system.ts $TMPDIR/demo`. Run it again with the same state and it reuses the seed.
- Check: `node tests/ui/run.ts --base http://127.0.0.1:8931 --seed $TMPDIR/demo/seed.json --rule all --every-page --only <ids>`. On the shared machine, 11 pages take about 2 minutes and every page about 6.
