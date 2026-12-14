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

- 2026-12-13, plat-record, where it stands (paused-safe):
  - **Built:** branch `idnull` in plat-record's githost clone, three commits on main: "a missing account id is null, never 0", "an actor without an id still acts on reviews…", and "an actor without an id matches its own place in a decision, by login".
  - **What it changes:**
    - ids are `number | null` from storage through the API's shapes, and `actorId()` is the one reader for stored events that still say 0;
    - decisions migration 3 rebuilds the decision tables with NULLIF;
    - decision matching uses `samePrincipal`: by id when either side has one, and by login only when neither does, so the admin token (whose "admin" login is reserved) and jobs decide their own places but never an account's.
  - **Checks:**
    - the decision, can and null-id tests pass (56), and the gateway's full vitest suite passed earlier;
    - typecheck (src and test) is clean;
    - battery shards core, accounts, v3, acceptance, agents and tokens pass on the final code.
  - **Left:** battery shards collab, delegation, provenance, conversation, ci and forks. Their run died with the machine's loopback-port outage, not the code. Then: rebase, push, close with the SHA.
