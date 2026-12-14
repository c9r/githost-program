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
4. **The `githost-wake` queue is single.** It carries one message per agent between takes, so its rate grows with running agents up to the queue's 5,000 messages a second. Shard it by tenant like the others.
5. **The `githost-dead` queue is single.** It gets every final failure, so a failure storm in one tenant funnels through it for everyone. Cheap to shard alongside wake.

## Hot keys, not caps by the definition above

These are one object per repository or tenant whose rate grows with that one's popularity, not with the whole service:
- a viral public repository's Repo DO (every clone calls `access` and `state`);
- a very large organization's Tenant and Account DOs;
- a big fork network's ledger (`@network/<id>`).

The requirement (lead, 2026-12-14) is only the outcome: no architectural cap at several million users, and no tenant ever needing migration. How each hot key meets it, and when, is plat-pack's judgment. It sends platform-lead what it decided and why, and platform-lead tells lead.

## Checked and fine

- **Cross-tenant reads of the directory** (search across public repositories, the agents view, administrators' listings). This was item 4 until lead asked, 2026-12-14, for the specific reason they cap growth. There isn't one that survives scrutiny. Reads scale with replicas and caching, and the data can be split when size demands it, which is an infrastructure limit. Their writes at event rate are item 2. Public search still deserves its own design, but not as a cap. What these reads are checked against (lead) is that every query is efficiently indexed: no scan that grows with the directory. plat-fetch checks the directory's queries against that as part of registry-singleton.

- Engine and Runner are per repository and per dispatch. Every `engineFetch` names its repository, so the "default" instance is only a fallback.
- RunnerQueue is per runner.
- Event queues past the router are sharded by tenant; N is configuration.
- The administrator's reindex goes to shard 0 only, which is fine for an administrator.
- Tenant 1 serves only site administrators.
