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
- 2026-12-14, collab-conversations: the commit half landed on githost main at 2945714d. The board control is design's (left open for it).
  - `POST /api/repos/:repo/record/board/columns[?project=]` with `{value, before?}` adds a column before the closed one by default (201). `PATCH …/columns/<value>` with `{value}` renames one, moving every issue in it in the same commit (200).
  - Both commit the project's own schema file as the caller: the file it reads when that's in its issue folder, else a new `schema.yaml` written out from the schema that applies. YAML keeps its comments; JSON is rewritten.
  - Bounded: a rename moves at most 50 issues (more is a 422 that points to git). They're read in one engine call (the new `blobs` op, ≤ 100 paths), so the ceiling is 9, audited. The issues moved are the ones this schema governs: the project's, and those below it without a file of their own.
  - noteCommitted now notes a schema file at once, so the next board read has the new column, and never indexes a non-.md file as an issue.
  - Docs: docs/api/record.md "Adding and renaming a column". Checks: the record, budget and collab shards; cargo test for the engine (126 passed).
