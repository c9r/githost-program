# Parity audit: what the old path offered, and where it stands on current main

The assembled inventory is `research/parity.md`. Each area's evidence lives in its own file here,
written by the worker who exercised it:

| File | Area |
|---|---|
| `record-projects.md` | file-backed record: issues, boards, views, roadmap; the Projects model and GitHub's Projects layouts |
| `repo.md` | repository pages: code, commits, branches, tags, compare, blame, releases, forks, editing, repo settings, code search |
| `collab.md` | issues and pull requests (DB-backed), reviews, merge, conversations, notifications, watches, decisions, overlaps, inbox |
| `accounts.md` | sign-in, tokens, people, orgs, teams, invitations, settings, agents pages, budget/billing, runners/machines as people see them |
| `api-git.md` | REST and GraphQL routes, git over HTTP, push hooks, webhooks/events, CI and runners as clients use them |
| `mcp.md` | MCP tools, as an agent uses them |
| `branches.md` | work built on branches that never landed on main |
| `removals.md` | what's gone or going, and why |
| `unlanded/` | older unlanded work, entry by entry |
| `exercise/` | the scripts that use githost for these checks |

`node research/parity/count.ts` counts the rows for the inventory's table.

Baseline: githost main `884a0e5a04` (2026-12-17). Old path: the tree before the old gateway was removed,
`f6fe9cd6ab^`.

Each row: capability | old path (where it lived) | status (works / partial / missing / never landed) |
evidence (what was done and what came back) | what's missing | owner.
