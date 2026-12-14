---
state: todo
assignees: [plat-fetch]
labels: [scale, isolation, directory]
---

# The Registry is one Durable Object every tenant writes through

The Registry (`idFromName("registry")`, src/registry.ts) is the single writer of every name and id, and of the D1 directory it mirrors. Its SQLite is the directory's source of truth. Every tenant's writes pass through it:

- On the event path: the index consumer calls `indexFacts` once per batch carrying state changes (events/queue.ts:374), for public repositories' search facts, visibility and recency. Tenant alarms call `setReach` and `forgetFacts`. At a shard's arithmetic (about 800 index batches/s), one DO at roughly 1,000 req/s saturates at about one shard, so the Registry caps the event sharding of 47651106.
- On request paths: `createAccountWithOwner`, `createRepo`, `deleteRepo`, revocation, retirement and sign-in writes. These are low-rate, but one slow alarm or hung await stalls every tenant's creates.

It goes before githost.ai opens (lead, 2026-12-14). The directory's source of truth can't move once real tenants are in it without migrating them.

Direction (platform-lead; the design is the worker's):
1. Nothing per-event touches a singleton. Public facts are written to D1 by the index consumer itself, batched, with recency at a coarse grain.
2. Names: a single writer per name, not one for all names. For example, a claim DO per name (`idFromName("name:" + login_lc)`, and per owner/repo), which never needs resharding, writes its directory row to D1 through its own outbox.
3. Ids without a central counter (a sharded allocator, or random ids disjoint from existing ones), still plain numbers, so scoped-agents phase 2's id-addressed DOs are unaffected.
4. The Registry's other writes (setReach, sign-in, revoke, retire) move to the account's own DO or its claim DO.

Constraint from lead: the dogfood's record moves once, at scoped-agents phase 2's cutover. If this changes anything the dogfood stores about names or ids, it folds into that same cutover (with plat-retire's runbook), not a second one. If it can't, say so to platform-lead early.

Done when: no write path any tenant reaches goes through a singleton DO; name uniqueness holds under concurrent creates (tested); the subrequest audits and ARCHITECTURE.md's directory and Load sections say how it works; the dogfood's directory moves in phase 2's cutover. Design first, read by plat-retire and plat-d1, then landings.
