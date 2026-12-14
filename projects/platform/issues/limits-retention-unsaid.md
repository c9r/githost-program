---
state: todo
assignees: [plat-git]
labels: [limits, api]
---

# Pruned-to-N lists don't say older ones are gone

- Done runner jobs are kept to 200 (`apps/gateway/src/runners/runner-queue-sql.ts:563`), and ended
  sessions to 200 (`runners/sessions-sql.ts:170`).
- A device's push queue keeps 50 and deletes the oldest (`events/channels.ts:34,55`).
- Hook deliveries are kept to 500 per hook and 30 days (`hooks/store.ts:60`, likely). GitHub keeps
  30 days and documents it.
- A CI cache delete by key removes at most 1000 entries and doesn't say more remain
  (`ci/cache.ts:387`).

Done when: each list documents its retention (docs/selfhost/retention.md) and says when older
items were pruned (a `pruned_before` or a total); the cache delete reports what remains, or pages.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
