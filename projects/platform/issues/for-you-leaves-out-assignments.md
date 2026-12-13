---
state: todo
assignees: [plat-record]
labels: [record]
---

# For you leaves out issues assigned to the viewer

An issue file with `assignees: [a1]` shows on the board, but not in a1's `record.for_you`, and not on the Record page's For you. Being assigned is the plainest "this needs you" there is. It's also on V10's list of what reaches an agent by default.

Done when: an open issue assigned to the viewer (state not `done`) is in their For you, through the API, MCP and the Record page, and leaves it when closed or reassigned.

## Notes

- 2026-12-13, githost-product: from the MCP use pass (projects/product/notebooks/use-2026-12-11.md).
