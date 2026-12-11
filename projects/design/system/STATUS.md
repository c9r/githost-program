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

## Step 0 (githost proposal/design-system/1 @ 55eae683, from main 94e1da76): code done, unverified
- `pnpm ui:same <base>`: f5cd365c … 0092fde2. Trial on 3 pages: same. The first full run (396
  views per tree) was stopped by the load hold partway through the check pass; it had already
  found one source of noise: lists show a pull request's mergeability as last computed (GET pull
  computes it), so the Overview read "unchecked" or "fast-forward" by visit order. Fixed:
  `--every-page` opens every open pull request first (f4b4b22c).
- Tokens (8ed123cc): `--bg-attention-emphasis` light-dark(#8f5a0a, #94601a) (white 5.8:1 / 5.3:1;
  the PR page's raw #b0700f/#b07a24 gave 4.1/3.7, under the contrast test's 4.5 for every
  `*-emphasis`), `--tracking-title` -0.024em. Unused yet: no pixel moves. Adopting the amber on
  the PR page's station icon is a small visible change (step 1, flagged to design-director).
- /-/ui (55eae683): Specimen (light|dark panes by `color-scheme`; dark copy inert, ids `-dark`),
  sections by the catalog, the conversation's components with sample data (pages/-/_samples.ts).
- Waiting for the heavy slot to: build, check (`pnpm test:web` with the browser, astro check),
  shoot the new `ui` baseline, and run ui:same against main on every page.
- Process notes: stop heavy runs with bounded.sh's TERM, never TaskStop (orphans workerd). After
  moving target/, `cargo clean -p githost-runner` in cache/target-design-system before a gate.

## Disk
One githost checkout; cargo target at cache/target-design-system (`CARGO_TARGET_DIR`).
