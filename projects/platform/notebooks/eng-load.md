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
- Ranged upload-pack for a fetch 20 behind, cold: 27.6 s, against a filled cold one at 1.2 s
  unthrottled and 8.7 s at 13 MB/s. Shelved (eng-load/ranged-2, local).
- Peak RSS of a build: clone ~465 MB, fetch ~200 MB, baseline ~180 MB: about 2 KB per object sent
  (build_weight and the reader pre-check raised to it by eng-flight and plat-d1).
- Cold code read by range (by_range.rs), githost's packs at 30 ms a get, main.rs at the tip:
  245 ms (7 gets) against 0.7 s filled; at 13 MB/s, 0.53 s against 8.3 s.

## Live whole clones (21:20, from my runner, `x-githost-path` via GIT_TRACE_CURL)

- githost/githost (175,895 objects, 486 MiB): **engine**, first pack byte 6.3-7.9 s, 38-46 s total.
- githost/program (66,158 objects): **engine**, first pack byte 136.5 s.
- planClone declines on both and no cover is served. Fix: cover-base (plat-pack) plus 161's log of
  why it declines; program's 136 s is a fill (count for 132k objects is 1.4-2.9 s), to split from the
  engine's upload-pack line.

## Landed

- main 239d619e2: clone-walk (044e2a6c8 the one tree walk and the per-phase upload-pack log line;
  8aaec458e 150's shape as a test, fails with TreeAdditionsComparedToAncestor; e796b6645 E-52).
  Every upload-pack line now ends: `view X, shallow X, walk X (N commits), count X (N objects),
  write X (C copied, D deltas, W whole), N bytes`.

- main 24254482f: stored-fill. The stored `.idx` plus the pack in 16 MiB ranges, 4 at once;
  content-range checked exactly; FILL_STREAMS caps the process at 16 ranges; filled packs marked
  unverified until a job reads them through (`verify_filled`); the no-idx fallback logged and healed.
- main 115ef2abe: evict. LRU eviction of repository directories down to a free-space target
  (`GITHOST_ENGINE_DISK_FREE`, else a fifth of the disk) before each fill; skips live Usings,
  running jobs, rewrites, the repository being filled.

## In review / in progress

- `eng-load/ranged-read` (rev-eng passed; in land): blob, blobs and contents of a file on a cold
  cache read by range, nothing filled, same answers as the fill's; anything else, or past 2,000
  gets, fills.

## Seams

- eng-flight (#372): wraps the one `write_pack` call (single-flight, gate) and `fetch_and_index`
  (the fill that indexes); its fill-lock deadline goes into `fill_one`, whoever lands second.
  `fetch_stored` takes no permit; FILL_STREAMS bounds it.
- plat-mainfix: strict `store_index` (90, on main 25b465bfb). plat-pack: cover-base.
