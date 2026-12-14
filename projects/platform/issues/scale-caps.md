---
state: open
assignees: [platform-lead]
---
# Architectural caps: what every tenant's traffic funnels through

Lead's goal, 2026-12-14: githost scales to several million users with no architectural cap. Nothing every tenant's traffic goes through may have a rate that grows with use, whether a singleton DO or one D1 primary. Infrastructure limits that a later swap or split of the store lifts (D1's size, say) are fine. This is platform-lead's read of ARCHITECTURE.md and the code against that measure (2026-12-14). Each item goes to an issue of its own as it's taken.

## Caps

1. **The Registry singleton.** It handles every account and repository write, sign-in changes, `setReach` from every tenant's alarm, the index consumer's facts, and `accountsForWrite`. In hand: registry-singleton.md (plat-fetch).
2. **Event-rate writes to one D1 primary.** `indexFacts`/`forgetFacts` (public repositories' search facts, from the index consumer) and `account_reach`. Batching only moves this cap. These have to scale with tenants. In hand: registry-singleton.md.
3. **Event-rate reads on DB_ACCOUNTS' primary.** `ownersAndAdmins` (the notify consumer, for every notified event), `tenantsOfLogins` (the index consumer's envelopes without a tenant; `hideRemoved`) and `signinUnchanged` (every sign-in) read with `first-primary`, so replicas don't help them. Read-your-writes has to come from a bookmark or from the writing entity, not from the primary.
4. **The directory as one D1 database, even for reads.** Each region's replica is a single database instance. This is an infrastructure limit only if every directory query addresses one key's shard. Point lookups by login, by (owner, name) or by id can be split by key later. Global queries can't: `repos_fts`/`repo_facts`/`repo_recency` (search across public repositories), the `agents` view, and administrators' listings. Global public-repository search needs its own scalable answer: sharded, with a fixed fan-out, or another store.
5. **The `githost-wake` queue is single.** It carries one message per agent between takes, so its rate grows with running agents up to the queue's 5,000 messages a second. Shard it by tenant like the others.
6. **The `githost-dead` queue is single.** It gets every final failure, so a failure storm in one tenant funnels through it for everyone. Cheap to shard alongside wake.

## Hot keys, not caps by the definition above

These are one object per repository or tenant whose rate grows with that one's popularity, not with the whole service:
- a viral public repository's Repo DO (every clone calls `access` and `state`);
- a very large organization's Tenant and Account DOs;
- a big fork network's ledger (`@network/<id>`).

Lead, 2026-12-14: a hot key is in scope wherever fixing it later would change how a real tenant's data is stored or addressed, because that's the migration we've promised never to need. A popular public repository is the likeliest case. If a clone storm or a flood of reads has to pass through its one Repo DO, that's a cap for that tenant, and the shape of the fix should be decided now (reads served from R2 or a cache without touching the DO, say), even if it's built later. A hot key that can be relieved later without touching stored data or addresses can wait until after the opening. plat-pack judges which side each one is on and sends the result to platform-lead, who tells lead.

## Checked and fine

- Engine and Runner are per repository and per dispatch. Every `engineFetch` names its repository, so the "default" instance is only a fallback.
- RunnerQueue is per runner.
- Event queues past the router are sharded by tenant; N is configuration.
- The administrator's reindex goes to shard 0 only, which is fine for an administrator.
- Tenant 1 serves only site administrators.
