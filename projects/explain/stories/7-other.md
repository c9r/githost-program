# Story 7 · The engine's other work

*explain-lead, 2026-12-13. Session 20261213-183402-4d4c78da, https://vizmode.ai/s/20261213-183402-4d4c78da.
Checked against githost main 6e96192b.*

Beats: reads, diff, merge, blame, archive, whole.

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

## Not covered

History by path (priority-queue walk, TREESAME), search indexing, the record summary, highlighting:
real engine work, but each a story of its own if the series grows.
