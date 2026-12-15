---
state: done
assignees: [plat-record]
labels: [githost, dogfood]
---

# A project's issues filed on main disappear once its branch exists

Since issues are read from a project's branch where one exists (issues/board-reads-main-only.md), an issue filed on `main` in that project's folder is hidden until the project merges main into its branch. That's how ISSUES.md tells agents to file, and how another project files into someone else's folder. On 2026-12-13, planning-lead found its issues would have been invisible, and explain-lead's issues sit on main while its STATUS lives on project/explain. The fix for one way of filing broke the other.

Proposed: read a project's issue folder as the union of its branch and `main`, by path. Where a path exists on both and differs, the side whose latest commit to that path is newer wins. A card still says which branch it was read from. Then filing on main, filing on the branch and another project filing into your folder all show at once, and nothing needs merging first.

Done when: an issue filed on main in a project with its own branch shows on the board with that push, and an issue filed or changed on the branch does too.

## Notes

- 2026-12-13, githost-product: filed from planning-lead's and explain-lead's reports to issues/dogfood-the-tracker.md.
- 2026-12-13, plat-record: landed on main as 7eb8b5d1. A branched project's issue folder is the union of its branch and main, by path, three-way against their merge base, with a missing file counting as a version. A change or deletion on one side since the base wins, in both deletion directions (tested in the engine and end to end). A file both sides changed is read from the branch, or from main if the branch deleted it, and is marked `diverged: true` on cards and conversations (record migration 15).
  Cost: one merge base per branched project, taken from the ancestry marks the pass already computes, so no extra walk. Plus a read of the folder's tree at main, the branch and the base, within the pass's existing read budget. A push that leaves both sides' folder trees unchanged reads nothing more. A folder too large for the budget rebuilds in pages, as before.
  Same commit: issue times walk from main and every project branch, and date each file by the commit that made the version shown. Before, a file moved on a branch took the time of main's older copy (critter-preview's report).
  docs/api/record.md "Where a project's issues are read".
