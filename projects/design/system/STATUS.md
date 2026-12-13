# Design system: status

## Now (2026-12-13): review FINDINGS 0040148, design-system section, all on githost main

*design-system, 2026-12-13*

| Finding | Landed on main | Frames (`frames/`) |
|---|---|---|
| List-icon inset (agreed) | 0dff6488: rows, search, release assets start at `--sheet-inset`; insetRule pairs the first two rendered children and reads a painted lead | `row-inset/` |
| 1 Square sheets | fb81f1f1 (+f386791f docs contents): every bordered canvas sheet has the container radius; `squareRule` in the gate | `sheets/` |
| 2 Heads on `--head-inset`, gray bands | a3510621: more heads and sheets in section-head.css, titles above the /pulls and commits sheets, DataTable caption outside; insetRule now walks from every head and flags a bare h2/h3 band | `heads/` |
| 3 Flash double ring | 273963ad: no focus ring on the programmatically focused banner; the body takes the line ("Done." on one line) | `flash/`, `ui-page/` |
| 4 Phone segments, notification chips | 15cb859a | `phone-controls/` |
| 5 Phone tab strips | e352831c: a wider fade, the current tab centered | `tab-fade/` |
| 6–10 Tab halo, link look, job log corner, search highlight, badge widths | 75760ba8 | `small-1/` |
| 11 Night checkboxes | 8a94fa28: drawn checkboxes; forced colors keep the platform's | `small-2/` |
| 12 Code spans, commit bodies | 8a94fa28: inline code is one inline-block token; commit bodies wrap at every width | `small-2/` |
| 13 /-/ui's own faults | 8183a9d1: samples built per request (workerd has no clock at module top level, hence 1969), bar sample at every width, baseline guides out of flex flow, menus `width: max-content`, table cells keep code whole so tables scroll | `ui-page/` |

Each landed after `pnpm test:ui` passed (full run for global CSS, `--only` for page-scoped), plus web tests and typecheck where TypeScript changed.

**Since (2026-12-13):**
- **holdClock** landed (0cf2a88b). run.ts passes seed-ci's `holdClock` and sets the dev clock to SEED_NOW before each page, and ui-shots does both whenever SEED_NOW is set. Times read "1 min ago", not "in 12 d". With the clock held, the seeded job is still live, which showed a real fault: a head over an island-drawn sheet (a live job's log) wasn't inset. section-head.css now looks through `astro-island`. One full run hit a one-off "still aria-busy after 30 s"; the rerun passed.
- **One pull request row** landed (9833b827, d17727ff). `components/collab/PullRow.astro` on ListSheet is used by /pulls and by a repository's list; whose move comes from one function (`lib/pull-row.ts` waitOf); owners shown through `shownOwner` (never "for acceptance"). /pulls rows lack labels, draft and requested reviewers, because the index doesn't carry them. Issues have no list across repositories. Frames: `frames/pull-row/`.
- **Next:** one h1 per page (projects/design/issues/one-h1-per-page.md).

**Open:** A narrow Markdown table's prose column is still tall and thin at 390; it scrolls, but a cell min width could read better.

**Lessons:** don't edit the githost tree during a test:ui run (a mixed tree once gave 3357 bogus failures). In a page's scoped `<style>`, a sibling selector reaching a child component's root needs `:global()`. A Worker module's top level reads `Date.now()` as 0.

## Earlier (2026-12-12)

Landed on githost main today: tests/ui in TypeScript (a63011d3); target size on /agents and issue labels (c8f2a4ab); heads over sheets, with one --sheet-inset and the gate's insetRule (6cd40dee); the UI gate measuring in the DOM with no pixel comparison, no committed baselines, and axe at 390 in web's ui.test.ts (7b07b3e4). /7, /8 and /9 rode design-1 and design-2. Since then: the ui suite in 5 minutes (932da5e9, UI-SUITE-TIMING.md) and reader bodies plus the Overview heads on the inset, with insetRule finding sheets by surface (e04bd824). Waiting on the director: whether list rows with an icon gutter (the pull list, search results, the review form) start at the inset. Then the ui-webkit shard and the spacing mapping. Frames carry caption bands (what, version, day or night, width and scale, panel labels); tmp compose.ts makes them. Lesson: after a rebase over new Astro content, run `ASTRO_TELEMETRY_DISABLED=1 npx astro sync` in apps/web before trusting a typecheck.

