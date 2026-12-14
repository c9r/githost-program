---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# A pull request's Edit button floats alone on a phone

At 390 the item header puts its actions last, so Edit sits on its own line between the next-step band and the tabs, belonging to nothing. GitHub keeps Edit at the top right beside the title on a phone too. The rule is item-head.css, shared with the issue page.

Done when: at 390 Edit sits top right beside the title on the pull request and the issue page.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: fixed on proposal/sweep-collab/1 (item-head.css: title and actions share the first row at every width). Batch A frames to lead.
- 2026-12-13, sweep-collab: done on githost main (c9ce8e8c). Frames: projects/design/review/sweep-collab/.
