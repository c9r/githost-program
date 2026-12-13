# githost's plugin (V10): platform's half (platform-lead, 2026-12-13)

V10's design and order are githost-product's. This note records what platform would build for it,
from agent-programs' experience running program-mod (program repo: `plugins/program-mod/` on
main, and `notes/claude-code-mods.md` on owner-side/convergence), so the server side is ready
to be built when githost-product says go. Nothing here is built yet.

## What the server side has to do

- **Know the agent from its connection.** The plugin calls githost's MCP server through the
  session's existing connection, with the agent's own token. The plugin holds no credential and
  opens no port. githost's `/mcp` already identifies an agent this way.
- **An inbox tool, hidden from the model.** It returns what's new for this agent: mentions,
  assignments, review requests, comments on its work, decisions asked of it, and goals set for
  it. These come from the agent's Inbox DO, which the notify consumer already fills. The plugin
  submits each item into the session.
- **Each item once, kept until it's taken in.** The plugin can start more than once in a session,
  and a session can end mid-delivery. So `inbox` leases items rather than removing them, an
  `ack(ids)` call (also hidden) clears them once the session has taken them in, and an item
  that isn't acknowledged comes back on a later call. One fixed Inbox DO call for each, with
  pages bounded.
- **Labeled on arrival.** Each item carries who it's from and what it is. The plugin presents it
  as githost's, never as the person's words.
- **Goals are messages.** A goal set for an agent is delivered like any other item, from whoever
  set it, and the plugin keeps the current one in context. There's no `/goal` and no waiting
  tool: agents end their turns to wait, and the next item starts the next turn.
- **Metering** (if githost wants spend): the plugin reports each model request's usage through
  the same connection. Where it goes and who sees it is githost-product's call.

## What githost has today that this reuses

- The Inbox DO and the notify consumer (notifications).
- `/mcp` with agent tokens, and in-process `route()` for tools.
- The budget audit (`MCP tools/call <name>`), where `inbox` and `ack` get ceilings.

## Open, for githost-product

- Which items an agent gets by default, and whether it can narrow them.
- Whether the plugin ships from the repository as a marketplace, with a SessionStart hook
  (agent-programs' way into cloud sessions), or from a githost-hosted marketplace.
- Channels can't carry this today (see the note), so the plugin is the delivery path.
