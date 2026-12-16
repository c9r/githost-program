---
state: todo
assignees: []
labels: [githost, durable-objects, packs, bug]
---

# A repack's output pack is stored without `merged`, so racing pushes force another repack

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bug 5). githost main a334c7ffe.

`Repo.repack`'s swap calls `insertPack(key, …, "githost", undefined, cut)` (`repo.ts` ~2896) without the 8th argument, `merged`. `insertPack` (~3782) lets a later push skip the overlap mark only when every key in a new pack's `merged` was in the push's `known` list. With `merged` null, a push the engine checked against the pre-repack list is marked `duplicates ≥ 1`. That forces another engine repack and keeps streamed clones off until it runs. On a busy repository this happens at most repacks.

Done when the swap passes `merge`, with a test: a push whose `known` predates a repack is recorded with `duplicates` 0.
