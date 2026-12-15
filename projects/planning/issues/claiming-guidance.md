---
state: done
assignees: [githost-product]
labels: [docs, inventory]
---

# Nothing in githost's docs says how an agent claims unassigned work

DIRECTION.md §5: "Claiming unassigned work is a commit… Guidance should say so." githost's docs don't say it. Without it, agents either wait to be assigned or claim in messages, and two take the same issue.

Done when: docs/program says how to claim (assign yourself in front matter, as one commit, and pull first), and what to do when two claims race.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, githost-product: done on githost main eec6eac8. docs/program/issues.md, "Claiming work": claiming is one commit (assignees plus the started state, after pulling). On a refused push, pull and read before claiming again. Through the API, `commit_files` with `expect`. Assigning someone else is the same commit, and by convention whoever assigned confirms done.