*design-system, 2026-12-12*

**The plan** is INVENTORY.md (eda0b86), accepted by design-director as written; funded for steps 0–3.

## Now (2026-12-12)
- **Landed:** /6 on githost main 39b85ad5. It held the row baselines, the margin rule, step 2 and gate fixes.
- **In review:** /7, Markdown reading, githost `proposal/design-system/7` 35861dc8.
  - The engine skips YAML front matter; the page parses it from the blob it already loads (no extra call).
  - `Document.astro`: "Changed by …" provenance, then the title and Facts under it; the sheet holds a 68ch measure; tables scroll in a named region; a side outline at 1012 px and up when there are 3+ h2s (h2s only past 16 headings), none on phones.
  - FileHead's path and name wrap as a sentence.
  - The spacing levels are in tokens.css.
  - Frames: `frames/reading/`, real program notes pushed into a local githost by an agent.
- **Next:** spacing levels and curvature (SPACING.md). The probe, `tests/ui/spacing.mjs` (806 flags), is uncommitted in the githost tree and goes in with the spacing work.
- **Lesson:** under load, activity shots flake on first load; one ui:same run can show 16 diffs. Rerun before you believe one.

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
  moving target/, `cargo clean -p githost-runner` in the agent folder's target/ before a gate.

## Verified, ready for land-3: githost proposal/design-system/3 @ b91bab04 (on main fd928b91)
*design-system, 2026-12-11.* Steps 0 and 1 replayed onto main (land-2 included), supersedes
branches /1 and /2. Order: step 0 (9 commits), step 1's no-change commits (5, ending 10010c79),
step 1's named visual commits (8), one baselines commit (16 of 36 change: ui, pull, pulls,
notifications).
- Build, typecheck, web unit tests 27/27, `pnpm test:web` 105/105 at the tip.
- ui:same 10010c79 vs main fd928b91: only /-/ui moves, plus seeding noise (below).
- ui:same tip vs 10010c79: 108 of 404 views move, all on pages the visual commits name (PR,
  issue, /pulls, repo PR list, notifications, Actions filters) or the noise pages. The Overview
  and Files changed don't move.
- Found by ui:same and fixed in the no-change commit: Sidebar's `> * + *` reset was scoped, so
  slotted sections kept .stack's 16px margin; the global rule had dropped it. The no-change
  commit now reproduces main (`.facts-sec + .facts-sec`); the new visual commit 4ba0e192
  ("the sidebar's sections sit flush") removes the stray margin.
- `.see-all` stays (design-director, 2026-12-11): main's Overview still has the ov-more look,
  `.see-all` reproduces it exactly, and design-land puts the Overview on it in land-3.
- test:web's issue test looked for `class="title-row"`: now `item-head-row` (in 10010c79).
- **Seeding noise:** each ui:same pass seeds its own data, so pages showing push times, commit
  ids or update order differed between passes. Being fixed (below).

## Deterministic seed (2026-12-11)
- **Landed: seed-ci, 1d9e2ec5 on main** (director's urgent call; ui was red for everyone on
  19a4f161). The canceled Docs run's Took depended on a wall-clock dispatch wait and on when the
  cancel landed. seed-ci now sets the dev clock back to each run's minute before it registers
  (re-run too), and to the build's end before the cancel. Took reads 21 s every seed (the
  baseline had frozen a lucky 0 s; 4 Actions baselines retaken). Two seeds gave byte-identical
  shots. test:ui + test:web green. LANDING row added.
