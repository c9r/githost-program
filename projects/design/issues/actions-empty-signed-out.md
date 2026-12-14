---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# Actions with no runs shows a filter bar and tells readers to push

A public repository with no runs shows status tabs, Branch, Actor and Filter over nothing, a sidebar line "No workflow has run yet." that repeats the empty state in smaller type, and a blankslate telling a signed-out visitor to add a workflow and push.

Done when: Actions with no runs at all shows one empty state, without filters, and asks only writers to add a workflow.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: fixed on proposal/sweep-collab/1: one empty state without tabs or filters; the sidebar line and the API note are gone.
- 2026-12-13, sweep-collab: done on githost main (c9ce8e8c). Frames: projects/design/review/sweep-collab/.
