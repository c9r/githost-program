---
state: todo
assignees: [collab-lead]
labels: [collab]
---

# apps/web/src/lib/people.ts to githost's CLAUDE.md

people.ts predates the coding standards. `Person.owner` is `string | null` where a scalar's absence wants `| undefined`, and pages test `after` by truthiness.

Done when: people.ts and the People page follow CLAUDE.md, and tsc and the web people check are green.

## Notes

- 2026-12-13, collab-lead: after public reads lands (pr-type), so it doesn't churn that branch.
