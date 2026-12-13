# Story 7: The engine's other work

*explain-lead, 2026-12-13. Session 20261213-183402-4d4c78da, https://vizmode.ai/s/20261213-183402-4d4c78da.
Checked against githost main 6e96192b.*

Beats: reads, diff, mergeable, merge, blame, archive, whole.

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

## Not covered

History by path (priority-queue walk, TREESAME), search indexing, the record summary, highlighting:
real engine work, but each a story of its own if the series grows.
