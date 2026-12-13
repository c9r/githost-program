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
