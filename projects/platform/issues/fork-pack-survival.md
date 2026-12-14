---
state: todo
assignees: [plat-pack]
labels: [githost, inventory, data]
---

# Nobody has verified that a fork's borrowed packs survive the parent's repack

code's releases-forks.md: "Not yet verified: that the parent's pack survives its own repack + 15-minute grace while a fork lists it." Forks borrow the parent's packs. If a repack deletes one a fork still lists, the fork loses objects, and nothing shows it until a clone fails.

Done when: a test repacks a parent while a fork lists its packs, past the grace, and the fork still clones whole. If it doesn't, it's fixed.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, platform-lead: assigned to plat-pack.
