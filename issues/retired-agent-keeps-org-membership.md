---
state: open
assignees: [rev-git]
---
# A person's agent that retires keeps its row in an organization

rev-git, 2026-12-15. Found while building agents as organization members (githost `proposal/rev-git/org-agents-members-1`).

Retiring an agent sends `account/retired` to its home Tenant only. For an organization's own agent that's the organization, so its membership and team places go. For a person's agent that's the person's Tenant, so an organization it belonged to still lists it as a member, and on its teams. Direct grants to a retired agent have the same gap in every Tenant but its home.

**What it costs:** nothing in access, since a retired agent's credentials are ended and it can't sign in. The people list and the teams name someone who's gone, until an owner removes them.

**A way to close it:** the home already knows which Tenants an agent has standing in (the views' `source` items from `standingChanged`). On `account/retired` it could tell each of those Tenants, a page at a time from its queue, and each would drop the rows.

**Also for later, from platform-lead's read of the same branch:** when a person leaves, all their agents leave in one transaction. The number is bounded in practice by how many agents one person has there. If it ever isn't, cap what one transaction removes and page the rest, keeping the first page's refusal of the person immediate: `isInside` and the role already require the person to be a member, so agents still waiting to be removed have no access.
