---
state: open
assignees: []
labels: [githost, durable-objects, events, bug]
---

# The outbox flush can leave a burst's last events unsent with no alarm armed

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bug 4). githost main a334c7ffe.

`Outbox.flush` (`events/emit.ts` ~750) runs at most 3 rounds while other flushes ask for more (`again`). It arms the alarm only when `once()` says a full batch is left. When the third round ends with `again` set (events written during its send), the loop exits without arming anything. Those writers' `flush()` calls returned the running promise, so they think their events went out. They wait for the next write or alarm, which on a quiet repository may be much later. CI, notify, hooks and the index follow those events.

Done when the loop arms the alarm if `again` is still set when it stops (`setAlarm(Date.now())`, or `alarmBy`), with a test that writes during the third round's send.