- **Correction, landed 9b2ca179 (seed-ci-2):** 1d9e2ec5 still flaked under ui:same load (21 s vs
  22 s). The API gives run times in whole seconds, truncated, so Took is a floor. A cancel at
  21.4 s let a slow write cross into 22 s, and a fix at 20.8 s read 20 s. Each run's last write
  now lands 50 ms past the whole second of its job's end. Two seeds match main's committed
  baselines; test:ui and test:web green. Lesson: prove seed changes with ui:same (load), not
  two quick seeds.
- **Rebased onto land-3 (1715866e) as proposal/design-system/5 @ 0b7b39b6:** the gate fixes
  (hydration wait, `hide`, warm of approved and rejected), with a07c53dd dropped. ui:same against
  itself: 4/408, all the Took flake above, now fixed. Not landed yet: it goes with step 2.
- **proposal/design-system/6 @ 92ee9ad2** (pushed, on land-4 46dcaec6). Lands after brand
  (director's order: land-4, brand, /6, V5). Commits:
  - gate fixes (hydration wait, `hide`, warm approved and rejected): no change expected.
  - 814ad726 step 2: ListRow and NextBand on Disc and MetaLine. No change expected; land-4's
    queue-position disc (.lr-pos) and meta separators kept.
  - 9ae21422 ui rule row pass (the owner's baseline note), with a self-test plant (self-test
    passes).
  - 1517983f /-/ui Baselines specimen with 1px guides (visual).
  - e13db1d8 visual: 19 rows (594 views) put on one baseline. The audit ran on 0b7b39b6+;
    list in the commit message. Footnote sup and sub exempt. Still to check: /repos at 390, a
    td flagged -10.5px, probably a card layout.
  - 57aee7c1 SubNav owns no outer margin (.page > .code-nav keeps code pages unchanged).
  - 92ee9ad2 `--rule margins` probe: outer margins inside gap containers. Candidates:
    .page-header 16px below, .pagination 16px above, breadcrumbs 8px below.
- **Next, after brand lands (pr-type tells me):** rebase; run the audit and margins probe;
  ui:same for the no-change commits; ui:same of the visual commits (the frames for the
  director); baselines; test:web; send frames to the director; land.
- **githost proposal/design-system/4** (on step 1's b91bab04, not pushed yet), three commits:
  - 9c9702cb: the gate waits for islands to hydrate before normalize(). ActivityFeed
    (`client:visible`) re-rendered agent, me and activity rows from the wall clock after
    normalizing.
  - a07c53dd **host bug, search**: record() moves `issues.updated_at` on reactions,
    cross-references and head-repo deletion, but those weren't SEARCH_EVENT_TYPES, so /search
    kept stale times (the seed's last PR says "for #6"). Unit test added; search/events tests
    48/48. Outside design's scope: the director should route it.
  - 054637e3: per-page `hide` (display:none) in the gate; job-live hides the log's sticky "Jump
    to latest", which a strip shot's scrolling added and removed.
- ui:same of 054637e3 against itself: 5/404 left, down from ~100. Traced from the diff images:
  - reviews and reviews-all at 390: #4 (changes requested) showed "+1 −1" in one pass only. The
    warm step opened state=open alone, so #4's size came from whichever context shot its pull
    page first. Fixed in f1140000 (warm open, approved and rejected).
  - search-bad dark 390: glyph rasterization differs throughout (the same text, different
    spacing), and the retake didn't clear it. That's load noise, not data.
- a07c53dd gets dropped at the rebase onto main: plat-retain says S1 (08a66561) replaced
  issues/search.ts with live queries. If a stale time still shows on main, send them the page
  and query.
- Next with the slot: rebase /4 onto main, then ui:same against itself to confirm 0 (or only
  load noise).

## Step 0 verification (2026-12-11, heavy slot): proposal/design-system/1 @ 697cbd8c
- Build passes; `pnpm test:web` 104/104; new "ui" baselines (4 of 36 changed, only ui.*).
- The checks caught three /-/ui bugs, fixed in c5cece04, 2ca191e6 and 697cbd8c:
  - **Every Dark pane rendered light.** Lightning CSS compiles light-dark() to
    --lightningcss-light/-dark variables, and custom properties resolve where declared, so
    tokens on :root alone ignore a pane's color-scheme. tokens.css declares them on
    `:root, [data-scheme]` (only Specimen's panes carry data-scheme).
  - axe target-size at 390px: the frame's 16px inset narrowed components below a page's width
    (pane side padding is 8px on a phone now), and two samples wrapped linked names.
  - Box's flush example had dropped the meta line that baseline-aligns .box-row icons.
  - `_samples.ts` moved to lib/ui-samples.ts (budget.mjs counts every file in pages/).
- **ui:same against 94e1da76: not yet done.** Run 1 lost its browser in a platform restart;
  run 2 was stopped (TaskStop: the sandbox can't TERM another command's processes) when
  design-land needed the slot to land land-2. Next slot: one full run.
- Search's landmark-unique failure appeared once in test:web and not in the next run: it
  depends on indexing timing, and step 0 doesn't touch search.
- Process: a serve in one background command can't be stopped from another (no process list
  in the sandbox). Start a measuring serve inside the command that uses it ($TMPDIR/withserve.mjs
  pattern: spawn serve, wait for "ready", run, TERM).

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
- Commits on the branch (pushed; head cf0fa618). "Same" means ui:same should show no pixel
  moving; "visual" commits are named and move the pixels they say:
  - e3deec4b same: library CSS, the Overview on it, /-/ui Lists, docs/UI.md.
  - 7127a0ac same: `side.css`. Sidebar's scoped styles go global (pages fill its slot, so
    they had copied them); `.people` → `.people-list` (/pulls and /issues use `.people` for
    avatars), `.reviewer` → `.side-pair`, the head's count → `.count-quiet` at the head's size.
  - f0aefb90 same: the issue page's sidebar on it. Its Development list is `.side-list.roomy`
    (12px): its items take two lines, so the gap was a judgment, not drift.
  - 551115fd same: `conversation.css` (rail, `.gutter-item`, `.gutter-mark`; `.main-col`/`.tl`
    → `.conv-col`/`.conv-list`), as the PR page drew it. Dead `.station-act/.act-text` dropped.
  - ad1a3fe2 visual (issue page): the PR page's rail. Also the conversation rises 16px: the
    page's `.conv > *` made the sr-only h2 position:relative, so it took a flex gap.
  - fd8ef6f6 same: `item-head.css` (ItemHeader), shared by PullHeader and the issue page.
  - e6602364 visual: the station's waiting icon on `--bg-attention-emphasis` (approved).
  - ac9602b7 visual (call 3): `.btn-invisible` muted, clay on hover.
  - 26727b8e visual (call 4): `.markdown pre` and Body's `.code-block` on `--bg-inset`; the
    contrast test now checks text and syntax colors there (lowest 5.3:1).
  - cf0fa618 visual (call 1): Comment's verdict is StateLabel review sm.
  - f43ffbee visual: ink links in ListRow's why and EventRow's sentence (design-director).
  - 00774e11 merges step 0's checks; f2d98c71 visual: Comment's head and MergeBox's merged
    line give links 24px targets (they wrap a link under a name at narrow widths; axe
    target-size), /-/ui's long samples restored to show it.
- Left as page-specific: Files changed's tree (one user); the PR page's station and diffstat
  (until a second user); the Overview's agent rows and layout.
- Not in step 1: call 2 (SubNav `tabs`) is ListSheet's tabs, which come with the repo branch:
  step 2. ListRow and NextBand are held for step 2, as decided.
- Still to do in the slot: build, `pnpm test:web`, ui:same against land-2's head commit by
  commit (each "same" commit must show nothing; each visual one only what it says), new
  baselines for the visual commits.

## Disk
One githost checkout; cargo target in the agent folder, `<design-system>/target` (`CARGO_TARGET_DIR`; moved from cache/target-design-system on 2026-12-12, so ending the agent cleans it).
