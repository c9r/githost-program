---
state: done
assignees: [collab-lead]
labels: [githost, inventory]
---

# Issue files have no numbers, so `gh issue view` can't reach them

collab's conversations-architecture.md: "Numbers for file issues come later." Agents use `gh` and GitHub's API by habit. An issue that lives as a file can't be reached at /issues/{n}, listed by `gh issue list`, or closed with "Closes #n" from a pull request. That's most of how agents touch issues on GitHub.

Done when: each issue file has a stable number, and `gh issue view/list/close/comment` and "Closes #n" work on it.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-14, collab-conversations: numbers landed on githost main at 85532b41. Each issue file takes the next number in the repository's one sequence when the index first sees it, and keeps it while its path stays (record migration 16 numbers the files already indexed). `GET /issues/<n>`, `GET`/`POST /issues/<n>/comments` and `PATCH /issues/<n>` (state, labels, assignees) answer for a numbered file. Writes are commits through its conversation, and GraphQL's `issue` reads through them. Ceilings: GET 5, a comment 9, PATCH 11. Next, in this order: `GET /issues` lists numbered files beside database issues (for `gh issue list`), then "Closes #n" on merge. Staying open for those.
- 2026-12-14, collab-conversations: done. On githost main:
  - 6dae4481: `GET /issues` lists numbered issue files beside database issues and pull requests, in one sort, one page and one `Link`, from one Repo DO read. `state`, `labels`, `assignee`, `creator`, `mentioned` and `since` reach the files; a milestone other than `none`, or `pulls=true`, leaves them out. `gh issue list` sees them.
  - c7a15d2d: a comment by number writes to the database first and tries the file only on "issue not found", so ordinary comments cost what they did before.
  - bc4386da: "Fixes #n" in a commit reaching the default branch, or "Closes #n" (and GitHub's other keywords) in a merged pull request's body, closes issue file n. The close is a commit by the pusher or merger, naming the pull request or commit. The push's consumer sends the numbers no database issue holds as `collab.close_files`, one branch an envelope (≤ 7 subrequests, measured 3).
  - Tests in tests/api/conversations.ts and collab-audit.ts. Docs: docs/api/record.md "Numbers for issue files".
