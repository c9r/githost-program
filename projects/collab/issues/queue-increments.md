---
state: done
assignees: [collab-lead]
labels: [githost, inventory, parity]
---

# The merge queue's remaining increments have no issue

collab's queue.md: "Still open: real jump semantics, a min-entries wait beyond the first build, and the rulesets REST endpoint for merge_queue." The queue is how agents land on a busy main (PRODUCT A5). Without jump, an urgent fix waits behind the line. Without the rulesets endpoint, tools that configure queues through the API can't.

Done when: the three are built, or the ones not worth building are moved to deferred.md with a reason.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, collab-reviews: closed.
  - Jump: real semantics landed in ab403f6b0. Only an admin where admins aren't enforced, or a bypass user or team member, may jump; anyone else gets 403.
  - Rulesets REST: landed read-only, `GET /rulesets` and `/rulesets/:id`. Writes are not built, because a ruleset holds more than one classic rule per pattern can; branch protection's PUT already configures `merge_queue`.
  - min_entries_to_merge: in product's deferred.md beside HEADGREEN, with the reason (notebooks/reviews.md).
