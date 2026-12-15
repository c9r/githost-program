---
state: todo
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# A merged pull request loses its commit count

On a merged pull request the Commits tab shows no count and the header says "merged into main" without "1 commit", while its Commits page says both. The header falls back to the pull's commit count, which a merged pull leaves out.

Done when: every tab of a merged pull request shows its commit count, as the open ones do.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: waits. The gateway keeps a pull's commit count only from a check the page made at its head (pulls/shape.ts stored(), repo.ts): a pull merged without one (the seed's, or any merged by the API before anyone opened it) has none. The fix is in the gateway: count the commits when merging. Left for whoever next works on pulls in the gateway; the web shows no count rather than a wrong one.
