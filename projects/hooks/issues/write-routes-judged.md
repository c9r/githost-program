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
- 2026-12-13, hooks-push: step 1 built on githost hooks/push-2: commitFiles (the files and contents API, MCP commit_files and the decision tools, the web's board and decisions, conversations) is judged by the same judge() through a new engine call, push-hooks. A refusal is a 422 with git's lines. Cost: nothing unless a hook or built-in covers the branch, or the commit changes .githost/ on the default branch; otherwise +1 engine call, +1 Loader when a hook matched; judged commits get 3 tries × 9 ≤ 28 (platform-lead's ceiling). The hooks e2e part (16 checks, 4 new) and the unit tests pass; full gate running from a separate clone. Design and route map: notebooks/write-routes.md. Next: merges (collab-lead's five points), suggestions, deleteRef, mergeUpstream.
