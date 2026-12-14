---
state: todo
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
