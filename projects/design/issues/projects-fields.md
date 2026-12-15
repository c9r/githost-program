---
state: todo
labels: [projects, planning]
parent: projects/design/issues/projects-views.md
---

# The fields the views need

The table and board sum a number (GitHub's Estimate); the roadmap needs a start as well as `due`; the table shows linked pull requests and sub-issue progress. The schema already has state, rank, assignees, labels, parent and due. With planning-lead and collab: which keys go in the default schema (a `start` date; a number such as `estimate`), how a program adds its own (it already can, as schema keys), and how a view names a schema field as a column. Linked pull requests and progress are read, not written.

Done when: planning has decided the keys, and the board API returns them.

## Notes

- 2026-12-14, design-head: lead decided the keys. `start` (date) sits beside `due`, and any number field in schema.yaml sums wherever it appears, with `estimate` as the conventional name. Collab serves them on the board read with collab-port.
