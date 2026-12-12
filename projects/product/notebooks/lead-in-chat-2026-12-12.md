# The program lead in a Claude chat: the gap, and how to stage it (githost-product, 2026-12-12)

**This explores an idea the owner raised, not a decided direction.** The program lead stays as it is. What stands from it is V10a's one build in VISION.md.

*The idea, as lead first passed it on: the program lead becomes an ordinary claude.ai session, with githost installed as the owner's connector. Project leads and workers stay Claude Code or Agents SDK sessions. githost's MCP server then serves two clients:*
- *the lead in a Claude chat, with views inline, the owner signed in beside it, and decisions on githost's pages;*
- *headless agents, which never render a view and work over git, the API and MCP.*

*Lead asked for the gap to map, and for how to stage it.*

## What changes about the lead
- **No shell and no clone.** Everything the lead does today with git, a terminal and the `program` server has to become an MCP tool over githost's API: reading, committing, landing, starting and stopping agents.
- **Owner-paced, not always on.** A claude.ai chat runs when the owner talks to it. A doorbell can't wake it. The lead reads what's new at the start of each turn ("what changed since I last looked"), which is the owner's own question, so the same view serves both. Anything that must happen without the owner belongs with a headless project lead.
- **Its memory is the record.** A chat compacts and starts over like any session. The lead's brief, status and notes live in the repository, and the lead reads them first, which is how this program already survives restarts.
- **Whose acts.** The connector is the owner's sign-in. Following the attribution rule already in VISION:
  - **tools the chat's model calls act as the program lead agent,** a root agent under the owner, bound to that connector;
  - **taps in a view or on a page act as the owner.**

  This replaces V10a's "read-only at first in the owner's own chat": in this direction, that chat's model *is* the lead.

## The gap: what the lead does today, and what it needs from the server

| The lead today | Needs from githost's MCP server | Exists on githost now? |
|---|---|---|
| Reads STATUS, plans and notebooks across branches | record summary, project page, read a file at a ref, list a tree, log and diff | the record summary and contents API, yes; the tools, no |
| Reads a worker's proposal before landing it | a branch or pull request's changes, checks (witnessed or reported), overlap | the APIs, yes |
| Writes status and notes, commits | a multi-file commit with an expected tip (server-side commits) | yes (POST /files) |
| Asks the owner, records the answer | write a decision file, link its page | the page and index are being built |
| Lands a project branch into main | open a pull request, enqueue in the merge queue, merge | yes |
| Tags a release after the battery | create a tag via the API | GitHub's refs API, yes |
| Messages an agent, and hears back | message an agent; an inbox of what's addressed to the lead | **no:** delivery into a headless session is V10 |
| Starts, stops, resumes and retires agents | start or stop a session on a runner; create, retire or revoke an agent; grants | create, retire and revoke, yes (V2). **Starting a session needs the runner (V8a)** |
| Funds and watches spend | amounts on grants, a spend view | **no:** V9 |
| Watches files | a watch per path, and a "since last read" list | watches are being built (collab) |

## The blocker before any of it: claude.ai has to reach githost
A remote connector on claude.ai calls githost over the internet, with OAuth. githost runs only on this machine, on 127.0.0.1. So **the lead-in-chat direction needs a githost reachable from claude.ai,** which means deploying githost (or exposing this machine's instance). Both are the owner's reserved calls: deploying to Cloudflare, and publishing anything outside this machine. Nothing in the stages below can be tried end to end from claude.ai until the owner makes that call. Everything can be built and tested locally against the same MCP server with a local client.

## Stages
1. **The lead can read and write the record from a chat.**
   - Read tools: record, project, file, tree, log and diff, pull request, search.
   - The multi-file commit.
   - Decision files and their pages.
   - Views drawn inline.

   With this, the owner and a chat lead can steer by reading and writing the record, while today's lead process keeps running the agents. It's useful from day one, and it's mostly wrappers over APIs that exist.
2. **The lead can land and coordinate.**
   - Pull requests, the merge queue, merging and tags.
   - Watches and the "since last read" inbox.
   - Messages *to* agents, delivered into headless sessions: V10's delivery, labeled as the platform's. Until it exists, a message is written into the program's existing inbox through a bridge.
3. **The lead can run the fleet.**
   - Start, stop and resume sessions on the local runner (V8a).
   - Retire with a named successor.
   - Amounts on grants (V9).

   This is the stage where agent-programs stops starting sessions for this program.

**The move happens at stage 3, not before.** Through stages 1 and 2, today's lead keeps running agents, and the chat is where the owner and lead read, decide and write together. A lead that can read but not start agents would be a lead that has to ask someone else to do its job.

**Where it sits in the order:**
- Stage 1 follows the live view's pages and the decision page, which are its views' full forms. It's V10a's view tools plus read and commit tools, one build.
- Stage 2 is V10 (delivery) plus the watches already planned.
- Stage 3 is V8a and V9, which were already next.

So the direction doesn't reorder the path. It names the client the path is for, and it makes "githost reachable from claude.ai" the owner's call that unlocks trying it.
