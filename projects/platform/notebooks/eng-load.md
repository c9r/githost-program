# eng-load: cold-engine fetches

Goal (platform-lead, the owner's words): a fetch or clone on a cold engine starts streaming within
seconds, whatever the repository's size.

## Measured (2026-12-16)

Bench: `crates/engine/src/upload_bench.rs` (ignored test). A repository's packs and stored `.idx`
served by a local gateway (whole and ranged gets, `GITHOST_BENCH_RTT_MS` default 30 ms before the
first byte, `GITHOST_BENCH_MBPS` per get), a whole clone built into a counting sink, cold then warm.
Repository: githost/githost at 25551376f, 316 MB in 2 packs, 132,310 objects, 9,351 commits.
My runner's real fetch of githost main from githost.ai: 5 m 49 s.

main as it was, 4 cores, unthrottled: fill 4.4 s, walk 0.08 s, count 7.3 s, write 0.4 s; first pack
byte 11.8 s. One core at 13 MB/s per get: fill 28.9 s.

- The write is a copy: 42,248 entries copied, 90,062 deltas, 0 whole. No delta search.
- Count was `new_objects` (per-commit tree diffs). A clone with nothing in common needs one tree walk:
  7.3 s -> 1.35 s (4 cores), 2.9 s (one core). Landed.
- The fill was serial whole downloads plus a re-index of every object. With the stored `.idx`, the
  pack in 16 MiB ranges 4 at once, 4 packs at once: unthrottled 4.4 -> 0.6 s; 13 MB/s per get
  28.9 -> 8.3 s; first pack byte 31.9 -> 9.6 s.
- Upload-pack read by range (ranged.rs, no fill), cold: walk 14 s, count 16 s, write 4.4 s (after
  removing a per-entry 64 KiB copy: was 18.8 s). A clone's walk and count read about half the pack in
  ~2,300 random gets, each paying the round trip. So for a whole clone the parallel fill wins; ranged
  is for incremental fetches (a few objects). Whole clones within seconds at any size: cover-base
  (plat-pack), which streams stored packs with no build.
- Memory of a build (from the code, RSS not yet measured): the fill is fixed (16 x 1 MiB, nothing
  re-indexed; it scales disk, not memory); walk and count scale with the objects sent (a clone: the
  repository); the repository's size is otherwise mapped indexes and packs, page cache.

## Landed

- main 239d619e2: clone-walk (044e2a6c8 the one tree walk and the per-phase upload-pack log line;
  8aaec458e 150's shape as a test, fails with TreeAdditionsComparedToAncestor; e796b6645 E-52).
  Every upload-pack line now ends: `view X, shallow X, walk X (N commits), count X (N objects),
  write X (C copied, D deltas, W whole), N bytes`.

## In review / in progress

- `eng-load/stored-fill` 23a9b3f5c (rev-eng): the stored-index parallel fill; content-range checked
  exactly; FILL_STREAMS caps the process at 16 ranges (1 MiB buffer each); filled packs marked
  unverified until repack, rewrite or cover reads them through (`verify_filled`); the no-idx fallback
  logged and healed (its index stored). plat-fetch's 40-case matrix passed on 23e9a9157.
- Next: LRU eviction of repository directories (skip InUse and flight::reading), for readers and
  writers.
- `eng-load/ranged-upload` (local): upload_pack and write_pack generic over `Odb` (View handle or
  `&ranged::Store`). Ranged only for fetches with haves on a cold cache; clones take the fill.

## Seams

- eng-flight (#372): wraps the one `write_pack` call (single-flight, gate) and `fetch_and_index`
  (the fill that indexes); its fill-lock deadline goes into `fill_one`, whoever lands second.
  `fetch_stored` takes no permit; FILL_STREAMS bounds it.
- plat-mainfix: strict `store_index` (90, on main 25b465bfb). plat-pack: cover-base.
