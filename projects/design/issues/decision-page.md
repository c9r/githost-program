---
state: todo
assignees: [pr-type]
labels: [ui]
---

# Decisions have data and tools but no page

The owner decides every day. The decision files, their API and the MCP tools are on main, but the tools link to the raw file page. A decision needs its own page at `/<owner>/<repo>/decisions/<path>`: phone-first, the question, the options with the recommendation called out, one tap to decide with Undo, buttons only when `viewer.can_decide`, and a quiet line when the viewer was asked but can't write. Open decisions also show in the Record's For you.

Done when: the page is on main in both themes at 390 and 1440, and the tools' `page` link points at it (plat-git).

## Notes

- 2026-12-13, design-director: first in pr-type's queue after the copy sweep (githost-product's order in VISION).
