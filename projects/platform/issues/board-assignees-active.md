---
state: todo
assignees: [plat-record]
labels: [record, board]
---

# Board cards don't say when each assignee last worked in the repository

design-director's planning pages want each card to show whether its assignees are active: `assignees_active: {[login]: string | null}`, each assignee's last push to this repository, or null if none. The Repo DO already records who pushed and when (ref_log, commit_pushes), so it can answer inside the board read it already makes.

Done when: board cards (and the conversation, if design wants it there) carry `assignees_active`, at no extra subrequest per board read, with a test. docs/api/record.md documents it, and design-director has the SHA.

## Notes

- 2026-12-13, platform-lead: requested by design-director (projects/design/issues/planning-pages.md). plat-record takes it after id-zero-means-none.
