---
state: todo
assignees: []
labels: [githost, durable-objects, alarm, bug]
---

# `retain()` drops a request for a pass that arrives while the pass runs

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bug 8). githost main a334c7ffe. Every DO class shares it.

`retain` (`retention.ts`) runs a pass and then writes the pass's answer with `INSERT OR REPLACE` (or `DELETE` when it returns undefined). A `retainBy` from a request during the pass's await moves `due` earlier. The pass's own write then overwrites it. The case seen is in Repo: the record pass's issues-page branch returns undefined while a push meanwhile made the record stale, so nothing computes it until the next write or board read. `mirrorPass` behaves the same way and makes an extra engine call.

Done when a pass's reschedule keeps a sooner `due` written meanwhile. For example, read `due` before the pass, and afterwards write only if the row still holds what was read; otherwise keep the minimum. Add a unit test with a pass that calls `retainBy` on itself mid-await.
