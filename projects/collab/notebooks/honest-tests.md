# Honest tests: architect's seven collab findings

collab-honest-tests, from 2026-12-14. Brief: architect's sweep of tests that sleep or retry until
they pass (projects/architecture/workarounds.md on project/architecture). For each one: find the
production cause, fix it, and leave the test asserting once on a positive signal. Or, where the
fix needs schema in an old DO class, write up here what it needs.

## Status

| # | Finding | State |
|---|---------|-------|
| 1 | Ex-collaborator still sees decision titles | Fixed on branch `proposal/collab-honest-tests/1`; gate pending (platform restart) |
| 1b | Same gap for org-member removal | Fixed on the same branch; gate pending |
| 2 | waitingOn turn order by ms `at` | Not started |
| 3 | Revoked user's pull still syncs | Not started |
| 4 | Merge PUT retried to 200 | Not started |
| 5 | Close redirect from the pending index | Not started |
| 6 | "edited" needs a second to pass | Not started |
| 7 | Spoofed check report, absence by sleep | Not started |

## 1. A removed collaborator still sees a private repository's decision titles

**Cause, as found.** `GET /api/user/decisions` does decide readability at read time, from the
caller's home Tenant (`readableEach`, `Tenant.repoPage`). When a collaborator is removed,
`hideRemoved` (apps/gateway/src/events/tenant-reads.ts) drops that Tenant's copies in the removing
request, but it returned early when the person's home Tenant *is* the repository's tenant. The
comment there said "its reads re-check every time". They don't: that Tenant ranks the person by
its `access` table (`RANK_SQL`), which changes only when the queued `member removed` event is
applied. Every acceptance agent is homed in the acceptance tenant (Registry: a Bot lives in its
owner's tenant), and so is every org's agent in its org. Until the queue drained, which the test
gave 60 s, the ex-collaborator could still read the repository in every cross-repository view
(repository list, search, the decisions feed).

**Fix.** `Repo.removeCollaborator` returns the seq of its `member removed` event (Repo.emit now
returns `emit`'s seq). `hideRemoved` takes it, and in the same-tenant case calls the new
`Tenant.revoke(rid, login, seq)`. That runs `setAccess(rid, login, null, …, seq)` and the recheck
(`check`) the event would run. The grant changes in the request, at the event's own seq, so:
- when the event arrives later it is a no-op (`WHERE excluded.seq > access.seq`);
- a re-add has a larger seq and still lands;
- a resync (`accessPage`, `seq <= S`) is unaffected.

No schema. Subrequests: the same-tenant case now makes the Tenant call the other-tenant case
already made, so the worst case is unchanged. tests/api/budget.ts holds
`DELETE …/collaborators/{u}` at 6, which already counts the directory query and one Tenant call.

**Test.** tests/api/decisions-feed.ts reads once right after the 204 and asserts the list is empty.

### 1b. The same gap for org-member removal

`setMembership(…, null)` calls `hideRemoved(…, rid 0)`, which had the same early return. An org's
agent (homed in the org's tenant) removed from the org kept the base role's reach until
`member_removed` was applied to `org_members`. `Account.removeMember` now returns that event's seq
(`changeAt`). `Tenant.revoke` with rid 0 runs `setMember(login, null, seq)` and the login recheck
job, which is what the event does. Test: tests/api/agents.ts, in the org-agent check. The agent
becomes a member, which is a queued add, so the test waits on a positive signal: the repository
appears in the agent's list. It is then removed, and the next read must lack the repository.
