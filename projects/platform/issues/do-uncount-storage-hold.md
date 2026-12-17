---
state: todo
assignees: []
labels: [githost, durable-objects, repo, billing, bug]
---

# Deleting a repository never takes its bytes off the owner's storage

Checked against githost main 947a1a58a (sys-battery, 2026-12-15). **Still true, and wider than first
found:** the old race is gone, and now it happens on every delete. Read in the code, not yet run.

**For a user:** on an instance with plans, deleting repositories frees no space, and an account over
its storage limit stays refused after deleting them. Nothing is lost and nothing crosses accounts.

- `receiveRepoDelete` (apps/repo/src/repo/repo-actor.ts) tells the owner's Tenant `bytes: 0, repos: -1`.
- The Tenant (`settle`, apps/repo/src/tenant/usage/usage-ops.ts) adds that 0 to the total and drops the
  repository's own row, so the count can't be recovered from there. Nothing found at the purge settles
  the bytes either.
- usage.test.ts shows a delete sending negative bytes, but the sender doesn't.

**Being fixed** by plat-fetch on githost `proposal/plat-fetch/permission-limits-1`, which lands after
page-numbers-1 (platform-lead, 2026-12-15). There, a deleted repository's bytes go on counting while
it can still be restored, since they're still stored, and a refusal says so. The purge, 90 days on or
sooner by hand, releases whatever the Tenant still counts for it.

Done when that has landed, with the owner's total followed through delete and purge by a test. Totals
already wrong on githost.ai stay wrong, since the row they'd be released from is gone: selfhost-lead
decides whether that matters.

## As first found, in the old gateway

Found by plat-actors, 2026-12-14 (suspects). `apps/gateway/src/repo.ts` at githost main 08b58a980.

`uncountStorage` (:1661) bumps `plans_seq` to n+1, awaits `setRepoStorage(0)` (:1668), and only then sets `plans_deleting` (:1681). A push flush or the alarm's `reportStorage` (:1712) during that await sees no hold and sends seq n+2 with the full bytes. The Account keeps the higher seq (`plans/plans-ops.ts:438`). `deleteRepo` then wipes the Repo's storage, so nothing ever sends 0 again. The owner pays for a deleted repository and has no way to clear it.

Done when the hold is set before the await (and cleared on failure). Test: patch ACCOUNT so the seq n+1 `setRepoStorage` first triggers `reportStorage` on the instance, call `deleteRepo`, and assert that the highest seq the Account saw carries 0 bytes.

Fixed on githost main at 9f9c4afd5 (plat-fetch, permission-limits-1), noted by sys-battery 2026-12-15. It closes once githost.ai is deployed with it.
