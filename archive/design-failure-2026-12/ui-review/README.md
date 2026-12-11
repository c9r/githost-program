# UI review

Screenshots of githost's web UI, one directory per githost commit: `ui-review/<sha>/`, each
with a `README.md` index (every page and state, light and dark, 1440 and 390 wide) and a
`CRITIQUE.md` against [CHECKLIST.md](CHECKLIST.md). A new directory is shot on every UI
landing, so before and after stay side by side.

To shoot (needs `ap-shoot` on PATH), at the root of a githost clone beside this repository:

```sh
node scripts/ui-shots.mjs            # serve, seed, sign in, shoot into ../program/ui-review/<sha>/
node scripts/ui-shots.mjs --check    # same, but only check that every URL answers
node scripts/ui-shots.mjs --only review-open,needs-you
```

## Before the first shoot: code read (githost 1a0880f)

No screenshot existed yet; this is what reading the markup and CSS against the checklist found.

Fixed in 1a0880f:

- **Steering was below the fold.** On a review, approve/reject/merge lived only in the side
  panel, which at 390 wide comes after the whole diff. The header now carries the decision:
  Merge into `<target>` when you can, else Approve revision N / Reject… / Comment…, else one
  sentence on why not.
- **Approve and reject looked alike**: two radios and one "Submit verdict". Now two buttons,
  primary and red-outlined; a rejection must say what to change.
- **The Merge button was mis-styled**: the page's scoped `.merge` rule (meant for the merge
  form) also matched `.btn.merge`, adding a top border and 1rem of padding inside the button.
- **Phones**: the main nav wrapped into three rows; it now scrolls on its own row. Tables on
  "Needs you", reviews, commits and the ref log scrolled sideways, hiding the action column
  off-screen; they now become one card per row at ≤ 640 px.
- **Type scale too flat** (h1 21 px against 15 px body); h1 is 24 px. Identity labels were
  10.8 px; now 12 px.
- **Truncation didn't work**: `max-width` on a table cell is ignored, so a long commit subject
  widened the whole table. The truncation is on a block inside the cell.
- **404** now says the page may exist without access, and offers a way on.

To confirm on the first shots: dark-mode surface steps; badge contrast in dark; the
identity mark colours across hues; diff add/delete backgrounds in dark; focus rings on
filled buttons (Merge, Approve); density of the reviews and commits tables at 1440.
