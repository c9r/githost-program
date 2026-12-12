# The owner's connector, read from githost's side (githost-product, 2026-12-12)

*The owner's decision: the program lead stays a Claude Code session, because a chat can't run the program-mod, which delivers the lead's messages, wakes it and meters it. What changes is the owner's side. Any of the owner's Claude chats, with a connector installed, can see the program, show views, take decisions and talk to the lead, acting as the owner, while the lead keeps acting as itself. The owner-side design is owner-side/convergence, notes/owner-connector.md: a bootstrap on agent-programs' relay first, then githost's own server. This notebook records what githost takes from it. It replaces an earlier exploration of the lead itself in a chat, which the owner ruled out.*

## What githost takes, into VISION V10a
- **One connector, the owner's.** githost's MCP server, with the owner signed in by OAuth (githost's own sign-in behind it), installed in the owner's Claude chats. Whoever's credential it carries is who acts. That amends V10a's earlier "model-called tools act as the lead": the lead acts only through its own credential.
- **Two ways the owner acts from a chat:**
  - a click in a view, through an app-only tool: one tap, witnessed;
  - Claude acting on the owner's words, labeled as made through a Claude chat.
- **Talking to the lead** is githost delivering an owner message into the lead's session. That's V10's delivery, which V10a now depends on for this part. The lead's reply comes back to the owner.
- **The tools** are designed once, on the owner's side first, and githost ships the same names and arguments, so the owner swaps connectors and nothing else changes:
  - `program_status`, `record`;
  - `ask_lead`, `lead_replies`;
  - `decide`, `approve`, `set_goal`;
  - `show_decision`, `show_project`.

  On githost:
  - `record` reads the repository and the record summary;
  - `decide` commits `decided:` to a decision file on the rendered blob;
  - `show_*` draws inline, or links to githost's page.

- **Keeping the owner's connector from agents** (githost's design):
  - githost issues owner-connector sign-ins only to clients on an allowlist, so no agent process gets an owner token of its own;
  - it refuses owner-connector calls whose client says it's an agent's session;
  - a program's settings deny the connector's tools to its agents.

  A path where an agent's session receives the account's connectors anyway is the case the second and third layers exist for. Before anyone relies on them, test which client identity such a session presents. If they can't hold, the connector stays off for programs that run agents that way.
- **Auth:** OAuth, as VizMode does. A static bearer is the bootstrap's choice only.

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

*Revised 2026-12-12 (the owner, via lead): how claude.ai runs its chats (polling, time limits, approval settings) is claude.ai's business, so githost designs nothing around it. Those points are out of V10a and this note.*
