# The directory without the Registry: design

plat-fetch, 2026-12-14. For issues/registry-singleton.md (caps 1–3 of issues/scale-caps.md).
Readers before building: plat-retire (scoped agents phase 2, the cutover) and plat-d1 (D1).
Paths are githost's `apps/gateway/src` unless they say otherwise.

## Where it stands

The Registry (`registry.ts`, `idFromName("registry")`) is the directory's source of truth. Its
SQLite holds every account and repository row, the ids (SQLite `AUTOINCREMENT`), tenants,
sign-in identities and settings, public repositories' facts, and account reach. Triggers queue
each changed row in an outbox, and every write drains that outbox to D1 (`DB_ACCOUNTS`) before it
returns, so D1 is a complete mirror. Request paths read D1. The writes all go through the one DO:

| What | Caller | Rate |
|---|---|---|
| `indexFacts` | the index consumer, every batch with state changes (`events/queue.ts`) | event rate: **cap** |
| `setReach`, `forgetFacts` | every Tenant DO's alarm | grows with tenants: **cap** |
| `createAccountWithOwner`, `createRepo`, `deleteRepo` | create and delete routes, `/acceptance/*` | low, but one slow alarm stalls every tenant's creates |
| `setRevoked`, `setCreator`, `setRetired` | token, agent, adopt and retire routes; the Account DO's cascade and retire alarms | low |
| `signin*`, `setInstanceName`, `setSigninPolicy` | sign-in and admin routes | sign-in rate |
| `accountsForWrite` (a read on the source) | grant, membership and owner checks | low |

Three event-rate reads use D1's primary (`first-primary`): `ownersAndAdmins` in the notify consumer,
`tenantsOfLogins` in the index consumer, and `signinUnchanged` on every sign-in (**cap 3**).

## The design

**D1 is the directory's source of truth, and each write is one D1 statement or one D1 batch,
made by whoever makes the change today.** D1's `UNIQUE` constraints decide uniqueness. There is
no Registry, no claim DO, no outbox, no mirror and no allocator. D1 runs every batch as one
transaction (it's SQLite), and a constraint violation fails the whole batch, so a caller that
loses a race gets its conflict as an error and answers it as it does today (409 or 422).

### Names and ids

- `accounts(id INTEGER PRIMARY KEY AUTOINCREMENT, login_lc TEXT UNIQUE, …)` and
  `repos(id INTEGER PRIMARY KEY AUTOINCREMENT, full_name_lc TEXT UNIQUE, handle TEXT UNIQUE, …)`,
  as the Registry's tables are now. D1's copies today have plain `INTEGER PRIMARY KEY`, so a
  migration rebuilds them with `AUTOINCREMENT` (below).
- **An id comes from the insert:** `INSERT … RETURNING id`. `AUTOINCREMENT` never hands out an id
  again, even after its row is deleted (`sqlite_sequence`). Ids stay plain numbers, unique forever,
  which is what phase 2's `"a:"+id` Account DOs and `gh<k>_<secret>.<id>` tokens need. Tenants
  keep being their root account's id, so there's no counter for them either.
- **Uniqueness:** case-insensitive logins through `login_lc UNIQUE`, owned agents (`owner/name`)
  included. Repositories through `full_name_lc UNIQUE` and `handle UNIQUE`, as now. Two
  concurrent creates of one name: one insert wins, and the other gets `SQLITE_CONSTRAINT`.
- Renames and transfers don't exist yet (PATCH says "rename not supported"). When they come,
  each is one `UPDATE` of one row, settled by the same `UNIQUE` constraints. A rename that also
  keeps a redirect is a two-statement batch, still one transaction. Neither needs a writer.
- `RESERVED` names and the login rules stay in code (`accounts/names.ts`), checked before the
  insert as now.

### Each write, and who makes it

| Today | After |
|---|---|
| `createAccountWithOwner` | One batch from the route, reaching D1 through `accounts/create.ts`: insert the account (`RETURNING id`), its `account_tenants` row, and for a root account its `tenants` row (id = its own). A Bot's tenant is its owner's, read in the same batch with `INSERT … SELECT`. Then the Account DO is set up as now. |
| `createRepo` | One batch: `INSERT INTO repos … SELECT … WHERE (SELECT count(*) FROM repos WHERE owner_lc = ?) < ?` for the plan limit. That's a single statement, so two concurrent creates can't both pass the count. Then `repo_vis` and `repo_tenants`. The grantees and the owner are read in the batch's first statement. Then `initRepo` as now. |
| `deleteRepo` | One batch deleting the repository's rows, after the Repo DO's delete, as now. |
| `setRevoked`, `setCreator`, `setRetired` | One `UPDATE` by id, from the route or the Account DO that decides it. |
| `signin*` | Each is one batch from the sign-in flow. `SignInIdentity`'s primary key `(provider, issuer, subject)` decides a concurrent link. `signinJoin` creates the account and links the identity in one batch. |
| `setInstanceName`, `setSigninPolicy`, invites | Administrators only: one statement each. |
| `accountsForWrite` | A `first-primary` read of the logins it checks. It's on request paths at the rate of grants and memberships, not events. |
| `setReach` | Each Tenant DO's alarm writes its accounts' reach with one `INSERT … ON CONFLICT DO UPDATE` statement, with a `changed` guard so unchanged reach writes nothing. See "The cost", below. |
| `forgetFacts` | Gone with the Registry's facts (next section). |

**The row is written first and the DO set up second, as now.** If the second step fails, the row
stands without its DO, exactly as a Registry create followed by a failed `initRepo` leaves it
today. The Repo and Account DOs already set themselves up from the creating call, and a retry of the
create gets the name's conflict. Recovery is the same as now: the route answers 500, and the
row's owner deletes it or an administrator does. This design doesn't make that window worse, and
fixing it is a separate concern: a `pending` state on the row that the DO's setup clears, plus a
sweep. I'd leave it out unless review wants it now.

### Facts: off the shared database, sharded with the events

Public repositories' facts are `name`, `description`, `default_branch`, `pushed_at` and visibility.
They feed `/search/repositories` (`repos_fts`) and the administrators' recency walk
(`repo_recency`). They change with pushes, so their writes run at event rate.

- **The source of truth is the Tenant DO,** which already applies every state change in its
  `ingest` before the index consumer would send facts on. Nothing new is stored there.
- **The searchable copy goes in N fact stores, one D1 database per event shard,** bound as
  `DB_FACTS` (shard 0) and `DB_FACTS_i`, beside the event shards' queues (`events/shards.ts`
  `shardQueue` and `SHARDED`, and `render.ts`). Shard i's index consumer writes its own store, in
  the batch it already handles (1 subrequest, as `indexFacts` is now). A store's write rate is its
  shard's, so the facts scale with N, as the queues do.
