---
state: done
assignees: []
labels: [githost, durable-objects, tenant, bug]
---

# Tenant: two writes after an access-page await rely on what they read before it

Found by plat-actors, 2026-12-14 (suspects). `apps/gateway/src/tenant.ts` at githost main 08b58a980. Neither touches the readers computation for org members.

1. `quietCheck` reads `applied_seq` (:3185), awaits `accessPage` (:3192), and then marks a gap against that stale value (:3207, :3232). An ingest during the await raises `applied_seq`, so the mark lands at or below it. If the repository then stays quiet for `GAP_MS`, it becomes a needless sync resync. Wasted work only. Fix: compare against `applied_seq` inside the marking statement.
2. A `sync` resync page (await at :916) can recreate the `access` and `team_grants` rows of a repository deleted during the fetch. `applyDeleted` (:3014) removes the rows, and with them their seq guards. `applyRepoPage` has no `deleted` check, and `jobMoved` passes because jobs aren't touched. The fan is suppressed (`repoRow` filters deleted repositories), so this is garbage in `principals` and `grantRids`. Fix: the page transaction returns when `repos.deleted = 1`.

Done when both are fixed, each with a test that patches REPO.accessPage to ingest the competing event before it answers (as test/do-races-tenant.test.ts does).

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Closed: the gateway's code. The live Tenant has no `accessPage` resync, quiet check or `applied_seq`. Ingest is pushed with an acknowledged sequence per stream, and a gap is answered with `resendFrom` (apps/repo/src/tenant/ingest/ingest-ops.ts); `putTeamGrant` checks the repository exists and writes with no await between (tenant/reach/reach-ops.ts).
