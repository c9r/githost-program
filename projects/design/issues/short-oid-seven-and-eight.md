---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# A commit id is 7 characters in the merge box and 8 everywhere else

The merge box's hints come from the gateway, which shortens a head to 7 characters ("review of head 9b31908"), beside the page's own 8 ("Review on 9b319088"). The same commit reads as two.

Done when: the hints the web shows name a commit at the same length as the page around them.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: fixed on proposal/sweep-collab/1 (gate.ts and queue.ts name a head at 8).
- 2026-12-13, sweep-collab: done on githost main (c9ce8e8c). Frames: projects/design/review/sweep-collab/.
