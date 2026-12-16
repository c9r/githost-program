---
state: todo
assignees: []
labels: [githost, durable-objects, queue, bug]
---

# A drop-allowed queue message that clears its mark first leaves its work undone after two minutes of failures

Found by plat-actors, 2026-12-16 (notebooks/do-concurrency.md §9), reading githost main e0fc81da7.

`record/compute` (apps/repo/src/record/record-ops.ts ~1821) clears `armed` before its first await, as it
should, so a request during the pass queues a fresh message. But the queue's retry policy
(`QUEUE_RETRY` in packages/lib/src/queue.ts: 6 tries from 2 s, capped at 60 s) drops a drop-allowed
message after about two minutes of failures. With the engine away that long (a deploy, a cold
start, an OOM), the message is gone and `armed` is already clear: the record stays stale until the
next push, or until a read happens to call `armOwed`. The old gateway's `retain` backed off to an
hour and kept going. Any other drop-allowed handler that clears its mark first has the same shape.

Done when such work is never left with neither a message nor a mark: either the drop puts the mark
back (so the next read or write re-arms it), or these types back off to an hour without dropping;
with a test that fails the handler past the retry limit and sees the work come back.
