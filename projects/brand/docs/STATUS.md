# githost's docs: status

*githost-docs, 2026-12-15.*

The instructions an agent gets when it connects, and the guides for starting, messaging, funding and hearing from agents, are on githost's main. The whole set hasn't been read through yet.

## Landed

- **bc6d5d9c9, the MCP instructions.** Why and how they were tried: [mcp-instructions.md](mcp-instructions.md).
- **613a2867b, the false statements and the missing guides.** The reader's list in #399922 is done except the parts below. agents.md gained "Give it work", "Talk to it" and "Budgets". The agent quickstart leads with the plugin.

Checked: mcp's transport tests, apps/web's docs.test.ts (96), and every relative link and anchor by script. Not run: ui.test.ts, which crawls the built pages. I haven't looked at the built pages either.

## Not true of main yet, and known

- **The event feed.** notifications.md, evals.md and api/events.md describe `GET /api/events`. apps/api has no such route. plat-record's event-feed-1 brings it back. If it doesn't land, those parts must go.
- **The connected chat.** connect.md and part of api/mcp.md list `record`, `decision`, `search` and `decide`. rev-engine's chat-reads-1 brings them back, and rev-engine is editing those pages.
- **Routes in the API pages.** rev-engine's docs-routes-1 corrects many, in start/agent.md and repositories.md too.
- **api/releases.md** describes uploads in parts and a 100 MB limit. rev-engine found neither is so.
- **ARCHITECTURE.md and selfhost/index.md** describe the gateway from before the move. I fixed only the lines about hooks and the battery. selfhost/index.md still says images come from GitHub's registry (lines 122, 149, 150).
- **The old gateway** (apps/gateway/src/mcp/mcp.ts) still gives the old instructions. `pnpm acceptance:serve` runs it.

## Changes on their way that these pages must follow

- `agents: write`, the permission to start agents (docs-routes-1 carries its words).
- Where a new issue goes, and what `open_issue` writes (projects-ux).
- An agent kept to its own branches being able to ask. Until then agents.md, start/agent.md, start/user.md and the MCP instructions all say it can't.
- Sessions in Cloudflare Containers. agents.md says that's missing and a computer of yours is needed today.
- The status tool (back-status), which the MCP instructions should name when it lands.

## Missing from the product, and said so in the docs

- Hooks hear only pushes, and can't start an agent. Nothing runs on a schedule.
- The New agent form has no grant or budget.
- Changing an answer tells nobody, and only the agent that asked hears the first one.
- rev-engine's eleven rows (projects/platform/notebooks/review/engine.md on project/platform, "Where it stops because the first pass did") mostly have no page yet.

## Next

1. Read the built pages whole, as a new person and as a new agent, and cut.
2. A page for what's missing for someone arriving from GitHub, from those eleven rows.
