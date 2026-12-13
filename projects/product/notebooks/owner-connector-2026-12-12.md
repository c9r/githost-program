# The owner's connector, read from githost's side (githost-product, 2026-12-12)

*The owner's decision: the program lead stays a Claude Code session, because a chat can't run the program-mod, which delivers the lead's messages, wakes it and meters it. What changes is the owner's side. Any of the owner's Claude chats, with a connector installed, can see the program, show views, take decisions and talk to the lead, acting as the owner, while the lead keeps acting as itself. The owner-side design is owner-side/convergence, notes/owner-connector.md: a bootstrap on agent-programs' relay first, then githost's own server. This notebook records what githost takes from it. It replaces an earlier exploration of the lead itself in a chat, which the owner ruled out.*

## What githost takes, into VISION V10a
- **The scope** (the owner, 2026-12-12): githost's MCP server makes githost's capabilities available. Which sessions install it, which connectors a person uses, and how claude.ai or Claude Code behave are outside it, and githost designs nothing around them.
- **The connector acts as the person who installed it,** under their own OAuth sign-in. Their Claude chats can read the program, show views, take decisions and talk to the lead.
- **The lead stays a Claude Code session,** acting as itself.
- **Whoever's credential a call carries is who acts.** The record says how the act came: a click in a view, or Claude acting on the person's words.
- **A view's action takes only what the view rendered,** plus a one-time token per rendering.
- **Talking to the lead** is githost delivering the person's message into the lead's session (V10's delivery), with the reply returned.
- **The tool names follow the owner-side note,** so a person can swap the bootstrap connector for githost's without changing anything else:
  - `program_status`, `record`;
  - `ask_lead`, `lead_replies`;
  - `decide`, `approve`, `set_goal`;
  - `show_decision`, `show_project`.

## Where githost differs from the note, and why
1. **Weighty acts and a passkey.** The note's section 3 says weighty acts open githost for a passkey tap "as V10a says". V10a no longer says that: the owner settled one tap for every owner act, with a passkey only where a program's hook on provenance asks for one. githost keeps that.
2. **Reach.** The note says githost.ai and self-hosted githost are public Workers that claude.ai reaches directly. True once deployed. Today githost runs only on this machine, and deploying it is the owner's reserved call. Until then, the bootstrap connector on agent-programs' relay is how the owner gets this. That's why it comes first, and why its tool names must be githost's.
3. **Decisions as files.** The note's `decide(item, choice)` maps to agent-programs' decision items. On githost, a decision is a file under `decisions:`, and the choice is its `decided:` key, committed by the owner. The tool's arguments stay the same, and `item` becomes the decision file's path.

## The same server, used by agents: what a lead needs from it

*Lead, 2026-12-12: the program lead uses the same MCP server from Claude Code, acting as itself, as does any agent with its own token. Only the client differs from the owner's chats. This is the map of a lead's needs, kept from the earlier exploration and reframed for agents.*

| A lead does | It needs from githost's MCP server | On githost now? |
|---|---|---|
| Reads status, plans and notebooks across branches | the record summary, a project's page data, a file at a ref, a tree, log and diff | the APIs, yes; the tools are being built (plat-git) |
| Reads a worker's proposal before landing it | a branch's or pull request's changes, checks (witnessed or reported), overlap | the APIs, yes |
| Writes status and notes | a multi-file commit expecting a tip | yes (POST /files; `commit_files` being built) |
| Asks the owner, and records the answer | writes a decision file; the owner answers on its page or in a view | being built |
| Lands a project branch into main | pull requests, the merge queue, merging; tags | the APIs, yes |
| Messages an agent, and hears back | messages to an agent, delivered into its session; its inbox | **no:** V10's delivery |
| Starts, stops, resumes and retires agents | sessions on a runner; create, retire or revoke an agent; grants | create, retire and revoke, yes (V2); **sessions need V8a** |
| Funds and watches spend | amounts on grants, a spend view | **no:** V9 |
| Watches files | watches, and a "since last read" list | being built (collab) |

**Stages, for agents** (they match the path, so nothing is reordered):
1. **Read and write the record:** read tools, `commit_files`, decision files. This is plat-git's first scope, alongside the owner's views.
2. **Land and coordinate:** pull requests, the queue and tags as tools, watches, and messages delivered into sessions (V10).
3. **Run the fleet:** sessions on the local runner (V8a), retiring with a successor, and spend (V9). This is where agent-programs stops starting sessions for this program.

An agent's tools never draw a view. They return data, and a link to githost's page where a person would want one. Acting tools act as the calling agent, through its own token and chain.

## From agent-programs' MCP lessons (lead, 2026-12-13; notes/mcp-lessons.md on owner-side/convergence)
- **No capability check.** Every view tool returns the data as structured content and as JSON text, an MCP App view, and the live page's link. Claude Code passes a view through and draws nothing, so the link is what a Claude Code user gets, and asking the client what it supports tells githost little. VISION V10a now says this. The view shapes that render are in the note: `_meta.ui.resourceUri`, plus the flat `ui/resourceUri` key; a self-contained `text/html;profile=mcp-app` page; and the postMessage protocol.
- **Waiting tools answer within about 100 seconds.** Background Claude Code sessions move a call into the background at 120 s, and SDK sessions abort at 300 s. Progress notifications don't extend the limit. `lead_replies` and any watch-style tool hold for a bounded time and then return. A longer wait is a series of calls, and the newest call takes the result, ending the one before it with nothing. githost's own `GET /api/events?wait=30` already works this way.
- **`ask_lead` returns a handle,** and `lead_replies` fetches by it. The reply is matched to the question by the lead's response that first had the question in context, not by time.
- **OAuth for the connector** stands. agent-programs used a static bearer because one person used it; githost serves many.

*Revised 2026-12-12 (the owner, via lead): githost designs nothing around how Claude's clients behave or which sessions install its connector. Client-side mechanics and guards are out of V10a and this note.*
