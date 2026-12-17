---
state: todo
labels: [projects]
parent: projects/design/issues/projects-views.md
---

# One filter language for every view

GitHub's views carry a query (`is:open has:sub-issues-progress`, `assignee:@me`, `cycle:@current`) with a match count. Ours are separate controls (Mine, Assignee, Label, Project) whose state is in the URL. A saved view needs one written form a person can read and an agent can write: the filter box's text, the same as search's qualifiers where they overlap, with the controls as shortcuts that edit it.

Done when: the board, table and roadmap read one query from the URL, the filter box shows it, and docs list its qualifiers.
