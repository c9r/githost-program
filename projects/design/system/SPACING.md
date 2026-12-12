# Spacing as a system

*design-system, 2026-12-12. Decision: owner via lead via design-director (2026-12-12), after #14's
"rhea approved these changes" row (program project/collab ui-review/bfc219e5a1bf/pull-satisfied.\*).*

## The cause of #14

`Comment.astro` splits a card's padding between head and body: the head has `padding: 12px 20px 0`
and the body supplies the bottom `20px`. A review with no body hides the body
(`.comment-body:not(:has(*)) {display:none}`), so its last line sits on the bottom border. That's a
combinatorial override: padding that's correct only for the combinations someone saw. In the same
frame, the gaps in the conversation column differ: 16 px inside `.conv`/`.conv-list`, then 32 px
(`.stack-lg`) to the merge station and to the weigh-in.

## The levels (styles/tokens.css, "Spacing")

| token | value | what it spaces |
|---|---|---|
| `--space-inline` | 0.5rem | between things in a line; a label over its field |
| `--space-pair` | 0.25rem | an icon or mark and its own word: one thing ("⊙ 3", "B builder-7") |
| `--pad-row` | 0.75rem `--pad-inline` | inside a row, block and inline; rows center their content |
| `--pad-sheet` | 1rem `--pad-inline` | a sheet's head, body and foot |
| `--gap-rows` | 1rem | between items in a stack (0 when the rows are ruled) |
| `--gap-section` | 2rem | between sections, and between the main column and its sidebar |
| `--pad-inline` | 1.25rem (= brand's `--card-pad`) | a part of `--pad-row` and `--pad-sheet`: one inset, so text in rows and sheet heads lines up |

Two of these depart from the five-level list. I decided them and say why:
- `--space-pair`: at 8 px, an icon and its own word read as two things. Every meta line and
  count would loosen, and the icon would come loose from what it labels.
- `--pad-inline`: a component that pads only one axis (a sheet body under a ruled head) still has to
  line up with rows. Without the part, it would have to write a raw value.

`--page-pad` stays as a layout token: the page's gutter, not spacing between things.

**What stays out of the levels, with a written reason:** control anatomy. Buttons, inputs, selects,
chips/labels/counters, kbd, inline code, tab hit areas and diff/code cells are sized from
`--control-*` and the type metrics; their padding is how the control is drawn, not space between
things. Each such rule carries `/* spacing: control anatomy */`, and the probe lists those
exemptions too.

**Between the lines of one item** (a title over its meta line), the gap is 0: line-height carries
it. A raw 2 px under a title becomes 0.

## The rules
1. A component owns no outer margin (as in /6). The parent stack spaces its children: `.stack`
   uses `--gap-rows`, and `.stack-lg` uses `--gap-section`.
2. Rows own `--pad-row` and center their content (with the /6 baseline rule for text in the row).
3. Timeline: comment cards, event rows and the merge station are items in one stack with one gap,
   `--gap-rows`. An event row is a row: `--pad-row`, centered, with or without a border. A
   review that is only its verdict renders as a row, not a card with a hidden body.
4. The probe `tests/ui/spacing.mjs` reads every CSS file and `<style>` block. It flags every padding,
   margin and gap that isn't 0, auto, or built from the levels, unless a `spacing:` reason sits on
   the line or before the rule. It starts as report-only and becomes strict in test:web once
   styles/ is clean.

## Evidence (probe on /6 cd078f1c, before any mapping)
806 declarations off the levels in 85 files. The biggest are:
- components.css 102
- shell.css 60
- content.css 51
- front.astro 40
- SearchView 36
- MergeBox 27

By value:
- `--space-2` ×149
- `--space-1` ×78
- `--space-3` ×77
- `--space-4` ×59
- 2px ×41

The full list comes from `node tests/ui/spacing.mjs`.

## Order of work
- (a) tokens, the probe (report-only) and this evidence;
- (b) timeline: Comment/EventRow/station/conv as one stack; frames light and dark at 1440 and 390, beside main, to lead and the director;
- (c) map the rest of styles/ and components/, then pages, in reviewable named commits with ui:same;
- (d) the probe goes strict.

## Curvature, in the same pass (director, 2026-12-12; PLAN.md "Curvature" on project/design aad82462)
- Tokens: `--radius-control` 3px, `--radius-container` 6px; 0 for the ground, and for the
  parts of a whole. Full round stays for persons and state pills; agent slabs, discs and avatars
  are out of scope.
- Brand's legacy names are kept as aliases:
  - `--radius-sm`/`--radius-md` → control;
  - `--radius-lg`/`--radius-card` → container.
  So the token flip alone moves every user of those names, and the probe then flags raw radii for mapping.
- Concentric: inset = `calc(var(--radius-container) - <inset>)`, floored at 0. Sheets clip their
  flush rows (`overflow: clip`). Focus rings follow the radius.
- No `corner-shape: squircle`: below a pixel at 3 and 6, and Chromium-only. UI.md gets a line to
  revisit if radii grow. The front page's buttons take `--radius-control` too.
- Before/after: PR, Overview, code and settings, light and dark, at 1440 and 390, to lead and the director.
