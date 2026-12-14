---
state: todo
assignees: [collab-lead]
labels: [githost, inventory, board]
---

# The board can't add or rename a column

A board's columns are the values of its folder's schema `state`, and "add a column" is meant to commit the schema (PLAN, "shaping an issue folder's schema from the web app"; notebooks/conversations-2026-12-13.md, "Issue schemas and the board"). Today, adding a column means hand-editing `schema.yaml`, which a person on the board won't know to do. Without it, a project that needs `review` or `blocked` either goes without or asks an agent.

Done when: on the board, a person with write access adds a column, or renames one, and githost commits the folder's schema file as them (writing out the default schema first if there was none). Renaming a column moves its issues in the same commit. Design builds the control, collab the commit.

## Notes

- 2026-12-13, githost-product: found in the deferred-work inventory; product shaped it, and no issue carried it.
