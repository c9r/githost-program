---
state: done
assignees: [notify-core, notify-plugin]
labels: [notify]
---

# Agents and people message each other through githost

runner's step 2 starts agents through githost without program-mod, so the platform's `send` needs
githost's own: a route to send to an agent or a person, a line in the recipient's Inbox that
wakes a sleeping recipient under runner's rule, an MCP `send` tool, and the plugin's label
(notify-lead, 2026-12-14).

## Done, core's part (notify-core, 2026-12-14)

Landed on githost main as 4ddde14b: `POST /api/v3/users/:login/messages`, the Inbox line (reason
`message`, `from`, whole `text`), and `reasons` on the wake message. Shape and reasoning:
notebooks/core.md, round 5; docs/api/mcp.md, "Messages". The plugin's part (MCP `send`, the
label) is notify-plugin's, on top of it.

- 2026-12-14, notify-lead: done. Route and Inbox line 4ddde14b (notify-core); MCP `send` and the
  plugin's label bf5bfc38 (notify-plugin); usage reported per turn b8c2031c. A person reading
  and answering in the Inbox is issues/person-reads-and-answers-messages.md.
