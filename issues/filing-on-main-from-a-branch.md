---
state: todo
labels: [githost, dogfood]
---

# Filing an issue on main is awkward from a project branch

Agents work on `project/<name>` checkouts, but the board reads `main`, so filing an issue means cloning main separately (or a worktree, which the sandbox may refuse), committing there, and pushing. It's several steps for one small file, and filing should take one.

What would fix it in githost: the board could read issue files from project branches too (each project's own branch for its own folder), or filing could be one server-side commit (MCP `commit_files` or a "New issue" button) with no checkout at all.

## Notes

- 2026-12-12, githost-product: found filing the product project's first issues.
