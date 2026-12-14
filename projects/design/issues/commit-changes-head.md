---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# A commit's Changes summary doesn't line up and mixes five sizes

Under "Changes" (inset like its sheets) the summary "3 files changed, 10 + / 0 −" and the file list start at the page edge, 21px left of the heading, in 12px with 11px underlined monospace paths. Two left edges and five type sizes in one block.

Done when: the summary and file list share the heading's edge and the page's small size.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: fixed on proposal/sweep-collab/1: the commit's diff sits beside the FileTree card, as Files changed and compare do, so the summary is the tree's head.
- 2026-12-13, sweep-collab: done on githost main (c9ce8e8c). Frames: projects/design/review/sweep-collab/.
