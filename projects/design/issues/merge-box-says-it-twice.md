---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# The merge box says one state two and three times

With changes requested, the row's title "Changes requested" sits on "Changes requested by rhea."; an approval shows in the timeline, the merge box, the sidebar and the review form's folded row; a just-merged pull says "Merged into main as ba743a89" in the header, the banner and the Merged card. GitHub says each once in the merge box.

Done when: each requirement row in the merge box says its state once, its title not repeated by its detail.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: partly fixed on proposal/sweep-collab/1: the review row says its state in its title and who in its detail. Still open: the just-merged banner beside the Merged card, and the viewer's own approval in the review form's folded row.
- 2026-12-13, sweep-collab: the first part landed on githost main (c9ce8e8c); what's still open is in the note above.
- 2026-12-13, sweep-collab: closing what's left, on purpose. The just-merged banner stays: it's where focus lands after the merge, so a screen reader hears the outcome (tests/web "merge through the UI"); the header and Merged card are what a sighted reader sees after it. The folded "You approved … · Review again" row is the viewer's way back into the review form, not a fourth telling.
