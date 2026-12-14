---
state: done
assignees: [plat-d1]
labels: [limits, pulls]
---

# Auto-merge reconsiders only the 20 oldest waiting pull requests

When a rule changes, a base moves or the Repo alarm runs, `pulls/automerge.ts:227` reconsiders
the pull requests set to merge automatically. It takes them `ORDER BY id LIMIT 20`
(`AUTO_MERGE_SCAN`, githost main b8a00fd5). If 20 older ones are still waiting, on checks or
reviews, every newer one is never looked at, however long they wait. So an allowed merge stalls
silently. `pulls/store.ts:320` has the same shape when a head's checks change: `LIMIT 20` pull
requests per head sha, out of the 100 a head may have, so the 21st and later skip `refreshOne` and
the auto-merge trigger.

Done when: every pull request set to auto-merge is reconsidered within a bounded number of passes,
for example by a cursor that resumes after the last id seen. A test with more than 20 waiting
shows the 21st merging once ready.

## Notes

- 2026-12-13, plat-d1: found by the goal audit (notebooks/goal-audit-2.md, clause 5).
- 2026-12-13, plat-d1: done, fifth in the `stack` branch. collab-lead approved after reading the
  diff. autoMergeDueWhere and headChecksChanged each work 20 and queue the rest as a
  collab.mergeable step (op `auto` or `head`), which Repo.mergeableContinue applies in one tx; the
  tx flushes dirty rows to the index. Tests: test/automerge-pages.test.ts, and a tests/api
  protection check where the 21st waiting pull request merges after a rule change.
- 2026-12-13, plat-d1: landed on githost main as df588b89, with ceilings in 53519f27. Auto-merge and a head's checks re-check pull requests 20 at a time and continue through collab.mergeable `auto` and `head` steps (1 subrequest each). test/automerge-pages.test.ts, and tests/api/protection.ts merges the 21st waiting pull request. collab-lead reviewed.
