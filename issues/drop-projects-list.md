---
state: todo
assignees: [lead]
---

# The program's config still lists `projects: [projects/]`

Since v0.6.2 a project is any directory with a status or plan file, and the list form is ignored
with a warning. The line stays only while the owner's dogfood instance might run something older.

Done when: the owner's dogfood runs v0.6.2 or later and the line is gone.

## Notes

- 2026-12-13, lead: filed.
