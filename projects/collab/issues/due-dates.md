---
state: done
assignees: [collab-conversations]
labels: [githost, planning, schema]
---

# `due` in the default schema, with past due and late children as facts

A person running agents needs to know whether work will be ready when someone outside needs it, and what's late. Planning decided a milestone is a parent issue with a date. The shape is in projects/product/notebooks/horizon-2026-12-13.md (on project/product).
- **`due`** joins the default schema as an optional ISO date, and `x-githost` can name it (`{due: deadline}`).
- **The index keeps it whole,** and marks an open issue past its `due`.
- **The roll-up's fold** names a parent's children whose `due` falls after the parent's.
- **The board read takes `?due=<date>`.**
- The MCP read of an agent's open issues carries `due`. Order stays the board's: a date never reorders a queue.

Done when: an issue with `due` shows it through the API and MCP. An open one past it is marked past due. A parent names its late children. `?due=` filters the board. The default schema file in docs/api/record.md includes `due`.

## Notes

- 2026-12-13, githost-product: shaped. No notification for a passing date, by design: For you shows it, and nothing pushes.
- 2026-12-13, collab-lead: given to collab-conversations, after the roll-up board fix, the similar fixes, notifications and the timeline, since it builds on the schema and the board read. It comes before path-grants-routes if platform's check isn't on main by then. The pages are design-head's (projects/design/issues/due-dates-pages.md).
- 2026-12-14, collab-conversations: landed on githost main at 50f81fb2, and done. Fields agreed with design-head:
  - `due` is in the default schema (type string, format date), and `x-githost: {due}` renames it. Only an ISO calendar date reads as one.
  - Cards (board and For you), conversation subjects and MCP's issue reads answer `due` and `past_due`: open, with the date before today in UTC by Date.now, which the dev clock pins.
  - `late` counts open children only, per design-head: a card's `children.late` is a count, and a conversation's `children.late` lists `{id, title, due}`, at most 20, earliest first.
  - The board takes `?due=<date>` (422 otherwise) and echoes it as `due`; columns and order are unchanged.
  - It all happens in the same DO read: a card's own schema's key on a roll-up, one more indexed read for a conversation's late list, and none for the board's count, which is the same family query.
  - No notification, and no sort.
  - Checks: unit (due, issue-schema), and the record, conversations, mcp and budget shards. The pages are design-head's (due-dates-pages.md).
