---
state: done
assignees: []
labels: [githost, durable-objects, inbox, notifications, bug]
---

# Inbox: drainPushes deletes a newer push queued for the same device and subject while the older one was sending

Found by plat-actors, 2026-12-14 (suspects). githost main 08b58a980.

`drainPushes` (`events/channels.ts:171`) awaits the send and then runs `DELETE … WHERE device = ? AND key = ?` (:175) with no version check. `queueOne` (:63) upserts on the same `(device, key)`. A `deliver` RPC during the await settles inline whenever its slot is already due (`events/inbox.ts:475`). That happens during an alarm backlog, and it always happens with `NOTIFY_SETTLE=0` locally. The inline settle replaces the row in flight, and the delete removes the newer push unsent. A retry outcome also bumps `attempts` on the new row.

Done when the delete and the retry update carry `AND push = ?` with the push that was read. Test: a fake `send` that calls `queuePushes` for the same key before it resolves, then assert the newer row is still there.

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Fixed in the port, by ordering rather than a SQL guard. `deletePushes` and `retryPushes` (apps/repo/src/inbox/push/push-sql.ts) still check no version, but the only writer is the `slots/settle` message, which runs one at a time with `push/drain` from the same alarm (inbox-actor.ts, inbox-domain.ts), so no newer row can appear during a send. No test; if a request path ever queues pushes again, this comes back.
