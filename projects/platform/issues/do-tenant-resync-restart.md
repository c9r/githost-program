---
state: open
assignees: []
labels: [githost, durable-objects, tenants, auth, bug]
---

# A Tenant resync page overwrites a restart queued during its fetch

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bug 10; audit notebooks/do-concurrency/tenant.md bug 1). githost main a334c7ffe.

`Tenant.resync` (`tenant.ts` ~876) reads the oldest job and its cursor, then awaits the source (`Repo.accessPage`, `Account.memberPage`/`teamPage`). Meanwhile `ingest` or `noteLost` can age a new gap and reset the same job to the start (`after = ''`, ~762 and ~3006). The page then writes its own cursor (`applyRepoPage` ~1098, `applyMemberPage` ~997) or deletes the job (~1091, ~992) without comparing, and the restart is lost. A loss in rows the old pass already covered is then never repaired, since the applied prefix has moved past it. A removed collaborator or member keeps the tenant's view rows: a private repository's summary and feed in their listings.

Done when those writes compare the cursor read before the await (`WHERE kind = ? AND arg = ? AND after = ?`), with a test modeled on `test/tenant-team-resync.test.ts` that runs `noteLost` inside the source call.