- **Their shape is fixed now, because it's stored data.** Each store holds
  `repo_facts(id INTEGER PRIMARY KEY, tenant INTEGER, owner_lc TEXT, name TEXT, full_name TEXT,
  description TEXT, default_branch TEXT, pushed_at INTEGER, state_v INTEGER, vis_seq INTEGER,
  public INTEGER)`, plus its own `repos_fts` (FTS5) and `repo_recency`, maintained by triggers as
  D1's are now. The key is the repository id. A row is the latest of each repository's facts by
  `state_v` and `vis_seq`, so a late or repeated batch can't move it back.
- **Every store is derived, so a wrong guess costs a rebuild, not a migration.** A store can be
  rebuilt from the Tenant DOs (each has every repository's state) by the backfill the Tenant
  already runs for its descriptions (`tenant.ts`), sent through the index queue. Changing N
  moves tenants between shards. Facts stay in their old store until a rebuild, and a
  tenant-keyed delete on the old store clears them.
- **Searching them all is global public search's issue (to be split out).** It's a fixed fan-out
  over N stores, or one aggregator. Until that lands, `/search/repositories` reads shard 0's
  store, and with one shard that's everything. While N = 1, the gate and every instance today
  behave exactly as they do now. With N > 1, repository search covers shard 0 until the global
  search issue lands, and its answer says `incomplete_results: true`.
- `setReach` stays in the directory: it's one row per account, written by its tenant at alarm
  rate. The administrators' agents view reads it as now.

### Event-rate reads off the primary

- **`ownersAndAdmins` (notify):** read from the replica (`first-unconstrained`). A login it
  doesn't find may only be too new for the replica, so the event is retried once after the
  replica's lag (the existing catch-up delay), and the second miss means it doesn't exist.
  Owners, admins and tenants of existing accounts don't change in ways a few seconds' lag can
  get wrong. The site-admin bit can, but it's checked again where it grants anything (on the
  request), and notifying an administrator a few seconds late is harmless.
- **`tenantsOfLogins` (index):** only envelopes from DOs older than tenants lack one. Phase 2's
  cutover re-creates every DO with its tenant, so the lookup is deleted then. Until then it reads
  the replica, and a miss retries as above.
- **`signinUnchanged`:** read from the replica. A miss or a change goes to the write path, as it
  goes to the Registry now, and that path reads the primary because it writes anyway. Only first
  sign-ins and changed identities reach the primary, and both are keyed writes.

### The cost in subrequests

Every Registry call is one subrequest today. Each becomes one D1 call: a batch is one subrequest,
whatever it holds. Creates also lose the Registry's own D1 flush, which counted against the
Registry's budget rather than the route's. So no route gets more expensive, and
`tests/api/budget.ts` changes only its comments and its `x-githost-registry` checks. The Registry
DO's ceiling (32) goes. The index consumer's `indexFacts` becomes its shard's D1 batch: the same
count. `setReach` becomes the Tenant alarm's own D1 statement in place of a Registry call: the same
count.

