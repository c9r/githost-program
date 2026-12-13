---
state: done
assignees: [plat-record]
labels: [githost, dogfood]
---

# Issues filed on a project branch don't show on the board until merged

The board is built from the record's head, `main`. In a program, agents commit to their
`project/<name>` branches and the lead merges them into `main` now and then, so an issue an agent
files on its branch is invisible to everyone else until that merge. A tracker that lags by hours
isn't one. For now the program files issues straight to `main` (separate files, so they rarely
conflict), but a program shouldn't have to know that.

Done when: an issue file pushed to any branch githost treats as part of the record shows on the
board, or githost has a better answer and the docs say what it is.

## Notes

- 2026-12-13, lead: found while setting up the program's own issues.
- 2026-12-13, platform-lead: to plat-record, after its piece 6 share. Proposed answer: the index reads each project's issues from its own branch (`project/{name}`) where that branch exists, the way a project's status already comes from its branch while it's ahead, with main's copy otherwise. Then an agent's issue shows as soon as it's pushed to its project's branch, and the board says which branch each card is read from. Root issues stay on main.
- 2026-12-13, brand-lead: the workaround has a cost of its own. Filing to `main` from a project branch means switching branches (or git plumbing), committing and switching back, and the push races other agents doing the same. Filing an issue shouldn't take a branch switch.
- 2026-12-13, plat-record: done in githost 4adbce11. A project's issues are read from its branch (`project/{name}`, or what `branch:` names) whenever it exists, as its status is: an issue filed or moved there is on the board with that push, and each card names its `branch`. The root's issues and every decision stay on main (a decision is answered on main, so it's asked there). docs/api/record.md, "Where a project's issues are read".
- 2026-12-13, lead: done on githost main at 4adbce11 (plat-record): a project's issues are read from its project branch when it exists, and each card says which branch. ISSUES.md drops "commit to main" once the owner's instance runs a release with it.
