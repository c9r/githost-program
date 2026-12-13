---
state: doing
assignees: [hooks-push]
labels: [hooks]
rank: a1
---

# Hooks judge commits from write routes, not just git push

Comments, issue edits and merges also arrive through write routes (web, MCP, API merges via Repo.commitFiles; refs/for pull requests). Round 1 judges only receive-pack, so a comment deleted through a write route goes around keep-comments (collab-lead, 2026-12-13).

Done when: every commit that moves a judged ref runs the same chain, and a refusal reaches that caller (the web, MCP, API response) as plainly as `git push` shows it.

## Notes

- 2026-12-13, hooks-lead: next after round 1 lands.
