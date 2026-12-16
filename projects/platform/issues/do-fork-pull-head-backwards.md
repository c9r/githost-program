---
state: done
assignees: []
labels: [githost, durable-objects, repo, pulls, bug]
---

# Repo: a fork pull request's head can go backwards when two fork pushes' syncs overlap

Found by plat-actors, 2026-12-14 (suspects). githost main 08b58a980.

`pulls/forks.ts:131` checks the fork tip once, then awaits `forkPullInfo` (:148), the tenant's `readersOf` (:171) and `adopt` (:178) before `base.syncForkPull(head)` (`repo.ts:6817`). `syncFork` and `newRevision` (`pulls/store.ts:999`, :855) skip only when `r.head === head`. The collab consumer has `max_batch_size: 1` and no concurrency cap, so two pushes' envelopes run at the same time. Fork H0→H1→H2: the H2 sync lands as revision 2, then the slower H1 sync lands as revision 3. The pull shows and would merge a stale head, and approvals are dismissed, until the fork's next push.

Done when `syncForkPull` takes the head the caller started from (`expected`) and refuses when the pull's head has moved past it. Test (DO-level): `syncForkPull(H2, expected H0)`, then `syncForkPull(H1, expected H0)`; the head stays H2 at revision 2.

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Fixed in the port, by another guard than the one asked for. A fork's sync is a `forks/follow` message in the base repository's actor queue, so steps run one after another, and `followStep` does nothing when the fork's tip is no longer that push's `after` (apps/repo/src/forks/forks-ops.ts). Test: apps/repo/test/forks.test.ts, in "a pull from a fork reads under a grant…", which queues a stale step and checks the head stays.
