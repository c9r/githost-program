---
state: todo
assignees: []
labels: [githost, durable-objects, repo, billing, bug]
---

# Repo: deleting a repository can leave its bytes on the owner's plan for good

Found by plat-actors, 2026-12-14 (suspects). `apps/gateway/src/repo.ts` at githost main 08b58a980.

`uncountStorage` (:1661) bumps `plans_seq` to n+1, awaits `setRepoStorage(0)` (:1668), and only then sets `plans_deleting` (:1681). A push flush or the alarm's `reportStorage` (:1712) during that await sees no hold and sends seq n+2 with the full bytes. The Account keeps the higher seq (`plans/plans-ops.ts:438`). `deleteRepo` then wipes the Repo's storage, so nothing ever sends 0 again. The owner pays for a deleted repository and has no way to clear it.

Done when the hold is set before the await (and cleared on failure). Test: patch ACCOUNT so the seq n+1 `setRepoStorage` first triggers `reportStorage` on the instance, call `deleteRepo`, and assert that the highest seq the Account saw carries 0 bytes.
