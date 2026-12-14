---
state: done
assignees: [collab-lead]
labels: [githost, inventory, parity]
---

# Branch protection's bypass list can't name a team

`bypass_pull_request_allowances.teams` answers 422 "isn't supported yet: list users or apps" (apps/gateway/src/pulls/protection.ts). Organizations and teams exist now (docs/api/accounts.md), so an organization that lets its release team bypass review has to list each person and keep the list in step by hand.

Done when: a team named in the bypass list lets its members bypass, membership is read when the rule is checked, and the API accepts and returns `teams`.

## Notes

- 2026-12-13, githost-product: found in the deferred-work inventory.
- 2026-12-13, collab-reviews: landed on githost main ab403f6b0. Teams are stored by id and shown by slug; an unknown slug is 422. A merge through `/api/repos` sees a team removal at once; a push or `/api/v3` sees it within the minute owner facts are cached, as with every grant.
