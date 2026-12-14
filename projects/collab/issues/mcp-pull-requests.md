---
state: todo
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
