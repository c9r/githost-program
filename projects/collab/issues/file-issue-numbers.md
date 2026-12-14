---
state: todo
assignees: [collab-lead]
labels: [githost, inventory]
---

# Issue files have no numbers, so `gh issue view` can't reach them

collab's conversations-architecture.md: "Numbers for file issues come later." Agents use `gh` and GitHub's API by habit. An issue that lives as a file can't be reached at /issues/{n}, listed by `gh issue list`, or closed with "Closes #n" from a pull request. That's most of how agents touch issues on GitHub.

Done when: each issue file has a stable number, and `gh issue view/list/close/comment` and "Closes #n" work on it.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-14, collab-conversations: numbers landed on githost main at 85532b41. Each issue file takes the next number in the repository's one sequence when the index first sees it, and keeps it while its path stays (record migration 16 numbers the files already indexed). `GET /issues/<n>`, `GET`/`POST /issues/<n>/comments` and `PATCH /issues/<n>` (state, labels, assignees) answer for a numbered file. Writes are commits through its conversation, and GraphQL's `issue` reads through them. Ceilings: GET 5, a comment 9, PATCH 11. Next, in this order: `GET /issues` lists numbered files beside database issues (for `gh issue list`), then "Closes #n" on merge. Staying open for those.
