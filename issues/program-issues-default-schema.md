---
state: todo
assignees: [lead]
labels: [dogfood]
---

# The program's issues use githost's default schema, with no board block

githost now reads a project's issues by the nearest schema file or the published default (state
todo, doing, done; rank compared as a number; assignees; labels; parent), and the board's columns
come from the schema's states. The program's `.githost/config` still carries the old `board:`
block, which githost reads with a warning until v0.8.0, and ISSUES.md still describes rank as a
string.

Done when: the dogfood instance runs a release with schemas; the `board:` block is gone from
`.githost/config`; ISSUES.md describes the default schema and `parent:`; and the board on the
dogfood shows the program's issues as before.
