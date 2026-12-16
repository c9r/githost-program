---
state: done
assignees: []
labels: [githost, durable-objects, account, runners, bug]
---

# Session moves reach an Account out of order: RunnerQueue.tell overlaps itself, and the owner's list has no version guard

Found by plat-actors, 2026-12-14 (suspects). githost main 08b58a980.

- `RunnerQueue.tell` (`runners/runner-queue.ts:169`) reads `untold(n)` once and awaits one `sessionMoved` per row. It is called from take, ack, state, report and alarm, and nothing serializes the calls. Trace: ack's tell reads [m1, m2 asleep] and awaits m1; the alarm's tell sends m1, m2, m3 (running) and deletes them; ack resumes and sends m2. The Account now says the session is asleep while it runs, until its next move. `Account.sessionMoved` (`accounts/account.ts:4310`) has no version check.
- A `sessionMoved` that keeps throwing makes `tell` return at :186. That blocks every later row and re-arms every 5 s with no backoff.
- The owner's agent list has the same shape. `listCompact` (`account.ts:3993`) sends a compact computed before the await. `SessionsSql.setListed` and `UsageSql.setListed` are plain UPDATEs, so two moves' sends can land in either order.

Done when moves carry a monotonic version (the outbox seq, or `since`) that the receiving writes compare (`WHERE session_since IS NULL OR session_since <= ?`), and `tell` either runs single-flight or tolerates overlap through that guard, with a failing row backed off rather than blocking the rest. This lands naturally as an actor-queue message (plan in do-convention.md). Test: patch ACCOUNT so the first `sessionMoved` waits on a deferred, run the alarm's tell meanwhile, and assert that the last state applied is `running`.

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Fixed in the port. Moves go out through one `outbox/send` message with backoff (apps/repo/src/runner-queue/outbox/outbox-actor.ts), the Account applies a move only if its sequence number is newer, and the owner's list is guarded by a generation (apps/auth/src/session/session-sql.ts). Tests in apps/auth/test/workerd/session.test.ts: "apply in seq order…" and "…a stale generation changing nothing".
