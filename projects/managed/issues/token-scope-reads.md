---
state: todo
assignees: [managed-lead]
labels: [githost, inventory, security]
---

# A one-repository token can still read three lists beyond its scope

managed's hardening.md: "Not yet filtered: GET /orgs/:org/teams/:t/repos, the notifications list, and /api/events… To follow." A fine-grained token limited to one repository can read what other repositories exist and what happens in them. That's a leak of exactly what fine-grained tokens promise to contain.

Done when: the three reads filter by the token's repositories, with a test each (or the code shows it already does, and the notebook says so).

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
