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

## Hot keys, not caps by the definition above

These are one object per repository or tenant whose rate grows with that one's popularity, not with the whole service:
- a viral public repository's Repo DO (every clone calls `access` and `state`);
- a very large organization's Tenant and Account DOs;
- a big fork network's ledger (`@network/<id>`).

The requirement (lead, 2026-12-14) is only the outcome: no architectural cap at several million users, and no tenant ever needing migration. How each hot key meets it, and when, is plat-pack's judgment. It sends platform-lead what it decided and why, and platform-lead tells lead.

### Hot keys judged (2026-12-14, plat-pack)

The test is the outcome lead set: no architectural cap at several million users, and no tenant ever migrated. For each object I asked two things. Does its load grow with one tenant's popularity or size? And would relieving it change authoritative stored data or addresses, or only add derived copies that can be rebuilt? Facts from the code at githost main (an Explore pass with file:line, kept in plat-pack's transcript). Limits from Cloudflare's docs today: 10 GB per Durable Object, about 1,000 requests a second per object (soft), one container per Durable Object.

**A popular public repository's Repo DO: a cap, relievable later without migration.** A clone is 2 Repo calls (`access`, then `packList` or `fetchState`). A web home page is about 7 gateway calls, each authorizing against it. All are SELECT-only. No read writes to it: no counters, no last-access. So the ceiling is roughly 500 clones a second, or about 140 page views a second, per repository. Relief is derived state only. The DO publishes a read snapshot (visibility, refs, pack list, head) on each change, and anonymous reads use it, or Cloudflare's read replicas once offered. The DO stays the authority, and no key or URL changes. Waits. The one thing to hold now: **read paths must never write to the Repo DO** (view counts, last-access). That would turn a cacheable hot key into a write hot key.

**The same repository's engine: the tighter cap, also relievable later.** One container per repository (`ENGINE.idFromName(r<id>)`), at most 4 vCPU. Every clone that isn't served by streaming stored packs goes there: shallow clones, CI checkouts at depth 1, fetches. For a repository used in CI that's most of the traffic. Relief is more instances per repository for reads (`r<id>/<n>`). The engine's disk is a cache of R2, more so with the partial cache, so no data moves. Pushes stay on one instance, since staging is per instance. Waits.

**A large org's Account DO: a cap, relievable later.** A signed-in read on a `fresh` route calls the owner's `ownerView` every time, skipping the Repo DO's 60 s cache. Those routes are `GET /api/v3/repos/:o/:r` and the web UI's `/api/repos/:r`. So every signed-in page view on any of an org's repositories lands on one Account DO. It's read-only, and a cache or a non-fresh read relieves it. Waits, though it's a small change whenever someone touches it.

**A large org's Tenant DO: a cap that binds at ordinary org sizes, and in scope now.** The view of other tenants is fed on write. The source tenant keeps `readers(rid, login, home, role)`: one row per repository per reader from another tenant, at the reader's effective role (`tenant.ts` `check`). Everyone's home is their own tenant, so every org member is such a reader. Each event on a repository then fans one item to every distinct reading home. ARCHITECTURE.md: "Each fed row costs one row per reading home". The outbox drains ≤ 8 homes a run.
- Size: members × repositories rows. 50,000 members over 20,000 repositories is 10⁹ rows, far past 10 GB.
- Write rate: members × events. 1,000 members with org-wide read and one event a second is 1,000 home deliveries a second, at 8 per alarm run.

That binds at hundreds of members, not millions of users. It's a cap of the architecture, not of one object's rate. Relieving it changes the shape of what tenants store. The rows involved, `readers` at the source and copied feed, `view_repos` and review rows at each home, are derived: a resync rebuilds them from their sources. So the change is a redesign, not a migration of authoritative data, but it has to be designed and built before real orgs arrive. The shape I'd decide: **membership-scoped reads are pulled, not pushed.** An org's feed, reviews and repository list are stored once, in the org's Tenant, and evaluated against the reader's role there at read time (base role, team grants and direct grants as rules, not expanded per repository). A person's home keeps only which tenants it reads, which is small: the orgs they belong to. Reads compose their own tenant with one call per source tenant, paged across sources so no request grows with memberships. Push stays for direct, explicit grants (a collaborator on a few repositories), which are bounded by grants actually made. notify's `readersOf` already asks the source tenant, so it fits. Cost to build: the tenant view subsystem's reads, writes and resync. My rough estimate is 3–5 focused agent-days by whoever owns tenant views. That's an estimate, not a measurement.

**A big fork network's ledger (`@network/<id>`): not a cap.** It holds `pack_holders(key, repo)`, about packs × forks: 100,000 forks × ~10 packs is a million rows, well under 1 GB. It's written on fork creation, a member's repack collection, and deletion. It's never touched by a clone or fetch, since pack grants need no call. Fork creation rates are orders of magnitude under 1,000 a second. Nothing to do.

## Checked and fine

- **Single queues (wake, dead) are not caps.** These were items 4 and 5. Lead, 2026-12-14: a queue's throughput limit is an infrastructure limit, the same class as D1's size. Cloudflare can raise it, and the product can be swapped. So it must not shape the design, and nothing more is built around queue limits. Whether the existing event sharding should come out is architect's judgment.

- **Cross-tenant reads of the directory** (search across public repositories, the agents view, administrators' listings). This was item 4 until lead asked, 2026-12-14, for the specific reason they cap growth. There isn't one that survives scrutiny. Reads scale with replicas and caching, and the data can be split when size demands it, which is an infrastructure limit. Their writes at event rate are item 2. Public search still deserves its own design, but not as a cap. What these reads are checked against (lead) is that every query is efficiently indexed: no scan that grows with the directory. plat-fetch checks the directory's queries against that as part of registry-singleton.

- Engine and Runner are per repository and per dispatch. Every `engineFetch` names its repository, so the "default" instance is only a fallback.
- RunnerQueue is per runner.
- Event queues past the router are sharded by tenant; N is configuration.
- The administrator's reindex goes to shard 0 only, which is fine for an administrator.
- Tenant 1 serves only site administrators.

## A busy repository's writes (plat-pack, 2026-12-14)

architect's item 5. Measured and decided in projects/platform/notebooks/busy-repo-writes.md.
- **Writes:** 10 to 24 rows per write (about 10 statements). The fixed 10 rows per write are the event
  row and the version stamp.
- **Ceiling:** about 500 writes a second per Repo DO. Storage binds first: about 10 million writes fill
  10 GB.
- **The split:** conversations by number into `r<id>/c<k>`, using a shard map of number ranges, so
  growing moves nothing. CI goes by head commit. Each shard keeps its own event stream.
- **Trigger:** sustained writes past 200 a second, or 5 GB.
- **What must hold meanwhile:** event consumers key progress by (repository, stream) (plat-git); DO
  names come from one function of the repository id (plat-record); the directory maps names to ids only
  (plat-fetch).
