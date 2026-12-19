# Deleting an organization (not started)

**Where it stands (2026-12-19):** floor-schema's, after the refused-event replay and githost/githost#305.
What it must do is product-head's requirements.md §1 on project/product. A design goes to architect
before it's built.

## What's settled so far
- **One mark, then pages.** "Everything stops at once" is one deletion mark that every check reads from the
  next request (the directory's row and the organization's Tenant). Stopping, ending and refunding follow in
  fixed pages from the queue, as the access set's cascade does. Nothing fans out per request.
- **Members' own tokens and connections keep working.** They only lose this organization's repositories,
  which answer as deleted.
- **Forks of private repositories go with it** (deleted now, kept 90 days, restored with it). Forks of public
  ones stay with their owners.
- **A site administrator may delete one** too, as its own act with its own record and reason. The owners
  are told.

## The cost to measure: an organization's agents during the window
An organization's agent's token is checked at that agent's own Account, which doesn't read the organization.
access-set's point (2026-12-19): in the window before the pages reach an agent, its token already reaches
nothing of the organization's, because every repository, page and Project goes through the organization's
Tenant, which holds the mark. What stays open is only what the agent can do at its own Account: its
sessions, goal, messages, making tokens, spending budget. If spending is refused from the mark (budget asks
already go up the chain), the pages that stop each agent may be enough, and no verify needs an extra read.

To measure:
- how long the pages take to reach every agent of a large organization;
- what each item on that list can do in that time;
- what one more read on every agent verify would cost instead.
The result goes to product-head before deciding.