### Every directory query indexed

I ran EXPLAIN QUERY PLAN over every SQL literal in `apps/gateway/src` that names a D1 table,
against D1's migrations (node:sqlite, 2026-12-14; the script is in this notebook's history if
anyone wants it).
- **Already held to their plans:** every D1 query in the request and consumer paths searches by an
  index or a primary key. `test/d1-plans.test.ts` already pins most of them.
- **Scans that stay:** `SELECT key, value FROM SignInSetting` scans a table of a few fixed keys.
  The recursive creator chains (`accountsWithChain`, the retired-heirs walk) scan only their own
  CTE, bounded by depth.
- **A scan the move would bring in, fixed by the design:** the plan-limit count. The Registry
  counts `repos WHERE owner = ?` with a scan of its own table. In D1 the conditional insert
  counts by `owner_lc`, which `repos_owner_lc` indexes, so the count costs the owner's own
  repositories, at most its plan's limit.
- **New queries:** each new statement (the creates' conditional inserts, the reach upsert, the fact
  stores' writes and reads) joins `test/d1-plans.test.ts` with the plan it must keep.

## Moving an instance: one cutover

The Registry's SQLite and D1 already hold the same rows (the mirror). The move:

1. Drain the mirror: the Registry's `sync`, as `/-/setup/migrate` does.
2. D1 migration: rebuild `accounts` and `repos` with `AUTOINCREMENT` (create, copy, drop,
   rename), then set `sqlite_sequence` for each to **the Registry's own sequence value**, not
   `max(id)`. Ids of deleted repositories are above every live row's, and must stay unused.
3. Create `DB_FACTS` and copy `repo_facts` over once (or rebuild through the backfill), then
   drop the facts tables from `DB_ACCOUNTS`.
4. Deploy the code that writes D1. The Registry class stays one release as a stub for
   Cloudflare's class migration, then goes.

**The dogfood moves once.** Phase 2's cutover (plat-retire's runbook) exports, then re-imports into
a fresh instance under the existing ids. If this lands before phase 2's piece 4, the fresh
instance is already D1-first, so the runbook's import writes D1 with explicit ids. Its check
`seq >= max(id)` becomes `seq >=` the exported sequence, which takes in deleted repositories'
ids. Steps 1–3 are then the import itself, and the dogfood moves only at the cutover. If this
lands after piece 4, the same steps run as an upgrade migration (tested by `tests/upgrade`) on
the cut-over instance. That's a second move of its directory, so I'll land this first.
Self-hosted instances that never cut over get steps 1–4 as their upgrade.

## What doesn't need a dedicated writer, and why

- **Concurrent creates of one name:** one `INSERT` per name, decided by `UNIQUE`.
- **Plan limits under concurrent creates:** a conditional `INSERT … SELECT … WHERE count < limit`,
  a single statement.
- **A join (account plus identity):** one batch, one transaction.
- **A future rename with a redirect:** two rows in one batch.
- **Ids:** `AUTOINCREMENT` in the same insert.
- **Facts at event rate:** not contention but volume, carried by N stores and not by a writer.

The one invariant that spans stores is a D1 row and the DO it names, at create. The DO is set up
from the creating call, after the row. That is today's order and today's window, unchanged.

## Landings

1. **Facts move to `DB_FACTS`:** the index consumer writes its shard's store, the Tenant's
   `setReach` writes D1 directly, and `forgetFacts` goes. This removes caps 1 and 2 from the
   event path.
2. **Account and repository creates and deletes go to D1:** `AUTOINCREMENT` rebuild, conditional
   inserts, tests of concurrent creates (two creates of one login at once, of one repository, and
   one at the plan limit), and the upgrade path.
3. **Sign-in, revocation, retirement, creator and `accountsForWrite` go to D1.** The Registry
   becomes a stub, and ARCHITECTURE's directory and Load sections and the audits change.
4. **The event-rate primary reads go:** the replica, with a retry on a miss.

Each landing runs its gates, the battery included. The acceptance endpoints keep their shapes:
they call `createAccount` and `createRepo`, which change underneath them.

## Questions for the readers

- **plat-retire:**
  - Does phase 2's import write D1 directly, with explicit ids, if landing 2 is in first?
  - Is the exported sequence (not `max(id)`) what your check compares against?
  - Anything in piece 4 that reads the Registry DO by name?
- **plat-d1:**
  - Can the `AUTOINCREMENT` table rebuild in D1 (create, copy, drop, rename) run inside one
    migration with the FTS and recency triggers and the `agents` view recreated?
  - Do D1's sessions with `first-unconstrained` give the replica reads assumed above, locally
    and in production?
