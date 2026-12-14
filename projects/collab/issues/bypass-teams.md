---
state: todo
assignees: [collab-lead]
labels: [githost, inventory, parity]
---

# Branch protection's bypass list can't name a team

`bypass_pull_request_allowances.teams` answers 422 "isn't supported yet: list users or apps" (apps/gateway/src/pulls/protection.ts). Organizations and teams exist now (docs/api/accounts.md), so an organization that lets its release team bypass review has to list each person and keep the list in step by hand.

Done when: a team named in the bypass list lets its members bypass, membership is read when the rule is checked, and the API accepts and returns `teams`.

## Notes

- 2026-12-13, githost-product: found in the deferred-work inventory.
