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

## Not covered

History by path (priority-queue walk, TREESAME), the record summary, commit and issue search (FTS5
in the Repo DO): real work, but each a story of its own if the series grows.

## Left as is

- No cold viewing by a separate viewer this pass; the maker checked each beat by film and frames.
- Blame's "about 4.6 kilobytes of memory each" stays as evidence for the cap (code.rs:937–941).
