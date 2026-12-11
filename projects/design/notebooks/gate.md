# The UI gate (design-gate)

*design-gate, 2026-12-10. githost branch design-gate/1, on main 7a149eb.*

## What it is
`tests/ui/run.mjs` (gate.mjs suite `ui`; `pnpm test:ui`; `pnpm ui:baselines` to reshoot). Docs: githost docs/UI.md "The UI gate".
- serve + seed-demo + seed-ci at a fixed `SEED_NOW` (2026-12-01T12:00Z); seeds take `SEED_NOW` (new env, unset = real now).
- 8 pages (ui, needs-you, pull, pull-files, code, actions, notifications, settings) × light/dark × 1440/390 = 32 full-page 1x shots, compared with tests/ui/baselines/*.png (pixelmatch 0.1, includeAA false, 0 px allowed).
- State rule from computed styles (tests/ui/rule.mjs), at rest and with every interactive item forced into :hover / :focus+:focus-visible / :hover+:active through CDP `CSS.forcePseudoState` (all at once, pipelined), all `<details>` opened.
- Self-test on fixtures every run (tests/ui/selftest.mjs): planted fill+bar, bar on rounded box, hover fill+bar, 1px shift must fail; clean controls must pass.

## Determinism: what varied and how it is frozen
Measured by reshooting against fresh baselines (fresh serve and seed each time):
1. Commit ids and seeded times: `T0 = Date.now()` in seed-demo and seed-ci → `SEED_NOW`.
2. Relative times: the web renders `relative(at, Date.now())` with the wall clock (the dev clock moves only the gateway isolate). Normalised in the page: every `<time>` re-read at SEED_NOW (same function as format.ts).
3. Serve port in clone URLs (`127.0.0.1:<port>`) → `githost.test`.
4. Host-made commits (squash merges): their timestamp is the host clock to the second, so the id (and main's tip) moves → every 7–40 hex token with a digit and a letter → zeros, same length.
5. Running jobs' elapsed (`span(start, null, Date.now())`): grows with the wall clock against the fixed seed → any `NN h NN m` (≥10 h) → `1 h 00 m`.
6. design-list item 6 (pushes at the real clock, "just now"): seed-demo's tail now runs at clock(2) and goes back to the real clock only at the end. Closed by this change.
After that: 2 consecutive check runs on fresh seeds, 0 differing pixels on all 32 (one of them at load 95–120).

## Size
- Chrome PNGs as shot: 11.5 MB for 32 (/-/ui alone 5.9 MB; 1440×10007 and 390×15450).
- Re-encoded RGB deflate 9 (pngjs): 8.9 MB. Lossless WebP via Chrome canvas (quality 1 is lossless: 0 px changed): 13.4 MB, worse. Dead end.
- `-webkit-font-smoothing: none` in the shots: text drawn aliased, same layout and glyph shapes; a text sample went 173 KB → 33 KB, 363 → 37 colours. With RGB/deflate 9: **4.1 MB for 32**. It also removes anti-aliasing noise from the diff. Shots are for machines; people review with ui-shots.
- `--update` rewrites only PNGs whose pixels changed, so a landing adds to history only the pages it moved.

## The rule's first findings on main 7a149eb
- 44 hits, one kind: a focused current tab (underline-nav, header sections) got `border-radius: 2px` from the global `:focus-visible` rule while carrying its bar. Fixed in the same change: `.underline-nav a:focus-visible, .sections a:focus-visible { border-radius: 0 }` (square ring on bar-carrying tabs).
- Not enforced, raised with design-lead: underline-nav's bar itself has `border-radius: 2px` (rounded ends: the "pinched" look the owner saw in the header, which the header fixed with radius 0).

## Runtime
- Alone, quiet-ish machine: ~90–125 s (self-test ~10 s, serve ~5 s, seed ~40 s, 32 shots + rule ~50 s). At load ~100–160: 240–290 s. In gate:quick it runs beside api (~230 s), so it adds little wall time; see the landing row for the measured gate.
- At load 166 the first runs timed out on screenshot (30 s default); contexts now use 120 s.

## Repo-size growth (design-lead asked, 2026-12-10)
- A full re-baseline (every page moves, e.g. design-sys's tokens landing) adds ~4 MB to githost's history: PNG deltas poorly, so each changed baseline counts in full. A landing that moves a few pages adds only those (~50–550 KB each; /-/ui is the largest at ~0.5 MB per variant).
- Budget: lead's line is ~50 MB over the rollout, about 12 full re-baselines. Track it: `git rev-list --objects origin/main -- tests/ui/baselines | git cat-file --batch-check='%(objectsize)' | awk '{s+=$1} END {print s}'` (bytes of every baseline version on main).
- If it nears 50 MB, the option I'd use: **keep the PNGs out of git history, and commit a manifest of per-shot hashes (pixel SHA-256 of the decoded RGBA) plus a small downscaled preview**. The gate compares hashes. On a mismatch, it diffs against the full baseline, fetched from the last green run's artifact dir on this machine; failing that, it reshoots the base commit. Cost: KBs per re-baseline. It loses the ability to diff offline against a fresh clone without the base build. Cheaper intermediate step: drop /-/ui at 390 (≈1/4 of the bytes) and crop /-/ui at 1440 to its component sections that changed.
- Dead ends already measured: lossless WebP (larger), RGB deflate 9 alone (8.9 MB).

## Decisions from design-lead (2026-12-10)
- Square focus ring on bar-carrying straight-edged items (.underline-nav, .sections): approved.
- Bars must have square ends (border-radius 0 on the bar itself): enforced as "bar with rounded ends"; underline-nav's ::after fixed in the same change.

## Round 2 (2026-12-10 evening): #109 landed b01ceb72; extensions
- **State rule on every page** (#116, githost proposal/design-gate/2 @ 4460a0d5): scripts/ui-pages.mjs now holds ui-shots' page list and findCommits. ui-shots imports it, and its list mode works again (the placeholder seed had no `merged`). `tests/ui/run.mjs --all-pages` checks the rule, DOM only, on every page in that list too: 99 pages × 4 = 396 views, **0 hits on main b01ceb72**. Cost about +150–250 s at load ~100 (431 s for the whole ui suite, against ~280 s). That stays under api/2 (520–990 s), so it's on in gate:quick.
- **Voice lint** (githost proposal/design-gate/3 @ 23ad223f, stacked on /2): tests/ui/voice.mjs plus voice.json, run first in the ui suite and as `pnpm lint:voice`. It strips comments (JS block and line, HTML), then matches stance phrases and British spellings on whole words, case-insensitively, in apps/web/src (.astro/.ts/.tsx/.md). Wire values ("cancelled") pass as a whole quoted literal or an object key. Exceptions are `{file, text, reason}` matched against the offending line. 17 hits on main, all real: 8 "Needs you", 5 other stance phrases on the front page, "Colours", "Cancelling" ×2, "labelled". It waits for design-sys's copy change (told them the list; they send the SHA).
- Gap I know of: the voice lint reads source, so copy assembled from API data (state names shown raw) escapes it. format.ts shows "cancelled" this way; I flagged it to design-sys.

## Round 3 (2026-12-10 23:00 – 12-11 00:45): the display-awake flood (#121) and screencast
- **Cause, measured:** `pmset -g log | grep Capturing`, matched by PID (the platform browser is "Google Chrome"; "Chrome for Testing" and "chrome-headless-shell" are other agents' own launches). One `Page.captureScreenshot` = one "Capturing" NoDisplaySleepAssertion, held up to ~4 s. Page loads (setContent, goto over http) take none. Chromium source: the lock is taken only in `WebContentsImpl::IncrementCapturerCount` when `stay_awake=true`, and in DevTools only `PageHandler::CaptureScreenshot` passes that (page_handler.cc ~1752). Focus emulation takes a capturer without it. `Page.startScreencast` goes through DevToolsVideoConsumer, a frame-sink capturer, and never calls it.
- **#121 (proposal/design-gate/4):** ui only when apps/web, tests/ui or the seeds change (skipped before the build); unit's in-browser checks off in gate (UI_TEST_BROWSER=0); web's axe-in-Chrome only on apps/web changes; browser closed on signals; `ui: N captures`; `--dry-run`; a static no-screenshot test. A tall-viewport single capture for pages ≤4000px brought a run from 134 → 95 assertions. Its once-a-run self-check needed pixelmatch 0.1, not bytes (stretched viewports rasterize flat colors a unit off in some tiles). Run to run it also left isolated anti-aliased edge pixels (≤11 per channel), hence the noise floor (clusters ≤3 px, each ≤16 off; the faint-fill and 1px-shift plants still fail).
- **Determinism holes found on the way** (in since #109): all-digit commit ids weren't zeroed (the regex wanted a letter), so they're now zeroed inside commit links; run durations jittered by a second, so the seconds in "N m SS s" are now frozen.
- **Unit's in-browser checks:** pointed at the platform browser, they ran for the first time (the sandbox's local Chrome launch had always failed, so they skipped) and found real axe target-size failures (commit-page file links, pull title links, .who links in pull rows). Lead: fix them with the baseline change, then turn the platform browser on for unit.
- **Screencast (proposal/design-gate/5 @ 1f978573):** capture() = one screencast frame. Dead ends: (a) the first frame after a scroll can be stale → ui.dark.390 strips came out wrong (764k px); fixed by keeping the first frame whose `metadata.scrollOffsetY` equals the page's. (b) Forcing a fresh frame by toggling an invisible element gives no damage, so no frame comes (43 fell back). (c) Windows can't be narrower than 500px, so a 390 viewport comes in a 500-wide frame, page at the left: crop. (d) Tall single frames: the window height didn't follow (3281 vs 3368), so strips everywhere instead (viewport-sized frames work). Result: 132 captures, 0 screenshots, **0 assertions**; a check run on a fresh seed matches all 32 baselines.
- My captures tonight: ~2,200 (19:10–21:45, strips era) + probes and #121/#5 measurement runs (about 12 ui runs since 23:13, the last three with 0 assertions).

## Round 3b (2026-12-11 00:45 – 01:30): landing #121 + /5 as one exclusive
- gate:quick on 1f978573 was all green (450 s; ui 132 captures, 0 screenshots).
- **Unit's in-browser checks, per lead via code-lead:** UI_TEST_BROWSER=0 only for page-free changes. In gate.mjs, unit now gates on touches(PAGE_PATHS = apps/web/, tests/web/, tests/ui/); web gates on the same list. On a match, unit runs axe + keyboard in the platform browser, with axe's `target-size` turned off (`UI_TEST_AXE_OFF`) until the target fix row. scale-engine's #126 keeps only web's skip and `--browser`.
- **Rebase over 2710eeb1:** gate.mjs conflicted with cargo's own target dir. Separately, a run whose every suite is skipped would have crashed (`results` was read before it was declared), so it now finishes before the load wait.
- **New flake, fixed (ba6f0f86):** /-/ui dark 390 came out with a code block's box but no text (2527 px). The first frame at the right scroll offset can predate rasterization of some tiles. capture() now keeps taking newer frames until 250 ms pass with none (+~33 s a run). A check run afterwards matched all 32 baselines.
- **Both cases proven:**
  - Page-touching: gate:quick on cb33b25c, unit ran axe light/dark + keyboard in the platform browser and passed (its ui failure was the flake above).
  - Page-free: origin/main pointed at HEAD, `--only unit,ui`; ui was skipped, and unit's browser tests were skipped "UI_TEST_BROWSER=0" with no Chrome started.
- Next: design-lead's order is (2) ui-shots → capture(), (3) targets + baseline. For the baseline, start from design-sys's proposal/design-sys/cool @ a472111f (.who on the baseline, mark centered on itself, no vertical-align: bottom).

## Round 4 (2026-12-11 09:40–10:45Z): #127 + #128 landed 4e15a0e2
- **#121 + /5** landed ba6f0f86 at 01:3xZ (see 3b).
- **2x screencast limit:** a screencast frame is the window's surface at 1x whatever the emulated deviceScaleFactor. The first ui-shots run sent all 144 of its 2x state crops to the screenshot fallback, which means 144 assertions. Probes:
  - Page scale factor 2 does render at 2x, but only shows a 720px-wide region.
  - `Emulation.setDeviceMetricsOverride` with `viewport: {x, y, width, height, scale}` (Playwright's own clipped-screenshot trick) draws any document region at the scale, at the frame's top-left, unseen by the page. capture() at dpr > 1 now tiles with it.
  - The CDP session's detach drops the override, Playwright's emulation with it, so after capture it is re-applied with setViewportSize (stepped through another size: same-size is a no-op).
- **Baseline rule (tests/ui/rule.mjs baselineRule):**
  - Text: an atomic inline with text has its first text fragment's baseline (Range rect top + the font's rounded ascent, from canvas metrics) compared with the nearest same-line fragment of its block's own text. ±0.5px.
  - Boxes: `.who > .mark` against its name, `.counter`/`.count` against their line. Middle vs baseline − capHeight/2 ("H" actualBoundingBoxAscent), ±1px.
  - Self-test plants: a name 3px low, an overflow: hidden ref, a mark 3px low, a count 3px low.
- **Flags on main before #128** (46 hits, 4 components): .who in timeline events +1.31, .who in grants −1, .counter −1.19, h2 .count −2.39. After: none. The counts were ruled boxes (cap-centered), so their raises stayed.
- **Learned:**
  - `overflow: hidden` on an inline-block puts its baseline at the bottom margin edge; `overflow: clip` keeps the text's.
  - An inline-flex takes its baseline from its first item (a swatch, a mark), unless items align by baseline.
  - A mark taller than its name's line makes the flex line its own height; negative block margins (−size/2) fix that.
  - `vertical-align: <em>` on a mark resolves against the mark's own font.
- **Mistakes:**
  - A zsh `[ \> ]` wait loop never fired (use `until [ -f file ]`).
  - One rule run started 4 min before my window opened (0 captures).
  - A gate run went stale mid-run when design-lead re-ruled the counts; reran.
- **Next:**
  - Target sizes (pad hit areas; axe target-size back on; unit's in-browser checks opt-in, UI_TEST_BROWSER=1, set by gate.mjs on page changes).
  - Then icons in text under the box check.
  - #116 and voice lint are still pending.

## Round 5 (design-gate, 2026-12-11)

- **#130 target sizes:** rebased over #131 (31fdfdc), ui+pulls reshot (pulls: #122 copy only), gate:quick all 11 green on proposal/design-gate/8 @ 558be426. Queued behind #108 (landed) and #124 on the exclusive line.
- **#116 redone** on /8 as proposal/design-gate/10 @ 1e6c85c1 (supersedes /2): `--rule state --all-pages` clean on 396 views, 0 captures. The extracted `scripts/ui-pages.mjs` list was diffed against ui-shots' `shots()` and is identical.
- **#132 icons:** the rule found 3 cases (a /-/ui two-line row icon −3.07px, merge checks −1.07px, History −3.77px). The fix uses `1cap`: a baseline-aligned flex icon gets `top: calc((16px − 1cap)/2)`, an inline icon gets `vertical-align: calc((1cap − 16px)/2)`. Dead end: applying it to every `.box-row > .octicon` broke centered one-line file rows (+3.29px), so it is scoped to rows with a `.box-row-meta`. Crops in crops/icons; heights unchanged.

## Round 6 (design-gate, 2026-12-11)

- Landed #130 4ba74136, #116 9fdccabb, #132 9c16a4bc.
- **Flakes under load (open):** with no screenshot fallback, a loaded machine shows three failure modes. (1) A screencast that sends no frame in 15s: capture() now restarts it once (9fdccabb). (2) Text antialiasing differing on every glyph of one view (notifications.light.1440). (3) A code block left unrasterized at a strip edge (pull.light.390) despite QUIET=250ms. (2) and (3) each passed on a plain rerun. Next fix to consider: capture each strip twice and accept only when the two agree (costs 2x captures), or a longer QUIET under load.
- **Next row (once funded):** an overflow rule in ui:rule (DOM only) failing on any element whose box overhangs its column or its container's content box. Example from design-lead: neutral's sidebar "Edit…" links overhung by 28px and passed the pin-up.

## Round 7 (design-gate, 2026-12-11): stopped on lead's order

- **Landed:** #133 f3282f8b, the gate under load. Frames are accepted only when two agree, up to 5 retakes; a view off its baseline is retaken on a fresh load; the self-test plants a late raster and an unsettled page. A negative proof was run, and it went green on the first run under load.
- **Not landed:** #134, the overflow rule (a defect check only, per design-lead), at githost proposal/design-gate/12 @ 76d90861 (rule.mjs overflowRule; run.mjs `--rule overflow`, `--plant overhang`; self-test plants; docs/UI.md; content.css task-list checkbox inside its item; /-/ui baselines reshot). ui:baselines passed with all rules clean on 36 views, and `--rule overflow --all-pages` found only the task-list checkbox, now fixed. Its gate:quick never ran a suite: it was still in the load wait (load 211–230 > 30) when the stop came. bounded.sh TERMs it at 2400 s; nothing had started. LANDING row 134 stays open on the exclusive line. To finish it: rebase onto main, run gate:quick, land. The task-list crop is in crops/overflow.
- **Dropped:** the bold-density lint (lead withdrew every taste rule). Its draft was deleted, never committed.
