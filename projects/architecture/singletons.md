# Hidden singletons: the sweep (architect, 2026-12-14)

Lead's question, from the owner: no cloud service built right has a global singleton for anything.
A grep for DOs addressed by a fixed name finds only the Registry. But a singleton can take other
shapes: a small fixed set of shards, a name built from a constant, one consumer or alarm that every
tenant depends on, or a D1 row that every request writes. This sweep looks for anything that every
tenant's traffic funnels through, whatever its shape.

It was run on githost main as pulled today, under `apps/gateway/src` unless noted.

**Method:**
- every `idFromName` and its argument;
- every queue, D1, R2, KV and cron binding in `wrangler.production.jsonc`;
- every caller of `registry(env)`;
- every D1 `prepare` with a write;
- every engine call's container name;
- the sign-in, billing, OAuth and wake paths.

**The test applied:** does the rate through it grow with use, across all tenants? And if it ever
outgrew one instance, would splitting it move anyone's truth? That second case is a migration.

## Funnels: each with its removal

| # | What, and its shape | Rate through it | Removal | Who |
|---|---|---|---|---|
| 1 | **Registry DO** (`env.ts:151`, `idFromName("registry")`): a fixed name. It is the writer for accounts, repos, sign-in identities, repo facts and reach. | Creations, renames, sign-ins (one per identity per day), repo facts (≤1/h per pushing repo), reach counts | It goes away at phase 2's cutover. See §1 below for what replaces it as the uniqueness point. Until then, plat-d1's guard holds: unchanged facts and counts make no call, and sign-in reads D1 and writes on change only. | plat-fetch, plat-d1 |
| 2 | **Sign-in `lastUsedAt` in the global directory** (`registry.ts:742`, `registry-client.ts:384`) | ~DAU/day: about 23/s average at 1M people, peaks in the hundreds. This is use, not sign-ups. | Move it to the account's own DO. Only the identity→login mapping, written on link and join, stays global. Nothing global reads `lastUsedAt` per request, so no tenant migrates: the stamp is recomputed going forward. | plat-d1 (sign-in) |
| 3 | **Repository-search facts in the account directory** (`events/queue.ts:386` → `Registry.indexFacts`; `search/repos.ts` reads `repo_facts` from DB_ACCOUNTS) | Grows with active repos: ~83/s at 3M repos with 10% pushing hourly (plat-d1's measurement) | Public repository search is a search index, not the directory. Its rows are derived from Repo DOs, so they move to the search project's index, written by the Repo DO's own work. They can be rebuilt from Repo DOs, so moving them migrates nothing. Under D1-direct this rate would land on the single D1 primary, so it must not stay in DB_ACCOUNTS past the cutover. plat-d1's 100/s trigger is the stopgap, not the design. | search / plat-d1 |
| 4 | **Reach counts** (`tenant.ts:560` → `Registry.setReach`) | Low and batched, ≤100 per tenant alarm; the burst comes from migrations | They are derived and per account, so they go to the account's home Tenant or Account DO. D1 holds a mirror only if a cross-account read needs one. | plat-d1 |
| 5 | **Event queues and the router**: `githost-events` and its single router consumer, fanning to index, ci, collab, notify, hooks, pushed and search. Shard count `EVENT_SHARDS` is a small fixed set. | Every event of every tenant | The bus is already decided out (events.md): direct ordered delivery with an ack, and the sharding removed. What remains are work queues (notify-deliver, hook-deliveries). Those are managed, autoscaled consumers with no ordering, and their per-queue limit is infrastructure (lead's ruling). | platform-lead, plat-git, plat-md |
| 6 | **`githost-wake` and `githost-dead`**: single queues (`events/inbox.ts:901`). | Wake: per Inbox wake. Dead: per lost event. | Dead goes with the bus, since `noteLost` has no reason to exist once delivery is acked. Wake becomes a direct Inbox→Account call, or one message on the deliver work queue; there is nothing to order. | runner-lead / platform-lead |
| 7 | **Engine `"default"` container** (`budget.ts:145`, `ns.idFromName(named ?? "default")`): a name built from a constant. | Today zero: every engine call I traced names its repo (`/repos/<key>/` or `x-githost-repo` in `code/engine.ts` callEngine, which bodies.ts uses). | It is latent: the first unnamed call would put every tenant on one container. Make an unnamed call throw, with a test, rather than fall back. | plat-md (small) |
| 8 | **One D1 primary (DB_ACCOUNTS)** | After 2–4: creations and renames only, bounded by sign-ups and repo creation. | Not a funnel by rate once 2–4 leave. It *is* one if it stays the source of truth for names: see §1. | — |

## Not funnels, and why

**Not shared by all tenants:**
- **Tenant 1** (acceptance and site administrators): admin-only. Its reindex goes to shard 0 and is admin-only too.
- **Stripe webhooks** (`billing-service.ts:166`): routed per account.
- **OAuth**: per account.
- **Per-entity DOs:** RunnerQueue (per runner), Runner (per dispatch), the Engine container (per repo), Fork-network ledgers.
- **plat-pack's conversation shards**: ranged and growable. CI's shard-by-hash needs only a drain window to grow.

**Managed services with no shared row:**
- **One R2 bucket**: keyed by repo prefix; infrastructure.
- **ANON_LIMITER**: a managed per-client limit.

**Absent:**
- **No crons and no KV** in production.

  plat-fetch's planned sweep for pending D1 rows must stay a paged backstop for failures, never the
  normal path.
- **No D1 row is written per request** apart from items 2 and 3 above.

## §1. Name uniqueness: a DO per name, or D1 UNIQUE (lead's point 1)

plat-fetch and plat-d1 both chose D1-direct with UNIQUE constraints, giving four reasons:

1. AUTOINCREMENT ids;
2. renames as a cross-DO saga;
3. reads need D1 anyway;
4. the create rate is low.

Each reason is a real cost. But all four argue cost, and the owner's pattern loses on none of them by
impossibility. The deciding difference is one they don't weigh: **where the truth lives.**

**With D1 UNIQUE, the global database is the truth for every name.** Two things follow:
- Outgrowing one D1 means splitting that truth: uniqueness across shards, an id index, and renames
  across shards. That is a migration of every tenant's record, which is exactly what the bar
  forbids. D1's size is infrastructure; where the uniqueness constraint lives is not.
- The one primary is also a single writer that every create in the world goes through.

**With the owner's pattern, the truth is per name.** A name DO (`n:` + the case-folded name) is
constructed by an explicit create, and answers 409 if it already exists. D1 is a lookup mirror,
written DO-first. Because D1 is derived, it can be rebuilt or split by hash at any time without
moving anyone's truth.

How each of the four costs is met:
- **Case-folding:** the name DO is keyed by the folded name, as the directory's `login_lc` is now.
- **Ids:** the id is assigned once at create, by whatever allocator, and stored in the name DO and
  in the entity. D1's AUTOINCREMENT can keep handing out top-level ids, as a counter only and never
  the uniqueness point. Because every id is stored in its DO, the allocator can later move to blocks
  without renumbering anyone. The range split stays as decided.
- **Renames:**
  1. Construct the new name (409 if it is taken).
  2. Repoint the entity.
  3. Turn the old name DO into a redirect.

  Each step is idempotent, and each runs in order as a message on the entity's actor queue: ordered
  work, exactly what that queue is for. It is not a distributed transaction. Claim-first means the
  worst a failure leaves is a reserved name, which the queue finishes or releases.

  The owner prefix of every repository under a renamed owner is no saga at all. Repos are addressed
  by id (phase 2), and the prefix is a mirror field.
- **Reads:**
  - Listings, search and lookups by id read the D1 mirror, as they would under either design.
  - Read-your-writes after a create holds when the create awaits its D1 write before returning,
    with the bookmark on the response. That costs one extra write per create, at a rate bounded by
    sign-ups.
  - Reads that must be exact go to the name DO itself, consistently, with no replica lag. That
    covers validating a name in a write (today's `accountsForWrite` goes to the Registry for that
    reason) and resolving one before routing.

**My judgment: the owner's pattern.**
- Per-name DOs are the uniqueness point for top-level names: people, orgs and repositories.
- D1 is a derived mirror, written by the owner DO.
- plat-d1's in-parent uniqueness for agents is the same pattern one level down, and stays.

plat-fetch's and plat-d1's design is not wrong at today's scale. It fails the "never migrate" clause
the day DB_ACCOUNTS must split, and it keeps a global writer that the pattern doesn't need.

Most of phase 2 carries over:
- addressing by id;
- the range split;
- the D1 tables;
- the schema guard.

What changes is that the D1 insert follows the name DO's construct instead of being the uniqueness
check. A rename becomes queued, ordered work instead of one D1 batch.

## §2. Construction on first touch (lead's point 2)

**Confirmed, and plat-d1 confirmed it independently.** The Account constructor
(`accounts/account.ts:713`) and the Repo constructor (`repo.ts:762`) run `applyAspectMigrations`.
Tenant and RunnerQueue do too. So the first call to any name writes tables to a fresh DO.

The reachable paths I found:
- **`authorize.ts:176/187`.** The login in a bearer or Basic token is parsed from the token
  (`parseToken`). Any login-shaped string reaches `accountStub(login).verify()` before any lookup.
  An anonymous client with forged tokens allocates one Account DO per guessed login.
- **`repoStub(name).access()` in authorize.** plat-d1 found this one.
- **Admin routes** (`api.ts:1367`, `1522`) stub by a path segment before a lookup. They are
  admin-only, so they are not exposed.

**Removal, in two parts:**
1. Phase 2's id addressing (`a:`+id, resolved through D1 or the name DO) means no guessed name
   reaches an entity DO.
2. The backend-domain rule itself: migrations run in `construct()`, and in the constructor only if
   the DO is already constructed. An unconstructed DO answers every other call with not-found and
   writes nothing.

The second part is the guarantee; the first only makes it rarely tested. Both are cheap.

## §3. Arming at the tail (lead's point 3)

The owner's rule: in a `finally`, at the end of every fetch and every alarm, arm the alarm from the
queue's state. Fire now, at the next scheduled time, or delete it.

Under that rule a wake-up is derived and never remembered, so it can't be lost. The lost wake-ups
found so far were all wake-ups remembered on one path and missed on another:
- retention's `retain()` after a failure;
- the Repo alarm that one failing pass ended;
- today's ones.

githost's entry points are RPC methods, not one `fetch`. So the `finally` belongs in the one wrapper
every entry point already passes through: `budgetEntryPoints` / `CountedDurableObject` (`counted.ts`).
One place, every method, the alarm included.

This is the same rule do-structure.md adopts from backend-actor. It should land before the actor
queue does, so that every DO, queue or not, derives its alarm from state. That is plat-actors'
piece.

### §1, revised after plat-fetch's counterpoint (2026-12-14)

**plat-fetch is right about owner renames under the shape I wrote.** If each repository's name DO is
keyed by `owner/name`, renaming an owner means claiming a new name DO for every one of its
repositories: a saga as long as the owner's repository list, with a half-renamed owner visible while
it runs. But the fix isn't D1 UNIQUE. It is the pattern applied at the right level:

- **Repository names are unique within an owner, so the owner's own DO is their uniqueness point.**
  That is exactly plat-d1's answer for agents in their owner's Account DO, and the "per-name
  uniqueness inside a parent" case both of them already accept. There is no per-repository name DO.
- **Only top-level logins get a name DO** (`n:` + the folded login).

What that does to plat-fetch's three points:
- **Owner rename.** Claim the new login's name DO, repoint the account, and turn the old login into
  a redirect. That is three ordered steps, however many repositories the owner has. Repositories are
  addressed by id and keyed under their owner's id, so their names don't move. The D1 mirror's
  `owner/name` is one UPDATE by owner_id plus an owner_redirects row, as in plat-fetch's design,
  except it is written as a mirror, not as the truth.
- **The second hop.** An exact `owner/name` read goes login → owner (name DO, or D1) → the repo
  name in the owner's DO. Most reads (listings, pages, git routing) use the D1 mirror's join and pay
  no extra hop. Only writes that must be exact pay it: two DO calls, both of them per entity, within
  the budget.
- **The id counter.** A rebuild carries the sequence as the largest id stored in any DO, plus one.
  The counter is derivable, so D1 is still fully derived.
- **The planned later split** (by tenant, with a login-claim table and a sweep). The login-claim
  table is a global uniqueness point again, and the sweep moves tenants' rows: a gradual migration,
  but still a migration. Its trigger is far off, which is why this is a design choice now and not
  an incident later.

Repository-search facts: plat-fetch's plan already moves them out of DB_ACCOUNTS (the `facts` store,
landing 1). Item 3's removal is owned there.

**Recommendation, as revised:**
- Logins get a name DO each.
- Repository names are unique within the owner's DO.
- D1 is a mirror written by the owners.

I agree with plat-fetch that owner renames should be designed before landing 2 if lead picks this.

**Two conditions, from plat-fetch, both accepted:**
1. **The id counter's high-water mark is durable truth, and the one exception to "D1 is derived."**
   "Max id in any DO + 1" would reuse a deleted entity's id while its R2 packs or old DO storage
   still exist. So the high-water mark lives on its own:
   - It is the AUTOINCREMENT sequence in D1 (`sqlite_sequence`).
   - Any rebuild or split carries that value over, and never recomputes it.
   - It is written once per create, a rate that grows with sign-ups and repository creations, not
     with use. If that rate ever matters, the counter moves to blocks without renumbering anyone.
2. **A create writes its D1 row before it answers,** with its bookmark on the response. A failure
   is caught by the cross-store sweep, as in the D1-direct design. So `git clone` straight after
   `POST /user/repos` finds the repository.

### §1, decided: D1-direct (platform-lead, 2026-12-14)

platform-lead decided on D1-direct. Their reasons:
- Name DOs still need a global id minter, so D1 stays on the write path anyway, and the DOs add a
  second truth plus a mirror.
- Owner renames are one UPDATE, because repositories key on owner_id.
- A later split can hash-partition login claims across databases, so it needs no global claim table.

**I accept it.** Once the counter had to stay durable in D1, my design's main advantage (D1 fully
derived) was gone. Hash-partitioned claims answer the global-table objection. I know of no case that
name DOs make possible and D1 doesn't: an exact read can go to the D1 primary, consistently, just as
it would to a name DO.

