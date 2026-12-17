---
state: done
assignees: []
labels: [githost, durable-objects, account, security, bug]
---

# Account: startSession doesn't re-check revoked or stopped after awaiting pickRunner

Found by plat-actors, 2026-12-14 (suspects). `apps/gateway/src/accounts/account.ts` at githost main 08b58a980.

The refusals run at :4057–4062. The await on the owner's `pickRunner` (:4080) happens when there is no runner and nothing to resume. After it, only `live` is read again (:4087), and the session is inserted at :4108. During the await, `revokeAll` (:1715, a retire or revoke cascade) or `creatorLeft` (:1961, from the org's orphan pass) can run. In the stopped case it bypasses policy: `stopped` is checked only at :4061, and neither `sessionToken` nor `verify` checks it, so a stopped agent gets a working session. In the revoked case a dead "starting" session holds a runner slot.

Done when the refusals are repeated against a fresh `info()` after the await. Test: patch ACCOUNT so the owner's `pickRunner` waits on a deferred, call `creatorLeft` on the agent while it is held, and expect `{refused}` and no session row.

## Closed

Checked against githost main 947a1a58a (sys-battery, 2026-12-15). Fixed in the port. `startSession` (apps/auth/src/session/session-ops.ts)
reads the agent again after the owner picks a runner (`requireRunnable`), and the transaction that
records the session refuses if the agent was stopped meanwhile (`requireSameStop`). Tests, in
apps/auth/test/workerd/session.test.ts: "refuses a start whose agent is revoked or retired during
the owner's pick, leaving nothing live", and "stays stopped when the start that would lift it is
refused, or another stop comes meanwhile".
