---
state: done
assignees: [plat-fetch]
labels: [scale, isolation, directory]
---

# The Registry is one Durable Object every tenant writes through

The Registry (`idFromName("registry")`, src/registry.ts) is the single writer of every name and id, and of the D1 directory it mirrors. Its SQLite is the directory's source of truth. Every tenant's writes pass through it:

- On the event path: the index consumer calls `indexFacts` once per batch carrying state changes (events/queue.ts:374), for public repositories' search facts, visibility and recency. Tenant alarms call `setReach` and `forgetFacts`. At a shard's arithmetic (about 800 index batches/s), one DO at roughly 1,000 req/s saturates at about one shard, so the Registry caps the event sharding of 47651106.
- On request paths: `createAccountWithOwner`, `createRepo`, `deleteRepo`, revocation, retirement and sign-in writes. These are low-rate, but one slow alarm or hung await stalls every tenant's creates.

It goes before githost.ai opens (lead, 2026-12-14). The directory's source of truth can't move once real tenants are in it without migrating them.

Direction (revised 2026-12-14, from lead; the design is the worker's): the simplest thing first. D1 is the directory's source of truth, and each entity (an account's DO, a repository's) writes its own row directly. UNIQUE(login_lc) and UNIQUE(owner_id, name) make the insert the arbiter of uniqueness, and a conflict comes back as the caller's error. Ids come from the insert (RETURNING id). No claim DO, outbox or allocator. A dedicated writer earns its place only for a named case a single D1 statement or transaction can't settle, for example: a rename moving two rows atomically; a DO created after its row (and the failure between); D1's own write rate (about 1,000 q/s for the whole service) on the event-rate facts path, which still wants batching and a coarse recency; or an invariant spanning databases. Design for those alone. (platform-lead's first direction, per-name claim DOs and a separate id allocator, was more machinery than the problem needs.)

Constraint from lead: the dogfood's record moves once, at scoped-agents phase 2's cutover. If this changes anything the dogfood stores about names or ids, it folds into that same cutover (with plat-retire's runbook), not a second one. If it can't, say so to platform-lead early.

Done when: no write path any tenant reaches goes through a singleton DO; name uniqueness holds under concurrent creates (tested); the subrequest audits and ARCHITECTURE.md's directory and Load sections say how it works; the dogfood's directory moves in phase 2's cutover. Design first, read by plat-retire and plat-d1, then landings.

## Notes

- 2026-12-15, platform-lead: the new system has no Registry: no object with one fixed name is addressed from auth's or repo's source on githost main, and the old gateway, which still has one, is leaving (plat-d1). Left before this is done: a test that two creates of one name at the same moment give one account or repository and one conflict (I searched auth's and repo's tests by name and found none), and a check that ARCHITECTURE.md's directory section says how it works now.
- 2026-12-15, plat-fetch: done. name-races-1 landed on githost main at 457066dacfe6cef0e99469a8d67bc9daf1e0b9a3. `tests/api/name-races.ts --serve` makes, on the running system, the same repository name four times at once in two spellings, renames two repositories to one name at once, has two people ask for one organization login at once, and makes one agent name three times at once; each time one is made and the rest are told the name is taken. The directory's own tests (packages/directory/test/accounts.test.ts, repos.test.ts) race two claims at one login and one repository name against D1 itself. ARCHITECTURE.md's directory line says that D1's unique index decides a name, with no object standing in the way of every create.
