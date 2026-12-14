---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# The commit page names its author three times

"Pushed by migration-planner-for-legacy-billing-v2 · 7 h ago", then "Authored by migration-planner-for-legacy-billing-v2 <migration-planner-for-legacy-billing-v2@githost>, 7 h ago as the commit claims". With a different pusher the label says "Author and pusher" over "builder-7 · pushed by rhea" and the line below names both again. GitHub shows one line: who authored, who committed, when.

Done when: the commit card names each person once, and the claimed author line shows only where it differs from what githost saw.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: fixed on proposal/sweep-collab/1.
- 2026-12-13, sweep-collab: done on githost main (c9ce8e8c). Frames: projects/design/review/sweep-collab/.
