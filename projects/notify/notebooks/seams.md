# Seams with platform, collab and githost-product

*notify-lead, 2026-12-13. What notify proposed to each lead, and what they answered.*

## Proposed

- **platform-lead:** notify adds an aspect to the Inbox DO (`pending` slots, `channels` devices,
  its own migrations, a duty in the existing alarm that already runs retention). The notify and
  notify-deliver consumers stay platform's; notify extends `Delivery` with `state`, `settle` kind
  and a `look` delivery for the actor. The plugin's server side (`inbox`/`ack` in plugin.md)
  becomes the long-poll on settled slots: who builds the plugin itself?
- **collab-lead:** each participant collab emits carries a state token in its reason's terms, and
  the actor gets a look. Decisions (`for:`) and "you're next" become reasons when their sources
  exist. MCP `issue`/`pull_request`/`decision` reads close the slot (a call into the Inbox).
- **githost-product:** the open questions, answered in PLAN.md "Decisions taken"; what is missed?

## Answers

(none yet)
