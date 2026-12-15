---
state: todo
assignees: [plat-md]
labels: [limits, events]
---

# Who is told, or acted on, stops at a fixed number

These caps decide which people, pulls or issues an event reaches, and drop the rest silently.
Most were set to keep a turn's subrequests fixed. Paging across turns, as notify does now (PER_EVENT
50 and `resume_after`), keeps that bound and reaches everyone.
- `apps/gateway/src/events/notify.ts:528`: account notices go to the first 100 owners.
- `apps/gateway/src/repo/record-notify.ts:33,34`: a push notifies about 50 changed issues and
  compares 20 columns' top cards.
- `apps/gateway/src/repo/record-feed.ts:29`: a decision's `for:` feeds 20 logins.
- `apps/gateway/src/overlap/store.ts:34,805`: overlap announces 5 other branches and notifies 10
  agents.
- `apps/gateway/src/provenance/store.ts:41,297`: a pull's agents are 20 drawn from 200 log rows
  (its `truncated` covers sessions only), and 100 pulls per head get pushed sessions.
- `apps/gateway/src/search/involve.ts:15`: the involvement snapshot keeps 50 reviewers,
  commenters and mentions each.
- `apps/gateway/src/runners/wake-consumer.ts:52`: a wake judges the first 4 authors (likely).
- `apps/gateway/src/tenant.ts:2554`: `roles()` resolves the first 64 logins, so agents' ancestor
  limits on a large collaborators page go unresolved (checked).
- `apps/gateway/src/repo.ts:4509`: session attach updates 100 open pulls (likely).
- `apps/gateway/src/pulls/forks.ts:41`: 3 pulls per fork branch are re-synced on push (likely).
- `apps/gateway/src/pulls/queue.ts:804,679`: the alarm visits 20 queued bases, so check timeouts
  on the 21st never fire; a CI change settles 5 entries per group head (likely).
- `apps/gateway/src/pulls/store.ts:1835`: a reviewer hand-off doesn't assign when the assignee list
  is full.

Done when: each reaches everyone it should across turns (with a cursor, as notify does), or the
write that would name too many refuses with a reason. A test past each cap.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
