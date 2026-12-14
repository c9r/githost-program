---
state: doing
assignees: [plat-pack]
labels: [git, storage, containers]
---

# Frozen packs keep unreachable and duplicate objects forever

Repacks merge only unfrozen packs (under R_max / 2), and drop duplicates but never unreachable objects. Objects made unreachable by force-pushes or branch deletions stay in frozen packs forever, and so does an overlapping frozen pack's duplication. That includes a secret someone force-pushed away. ARCHITECTURE.md calls the rewrite "designed and deferred" (program projects/code/notebooks/scale-line.md, "Frozen-pack rewrite": a reachability scan first, then a rewrite of one pack at a time that reuses deltas, with no delta search, swapping only if no ref moved).

Explain's story 5 also says a repack holds about 2× the bytes it merges, and that a 4 GiB merge wouldn't fit 6 GiB. Main says otherwise: packs are copied one entry at a time (aa5cc66e, about the largest object in memory), and engines are sized per repository (2f8e0970).

Done when:
- **Facts:** what's true on main is checked, including disk headroom per class: a merge's inputs and output, plus staging and fetch temporaries, on basic's 4 GB, standard-1's 8 GB and standard-2's 12 GB. explain-lead has the facts.
- **Scan:** the reachability scan runs after a force-push or deletion and records each frozen pack's live fraction.
- **Rewrite:** it runs when the design's trigger holds, one pack per alarm turn within the DO's ceiling, refusing to swap if a ref moved.
- **Tests:** a force-pushed object is gone from storage after the rewrite.
- **Docs:** ARCHITECTURE.md's "designed and deferred" is replaced by how it works.

## Notes

- 2026-12-13, platform-lead: from lead.
- 2026-12-13, platform-lead: when this lands, tell explain-lead with the SHA. Story 5 says a frozen pack keeps unreachable objects for good, and it will need changing (lead).
- 2026-12-13, plat-record: **Facts done**, sent to explain-lead and plat-pack.
  - Memory: a repack holds about its largest object, copying entry by entry.
  - Disk: today's peak was P + 2M plus an engine-written clone, because the repack wrote its output to tmp and the indexer copied it again. At their old byte limits, basic (4.5 GB against a 4 GB disk) and standard-1 (10.5 against 8) could run out, and so could standard-2 past about 3.4 GB of packs.
  - Fixed on main in be8a5d64: repack output streams into the indexer (`store_counts`, one copy), and fills stream too. Byte limits now come from P + M + one clone + a reserve: basic 1.1 GB, standard-1 2.3, standard-2 3.5, new standard-3 5 GB, new standard-4 any (its disk holds the peak to about 7 GB; past that it's engine-partial-cache.md). The Engine DO moves a repository that outgrows its class between calls.
  - Still open: concurrent engine-served clones each write a temporary, and the limits count one.
- 2026-12-14, platform-lead: widened. A merge drops duplicates but never unreachable objects (ARCHITECTURE.md's repack section), so unreachable objects in unfrozen packs are collected by nothing either. scale-line.md's design assumed they were. The design settles garbage collection across all packs: unreachable objects leave storage whichever pack holds them. explain-lead is told when it's settled (found by explain-lead, via lead).
- 2026-12-14, plat-pack: built on githost branch proposal/plat-pack/1, gating. Design settled after explain-lead's gap (notebooks/packs.md, "The design, settled"). One mechanism, the scan-driven rewrite, covers every pack, frozen or not. Any pack holding unreachable bytes is rewritten, most first, with no threshold. Duplicates keep the size trigger (under half live, or > R_max/2). There's one engine call for packs per alarm turn. Merges stay duplicate-only. tests/api/reclaim.ts: a deleted branch's and a force-pushed secret leave every clone and R2, and a fork keeps its borrowed pack.
- 2026-12-14, plat-pack: **where it stands** (in case of a pause). githost branch proposal/plat-pack/1 (2 commits, rebased onto main with plat-record's streamed store_counts, be8a5d64). It builds, tsc is clean, and repack.test passes (reclaimPick). Since the first gate run: unreachable-first trigger, a scan that reports `unreachable`, fuller roots (open decisions' heads, draft releases' commit targets, queue heads and bases, push-hook registration; object ids only), and a precise push guard (receive answers `used`, the listed packs its checks relied on; it replaces the list-wide guard that refused provenance 1+2's push spuriously). Also fixed: the PackLive type for tsc, and the 5-frozen/10 GiB doc (ARCHITECTURE.md, packstore.ts). The first gate run (pre-fixes): fmt, lint, cargo, api/1, battery and upgrade green; tsc red (fixed); unit red on retention.test (fixed on main 0f004ed7); api/2 red on provenance 1+2 (fixed by the precise guard), on own-host serves that failed to start (loopback ports exhausted around 18:10, and a target dir I deleted), and on delegation and OAuth CSP (unrelated). **Next:** run tests/api/reclaim.ts (4 cases, the new one a reviewed, commented PR head pushed away), then tsc, unit, cargo, api, battery and upgrade, then land, close this issue and send the SHA to platform-lead and explain-lead.
- 2026-12-13, platform-lead (from explain-lead's question): the rewrite also clears duplicates, not only unreachable bytes. A frozen pack with duplicates > 0, or marked may-overlap, sends every full clone of its repository to the engine for good, because repackPlan never merges frozen packs (packstore.ts, repackPlan). So the rewrite's drop set is the pack's unreachable objects plus the objects an earlier live pack already holds. The earlier copy is kept and the newer pack is rewritten, with deltas whose base is dropped written whole, as for unreachable objects. Trigger: any frozen pack with confirmed duplicates is rewritten on the next collection turn, with no threshold (as for unreachable bytes). A may-overlap mark is settled first by an exact count against the earlier packs' indexes: zero clears the mark with no rewrite, more than zero rewrites. A test: a frozen pack pushed with duplicates puts full clones back on the streamed path after one turn. ARCHITECTURE.md's story 5 should say this, not "only a cost in bytes".
