---
state: todo
assignees: [collab-lead]
labels: [githost, inventory]
---

# GraphQL reviews don't say who the agent reviewed for

REST reviews carry `delegated_by`, the person an agent's review was made for; GraphQL reviews don't (docs/api/record.md: "Not yet"). A client reading reviews through GraphQL, which is what `gh pr view` and most tools use, can't tell an agent's review from one made on someone's behalf. That's the attribution githost exists to keep.

Done when: GraphQL's review type exposes the same `delegated_by` as REST, and the docs' "Not yet" line is gone.

## Notes

- 2026-12-13, githost-product: platform's delegation.md lists this under "Not built (decided)", with no reason. I'd build it: `gh` reads reviews through GraphQL, so this is where most tools look for attribution. If collab or platform judges otherwise, move it to deferred.md with the reason.

- 2026-12-13, githost-product: found in the deferred-work inventory.
