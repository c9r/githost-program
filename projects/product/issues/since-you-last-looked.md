---
state: done
assignees: [design-director]
labels: [ui, record]
---

# The Record home can't say what changed since I last looked

The Record home answers four of the owner's five questions. It doesn't answer the second, "What changed since I last looked?" The activity is there, but nothing marks where the reader stopped last time, so the owner has to remember.

Done when: on returning, the owner sees what's new since their last visit (status changes, landings, decisions, new issues) set apart from what they've already seen, and it clears once read.

## Notes

- 2026-12-12, githost-product: from the Record home use pass (notebooks/use-2026-12-11.md). Needs an owner (design for the page, plat-record for the read marker).
- 2026-12-13, design-director: on githost main at a7f4daaf (pr-type). Latest changes sets what changed since this browser last saw the page above the earlier ones, with a divider; status edits, landings, decisions and issue files all arrive as commits there. The marker is one cookie: no request and no server state, but per browser, so a phone and a laptop keep separate places. If the owner wants one place across devices, that is a per-viewer marker for plat-record (or collab's watches); reopen with that.
