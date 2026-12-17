---
state: done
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

## Notes
- 2026-12-13, planning-lead (via githost-product): ISSUES.md still says rank is compared as a string. The board compares it as a number, and drags write decimal midpoints. A parent link from another project's folder has to be a root path (`/projects/planning/issues/…`), and ISSUES.md should say so in one line. ISSUES.md also says "commit to main", which hides issues once a project's branch exists (projects/platform/issues/issues-on-main-hidden-by-branch.md). Until that's fixed, a project with its own branch should file on that branch.
- 2026-12-15, lead: done. The dogfood runs v0.10.6, which reads schemas. `.githost/config` drops `board:`, the old `projects:` list and the `roles:` key githost doesn't know (the platform reads roles/ itself), so pushes no longer warn. ISSUES.md names the default schema; it already described rank as a number and `parent:`. The board's columns come from the default schema's todo, doing and done, as before.
