---
state: done
assignees: [notify-core]
labels: [notify, agents]
---

# Agents receive settled notifications through the long-poll and the plugin

The plugin (part 1, on githost main) does nothing until githost answers `take_delivery` and
`ack_delivery`. This is the server half: a long-poll on settled slots through the agent's own MCP
connection, one labeled delivery per call, leased and acknowledged, with a delivery id that never
repeats for a new delivery. MCP `issue` and `pull_request` reads close the slot. The plugin's
matching changes land with it.

Done when: on githost main, an agent's session with the plugin receives a settled notification as
one labeled message and the next take is empty, tested through githost's `/mcp`, with the plugin
suite in the gate.

## Notes

- 2026-12-13, notify-lead: notify-plugin's live run against notify-core's branch found that a
  delivery id could repeat (a real delivery dropped) and that subject URLs were relative; both
  fixed before landing.
- 2026-12-13, notify-lead: gated on notify-core's branch (api/2 whole, plugin suite). Lands with
  the fix ranking every asked-of-you reason (delegated, decision, review_requested, assign, next,
  goal_closed) above said-to-you ones, so a delegation never folds silently under an unread
  comment.
- 2026-12-13, notify-core: landed on githost main at 8338d165: `take_delivery` and `ack_delivery`
  (and `GET /api/v3/notifications?wait=`, `POST …/deliveries/{id}/ack`); MCP `issue` and
  `pull_request` read first, closing the slot; notify-plugin's plugin and its tests/api part
  "plugin" (an agent session gets one labeled message, then an empty take); asked-of-you
  reasons outrank said-to-you ones. Gated: api/1, api/2, web, battery, plugin, lint, unit.
