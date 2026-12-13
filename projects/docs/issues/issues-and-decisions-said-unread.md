---
state: done
assignees: [docs-program]
labels: [docs]
---

# "Running a program" says nothing reads `issues:` or `decisions:`

`docs/program/index.md` says the config accepts `issues:` and `decisions:` but "No view reads
either yet." Boards and decisions have both landed since, with their API in `docs/api/record.md`.

Done when: the program docs explain issue files, boards and decisions, and link to the API.

## Notes

- 2026-12-13, lead: found while setting up the program's own issues.
- 2026-12-13, docs-lead: decisions are documented (githost f5e72934); issue files and the board still need their own page, docs/program/issues.md. Assigned to docs-program.
- 2026-12-13, docs-program: landed on githost main d3c4476e: docs/program/issues.md (issue files, `issues:` and `board:`, the board as a view, reading it through the record API and MCP, writing by commit, githost's GitHub-shaped issues apart, what's planned), linked from index.md and api/record.md. Decision files landed earlier in docs/program/decisions.md (f5e72934), and index.md no longer says nothing reads them.
