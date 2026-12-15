---
state: done
assignees: [plat-pack]
labels: [githost, inventory, data]
---

# Nobody has verified that a fork's borrowed packs survive the parent's repack

code's releases-forks.md: "Not yet verified: that the parent's pack survives its own repack + 15-minute grace while a fork lists it." Forks borrow the parent's packs. If a repack deletes one a fork still lists, the fork loses objects, and nothing shows it until a clone fails.

Done when: a test repacks a parent while a fork lists its packs, past the grace, and the fork still clones whole. If it doesn't, it's fixed.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, platform-lead: assigned to plat-pack.
- 2026-12-14, plat-pack: already true and tested. tests/api/forks-gc.ts (test:api, part "forks") repacks a parent while its fork lists one of the parent's packs, moves the clock past the grace, waits for collection, then clones the fork whole with fsck --strict from R2 and checks the ledger's holders. It passed in api/1 on proposal/plat-pack/1's gate. The frozen-pack rewrite uses the same release path (collectPacks → the ledger), and reclaim.ts's fork case checks that after a parent's rewrite and collection the pack stays in R2 and the fork clones whole. To close with the rewrite's landing SHA.
- 2026-12-14, plat-pack: done. Besides tests/api/forks-gc.ts, the rewrite keeps a pack a fork lists in R2: tests/api/reclaim.ts, "a parent's rewrite keeps the pack its fork lists, in R2", landed with the rewrite on githost main at ae819b390.
