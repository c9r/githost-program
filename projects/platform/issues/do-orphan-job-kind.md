---
state: done
assignees: []
labels: [githost, durable-objects, account, bug]
---

# Account: an orphan page's final write ignores the job's kind, so a member re-added (or removed) mid-page keeps the wrong agents stopped (or running)

Found by plat-actors, 2026-12-14 (notebooks/do-concurrency.md, suspects). Line numbers are at githost main 08b58a980, `apps/gateway/src/accounts/account.ts`.

`orphanWork` reads the job (:3464), awaits `children(M)` and `creatorLeft` (:3500–3504), inserts `orphaned` rows (:3508), and then runs a blind `UPDATE … WHERE member_lc` (:3515) or `DELETE` (:3521) and sends the notice (:3525). An owner's `setMember` → `memberBack` (:3438) can run during the await. It deletes the 'left' job and, since no `orphaned` rows exist yet, queues no 'back'. The page resumes and inserts the rows. M is a member again, but their agent stays `stopped`, and `startSession` refuses it (:4061) until an owner adopts it. The mirror case is a `removeMember` during a 'back' page: the page's final DELETE (:3496) removes the new 'left' job, so the member's agents are never stopped.

Done when both final writes carry `AND kind = ?`, and a 'left' page that finds M a member again after its inserts calls `memberBack(M)`. Test: patch ACCOUNT so `children(M)` waits on a deferred, call `setMember(M)` while it is held, and assert that X is not stopped (or that a 'back' job exists).

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Closed: the gateway's code. There are no `orphaned` rows or left/back jobs now. Whether an agent is stopped is worked out on each read from current membership (apps/auth/src/agents/agents-ops.ts `stoppedOf`), so a member added again has their agents back at once (apps/auth/test/workerd/tree.test.ts). A smaller race may be left, not re-read here: the member-left walk's failure path advances without an `at` guard (agents-left-ops.ts, agents-sql.ts `advanceMemberLeft`), so leaving, rejoining and leaving again while a revoke call fails could leave some tokens made in between unrevoked. Unlikely; `AND at = ?` would close it.
