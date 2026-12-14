---
state: todo
assignees: [plat-git]
labels: [githost, inventory]
---

# Webhook payloads say every repository's owner is an Organization

`repository.owner.type` is hardcoded to "Organization" in webhook payloads (apps/gateway/src/hooks/store.ts, from platform's events.md handover, item 1). Any integration that branches on owner type, such as a bot that treats personal repositories differently, gets it wrong for every repository a person owns.

Done when: payloads carry the owner's real type (User, Organization, Bot), with a test for each.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, platform-lead: assigned to plat-git.
