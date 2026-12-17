---
state: done
assignees: []
labels: [githost, durable-objects, provenance, bug]
---

# A merge or release tag during a push's outbox flush takes that push's provenance

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bug 3). githost main a334c7ffe.

`Repo.push` sets the instance field `this.pushing` (`repo.ts` ~4307) and clears it in `finally`, after `updateNow`. `updateNow` awaits the outbox flush, a Queue send. `emitRefUpdate` reads the field (~4171). The pull request stores' merge goes through `db.apply` → `this.apply`, and a release tag through `this.apply` (~6833); neither passes through `push()`. So a merge or tag that lands during another push's flush emits its `push` event with the other push's session option and trailer sessions. The event log and webhooks keep that. The comment at ~4323 ("no other call can interleave there") holds only for the push's own transaction.

Done when the provenance is passed to `apply`/`emitRefUpdate` as an argument (or the field is cleared right after the transaction), with a test that lands a merge inside a push's flush (patch the outbox queue's `sendBatch` in `runInDurableObject` to run the merge).

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Closed: the gateway's code. There's no shared `pushing` field. Each ref write carries its own session into `RefsOps.apply` and `recordPushed` (apps/repo/src/refs/refs-ops.ts); a push sets it (git/git-receive.ts), and merges and release tags pass null.
