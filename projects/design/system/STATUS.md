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

## Step 1, drafting (githost proposal/design-system/2 @ e3deec4b: land-2 7f4a5b2d + step 0)
Unbuilt (load hold). Lands after land-2; ui:same against land-2's head must say "same", apart
from /-/ui's own baseline.
- Library CSS in `apps/web/src/styles/components/` (one file each, imported after content.css):
  `sheet` (.sheet, padded, tone-success, .sheet-rows, .sheet-group/-h, .sheet-stack), `item-row`
  (.item-row, roomy, .item-main, .item-title, .item-act; phone collapse only for rows with an
  act), `meta-line` (.meta-line, .ink-links), `disc` (.disc lg, tone-*), `section-head` (.sec-head,
  .sec-acts, .sec-sub, .count-quiet, .see-all), `blankslate` (.blankslate.inline).
- The Overview is on them: its style block 70 → 30 lines (its layout and agent rows stay).
- **The trap to remember:** Astro's scoped rules carry an attribute selector per compound, so a
  page's `.ov-meta a` is (0,3,1) and beat base.css's list link rules ((0,2,2), e.g.
  `:where(.event) :is(.muted) a:not(:is(.markdown, .body-text) a)`). A global `.meta-line a`
  (0,1,1) would lose to them, and the shorthand `text-decoration: underline` there resets the
  hairline's color. The library's ink-link selector is `:is(.meta-line, .ink-links)
  a:not(:is(.markdown, .body-text, .who) a)`: (0,2,2), later in the cascade, and it skips Who's
  names (which the page's scoped rule never reached). Every factored rule needs this check.
- SectionHead is `.sec-head`, not shell.css's `.section-head` (baseline-aligned, margin below):
  its four users (repos, agent profile, search, repo home) are redesigned on the repo and pages
  branches, so the old class folds in at step 2 rather than moving their pixels now.
- Main's `.disc` is 1.75rem with a 14px icon; the row lead is `.disc.lg` (2rem, 16px).
- Next in step 1: the PR page (Sidebar parts, Conversation, MergeStation), the issue page,
  Files changed, /pulls; then the named visual commits (station amber; calls 1–4 where they
  touch these pages).

## Disk
One githost checkout; cargo target at cache/target-design-system (`CARGO_TARGET_DIR`).
