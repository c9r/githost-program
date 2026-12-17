# eng-load: cold-engine fetches

Goal (platform-lead, the owner's words): a fetch or clone on a cold engine starts streaming within
seconds, whatever the repository's size.

## Live (2026-12-17): fill-wide holds

Cold fills since fill-wide went live at 05:18 (sh-cfdeploy's engine lines; on githost.ai r23 is
githost/githost, r24 githost/program):
- r23: 115 to 332 packs in 0.8 to 2.2 s, 12 to 13 times less than the gets' summed time: about one
  wave. Before, 31 cold packs took 10 s in 8 waves.
- r24: its 8 packs in 1.3 to 3.1 s, once 6.4 s; only 2 to 3 times parallel, because one large pack
  bounds the wall time (4 ranges at once, under the process's 16 streams). Fills of 1 to 6 small
  packs take 70 to 210 ms.
- Next lever, if a big pack's fill ever matters: the fill line doesn't log bytes, so bandwidth and
  stream contention can't be told apart from it. Add bytes before tuning FILL_PARTS/FILL_STREAMS.

## Correction (2026-12-17): a build's memory is anon, not RSS

flight.rs's BUILD_PER_OBJECT (2 KiB) came from this bench's 464-473 MB peak RSS at 132k objects.
That RSS is almost all the mmapped packs (file pages the kernel reclaims). Sampled as RssAnon every
5 ms, on a packed copy of githost (191k objects, 463 MB): peak anon 89 MiB cold and 102 MiB warm,
from a 1.7 MB baseline; RssFile 366 MB at the end. Live, r112's repack of 4.09M objects peaked at
893 MiB anon (sh-cfdeploy), about 220 B/object. A clone copies stored deltas and does no delta
search, so it costs about what a repack does per object. eng-flight's /15 re-weighs builds at
400 MiB + 256 B/object. Measure memory as anon from now on.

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

- main 813cbfdef: ranged-read. A blob, a set of blobs, or a file's contents on a cold cache is
  read by range with nothing filled, giving the same answers as the fill. Anything else, or anything
  past 2,000 gets, fills.
- main fe4cd7bb1: clone-line. Every engine-built pack opens with one band-2 line saying where its
  time went. Shape: `githost engine <id>: cache warm | filled N of its packs in X s | filled by
  another request, waited X s; gate X s; flight led|joined|alone (<why>); first pack byte X s after
  it`. It is sent within 10 s whatever the count takes. A system test covers v2 and v0.

## Live, late on 12-16 (c13244227, then the rewrite)

- program clone, measured by plat-fetch: the first line came at 58 s and the first byte at 125 s
  (`gate 47.1 s; alone (disk)`). Once the rest was stored, clones streamed with the first byte at
  0.5-0.6 s. On the rewritten program (283 MiB) the engine path took 10.1 s, then 3.3 s (`flight
  led`, then `joined`).
- Locally, program's build (54k objects, 1.27 GB) took walk 0.05 s, count 2.7-3.6 s and write
  1.1 s on 4 cores. On 1 core the count took 5.2 s. Live it took ~70 s, about 15x slower than one
  core. The suspects are CPU or I/O starvation and memory pressure (engine 2074 restarted ~22:48
  while building the rest, repacking and serving clones). This can't be settled until the container
  logs are readable.
- rev-eng's pulls waited 86-100 s at the gate. They should be fixed by /3 (a lead drops its permit
  after the build) and /4 (a fetch lane).

## In review / in progress

- `eng-load/unpack-race` 55442bdc2 (with rev-eng): addresses a push refused at 21:38 with "No such
  file or directory". Every fs error now names its path. A repack builds in <data>/tmp and is
  adopted into objects/pack under pack_files() only once R2 holds it. fill_one unmarks through
  unmark.
- The shallow-haves bug (a want below the client's shallow line was never sent): plat-pack owns
  the fix, with its guard (11fffea5b, passed by rev-eng).
- Known: ranged::tests::a_fill_beside_a_repacks_drop_keeps_its_files takes more than 10 min on
  main (sent to plat-pack).

## Seams

- eng-flight (#372): wraps the one `write_pack` call (single-flight, gate) and `fetch_and_index`
  (the fill that indexes); its fill-lock deadline goes into `fill_one`, whoever lands second.
  `fetch_stored` takes no permit; FILL_STREAMS bounds it.
- plat-mainfix: strict `store_index` (90, on main 25b465bfb). plat-pack: cover-base.
