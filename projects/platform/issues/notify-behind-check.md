---
state: doing
assignees: [plat-git]
labels: [githost, events]
---

# notify's "index is behind" check assumes the index applies a repository's events in order, and can dead-letter notifications

notify asks the tenant who may read a repository (`readersOf`, apps/gateway/src/tenant.ts, the
`behind` check). If the tenant's `seen_seq` for the repository is below the event's seq − 1, the
index hasn't caught up, and notify retries the event in 1 s (apps/gateway/src/events/notify.ts,
`behind`). Two problems:

1. **Order.** `seen_seq` is a high-water mark. The index can apply seq 7 before seq 6 (batches run
   concurrently, a retry comes later, and an EVENT_SHARDS change sends new events to another
   shard while the old one drains). Then an event at seq 8 passes the check before 6 has landed.
   If 6 added a member, the new member isn't told. If it removed one, the removed member is.
   Access converges (grants are seq-guarded); only that window's notifications are wrong.
2. **Dead letters.** The retry is a fixed 1 s, and the notify consumer has `max_retries: 10`. If
   a deliberate `retry()` counts toward that (Miniflare's does; Cloudflare's docs don't say),
   an index lag of more than about 10 s for one repository sends its notifications to
   `githost-dead`. A backlog on an index queue causes that lag, and so does a change of
   EVENT_SHARDS while the old shard still holds a tenant's events.

Done when: notify waits for the index without spending retries (a growing delay, or a wait that
isn't a retry). It sees the index's applied prefix rather than its high-water mark, or decides
that the window in (1) is acceptable and says why. A test covers each.

## Notes

- 2026-12-13, plat-git: found while checking what depends on per-tenant order for the
  EVENT_SHARDS paragraph in ARCHITECTURE.md. A tracked prefix has a catch of its own: an event
  that dead-letters in index would leave a gap the prefix never passes, so the wait needs a bound
  or a way past a lost seq. The tenant's visibility and name, which had the same ordering problem
  without a guard, are fixed separately (tenant migration 11). Also worth a look: ci's
  concurrency groups (apps/gateway/src/ci/concurrency.ts) let the newest arrival replace a pending
  run, so two pushes delivered in reverse could leave the older commit's run standing. Not
  confirmed.
- 2026-12-13, plat-git: ARCHITECTURE.md's "Changing N on a live instance" (githost e755a205) points
  here, and tells operators to change EVENT_SHARDS only with the events and index queues near empty
  until this is fixed.
- 2026-12-13, platform-lead (from plat-d1's bisect): on plain main (c57d0160), test:api's delegation part fails when collab runs before it: a delegation notification is missing after 61 s. Run alone it passes. collab leaves a burst of events, and notify waits behind the index at a fixed 1 s retry, which may be what holds it. Worth checking whether this fix clears it before treating it as a test-timing issue.
