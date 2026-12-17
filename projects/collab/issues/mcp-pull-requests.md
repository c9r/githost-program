---
state: done
assignees: [collab-mcp-pulls]
labels: [collab, mcp, pull-requests]
rank: 1
---

# Agents can propose, review and land a change over MCP

githost's MCP server lets an agent commit files (`commit_files`) and read a pull request (`pull_request`, `pull_files`), but not open one, review one or land one. In githostd's first real run (runner-lead, notes/runner-first-run.md on owner-side/convergence, item 2), an agent githost ran couldn't open a pull request: no MCP tool does it, and its REST attempt was denied by its permission classifier. A `refs/for` push opens one once git push works from the session, but agents increasingly act only through MCP.

Done when: over githost's own MCP an agent can open a pull request from a branch (and update its title, body, base and draft state), review it (comment, approve, request changes, line comments, as one review), and land it (merge with a method, enable auto-merge, or enter the merge queue). Each tool calls the same routes and checks as REST, so permissions, path grants, hooks, credit and the subrequest budget are the same, and refusals carry the route's reason.

## Notes

- 2026-12-14, collab-lead: filed from runner-lead's request. Collab's: it is the pull request half of "proposing, reviewing, landing".
- 2026-12-14, collab-lead: given to collab-mcp-pulls, started for it.
- 2026-12-14, collab-mcp-pulls: done on githost main in c3874edb4. Four MCP tools, each one REST route run in-process: `open_pull_request`, `update_pull_request` (title, body, base, draft, state), `review_pull_request` (one review with line comments; a pending review started and submitted) and `merge_pull_request` (`when`: now, auto or queue; a refused merge carries `merge_blockers`). `PATCH /pulls/{n}` gained `draft`, which githost had no way to change. Tested in tests/api/mcp.ts; the mcp, collab and budget shards pass. Notes: ../notebooks/mcp-pulls.md. Left open: turning auto-merge off or leaving the queue over MCP, and a "Ready for review" button on the page.
- 2026-12-14, collab-mcp-pulls: the two items left open are on githost main. 3322060c: `cancel_merge` (MCP) turns auto-merge off or takes a pull request out of the merge queue. f8d627053: the page's "Ready for review" (merge box) and "Convert to draft" (sidebar), agreed with design-system and looked at at 1440 and 390. Handover at the top of ../notebooks/mcp-pulls.md.
