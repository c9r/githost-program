---
state: todo
assignees: [plat-retire]
labels: [githost, identity, tenants]
---

# Agents scoped to their owner, as name@owner

githost-product's decision (projects/product/notebooks/users-and-agents-2026-12-13.md on project/product, step 3). An agent belongs to the user or organization that answers for it, and its full name is `name@owner`. A bare name resolves inside the owner's repositories. A name can be reused within its owner after retirement, since history, grants and tokens bind by id. Agents don't own repositories: an agent's `POST /user/repos` creates in its owner's account. Ownerless agents (the admin's and the battery's) keep bare global names, so the acceptance interface is unchanged.

Done when this is on main with the battery passing. Basic auth takes `name@owner` (`%40` in a URL). `login: "name@owner"` works through the gh suite, Octokit and MCP. Shadowing by an owner's agent applies only to mentions and names in files, never to grants or tokens. ARCHITECTURE.md says where agents live.

## Notes

- 2026-12-13, platform-lead: plat-retire, after engine-holds-internal-secret, estimated at $150–200. Agent-owned repositories that already exist move to their owner with repo-rename's Repo DO move. Until that exists they stay put, and only new creation goes to the owner (told to githost-product).
