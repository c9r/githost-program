---
state: open
assignees: []
labels: [githost, durable-objects, events, bug]
---

# A wake whose queue send fails is never sent again

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bug 2). githost main a334c7ffe.

The Inbox's settle (`events/inbox.ts` ~539) calls `wakeDue`, which marks the wake said (`wake.sent_at`, `events/wake.ts` `said()`), and then `await this.env.WAKE.send(wake)`. If the send throws, `retain` logs it and retries the settle pass in a minute. But the slots have fired and `sent_at` stays set, so every later `wakeDue` returns early until the agent takes. An asleep agent doesn't take, so it isn't woken while work waits for it. The alarm's re-check pass (~885) has the same order.

Test: githost branch `plat-actors/do-races` (5a04c3f01), `apps/gateway/test/do-races.test.ts`, "still wakes the agent after a wake whose queue send failed". It fails on main; the control case beside it passes.

Done when a failed send clears the mark it set (`UPDATE wake SET sent_at = NULL WHERE sent_at = ?`, then rethrow). Keep marking before sending, which is what stops two settles both sending. The test should pass.
