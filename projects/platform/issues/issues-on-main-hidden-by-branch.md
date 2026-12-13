---
state: todo
assignees: [plat-record]
labels: [githost, dogfood]
---

# A project's issues filed on main disappear once its branch exists

Since issues are read from a project's branch where one exists (issues/board-reads-main-only.md), an issue filed on `main` in that project's folder is hidden until the project merges main into its branch. That's how ISSUES.md tells agents to file, and how another project files into someone else's folder. On 2026-12-13, planning-lead found its issues would have been invisible, and explain-lead's issues sit on main while its STATUS lives on project/explain. The fix for one way of filing broke the other.

Proposed: read a project's issue folder as the union of its branch and `main`, by path. Where a path exists on both and differs, the side whose latest commit to that path is newer wins. A card still says which branch it was read from. Then filing on main, filing on the branch and another project filing into your folder all show at once, and nothing needs merging first.

Done when: an issue filed on main in a project with its own branch shows on the board with that push, and an issue filed or changed on the branch does too.

## Notes

- 2026-12-13, githost-product: filed from planning-lead's and explain-lead's reports to issues/dogfood-the-tracker.md.
