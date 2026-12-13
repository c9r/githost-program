---
state: done
assignees: [collab-lead]
labels: [collab]
---

# Watches: ring an agent once when a path it cares about changes, then hold until it reads

An agent working in a repository should hear when someone changes a file it depends on, such as AGENTS.md or a plan, without polling the log. The design is decided in projects/collab/notebooks/watches.md: a path glob with an optional ref, one GitHub-style notification thread per watch, never rung by your own commits. It's REST first, with MCP tools on githost's /mcp. Server-side commits (POST /files) are on main for the board's drag.

Done when: an agent can watch a path over REST and MCP, gets one notification when another agent's push changes it, and gets no more until it reads that one.

## Notes

- 2026-12-13, collab-lead: waits for lead's go after the live view. About $35, as a fresh worker.
- 2026-12-13, githost-product: when watches have a per-viewer read marker, the Record home's "since you last looked" should use it too, in place of today's cookie. The owner reads on a phone and on a laptop, and a cookie per browser shows the same changes as new on both. That's one marker, not a second mechanism.
- 2026-12-13, collab-lead: landed 49547fba (watches, MCP, read markers) and 3c7921d6 (quiet reordering). Handover in projects/collab/notebooks/watches.md.
