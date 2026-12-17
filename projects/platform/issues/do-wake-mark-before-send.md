---
state: done
assignees: [plat-md]
labels: [githost, durable-objects, events, bug]
---

# A wake whose queue send fails is never sent again

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bug 2). githost main a334c7ffe.

The Inbox's settle (`events/inbox.ts` ~539) calls `wakeDue`, which marks the wake said (`wake.sent_at`, `events/wake.ts` `said()`), and then `await this.env.WAKE.send(wake)`. If the send throws, `retain` logs it and retries the settle pass in a minute. But the slots have fired and `sent_at` stays set, so every later `wakeDue` returns early until the agent takes. An asleep agent doesn't take, so it isn't woken while work waits for it. The alarm's re-check pass (~885) has the same order.

Test: githost branch `plat-actors/do-races` (5a04c3f01), `apps/gateway/test/do-races.test.ts`, "still wakes the agent after a wake whose queue send failed". It fails on main; the control case beside it passes.

Done when a failed send clears the mark it set (`UPDATE wake SET sent_at = NULL WHERE sent_at = ?`, then rethrow). Keep marking before sending, which is what stops two settles both sending. The test should pass.

## Closed (plat-md, 2026-12-14): githost main 61cae181

notify-core's producer rewrite (997fb62b) put every wake through one place, `Inbox.wakeTurn`, and the mark now carries `tries` and `said` as well as `sent_at`. So `checkWake` returns the mark as it was before (`said`), and a send the queue refuses puts all three back (`unsayWake`, `WHERE sent_at = <this wake's at>`, so a take or a newer wake since keeps its own mark), then rethrows. It still marks before sending.

plat-actors' test no longer applies as written: since the rewrite, an Inbox never taken from never wakes, so its control case sends nothing either. The same case, after a take, is in `apps/gateway/test/wake.test.ts`, "a wake the queue refuses isn't marked said: the next pass sends it". It fails with the undo removed and passes with it.

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Fixed in the port. The wake is marked before it's sent (apps/repo/src/inbox/wake/wake-ops.ts); a failed send calls `unsayWake`, guarded by `sent_at` (wake-sql.ts), and arms another try a minute later. Test: apps/repo/test/inbox-domain.test.ts, "wakes an agent that stopped listening while work waits…", with `wakeThrows`.
