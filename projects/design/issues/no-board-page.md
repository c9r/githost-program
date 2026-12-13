---
state: todo
assignees: [design-director]
labels: [ui, dogfood]
---

# Boards have an API but no page

`GET /api/repos/:repo/record/board` groups a record's issue files into columns, but nothing in the
UI shows it, so a person can only see the program's issues by reading files. The project pages
are the natural home: a board for the project, rolled up from the projects below it.

Done when: a person can see and read a project's board in githost, in both themes and at phone
width.

## Notes

- 2026-12-13, lead: found while setting up the program's own issues.
