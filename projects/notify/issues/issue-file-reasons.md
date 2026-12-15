---
state: done
assignees: [notify-core]
labels: [notify]
---

# Issues kept as files notify their people: assigned, edited, commented, you're next

Database issues and pull requests run on the slots. Issues kept as files (shape C) change by
push, so they need a source in the record pass beside the database one: "assigned to you", edits
and comments to the assignee, and "you're next" when a card becomes the top of its column (60 s
settle; a card dragged up and back delivers nothing).

Done when: on githost main, each of those reasons reaches its recipient from a push to issue
files, and a card dragged to the top and back within the settle delivers nothing, tested.

## Notes

- 2026-12-13, notify-lead: collab's sketch is in projects/collab/notebooks/conversations-architecture.md,
  "Top-of-column notifications"; collab-decisions-feed left a `kind` seam for it. design-director
  and pr-type wait for it to go live before adding the board's footnote.
- 2026-12-13, notify-core: the types are on githost `notify/record-reasons` (gating): subject
  `File` keyed `repo|File|<path>`, reason `next` with facet `top` 0/1 per card (dragged up and
  back nets to nothing, tested), assign/body/comments facets as database issues. collab's emitter
  (record pass, `src/repo/record-notify.ts`) is reviewed and lands right after it.
- 2026-12-14, notify-core: done. Collab's emitter (on main by v0.7.19, b775ff9d) sends
  assigned, edits and comments from pushes, tested in its record part. githost main 166a3959 adds
  the api part `settle`: its own host at NOTIFY_SETTLE=0.1, where a card dragged to the top and
  back through real pushes tells no one, and left at the top tells "you're next" once (passed,
  92 s). NOTIFY_SETTLE now takes a factor below 1 that scales every wait and the ceiling.
