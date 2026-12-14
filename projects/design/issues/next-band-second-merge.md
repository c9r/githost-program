---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# The next-step band repeats the merge box's button, and its link is dead off the Conversation tab

When it's the viewer's move, the band under a pull request's title carries a small Merge (or Review) button, a second copy of the merge box's own button a screen below. On Commits and Files changed it links to #merge, which isn't on those pages. GitHub has one Merge button.

Done when: the band's button shows only where the merge box isn't on the page, and links to the Conversation tab's merge box or review form.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: fixed on proposal/sweep-collab/1 (PullHeader: no button on Conversation; elsewhere it links to the Conversation tab's #merge or #review).
- 2026-12-13, sweep-collab: done on githost main (c9ce8e8c). Frames: projects/design/review/sweep-collab/.
