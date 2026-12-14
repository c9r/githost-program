# Story 7: The engine's other work

*explain-lead, 2026-12-13. Session 20261213-183402-4d4c78da, https://vizmode.ai/s/20261213-183402-4d4c78da.
Checked against githost main 6e96192b.*

Beats: map, call, diff, mergeable, merge, blame, archive, search, whole (see "Progressive-disclosure
rework" below; the first cut's were reads, diff, mergeable, merge, blame, archive, whole).

Reworked after lead's viewing (2026-12-13): the first cut explained merge and blame as git does
them in general, which this audience knows. Each beat now draws githost's side beside the git
picture, in a `GhSide` panel (call, runs, cap, at cap, cached), and the merge write is a sequence
diagram (Worker, engine, R2, Repo DO).

## Claims and sources

- Code reads: the gateway resolves refs to commit ids from the Repo DO's state and makes one engine
  call per request; the engine reads objects from its cached packs (ensure_packs, then gix ODB over
  pack + .idx): ARCHITECTURE.md "Engine: code reads"; crates/engine/src/code.rs, api.rs.
- Tree diff compares entries by id and only descends where ids differ (gix tree diff); blobs read
  only for changed files: gix's diff, used by code.rs / rawdiff.rs.
- Compare: merge-base → head; files listed by path before any blob is read; ≤ 300 files
  (MAX_FILES), patches ≤ 1 MB, ≤ 250 commits a page (MAX_COMPARE_COMMITS), count walks ≤ 100,000
  (MAX_COUNT): code.rs consts; ARCHITECTURE.md.
- Merge: merge base, fast-forward / up-to-date / merged tree / conflict paths; methods merge,
  squash, rebase (each non-merge commit replayed as a cherry-pick, ≤ 5,000 a request,
  REBASE_LIMIT): crates/engine/src/merge.rs run(), rebase().
- Mergeability is computed with objects in memory only, for each method: api.rs mergeability
  (`with_object_memory`), "nothing written".
- A real merge stores the objects reachable from the new tip and not from ours/theirs as one pack
  (write_pack_between), uploads it to R2 under the gateway's key and indexes it into the cache:
  api.rs merge() → store_pack(). The gateway records the pack (`addPack`, with duplicates = 1, so
  a repack folds it in) and then moves the branch with `merge(old, merged)`, a compare-and-swap that
  answers 409 "Base branch was modified" when stale: apps/gateway/src/pulls/merge.ts ~178–240.
  Unlike a push, the pack row is written in its own call before the CAS.
- Blame: gix blame_file with rewrites (renames) on; caps 50,000 commits / 10 s → 422 with how to
  narrow; cached on disk under cache/blame/<commit>/ keyed by path and ranges: code.rs ~860–930.
- Archives: gix worktree streamed to tar.gz or zip on disk, uploaded through /internal/packs (one
  put, or ≤ 64 MiB multipart parts) under tmp/ (lifecycle rule expires it); marker reuses it for
  12 h (ARCHIVE_TTL); the Worker streams it with one R2 get and asks again with `force` if gone:
  ARCHITECTURE.md "Archives"; code.rs ~1026.

## Added in the rework

- Engine calls: compare and blame go `POST /engine/code/<action>` with `{repo, packs, ...}`
  (apps/gateway/src/code/engine.ts); diff, mergeability and merge go `POST /repos/<key>/<action>`
  (crates/engine/src/main.rs ~259).
- Compare caps and what happens at them: files truncated at 300 with `truncated` and `totalFiles`
  (code.rs changed_files); a patch over 1 MiB (PATCH_LIMIT, api.rs ~322) comes as null; a pull
  request's diff builds only the page asked for, ≤ 100 files (MAX_DIFF_PAGE, api.rs ~431); the
  merge-base and count walks are capped at 10 s / 300,000 commits (COMPARE_TIME, COMPARE_COMMITS),
  past which the engine answers 422 "Timeout ... Compare commits closer together" (code.rs
  compare_capped).
- Highlighting tokens cached on disk by blob and extension (code.rs DiffHl, `cache/hl-tokens`).
- Mergeability: asked on every view of a pull request (pulls/routes.ts live(), beside a stats-only
  diff and a log), and by the collab consumer for code owners; the result is noted in the Repo DO
  for (head, tip) via settlePull, where the gate (pulls/gate.ts) reads it with no subrequests.
- (Before ec68044d, superseded:) At the rebase cap: to_replay errs "more than 5000 commits to rebase" (merge.rs ~268); in
  mergeability that error fails the whole call (`?`), the gateway's `.catch` yields undefined, and
  the pull request shows mergeable "unknown" (routes.ts ~427–455). Worth collab's eye: a pull
  request with more than 5,000 commits loses merge and squash mergeability too, not only rebase.
- The merge transaction re-runs the gate (gate.ts header: "the merge runs it again inside its
  transaction") and returns error stale | not approved | changed | blocked (repo.ts ~3889).
- Blame: ~4.6 KB of engine memory per commit walked (code.rs comment over BLAME_TIME: 1M commits,
  +4.6 GB); the 422 body's advice: "blame a range of lines (ranges=10-20), or a range of commits by
  starting from an older one"; blame.astro shows it.

## Checks

- explain-fetch (fresh read, a445615b): reads, diff, blame, archive true. Applied: the 10 s /
  300,000 cap covers compare's walks only; a pull request's `diff` takes its merge base uncapped
  (`g.merge_base`, api.rs diff), a gap passed to lead. Highlighting cached by blob and extension.
- collab-lead: merge claims true. Mergeability now also runs on write (head or base moves,
  292ec766); narration says so. Their fix landed on githost main as ec68044d: past REBASE_LIMIT
  rebase alone reports `{"state": "unavailable", reason}` (api.rs ~666) while merge and squash
  answer, and the merge path's merge base walks within compare's caps (422 Timeout past them).
  The mergeable beat now says both.

## Progressive-disclosure rework (2026-12-13, checked against githost main 482d3a99)

Beats now: map, call, diff, mergeable, merge, blame, archive, search, whole.

- **map** (new, replaces `reads`): story 2's map shape redrawn (client, Worker, Repo DO, R2, engine;
  Worker↔R2 and Worker↔engine double, no engine↔R2 line). A grid "opened in this story" (diff,
  mergeability, merge, blame, archive, search) beside the engine, each pulsed as named; says where
  the story sits (the engine's side of the line), what it shows (call · cap · at the cap · kept) and
  why (each walks data that grows; a Worker request stays a fixed few subrequests).
- **call** (new): the shared shape on the map: Repo DO state (commit, live packs), one engine call
  with ids and packs, engine reads through each .idx; answers about fixed ids are kept: engine
  disk, and the Worker's Cache API for anonymous readers (a day).
- **diff**: opening line shortened to follow `call`; the walks row and line now say a pull
  request's diff finds its merge base within compare's caps (the earlier "uncapped" gap is closed
  on main).
- **mergeable**: History is added here (it was carried from `reads`).
- **merge**: Sequence now starts with the Worker's `prepare` (tip, packs, gate verdict) and draws
  the pack's way to R2 as engine → Worker → R2 put (it drew engine → R2 directly); addPack shows
  duplicates 1 ("the next repack folds it in"); narration ends "at most six subrequests". "The same
  call with writing on" became "the engine's merge, the same code mergeability runs, with writing
  on" (they are two actions).
- **blame**: unchanged words.
- **archive**: redrawn on the series map instead of its own boxes (its engine → R2 arrow broke the
  "only through the Worker" rule); adds the cost line "one engine call and one R2 read" per
  download.
- **search** (new): Segs component (segments sized by bytes; a new one; the newest merged) and a
  GhSide for the query.
- **whole**: was a checklist; now the series map with a recap of every story, each title appearing
  top-left as its line is said, the job grid returning under "The engine's other work".
- Fixed in diff, mergeable, blame: the GhSide rows appeared one row early (`show` reveals rows
  0..n, and the steps counted from 1), and slow animations showed rows late; now each row shows on
  its word (`ease: "snap"`).
- Pronunciations added: MiB, 39,583.

### Newly checked facts

- Anonymous by-commit reads are kept in the Cache API a day (`ENGINE_CACHE_S`), archives an hour;
  actions listed in `BY_COMMIT`: apps/gateway/src/code/engine.ts:20–62; ARCHITECTURE.md:310.
- A pull request's diff, hunks and merge find the merge base through compare's caps:
  crates/engine/src/code.rs:476–491 (`merge_base`), api.rs:437–452 (`diff_with`), merge.rs:86–112
  (`MergeBaseTooFar`); test code.rs:1333.
- Patch null when old + new > 4 MiB or the patch > 1 MiB: api.rs:346–353.
- Highlighting: ≤ 512 KB highlighted afresh per response (HL_BUDGET), cached by blob and extension:
  code.rs:289–343.
- Merge path: prepareMerge (tip, packs, gate) → optional dry run → engine merge → addPack(…, 1, …)
  → Repo DO merge (CAS, gate again) → 409 "Base branch was modified"; ≤ 6 subrequests; a conflict
  at merge time is 405 "Pull Request is not mergeable": apps/gateway/src/pulls/merge.ts:1–5,
  121–258. Engine store_pack: write_pack_between, upload, index into cache: api.rs:551–571.
- Mergeability on base moves: collab.mergeable steps, pages of 25 (MERGEABLE_PAGE), 3 subrequests a
  pull request: pulls/mergeable.ts:1–14; on view: pulls/routes.ts:405–470 (live()).
- Archive cost: engine 1 + R2 get 1 (2 + 2 when expired under a fresh marker), `force` rebuilds:
  apps/gateway/src/code/archive.ts:1–41; code.rs:1048–1093 (ARCHIVE_TTL 12 h, code.rs:39).
- Search index: queued on default-branch moves; the consumer calls `POST /repos/<key>/search/index`
  (search/consumer.ts:54–56); the engine diffs the indexed tree against the tip and writes one
  segment (trigram dictionary + postings + text), files over 1 MiB by path only (MAX_TEXT), ≤ 8
  segments merged geometrically (merge_count: last kept ≥ 2× the merged suffix):
  crates/engine/src/search.rs:1–45, 642, 742–750; manifest swapped by CAS in the Repo DO
  (search/repo.ts:625–663); segments under the repository's key (`search/r<id>/…`, ARCHITECTURE.md
  "Code search").
- Search query: one engine call (search/api.ts:132–134) over ≤ 5 repositories (ARCHITECTURE.md
  "Code search"), ≤ 100 a page, a 2 s deadline then `incomplete_results` (search_query.rs:1–35),
  also incomplete while an index is behind (search/api.ts:175–177); segments downloaded once to
  disk and mapped (search.rs:772–817).
- Series recap numbers: githost's main pack 39,583 objects (story 2).

## After a cold viewing (checked against githost main 197d5b8a)

A cold viewer watched the story; these are the places they lost the thread, and what changed.

- **map**: opens by saying it's the last story and picks up from the measurements ("no request's
  subrequests grow with the repository, but the engine's work does"). "Pushes and fetches move
  packs between git clients and R2" became "clones stream packs out of R2 through the Worker, and
  pushes bring them in through the engine, which sends them on to R2", drawn as R2 → Worker →
  client, then client → Worker → engine → Worker → R2.
- **The promise**: "for each: call · cap · at the cap · kept" was not kept by merge and archive,
  and the panels said "cached". It is now "for each: one call · bounded · kept", which every job
  meets (merge: six subrequests; archive: kept 12 h); the GhSide tag reads "kept" in every panel,
  and the ending says "its answer kept" instead of "a cache".
- **call**: new line: one engine per repository, a container that sleeps when idle and wakes on the
  next call, refilling its disk from R2; the engine's caption shows it, then returns to its disk
  caption. "Wakes each engine" became "wakes a repository's engine".
- **diff**: the trees are labelled base / head. The merge base is defined at first use ("the
  commit where the two branches split"), in its own line. A changed-files strip under the trees
  (marked "example") shows the cut at 300 and "truncated · totalFiles: 412", appearing as the
  cap is said.
- **mergeable**: settled: a move of head or base asks the engine (collab consumer), and opening the
  pull request asks again; the answer is noted in the Repo DO for (head, base tip), where pull
  request lists and branch protection read it without calling the engine. The history labels the
  merge base and draws, in memory, the merge commit, the squash and the rebase's replayed commits
  as each is named. "base: 422" reads "base too far: 422".
- **merge**: rebuilt as a numbered Sequence that counts to six: 1 prepare, 2 dry run (if checks or
  code owners aren't yet known), 3 prepare again, 4 merge, 5 addPack, 6 move. The engine's pack
  goes out mid-call as its own HTTP request ("PUT pack", then "put, streamed" to R2), its own
  Worker invocation with its own budget, so it isn't one of the six. "Index into its cache" is
  drawn as an engine self-message. "addPack (duplicates 1)" became "addPack: may overlap", said as
  a flag: a tree or blob the merge made can already sit in a pack on another branch, so clones go
  through the engine until a repack folds it in. Branch protection's "verdict" became its
  "blockers, such as a missing approval or a failing check", worked out in the Repo DO.
- **blame**: a meter under the file fills to 50,000 commits, "engine memory ≈ 230 MB", and turns
  red at the cap; the line ties it to Why git is hard to host on Workers ("the gigabytes a long
  history needs"). The advice reads "blame fewer lines, such as lines ten to twenty, or start the
  walk from an older commit" (row: "fewer lines, or an older commit").
- **archive**: tmp/ "expires in a day" (R2 caption); a new line on parts: each is its own request
  out of the container, its own Worker invocation and budget, one R2 call, streamed through, so
  no invocation grows; the marker's 12 hours are "well inside R2's day"; a download costs "one
  engine call and one R2 read, plus the usual credential check and Repo DO read".
- **search**: a row across the top draws push to default branch → search queue → consumer ·
  Worker → engine, each as it is named. A Repo DO box ("segment list · indexed commit") appears
  as the list is said. A new line says how the engine's answer comes to be incomplete while an
  index is behind: the Repo DO compares the commit its list indexes with the branch's tip, says
  so, and asks the queue again.
- Long static stretches: diff (file strip), mergeable (the three methods), blame (the meter) and
  search (the pipeline and the Repo DO) now change on their words. Every changed beat filmed.

### Newly checked facts

- Merge's six: Repo DO prepareMerge 1; only when strict checks or code owners aren't known for this
  head and tip, an engine dry run 1 and prepareMerge again 1; engine merge 1; addPack ≤ 1; Repo DO
  merge 1: apps/gateway/src/pulls/merge.ts:2–5, 121–158, 180–237.
- The engine's merge uploads its pack and indexes it into its cache within the call
  (write_pack_between → upload → index_into → record): crates/engine/src/api.rs:551–571;
  `upload` PUTs to `<gateway>/internal/packs/<key>`, one put or multipart parts of 64 MiB
  (`PART`), reading one part at a time: crates/engine/src/main.rs:502–551.
- The container's only way out is gateway.internal, served by EngineEgress, one R2 call per
  request: apps/gateway/src/container.ts:7–9, 246–254; ARCHITECTURE.md:167, 280. Each egress
  invocation has its own budget of 16: ARCHITECTURE.md:256, 268; apps/gateway/src/ceilings.ts:25.
  The Worker passes the body straight to R2 (`PACKS.put(…, req.body)`, `uploadPart(…, req.body)`):
  apps/gateway/src/internal.ts:99–119.
- addPack's `duplicates` flag: "the two may share objects ... the streamed clone path then stays
  off until a repack": apps/gateway/src/repo.ts:2844–2856; repack folds a pack with duplicates > 0:
  apps/gateway/src/packstore.ts:141, 171.
- Branch protection (the gate): an ordered list of blockers, evaluated in the Repo DO from rows it
  holds, no subrequests; run again inside the merge's transaction: apps/gateway/src/pulls/gate.ts:1–5.
- One engine per repository, a Container that sleeps after ENGINE_IDLE_MS (default 2 minutes) and
  refills its disk cache from R2 on the next start: apps/gateway/src/container.ts:1–4, 43–44;
  ARCHITECTURE.md:280, 314 ("the Engine DO starts a sleeping container for every call").
- Opening a pull request asks the engine for mergeability (with a stats-only diff and a log) and
  notes the result via settlePull: apps/gateway/src/pulls/routes.ts:408–494, 1079; head and base
  moves are checked by the collab consumer: apps/gateway/src/pulls/mergeable.ts:1–14.
- R2 expires `tmp/` after one day (`expire-fetch-tmp`): docs/selfhost/deploy.md:197; marker 12 h:
  crates/engine/src/code.rs:39, 1047–1068.
- An archive download reads the repository's state through the Repo DO (`c.state`) after the
  caller is authenticated: apps/gateway/src/code/routes.ts:2, 579–595; archive cost: archive.ts:1–6.
- Blame: 4.6 KB a commit (code.rs:939), cap 50,000 commits or 10 s (code.rs:940–941), so ≈ 230 MB
  at the cap.
- Search "behind": the Repo DO compares the manifest's `indexed` commit with the default branch's
  tip, marks the answer incomplete and asks the search queue again: apps/gateway/src/repo.ts:2569–2575;
  the gateway ORs it into `incomplete_results`: apps/gateway/src/search/api.ts:123, 175–177. The
  queue and its consumer: ARCHITECTURE.md:151, 179.
- Diff's 300 (MAX_FILES, code.rs:24, truncated with totalFiles at 407, 437). The strip's 412 is an
  example, marked so on screen.

### Left as is

- The ending (whole) keeps its recap; only "a cache" became "its answer kept". Its long stretch is
  a recap that walks the series picture story by story, each title appearing as it's said.
- Merge and archive have no GhSide panel: merge is its Sequence (where the count of six is drawn),
  archive is drawn on the series picture. The promise was softened to fit all six jobs instead.

## Not covered

History by path (priority-queue walk, TREESAME), the record summary, commit and issue search (FTS5
in the Repo DO): real work, but each a story of its own if the series grows.

## Left as is

- The progressive-disclosure pass had no cold viewing; the pass after it did (above).
- Blame's "about 4.6 kilobytes of memory each" stays as evidence for the cap (code.rs:937–941).