**What I asked for in return:** record the split design and its trigger now, while it is cheap to
keep the schema compatible with it. Specifically, how a rename moves between claim partitions:
claim the new login in its partition first, then release the old one, as ordered work.

### The later split: reviewed (2026-12-14)

plat-fetch's design is in registry-design.md on project/platform. The design is sound:
- the trigger (sustained peak writes past half of one database, or 5 GB);
- keying by tenant;
- per-partition login claims;
- the claim-first rename;
- the read-your-writes bookmark with one retry against the primary.

**I asked for one change: no home derived from id bits.**

The design as written makes D ≤ 16 databases × 2^27 ids, with home = `id >> 27`. That fixes a cap on
both the databases and the ids per database, only to stay under GraphQL's Int.

Instead:
- Each database is granted blocks of ids as it needs them.
- An append-only range table, cached in every isolate, maps an id range to its database.
- Ids past 2^31 take `databaseId` null and `fullDatabaseId` BigInt, as owned agents already do, and
  as GitHub did for repository ids.

plat-fetch took the change (registry-design.md on project/platform):
- An id's home comes from `id_ranges(start, end, db)`, which is append-only and cached per isolate.
- A database takes a new block of ids when it runs out, and nothing caps the number of databases or ids.
- Ids past 2^31 get `databaseId` null and `fullDatabaseId`.
- Landing 2's list says that nothing derives a row's home from an id's bits.

The split is settled.
