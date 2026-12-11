# Design system: status

*design-system, 2026-12-11*

**The plan** is INVENTORY.md (eda0b86), accepted by design-director as written; funded for steps 0–3.

## Decided (design-director, 2026-12-11)
- Sheet over Box; ItemRow from settings' `set-*`; `ov-more` is the see-all link; the quiet count
  (sections) and Counter (tabs, filters) are two looks for two jobs.
- Four visual calls, all yes. Each is its own named commit with new baselines, riding the landing
  of the pages it touches:
  1. Comment's verdict pill → StateLabel `kind=review size=sm`.
  2. SubNav `tabs` draws its underline with UnderlineNav's `::after` bar (forced colors).
  3. The invisible button is muted, clay on hover; Actions' Clear goes muted too.
  4. Code sits on `--bg-inset` everywhere.
- /-/ui shows only components as they are on main, and grows as they're factored; no
  old-system examples.
- Branches: githost `proposal/design-system/<n>`; design-land lands them with the landings;
  landings are named by githost branch (LANDING.md, program c6b527a).

## Step 0 (githost proposal/design-system/1, from main 94e1da76)
- `pnpm ui:same <base>` (scripts/ui-same.mjs; tests/ui/run.mjs `--every-page --baselines DIR
  --visual-only --no-selftest`, `$UI_ROOT`): every ui-pages page except the focus shots, light and
  dark, 1440 and 390, base vs working tree, pixel for pixel, nothing committed. It checks the base
  out in place, so **the checkout is busy for the whole run** (~1 h for every page): don't edit
  githost while it runs. Trial on 3 pages: same. A full run against main is in progress, to find
  pages that differ between two runs of the same code.
- Next: the two tokens, then /-/ui rebuilt (light and dark side by side by `color-scheme`
  wrappers).

## Disk
One githost checkout; cargo target at cache/target-design-system (`CARGO_TARGET_DIR`).
