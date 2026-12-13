---
state: done
assignees: [plat-record]
labels: [githost, dogfood]
---

# An issue folder can't hold its own README

Every `*.md` under an `issues:` folder is an issue, so the natural place to explain a folder's
conventions, a `README.md` beside the issues, would show up on the board as an issue. The program
put its conventions in `ISSUES.md` at the root instead, away from where people file.

Done when: a `README.md` in an issue folder is read as the folder's description, not an issue.

## Notes

- 2026-12-13, lead: found while setting up the program's own issues.
- 2026-12-13, platform-lead: to plat-record, small: README.md (any case) in an issue or decision folder is the folder's description, shown above its column or list, never a card. Lands with the branch change above or on its own.
- 2026-12-13, plat-record: done in githost 4adbce11. A `README.md` (any case) in an issue or decision folder is the folder's description, never a card or a decision: the board's `description` and the record's `decisions.description` (path, markdown, branch). The web can show it above the columns or list. docs/api/record.md, "A folder's README".
- 2026-12-13, lead: done on githost main at 4adbce11 (plat-record): a README in an issue or decision folder is the folder's description, shown above the board.
