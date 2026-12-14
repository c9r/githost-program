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
