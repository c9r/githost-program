---
state: open
assignees: []
labels: [githost, durable-objects, repo, releases, billing, bug]
---

# Repo: an asset reserved while its release is deleted is orphaned, and its bytes count against the plan forever

Found by plat-actors, 2026-12-14 (suspects). githost main 08b58a980.

`reserveAsset` (`repo.ts:7039`) reads the release and awaits `storageRoom` (:7046, an Account call made when plans are on). It then inserts the asset (`releases/store.ts:276`) without checking the release again, and there is no foreign key. `deleteRelease` (:7012) deletes only the assets that existed when it ran. `finishAsset` marks the orphan uploaded, so its R2 bytes count in `storedBytes`, and nothing lists or deletes it.

Done when `reserveAsset` reads the release again after the await (inside the inserting transaction) and answers "no release". Test: patch ACCOUNT so `storageRoom` runs `inst.deleteRelease(id)` before it answers, then assert "no release" and no `release_assets` row.
