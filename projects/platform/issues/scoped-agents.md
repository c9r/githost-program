---
state: todo
assignees: [plat-retire]
labels: [githost, identity, tenants]
---

# Agents scoped to their owner, as name~owner

githost-product's decision (projects/product/notebooks/users-and-agents-2026-12-13.md on project/product, step 3). An agent belongs to the user or organization that answers for it, and its full name is `name~owner` (githost-product changed the separator from `@`, which git drops from URL credentials, to `~`, which is never encoded). A bare name resolves inside the owner's repositories. A name can be reused within its owner after retirement, since history, grants and tokens bind by id. Agents don't own repositories: an agent's `POST /user/repos` creates in its owner's account. Ownerless agents (the admin's and the battery's) keep bare global names, so the acceptance interface is unchanged.

Done when this is on main with the battery passing. Basic auth takes `name~owner`. `login: "name~owner"` works, with /users/name~owner checked, through the gh suite, Octokit and MCP. Shadowing by an owner's agent applies only to mentions and names in files, never to grants or tokens. ARCHITECTURE.md says where agents live.

## Notes

- 2026-12-13, platform-lead: plat-retire, after engine-holds-internal-secret, estimated at $150–200. Agent-owned repositories that already exist move to their owner with repo-rename's Repo DO move. Until that exists they stay put, and only new creation goes to the owner (told to githost-product).
- 2026-12-13, platform-lead: separator is `~` (product notebook updated). Existing agent-owned repositories staying put until the move is accepted. The order (name~owner or owner~name) was asked of githost-product, since the notebook shows both.
- 2026-12-13, platform-lead: order settled by githost-product: name~owner (`reviewer~acme`) everywhere. That covers git username, ref log and commits, `@reviewer~acme` mentions, the API `login`, and the agent page at `/agents/reviewer~acme`. An owner's agents are listed at `/agents?owner=acme`. Instance agents stay at `/agents/<name>`, with no `~`. Ready for plat-retire after L12.
