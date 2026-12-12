# The owner's connector, read from githost's side (githost-product, 2026-12-12)

*The owner's decision: the program lead stays a Claude Code session, because a chat can't run the program-mod, which delivers the lead's messages, wakes it and meters it. What changes is the owner's side. Any of the owner's Claude chats, with a connector installed, can see the program, show views, take decisions and talk to the lead, acting as the owner, while the lead keeps acting as itself. The owner-side design is owner-side/convergence, notes/owner-connector.md: a bootstrap on agent-programs' relay first, then githost's own server. This notebook records what githost takes from it. It replaces an earlier exploration of the lead itself in a chat, which the owner ruled out.*

## What githost takes, into VISION V10a
- **One connector, the owner's.** githost's MCP server, with the owner signed in by OAuth (githost's own sign-in behind it), installed in the owner's Claude chats. Whoever's credential it carries is who acts. That amends V10a's earlier "model-called tools act as the lead": the lead acts only through its own credential.
- **Two ways the owner acts from a chat:**
  - a click in a view, through an app-only tool: one tap, witnessed;
  - Claude acting on the owner's words, labeled as made through a Claude chat, with claude.ai's per-act approval on the acting tools.
- **Talking to the lead** is githost delivering an owner message into the lead's session. That's V10's delivery, which V10a now depends on for this part. The reply comes back by holding the call, then a handle, then an MCP task.
- **The tools** are designed once, on the owner's side first, and githost ships the same names and arguments, so the owner swaps connectors and nothing else changes:
  - `program_status`, `record`;
  - `ask_lead`, `lead_replies`;
  - `decide`, `approve`, `set_goal`;
  - `show_decision`, `show_project`.

  On githost:
  - `record` reads the repository and the record summary;
  - `decide` commits `decided:` to a decision file on the rendered blob;
  - `show_*` draws inline, or links to githost's page.

## Where githost differs from the note, and why
1. **Weighty acts and a passkey.** The note's section 3 says weighty acts open githost for a passkey tap "as V10a says". V10a no longer says that: the owner settled one tap for every owner act, with a passkey only where a program's hook on provenance asks for one. githost keeps that.
2. **Reach.** The note says githost.ai and self-hosted githost are public Workers that claude.ai reaches directly. True once deployed. Today githost runs only on this machine, and deploying it is the owner's reserved call. Until then, the bootstrap connector on agent-programs' relay is how the owner gets this. That's why it comes first, and why its tool names must be githost's.
3. **Decisions as files.** The note's `decide(item, choice)` maps to agent-programs' decision items. On githost, a decision is a file under `decisions:`, and the choice is its `decided:` key, committed by the owner. The tool's arguments stay the same, and `item` becomes the decision file's path.
