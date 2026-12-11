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
