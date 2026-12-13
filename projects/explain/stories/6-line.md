# Story 6 · Where the line falls, measured

*explain-lead, 2026-12-13. Session 20261213-183037-b04ea228, https://vizmode.ai/s/20261213-183037-b04ea228.
Measurements are scale-line's (githost c80defcd, 2026-12-10) and its follow-ups; caps checked on
githost main 6e96192b.*

Beats: shapes, flat, worker-memory, engine-memory, disk, rule.

## Claims and sources

- Five shapes: 1 GiB and 5 GiB of blobs, 1M commits, 100k branches, 1M files; pushed with real
  git, every path run cold and warm, subrequests from `x-githost-subrequests`, Worker and engine
  RSS, time, disk: program projects/code/notebooks/scale-line.md "Method", "Summary".
- No path's subrequests grew; every cell 4–7; breaks were memory, time, disk: same, "Summary".
  Table rows are the first value of each cell there. Push measured 6–7 then; today 4 (+1 when the
  default branch moves): ARCHITECTURE.md per-path table; story 3.
- Ref advertisement at 100k refs: +153 MB, ~1.5 KB/ref; after #97, keyset pages of 2,000 over one
  RPC, +11 MB: scale-line "Summary"; projects/code/PLAN.md "Decision"; repo.ts ADVERTISE_PAGE.
- 100k-entry recursive tree: +131–136 MB cold (scale-trees), after #129 the engine writes the body
  and the Worker streams it unparsed, +0.6–1.2 MB: code PLAN.md "Decision". Drawn as 134 → 1.
- 2.15 GB clone completed with V8 capped at 128 MB; Worker O(1 MiB): code PLAN.md "Checks before
  relying on this", scale-line "Clone memory".
- Blame at 1M commits uncapped: 95 s, +4.6 GB; caps 50,000 commits / 10 s (code.rs BLAME_COMMITS,
  BLAME_TIME), ~360 MB at the cap, 422 with how to narrow: scale-engine notebook.
- Repack ~2× merged bytes; merge cap R_max (default 4 GiB, packstore.ts REPACK_MAX_BYTES), packs
  over R_max/2 frozen; at R_max 64 MiB on 512 MiB, peak 1,521 → 233 MB: code PLAN.md "Decision".
- History by path 20,000 commits per call with a cursor (code.rs MAX_SCAN, ARCHITECTURE.md);
  compare counts ≤ 100,000 per side (MAX_COUNT).
- Disk binds before memory; engine caches all live packs and .idx, ~2× live while repacking
  (after #108); standard-4 20 GB disk → ~9.5 GB live; partial cache (recent packs + every .idx,
  ~3% of pack bytes; cold objects by ranged R2 reads) designed, not built: code PLAN.md "Deferred:
  the partial engine cache", scale-line "Container sizing".
- Worker streams what exists; Container builds and walks; >8 packs or overlap → repack:
  code PLAN.md "Decision".
