---
state: todo
assignees: [plat-record]
labels: [githost, inventory]
---

# An account id of 0 stands for "none" in eight places

The gateway treats an id of 0 as absent wherever an account or owner id can be missing: an anonymous subject, an asker not yet known by id, an owner not set. Eight call sites carry the comment "a deferred item: 0 should not mean absent" (apps/gateway/src/api/agents.ts, api.ts, decisions.ts, platform.ts, shapes.ts, v3-invitations.ts, v3-repos.ts, repo.ts). Each place re-decides what 0 means, so a new route that forgets the rule shows a real account's data to an anonymous caller, or none to a real one. Nobody owns cleaning it up.

Done when: a missing id is `null` (or a distinct type) end to end, from storage through the API's shapes, and no code compares an id with 0 to mean absent. A migration is included if stored rows hold 0.

## Notes

- 2026-12-13, githost-product: found in the deferred-work inventory (`git grep "deferred item"` on githost main).
- 2026-12-13, platform-lead: assigned to plat-record.
