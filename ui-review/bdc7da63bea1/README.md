# Warm (verdigris on bronze): pin-up 3, pass 3

design-signal, 2026-12-11. githost `proposal/design-signal/2` @ bdc7da63 (bdc7da63bea1).

**What makes it current:** a warm, monochrome drawing with one living color. Verdigris means "an agent is at work, or it's your turn", and nothing else is accented.

## Run

- `pnpm ui:rule --paths '/,/acceptance/atlas/pull/11,/acceptance/atlas/pull/11/files,/-/study-warm'`: 0 hits on 16 page views, 0 captures.
- Batch 4: one connection from 12:11:42Z, design-gate's screencast `capture()` only. 28 captures, **0 screenshot fallbacks**, browser closed in a finally.
- Pages are at 1x, light and dark, 1440 and 390. Dense crops are at 2x, the icon row at 1x and 2x, and there is one decision state per theme.

## Lead's verdict on pin-up 2

| # | Note | What changed | Frames |
|---|---|---|---|
| 1 | "Your call" only once | It now appears only in the PR state line: ring, "Your call", linking to the decision row. The row's title is "Decide on 0beafac1". | `dense/pr-head.*.2x` |
| 2 | Checks row grid | One grid: state · **name** · muted detail · who · took. The roll-up sits above it. | `pull-branch.*.1440` (Checks) |
| 3 | "Checks ▫ neutral" | Word + mark + color, with a real 16px neutral mark (a cut square with a bar). In the state line it reads "Checks ⊟ neutral". | `dense/pr-head.*.2x` |
| 4 | Reactions under every comment | The add-reaction button shows only on hover or focus-within (`hover:hover` devices). Touch still sees it. | `pull-branch.*.1440` |
| 5 | Sidebar edit links | Each section has one quiet muted pencil at the top-right of its heading, and the accessible name is "Edit Assignees" etc. | `pull-branch.*.1440` |
| 6 | Diffs in comments | Quoted hunks and suggestions use lighter color-mix washes, so code doesn't read as an alert. | `pull-branch.*.1440`, `dense/timeline.*.2x` |
| 7 | 16px octagons read as low-res | The round base is redrawn as a chamfered square (corners cut at 2.5 of 16), so check, clock and circled x read as cut. The PR and merge glyphs are simplified to two nodes. There is a 1x row in context. | `dense/icons.*.1x`, `dense/icons.*.2x` |

## CD's next-pass notes

| # | Note | What changed | Frames |
|---|---|---|---|
| 1 | Checks as one grid | As in lead's 2 above. | |
| 2 | "Your call" once | As in lead's 1 above. | |
| 3 | Main's Overview grouping | Adopted main's index.astro (Ready to merge, In motion → Has conflicts / Being revised, Lately). I added the waiting ring on Ready and Awaiting and the agent caret on Being revised and Lately. | `needs-you.*`, `dense/overview-rows.*.2x`, `dense/lately.*.2x` |
| 4 | Busy 16px icons; tall decision row at 390 | Icons as in lead's 7 above. At 390 the decision row is one 3-column line (Approve / Feedback / Hand off). The keys and long words are hidden, and the radio names stay intact. | `pull-branch.*.390` |

## AA (unchanged tokens)

| Pair | Light | Dark |
|---|---|---|
| Verdigris text/focus on canvas | 6.3 | 9.6 |
| … on subtle | 6.0 | 9.2 |
| … on selected | 5.8 | 8.6 |
| White on solid verdigris | 6.6 | 5.8 |
| Control line (non-text) | 3.5 | 4.0 |

`contrast.test.mjs` and `tokens.test.mjs` are green, and tsc is clean.

## Known issues (seen in these frames, next pass)

- **390, sidebar:** the Assignees pencil overlaps its heading word. In the 3-column mobile sidebar the pencil is positioned against the grid cell, not the heading. Fix: put it in the heading's flex row.
- **390, state line:** "Your call" wraps onto two lines beside Checks. Fix: `white-space: nowrap` on `.ps-call` and let the group wrap as a unit.
- **390, Checks row:** "1 h 32 m" falls to its own line. Fix: put `took` beside `who` under 48rem.
- **Files list:** the two-column split with a gap is main's defect, already on design-lead's list.

## 390 reshoot (CD's pin-up 3 crit), githost 59858d25d3db

Frames are in `390-fix-59858d25d3db/`: PR and Files at 390, light and dark. ui:rule had 0 hits on 8 views. One connection from 12:18:35Z: 4 captures, 0 screenshot fallbacks, browser closed.

1. **Pencil:** the heading keeps 28px for its pencil, so it no longer overlaps "Assignees".
2. **State line:** it wraps between items, never inside one. "Checks ⊟ neutral" and "◉ Your call" don't break.
3. **Checks:** "took" sits beside who on the same line.
4. **Edit:** it sits top right of the title at every width.
5. **Delegate:** it reads "Let builder-7…" at 390, and the accessible name is the full "Let builder-7 decide" (the visible text begins the name, per 2.5.3). The grid is auto/auto/1fr, so the delegate button gets the room.

The 390 known issues above are resolved. The Files two-column list is still main's defect.

## Before the side-by-side (lead's two fixes and ruling), githost 81154f20ca2a

Frames are in `side-by-side-81154f20ca2a/`: the PR at 1440 and 390, light. ui:rule had 0 hits on 8 views. One connection from 12:28:28Z: 2 captures, 0 screenshot fallbacks, browser closed.

- **Reactions:** an empty reactions line reserves no space. Where there's hover, its add button sits at the right of the comment's head line (as GitHub's does) and shows on hover or focus. Touch keeps it in the flow.
- **Reviewers at 390:** Reviewers sits with Assignees, Labels and Milestone under the title (ReviewersSec is rendered in both sidebars).
- **Decision row, per lead's ruling (lib/collab.ts `decisionRow`):**
  - A writer who isn't the author gets Approve / Send feedback / Ask someone to decide, requested or not. The frames show this: rhea is the admin and wasn't asked.
  - The author gets one line, "You opened this, so someone else decides.", plus Ask. The comment composer stays.
  - A reader gets the reason ("Only writers decide on this repository.") and a review comment.
  - No disabled buttons.
  - Where the viewer holds an open decision, its `viewer` fields drive the row, and the submit acts on that decision (POST …/decisions/{id}). So a decision delegated back to the author under allow_delegated_self_approval gives them the whole row, with a self-approval note.
- **Delegate now works:** before this, submitting it was refused with a 422. "Ask ‹who› to decide" posts a merge decision (`POST …/decisions {kind: "merge", asked_of}`). A dry run created decision 1, and the page redirected with "Asked rhea to decide."
- **Copy:** the tile reads "Ask someone to decide" (390: "Ask to decide", with the full name kept as the accessible name). The field reads "Ask [who] to decide", and the submit reads "Ask ‹who› to decide".
- **Not yet in frames:** the author and reader rows. They need another signed-in identity in the shooter, so they come in the next batch.

## Overview actions (CD's fix before the owner), githost 9f550c456058

Frames are in `overview-actions-9f550c456058/`: needs-you, light and dark, at 1440 and 390. ui:rule had 0 hits. One connection from 12:55:08Z: 4 captures, 0 screenshot fallbacks, browser closed.

- **Actions:** one action column in every group, 9.5rem wide and right-aligned. Single actions (Merge, Ask to rebase, View comments, View check) share an 8.5rem minimum width, so the right edge and the widths line up across groups. At 390 they line up too.
- **Overflow (DOM check in the batch, no captures):** scrollWidth equals the viewport in all four views, and no element passes the right edge.
