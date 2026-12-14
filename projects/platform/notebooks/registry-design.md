# The directory without the Registry: design

plat-fetch, 2026-12-14. For issues/registry-singleton.md (caps 1–3 of issues/scale-caps.md).
Readers before building: plat-retire (scoped agents phase 2, the cutover) and plat-d1 (D1).
Paths are githost's `apps/gateway/src` unless they say otherwise.

**Decided (platform-lead, 2026-12-14): D1-direct,** over per-name DOs with D1 as a mirror
(architect's projects/architecture/singletons.md §1 on project/architecture, which records the
comparison). Landing 2 goes ahead with the conditional-insert correction and the schema guard.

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

_Binding names follow backend's convention as plat-md applies it (2026-12-14): `accounts` for
today's `DB_ACCOUNTS` once that lands, `facts` for the fact store, `facts_<i>` for any further
ones._

## The design

**D1 is the directory's source of truth, and each write is one D1 statement or one D1 batch,
made by whoever makes the change today.** **Batch means `batch()` of `Query<T>` pieces** (the owner's backend-d1, via lead): the
existing read layer's `d1.ts` builds `Query<T>` and batches, and every write moving off the
Registry is built the same way, as query-returning functions composed into one `d1.batch(...)`:
one round trip, one subrequest, one transaction. Never sequential `run()`s and never
`Promise.all` over statements, which are N subrequests and can commit partway. A lint-level test
(`test/d1-writes.test.ts`) refuses `.run(` and `Promise.all` over `prepare(` in the directory's
write module. **The pieces don't know how they run** (lead, for later): a `Query<T>` is plain
`{sql, params}`, and `batch()` takes an executor context rather than a `D1Database` binding, so a
D1 REST executor (per-Domain databases, reached by API rather than binding) can slot in behind
the same `batch()` if githost ever needs one. Nothing in the write module touches the binding
directly. D1's `UNIQUE` constraints decide uniqueness. There is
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
- **Uniqueness:** case-insensitive logins through `login_lc UNIQUE`, for people, organizations
  and instance agents. Owned agents leave D1 (next section). Repositories through `full_name_lc UNIQUE` and `handle UNIQUE`, as now. Two
  concurrent creates of one name: one insert wins, and the other gets `SQLITE_CONSTRAINT`.
- **Only the specific `UNIQUE` maps to a name conflict** (architect): a create answers 409 or 422
  when the error is `SQLITE_CONSTRAINT` on `login_lc`, `full_name_lc` or `handle`, the constraint
  it names. Any other insert error, other constraints included, stays a failure (500), so a
  broken schema or a foreign-key bug never reads as "name taken".
- **Renames and redirects (plat-record's four needs, 2026-12-14).** Renames don't exist yet
  (PATCH says "rename not supported"); this is the schema they land on, so plat-record's work
  doesn't need another migration of the directory:
  1. *Name → id of a live repository:* `repos(owner_id, name_lc)` behind `full_name_lc UNIQUE`,
     a primary-key-speed lookup; deleting rows go to `state = 'deleting'` and are filtered out.
  2. *Renames with redirects:* `repo_redirects(full_name_lc TEXT PRIMARY KEY, repo_id INTEGER
     NOT NULL, at INTEGER NOT NULL)`, indexed by `repo_id`. A rename is one batch: insert the old
     name's redirect, then `UPDATE repos SET name = ?, full_name_lc = ? WHERE id = ? AND
     full_name_lc = ?` (the conditional re-checks the name it was read with). A lookup that
     misses `repos` reads `repo_redirects` once, so a miss costs one more indexed read in the
     same statement (`… UNION ALL SELECT repo_id FROM repo_redirects WHERE full_name_lc = ?`).
     **A create at a redirected name ends the redirect:** the create's batch first deletes
     `repo_redirects WHERE full_name_lc = ?`, then inserts; both in one transaction, so no
     lookup ever sees both the redirect and the new repository.
  3. *Owner renames as one statement:* `repos` stores the owner by **id** (`owner_id`), and
     `full_name_lc` is the one column that carries the owner's login. An owner rename is one
     batch: `UPDATE accounts SET login…`, then `UPDATE repos SET full_name_lc = ? || '/' ||
     name_lc WHERE owner_id = ?` (index `repos_owner_id`), plus one `repo_redirects` row for the
     **owner's old prefix** (`owner_redirects(login_lc PRIMARY KEY, account_id)`), not one per
     repository, so the statement count doesn't grow with the owner's repositories. Its row
     writes do: that update touches each of the owner's repositories, at most its plan's limit,
     inside one statement. A lookup miss tries `owner_redirects` for the owner part.
  The lookup for an old name is one statement (plat-record): `repos` misses, then
     `repo_redirects`, then `owner_redirects` joined to `repos` on `(owner_id, name_lc)`, which
     is a `UNIQUE` index (`repos_owner_name`), so every step is indexed.
     **A login generation:** `accounts.login_v INTEGER NOT NULL DEFAULT 0`, bumped by the owner
     rename's own `UPDATE accounts SET login_lc = ?, login_v = login_v + 1`. The lookup returns
     the owner's `login_v` with the id, in the same statement, so a cache keyed by full name can
     check `(owner_id, login_v, name_lc)`. That closes the case where an owner renames and
     another account takes the old login and creates the same repository name.
  4. *Uniqueness among live repositories:* `full_name_lc UNIQUE` and `handle UNIQUE`, as now;
     a redirect row never blocks a create (2).
  Each is one D1 statement or batch, settled by the `UNIQUE` constraints, with no writer.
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
| `setReach` | It moves with the facts: each Tenant DO's alarm writes its accounts' reach to its tenant's fact store (`account_reach`, keyed by account id), in one statement. The facts section below has the details. |
| `forgetFacts` | Gone with the Registry's facts (next section). |

**The row is written first and the DO set up second, as now.** If the second step fails, the row
stands without its DO, exactly as a Registry create followed by a failed `initRepo` leaves it
today. The Repo and Account DOs already set themselves up from the creating call, and a retry of the
create gets the name's conflict. Recovery is the same as now: the route answers 500, and the
row's owner deletes it or an administrator does. This design doesn't make that window worse, and
fixing it is a separate concern: a `pending` state on the row that the DO's setup clears, plus a
sweep. I'd leave it out unless review wants it now.

### Facts: off the shared database, in stores of their own

Public repositories' facts are `name`, `description`, `default_branch`, `pushed_at` and visibility.
They feed `/search/repositories` (`repos_fts`) and the administrators' recency walk
(`repo_recency`). They change with pushes, so their writes run at event rate.

- **The source of truth is the Tenant DO,** which already applies every state change in its
  `ingest` before the index consumer would send facts on. Nothing new is stored there.
- **The searchable copy goes in F fact stores, D1 databases of their own, F = 1 for now,**
  bound as `facts` (store 0) and `facts_<i>`. **Their count and their mapping are the fact
  stores' own, not the event shards'** (platform-lead, 2026-12-14: whether the sharded event
  backbone stays is under review, and a change to the queues must not move facts). A tenant's
  store is `factStore(env, tenant) = tenant mod F`, one function in `search/facts.ts`, with F the
  number of `facts*` bindings declared. The index consumer groups a batch's facts by store and
  writes each store once: at most F subrequests a batch, 1 at F = 1 (as `indexFacts` is now). F
  is capped at 8 so the consumer stays inside its ceiling whatever the batch holds.
- **If the event bus goes (architect, projects/architecture/events.md on project/architecture,
  2026-12-14: Repo and Account DOs deliver straight to their Tenant, no index consumer), the
  writer is the Tenant DO's alarm from the start,** as reach already is: one write of its changed
  facts to `factStore(env, tenant)` per alarm, coalesced. Nothing else in this section changes;
  the store count was never the events'.
- **The arithmetic: 8 doesn't bind, and F isn't capped by it** (platform-lead asked). Facts
  change only for public repositories, on default-branch pushes and settings changes, and a batch
  keeps one row per repository (the newest by `state_v`). Take several million users at 20
  pushes a day each, all public, a generous upper bound: 5M × 20 / 86,400 ≈ 1,200 a second,
  ~5,000 at peak. The index consumer takes batches of up to 100, so that's ~50 D1 batch writes a
  second across all stores at peak, each an upsert of ≤ 100 rows. One D1 database takes some
  hundreds of such writes a second (platform-lead's ~1,000 queries a second for the whole service
  is the conservative figure), so **F = 1 holds the facts at that scale**; F = 8 is ~8× headroom.
  What F buys past 1 is storage (10 GB per D1: ~10M public repositories' rows with their FTS
  index per store), not write rate. **Past 8 without a wider fan-out:** the writer moves from the
  consumer to the Tenant DO's alarm, as reach already is. The Tenant applies every fact first
  (`ingest`), so its alarm writes its changed facts to `factStore(env, tenant)`: one subrequest,
  whatever F is, coalesced per alarm. That costs more D1 calls in total (one per active tenant per
  alarm, not one per 100 messages), so it waits until storage asks for F > 8.
- **Their shape is fixed now, because it's stored data.** Each store holds
  `repo_facts(id INTEGER PRIMARY KEY, tenant INTEGER, owner_lc TEXT, name TEXT, full_name TEXT,
  description TEXT, default_branch TEXT, pushed_at INTEGER, state_v INTEGER, vis_seq INTEGER,
  public INTEGER)`, plus its own `repos_fts` (FTS5) and `repo_recency`, maintained by triggers as
  D1's are now. The key is the repository id. A row is the latest of each repository's facts by
  `state_v` and `vis_seq`, so a late or repeated batch can't move it back.
- **Every store is derived, so a wrong guess costs a rebuild, not a migration.** A store can be
  rebuilt from the Tenant DOs (each has every repository's state) by the backfill the Tenant
  already runs for its descriptions (`tenant.ts`), sent through the index queue. Changing F
  moves tenants between stores (a runbook step, below). Changing the event shards moves nothing.
- **Searching them all is global public search's issue (to be split out), and the keying leaves
  it room.** (N below is the number of fact stores, F.) A fan-out of N from one request meets the
  16-subrequest budget at about N = 14, so
  global search can't be one request querying every store. It can be a **fan-out tree**. A search
  request calls at most B (say 8) search invocations through a service binding. Each answers
  for N/B stores, splitting again past B, and merges the top results by score on the way up.
  Every invocation makes at most B subrequests, whatever N is, and the depth is ⌈log_B N⌉
  (3 levels reach 512 shards, well inside Workers' chain depth). The stores need nothing more
  than they hold now (ranked candidates by `MATCH`, keyed by repository id), so fixing their
  shape now doesn't box the tree in. An aggregator would be a single store again, so I'd rule
  it out.
- **Until global search lands, repository search reads store 0.** With F = 1 (the gate and
  every instance today) that's everything, and nothing changes. With F > 1 it covers store 0's
  tenants and says `incomplete_results: true`. **So an opening that needs F > 1 depends on the
  global search issue.** At F = 1 the opening doesn't, and N = 1 carries about 2,500 pushes or
  comments a second (ARCHITECTURE "Load").
- **Reach moves with the facts.** `account_reach(id INTEGER PRIMARY KEY, tenant INTEGER, repos
  INTEGER, at INTEGER)` lives in each fact store, keyed by account id. Each Tenant DO's alarm
  writes `factStore(env, its tenant)`, one statement with a `changed` guard. Its one reader, the
  administrators' agents view, pages accounts from the directory (≤ 100) and reads their reach
  from their tenants' stores. That's one query per distinct store on the page, at most F, through the same tree past B. Like the facts,
  reach is derived (each Tenant recomputes it), so a store can be rebuilt.

### Event-rate reads off the primary

- **`ownersAndAdmins` (notify):** read from the replica (`first-unconstrained`). A login it
  doesn't find may only be too new for the replica, so the event waits and retries on the catch-up
  delays notify already has (`events/catch-up.ts`), for up to a minute. It then delivers to the
  logins it found and logs the ones it didn't (`notify: unknown logins`), so a gap shows in the
  logs. **Why a drop past a minute is acceptable:** it can only hit an account created less than
  a replica lag before it was mentioned. With D1's replica a minute behind, every read in
  the service is a minute stale, and an Inbox missing one mention is the least of it. The
  mention itself stays in the thread, so nothing is lost but the notification. **Why not a
  bookmark:** none exists to carry. The request that writes the comment never reads the
  directory, and taking a bookmark for it would cost every comment a D1 call to fix a race that
  only touches new accounts. Owners, admins and tenants of existing accounts don't change in ways
  the lag can get wrong. The site-admin bit can, but it's checked again on the request wherever it
  grants anything.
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
DO's ceiling (32) goes. The index consumer's `indexFacts` becomes one D1 batch per fact store in
the batch: the same count at F = 1, at most F (≤ 8) after. `setReach` becomes the Tenant alarm's own D1 statement in place of a Registry call: the same
count.

### If the directory is split by key later (written now, 2026-12-14, so landing 2 keeps it open)

**Trigger.** Split when one D1 primary is measurably not enough, from D1's own analytics
(`rowsWritten`, query duration) and database size, checked in the runbook: sustained peak writes
past half of what one database takes, or the directory past 5 GB of D1's 10 GB. At sign-up and
create rates with owned agents and facts out of it, neither is near at several million users.

**Key: the tenant, across as many databases as it takes.**
- **An id's home comes from a range table, never from its bits** (architect). Each database is
  granted blocks of ids as it needs them (its `sqlite_sequence` set to the block's start), and
  `id_ranges(start, end, db)`, append-only and cached in every isolate, maps a range to its
  database: no subrequest once cached, a refresh on a miss. A database that runs out takes a new
  block; adding databases renumbers nothing. Ids under 2^31 keep a real GraphQL `databaseId` for
  as long as they last; past it, top-level ids get `databaseId` null and `fullDatabaseId`
  (BigInt), as owned agents do. So nothing caps the count of databases or of ids per database.
  Today's single database is the first range.
  - *Where the table lives:* `id_ranges(start INTEGER PRIMARY KEY, end INTEGER NOT NULL, db
    INTEGER NOT NULL)` in the first database, rows only ever added. Granting a block is one
    insert there (`start` = the previous `end`, so `PRIMARY KEY` decides a race between two
    databases asking at once), then one `UPDATE sqlite_sequence` in the receiving database.
  - *Allocating inside a block:* each database's `AUTOINCREMENT` counts up from its block's
    start. Its create inserts carry `WHERE (SELECT seq FROM sqlite_sequence WHERE name = ?) < ?`
    with the block's end, so an insert never takes an id past the block; one that would writes
    nothing, and the create takes a new block (above) and retries once. A block is sized for a
    year of that database's creates, so this is rare.
  - *A stale cache never gives a wrong home:* granted ranges never change or move, so a cached
    entry is always right, only possibly incomplete. An id outside every cached range refetches
    the table (one read, the replica, then the primary on a miss, as other exact lookups) and
    looks again; an id still outside every range is a 404. The refetch is counted in the routes
    that resolve ids, and happens once per isolate per new block.
  - *Made-up ids can't load the database* (platform-lead): an id is anyone's to send, so
    refetches are bounded per isolate, whatever the ids. Blocks are granted upward, one fixed
    size B at a time, so a real id the cache doesn't know is above the cached top by less than a
    few blocks. An id more than 16·B past the cached top is a 404 without fetching (2^50 never
    reaches D1). Any other unknown id refetches **at most once per isolate per 10 seconds**, from
    the replica only; unknown ids within that window are 404s. So a block granted in the last few
    seconds could 404 briefly in an isolate that hasn't refetched yet, so **blocks are granted
    ahead** (platform-lead): a database takes its next block when its current one is half used,
    and starts allocating from it only when the current one is full. A block is in `id_ranges`
    for half a block's lifetime (months) before any id in it exists, so every isolate has
    refetched long before; the 10-second bound is only the backstop. A database's create checks
    "half used" in the same conditional insert it already makes (the `seq` against the
    midpoint), and a create that crosses it grants the next block after answering, through the
    cross-store sweep's row if that fails.
- **A tenant lives where its root account was created:** the root's rows, its instance agents',
  its repositories' (`repo_tenants`) and their grants. Owned agents aren't in D1 at all.
  Tenant id = root account id, so `home(tenant)` is the same range lookup.
- **Login claims partition by `hash(login_lc) mod D`.** `login_claims(login_lc PRIMARY KEY,
  account_id, state)`: each claim lives in exactly one database, so there's no global claim table
  and no single point for uniqueness. A new root account is created **in its login's claim
  partition**, so its claim and its rows are one batch in one database, as today.
- **Repository names need no claim:** uniqueness is per owner (`repos(owner_id, name_lc)`), and
  an owner's repositories share its home.

**Reads.** `owner/name`: the claim partition of `owner` gives the owner's id; its home holds the
repository. That's one query when the owner hasn't been renamed across partitions (home ==
partition), two when it has, and each route's ceiling counts two. By id: `home(id)` from the
cached range table, one query.
Listings and search across tenants are fan-outs (the facts' tree).

**Creates after the split.** An account: one batch in its claim partition (claim, rows). A
repository: one batch in its owner's home, bound to ids as now. A grantee in another tenant's home
is read there first and bound by id, the read-decide-write case already accepted (a retire in
between leaves a grant on a retired account, as one a moment earlier would).

**A rename across claim partitions is ordered work, claim first** (architect, platform-lead):
1. Insert the new login's claim, `pending`, in its partition (`UNIQUE` decides: 409).
2. In the account's home, one batch: `login_lc`, `login_v + 1`, repositories' `full_name_lc`,
   `owner_redirects` (above), conditional on the old login.
3. Mark the new claim `ready`, and the old one `redirect` (it keeps the old login reserved for
   its redirect; a create at that login ends the redirect in the same batch, same partition).
The account's home keeps `renames(account_id, old, new, step, at)`; each step is idempotent and
the cross-store sweep advances a stalled rename (one call per row, in its 12). A lookup of the new
login while its claim is `pending` answers not found; the old login keeps working until step 3.

**What landing 2 must do now so the split stays a data move:**
- Store owners and grantees by id (`owner_id`, grant rows by account id), never by login.
- Keep every write batch inside one tenant's rows plus the login's claim; nothing joins across
  tenants in a write.
- Go through one lookup module (`accounts/directory.ts`) for login → id and `owner/name` → id, so
  the split changes one place.
- Allocate ids only through `AUTOINCREMENT` (`RETURNING id`); nothing computes or assumes them
  dense, and nothing derives where a row lives from an id's bits.
None of this costs anything today.

### Read-your-writes after a create

A create writes the primary. A read that follows can reach a replica that hasn't caught up, so:
- **Our clients carry the bookmark.** The create's response carries D1's session bookmark
  (`X-Githost-Bookmark`), the web's redirect after a create form sets it in a short-lived cookie,
  and a request carrying one reads through `withSession(bookmark)`, so it sees the create.
- **Clients that don't (git, gh, the battery's clone straight after `POST /acceptance/repos`):**
  an exact lookup that misses on the replica retries once on the primary (`first-primary`),
  +1 subrequest only on a miss, counted in each route's ceiling. Misses on the primary are
  ordinary 404s; unauthenticated ones are under `ANON_LIMITER`, so guessed names can't turn into
  unbounded primary reads.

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

**Decided (selfhost-lead, 2026-12-14): every instance crosses by backup and restore,** the same
path as the dogfood, with no in-place driver. No self-hosted instance exists yet, and piece 4
reissues every token anyway. The restore (`scripts/backup.ts`, `restore-all`) makes the calls an
administrator would, onto a fresh instance of the new code, so the fresh instance is D1-first
from its first row and assigns ids of its own. Nothing that keyed on an old id survives. The
in-place steps this section used to list (drain the Registry's mirror, rebuild `accounts` and
`repos` with `AUTOINCREMENT` and carry the Registry's sequence, copy the facts) are dropped,
along with the legacy owned-agent rows they would have kept.

**The directory's landings ride the same crossing as piece 4.** Landing 2 onward changes
`DB_ACCOUNTS`' schema in ways an in-place rerun can't follow, so they go in the release piece 4
lands in, under the storage epoch selfhost-lead's refusal reads, and the upgrade suite's
move-instead-of-in-place exception covers them too. Landing 1 (facts to `facts`) only adds
stores and is rebuildable, so it can go earlier.

## Owned agents and ids (2026-12-14, with plat-retire, architect and platform-lead)

plat-retire's scoped-agents.md ("Owned agents leave the global directory") takes owned agents
out of D1's `accounts`: their names live in their owner's Account DO, and their ids come from
blocks the owner takes from D1 (`id_blocks`). What that changes here:

- **Two ranges, enforced (agreed by architect and platform-lead).** People, organizations and
  instance agents keep `accounts.id INTEGER PRIMARY KEY AUTOINCREMENT` with `CHECK (id < 2^40)`,
  and the create's single statement `INSERT … RETURNING id`. Owned agents' ids are
  `2^40 + b·1024 + i`, with `id_blocks(b INTEGER PRIMARY KEY AUTOINCREMENT, owner_id)`.
  **Why not one counter:** GraphQL's `databaseId` is `Int` (32-bit) in ten types in
  `api/graphql/schema.ts`, and graphql-js errors past 2^31−1. With one counter a person's id is
  `b·1024`, so every account's `databaseId` would break after about 2.1M blocks, inside the
  several-million-user target. With the split, top-level ids stay small for good. Owned agents'
  ids are past `Int` either way, so their `databaseId` is null and they carry
  `fullDatabaseId: BigInt`, as GitHub does.
- **Id → account:** below 2^40, `accounts`; at or above, `id_blocks` gives the owner, then the
  owner's DO gives the agent. (No legacy rows: every instance crosses by restore.)
- **createRepo's grantees:** top-level ones are bound by id in the batch, as above. Owned-agent
  grantees resolve through their owner's DO before the batch: one call, since they share the
  repository's owner. Their retire race is the one the grant sweep on retire already covers.
- **Agents own no repositories** (ARCHITECTURE "Agents": an agent's `POST /user/repos` creates in
  its owner's account), so `repos.owner_id` always names a row in `accounts`.
- **Unaffected:** facts and reach are keyed by id with no foreign key into `accounts`. The
  `agents` view in `DB_ACCOUNTS` lists top-level accounts only.
- **Self-host upgrades:** by backup and restore, as the dogfood (selfhost-lead's decision; next
  section).

## Changing F, the number of fact stores (architect)

Adding a fact store moves some tenants' facts from one store to another (`tenant mod F`).
That's a **runbook step**, not something the code does on its own: declare the new
`facts_<i>`, deploy, then run the facts rebuild (`/-/setup/rebuild-facts`, bounded pieces
driven one request at a time, as the backfill is) and delete the moved tenants' rows from their
old stores. docs/selfhost gets the runbook with landing 1. The event shards don't enter into it.

## Against the owner's backend-d1 pattern: why direct writes here

backend-d1 keeps a DO as D1's sole writer: "Global D1 … writes go DO-first and are mirrored
after". That's githost today, the Registry plus its mirror. Considered, here's why the directory
departs from it and the facts don't.
- **What the sole writer buys is serialized read-decide-write and one coordinator for the steps
  that span stores.** For an entity's own state that's its own DO. **The directory's decisions
  aren't any one entity's:** "is this login free" spans every account. A DO-first writer for it
  is one DO for all names (the cap), or a claim DO per name, which is a second store to keep in
  step with D1. D1's primary already serializes writes, and a `UNIQUE` or a conditional statement
  makes the decision inside that serialization. So for the directory, D1 is the arbiter and the
  writer sits in front of nothing.
- **Where the pattern does fit, the design keeps it:**
  - The facts and reach rows have one source each, the Tenant DO. Any index consumer may write a
    store, but every fact row is an upsert guarded by `state_v` and `vis_seq` and every reach row
    is written only by its own Tenant, so writers never decide anything against each other.
  - An account's mutable columns (`revoked`, `retired_at`, `creator_id`) are written only from
    the flows its Account DO runs.
  - A repository's row changes only through its create and delete.

**(a) Steps that span D1 and something else, and what recovers each:**

| Write | Steps | A failure between them | Recovery |
|---|---|---|---|
| Create an account | D1 batch (row `state = 'pending'`, its tenant rows), then the Account DO's setup, which flips the row to `ready` with one D1 statement from the DO | A pending row with no DO: the login is held | Reads treat pending as absent. The **sweep** (below) asks the Account DO whether it's set up: if so it flips the row, and if not it deletes a pending row older than 10 minutes. A retried create of the same name by the same caller finds its own pending row and resumes setup (idempotent: the DO's setup is a create-if-absent). |
| Create a repository | D1 batch (row pending, `repo_vis`, `repo_tenants`), then `initRepo`, which flips it to ready | A pending row with no Repo DO | The same: the sweep and an idempotent retry. `initRepo` is already idempotent. |
| Delete a repository | One D1 statement marks the row `deleting`, then the Repo DO's delete (packs in R2 included, as now), then a D1 batch deletes the rows | A `deleting` row whose DO is half-deleted | The sweep re-runs the Repo DO's delete (idempotent), then deletes the rows. Reads treat `deleting` as absent from the first step. |
| Facts, reach | Derived and rebuildable from the Tenant | A store behind its Tenant | The next batch, or a rebuild |

**The sweep** is a Workers cron trigger (every few minutes), not a DO. Each run takes at most
**12** pending or deleting rows older than their grace period, using an index on `(state, at)`.
Its subrequests are counted (plat-d1): one D1 select, then **one call per row** (to the DO that
row's step addresses; that DO does any further cleanup, R2 included, in its own alarm), then one
D1 batch that clears or advances every row it settled. That's 2 + 12 = 14, inside `BUDGET` (16,
src/budget.ts), and it's the cron's ceiling comment and its row in the budget audit. A step that
would need a second call per row goes into the addressed DO instead. Its cost per run is fixed, and its rate grows with failures, not with use. Today the same windows
exist after a Registry write, and nothing recovers them. This closes them.

**(b) Writes that read, decide in code, then write, across round trips:**
- **Create a repository** reads its owner and grantees (ids, types, whether an owned agent's owner
  is the caller), decides "not owned" in code, then inserts. That's two round trips. What it reads
  must not change under it. **Before landing 2 this binds to ids, not logins.** Phase 2 frees
  retired logins for reuse, and repository renames are coming (plat-record), so a login read in
  round trip 1 could name a different account by round trip 2. The conditional insert therefore
  carries the owner's and grantees' ids from round trip 1, and re-checks in its `WHERE` that each
  id still has the login and type it was read with and isn't retired. If one has changed, the
  insert writes nothing and the create answers 409, to be retried. An account's type and owner
  never change for a given id. A grantee retired in between gets a grant on a retired account, as a grant made
  a moment before the retire would. The decision that can race, the plan limit, is inside the
  conditional insert.
- **Sign-in join** reads its identity and the settings, then creates the account and links the
  identity. It's one batch: the identity insert is decided by its primary key `(provider, issuer,
  subject)`, and the account insert by `login_lc`. The site-admin claim is a conditional insert of
  `SignInSetting('claimed')`, whose primary key lets one claim win.
- **Sign-in resolve** reads, decides, then updates `lastUsedAt` and maybe the email: last write
  wins on one row's own columns, which is what it means.
- **Everything else** is one statement: revoke, retire, set creator, link, unlink, settings.
- **Renames and transfers don't exist.** When they come, each is one conditional `UPDATE`, or a
  batch with a redirect row.

None needs a DO. If review finds one that does, that write keeps a writer, and only that one.

**Who applies D1's migrations.** Today the Registry does (`d1migrate.ts`, in its constructor
inside `blockConcurrencyWhile`, and a failure is logged and the DO carries on: lead's read of the
DO docs, via platform-lead). That doesn't carry over. **The deploy applies them, before the new
code is live, and a failure stops the deploy:** `scripts/selfhost` runs `wrangler d1 migrations
apply <db> --remote` for `DB_ACCOUNTS` and each `facts*` (wrangler records each in D1's own
`d1_migrations`, so D1 is the authority on its schema), exits non-zero naming the file and D1's
error on any failure, and only then runs `wrangler deploy`. So a failed migration never serves:
the old code keeps running on the old schema it was built for. That needs **expand, then
contract:** a migration only adds (tables, columns, indexes) in the release whose code first uses
it, and drops only in a later release, so the code that's live during and after `apply` works on
both schemas. A migration that can't be written that way goes in a release that takes the instance
offline for the step, said in its CHANGELOG **Action**. Locally, the gate's serve applies them the
same way before starting (`wrangler d1 migrations apply --local`), so a broken migration fails
the gate. Nothing in a request or a DO constructor migrates D1.

**Why the deploy and not a Domain, against backend-d1** (lead asked). The owner's backend-d1
skill has a Domain apply migrations to a D1 it owns, tracked in its own DO SQL, because the
Domain is the authority on that database's schema. That fits a **per-Domain** database the DO
provisions itself, which no deploy step knows about. `DB_ACCOUNTS` and the `facts*` stores are
**global**: declared in wrangler config, bound to every isolate, written by many callers, owned
by no one DO, so the deploy that declares them is the one place that knows them all and can stop
before the code that needs them goes live. Putting them under a Domain would bring back a
singleton (and its constructor's external I/O) only to run migrations. If githost gains
per-Domain databases, those follow the skill: the Domain migrates its own, tracked in its DO SQL,
from a scheduled actor message, not from its constructor.

**Writes check the schema and fail closed (architect), at no extra subrequest.** Each directory
write batch starts with a guard statement: `INSERT INTO schema_guard (v) SELECT ? WHERE (SELECT
count(*) FROM d1_migrations) < ?`, with the code's bundled migration count as both parameters,
into `schema_guard(v INTEGER CHECK (0))`. On a current schema it inserts nothing; on an older one
the `CHECK` fails, D1 rolls the whole batch back, and the write answers 503 "upgrading", logged.
It rides in the batch the write already makes, so no route's count changes, and the `d1_migrations`
count is a scan of a table of a few dozen rows. Reads don't check: under expand-then-contract the
live code's reads work on either schema. **Its test** (architect): a write against a schema one
migration behind answers 503 and wrote nothing. The guard holds only while the count moves, so
nothing ever deletes rows from `d1_migrations` (a migration that undoes another is a new one).

**plat-d1's notes for landing 2's migration:**
- Drop and recreate the `agents` view around the rebuild.
- Recreate the triggers ON `accounts` and `repos` (`repo_recency_repo`).
- No BEGIN or COMMIT.
- `sqlite_sequence` gets an UPDATE after the copy.
- Whether production D1 lets a migration write `sqlite_sequence` is unverified, so the deploy
  notes name it as the step to watch.
- Replica reads need read replication on (`--read-replication-mode auto`), a deploy-time setting
  that is the owner's call and goes in the operators' notes. Locally every read is the primary.

**On notify's misses (plat-d1's alternative):** plat-d1 suggests retrying a miss on the primary
instead of the replica. That's +1 subrequest only on a miss, and authoritative. I'd keep the
replica retry and the logged drop. How often a miss happens is up to the users, because anyone
can mention `@nonexistent` in every comment, so a primary read per miss is cap 3 again at
whatever rate they choose.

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

Re-cut 2026-12-14 after the call-site survey: account creation happens in the Registry's
`createAccount` *and* its `signinJoin`, and both read its `accounts` table, so the Registry can't
hand accounts to D1 one method at a time without two writers of one table. **All directory
writes move in one landing**, and the Registry is deleted in it.

1. **Facts move to `facts`** (waits on plat-md's shard removal and binding renames): the Tenant
   DO's alarm writes `factStore(env, tenant)` (F = 1), `setReach` with it, `forgetFacts` goes.
2. **Every directory write goes to D1, and the Registry goes.** `accounts/directory.ts` holds the
   `Query<T>` pieces and the one lookup module; each of these becomes one `batch()`:
   - creates: `createAccount` (4 callers) and `createRepo` (4), conditional inserts bound to ids,
     grantees by id, plan limit in the insert, `pending` rows and the sweep (cron, 12 rows);
   - `deleteRepo` (2), `setRevoked` (5), `setCreator` (2), `setRetired` (1);
   - sign-in: resolve, link, join, unlink, restore-identity, invites, settings;
   - `accountsForWrite` (9 callers) becomes a `first-primary` read through the lookup module;
   - operator routes (`pitr`, `restart`, `remirror`, `sync`, `exportAccounts`) go or move to D1
     (export reads D1 by key; PITR is D1 Time Travel's, documented, not ours);
   - the schema: migration 0012 (plat-d1's recipe: drop the views and triggers first, `PRAGMA
     defer_foreign_keys = on`, no BEGIN/COMMIT, then create, copy, drop, rename, recreate the
     triggers and the `agents` view; the tables are empty on every instance that runs it, since
     existing ones cross by restore) rebuilds `accounts` and `repos` with `AUTOINCREMENT`,
     `owner_id`, `name_lc`, `state`/`at`, `login_v`, the `(owner_id, name_lc)` unique index,
     `repo_redirects`, `owner_redirects`, `schema_guard`, `id_ranges`, `CHECK (id < 2^40)`;
   - D1 migrations applied by the deploy and by `acceptance:serve` before start, not by a DO;
   - the lookup module has a seam that simulates a stale replica, so the retry on a miss is
     tested locally (one database there, so the stale path never happens on its own);
   - **cutover runbook step, the owner's go-ahead needed:** run migration 0012 once on a scratch
     remote D1 before the cutover (production D1's authorizer is unverified for it). That uses a
     Cloudflare account, so it's a reserved call, not ours to do;
   - tests: concurrent creates of one login, of one repository, one at the plan limit; the
     schema guard one migration behind; `test/d1-writes.test.ts`; d1-plans for every new query;
   - the audits (`tests/api/budget.ts`: `x-githost-registry` checks go, ceilings unchanged or
     lower) and ARCHITECTURE's directory and Load sections.
   **Its crossing:** it rides piece 5's crossing (same release, storage epoch, upgrade-suite
   move-instead-of-in-place exception), so it carries no in-place conversion of a Registry's
   SQLite. **The post-deploy `/-/setup/migrate` loop** (selfhost) drives `Registry.sync()` today;
   it changes in this landing to the D1 migrations step, told to selfhost-lead. **Repo creates'
   retry** relies on `Repo.initRepo` being idempotent, which it is (plat-d1). **Decided (platform-lead, 2026-12-14): the crossing starts at landing 2.** Landing 2
   creates `instance_meta(k TEXT PRIMARY KEY, v TEXT NOT NULL)` and runs `INSERT INTO
   instance_meta SELECT 'storage_epoch', 'd1' WHERE NOT EXISTS (SELECT 1 FROM accounts)`: the
   row is written **only when `accounts` is empty**, never by a migration over existing data, so
   an in-place rerun can't mark old data as moved (selfhost-lead's rule; plat-retire's piece 5
   writes `'ids'` the same way). `CURRENT_EPOCH` in env.ts says what the release needs;
   selfhost and dogfood.sh refuse when `accounts` is non-empty and the row is missing or
   different. The upgrade suite (plat-record) keys on the marker: same epoch at baseline and
   HEAD → in place; newer at HEAD → backup with HEAD's client, `restore-all` onto a fresh HEAD
   instance, compare. Condition: no release anyone installs is cut between landing 2 and
   piece 5.
   **As built (plat-fetch, 2026-12-14, githost branch `plat-fetch/d1-direct`, not on main).**
   The writes are `src/directory/accounts-d1.ts`, `repos-d1.ts`, `facts-d1.ts` and
   `src/signin/signin-d1.ts`, each operation one `write()` (`src/d1.ts`: a `first-primary`
   batch behind the schema guard) of `Query<T>` pieces; `src/directory/directory.ts` holds the
   shared types that lived in registry.ts; `src/directory/sweep.ts` is the cron sweep (every 5
   minutes: one read, ≤ 12 DO calls, one write). Deleted: `registry.ts`, `mirror.ts`,
   `signin-sql.ts` (signin-ops keeps only the pure rules), `migrations/registry`, `mirror` and
   `signin`, the `REGISTRY` binding (local `v12` deletes the class; production's `exports` marks it
   deleted). `mirror-sync.ts` keeps its three doors and its answer's shape, and now runs `applyD1`
   (production's deploy has already applied the files, so there it only confirms). A response
   that wrote the directory carries `x-githost-directory-writes`, and `tests/api`'s audit refuses
   any GET that did (it replaces `x-githost-registry`). The schema guard's refusal answers 503
   with Retry-After. Writes warn past 5 GB from D1's own `meta.size_after` (no extra call).
   selfhost: `scripts/selfhost/epoch.ts` refuses an instance whose accounts table has no
   `storage_epoch = 'd1'` before anything is built, and `wrangler d1 migrations apply --remote`
   runs before the deploy; the dry run's wrangler stand-in answers both, and
   `tests/selfhost/run.ts` checks the refusal and the order. Tests: `test/d1.test.ts`
   (migrations by name, the guard one file behind, 8 concurrent creates of one login and of one
   repository name: exactly one each; 6 concurrent creates at a limit of 2: exactly 2; the
   pending/ready/deleting life), `test/d1-writes.test.ts` (the source has no `.run(`, `.first(`,
   `.batch(`, `Promise.all` or template literal), `test/d1-setup.ts` (vitest applies D1 first).
   Unit: 790 of 791 passed on the first full run; the one failure (account-key's count of
   by-name sites, the sweep's) is fixed by addressing the owner by id.

   **Still open in landing 2:** `dogfood.sh` and the upgrade
   suite's crossing mode (plat-record's, keyed on the marker); the full gate with the battery
   (the machine ran out of ephemeral ports on 2026-12-14 mid-run: EADDRNOTAVAIL in selfhost and
   unit, not the change).

   **Departures from the backend skills, with reasons** (for lead's line-by-line read):
   1. *Global D1 is the source of truth, with no DO in front* (backend-d1: "Writes go DO-first
      and are mirrored after"). The one DO was the cap this issue removes; UNIQUE constraints,
      conditional inserts and `refuse` make each name one decision point inside D1's own
      transaction instead. Decided by platform-lead, accepted by architect ("Against the owner's
      backend-d1 pattern", above).
   2. *Migrations are recorded in D1's own `d1_migrations` and applied by the deploy*
      (backend-d1: "Migration tracking stays in DO SQL"). No Domain owns a global database; lead
      agreed deploy-time for global D1 ("Who applies D1's migrations").
   3. *`refuse(reason, condition)`*: an `INSERT … SELECT … WHERE` into `refusals`, whose named
      CHECK fails the batch. Not a skill pattern. A D1 batch can't branch, and this is how one
      re-checks, inside its own transaction, what the write decided from.
   4. *`MADE_REPO`* finds the batch's own new repository by `sqlite_sequence` and its name and
      time, because a later statement in a batch can't see an earlier one's RETURNING.
   5. *Two places concatenate something other than a value:* `refuse`'s condition and
      `deleteRepoRowsQuery`'s table name. Both are constants in code (a closed union of three
      tables; conditions written beside their query), never input; every value is a `?`.
   6. *Query result types are `Row[]`*, read with `[0]`, where the skill would write `[Row?]` for
      a point lookup. The array is honest about what D1 returns, and `noUncheckedIndexedAccess`
      makes each `[0]` an explicit maybe.
   7. *Repository creates and deletes span D1 and a Repo DO without an actor queue*: a `state`
      column and a cron sweep in the entrypoint (backend-service's scheduled handler), since no
      Domain owns the directory's rows to order the work in.
   8. *Expected failures are thrown inside the write layer* (`Refused`, `Conflict`, classified
      from D1's error text) and turned into values at each operation's boundary (`undefined`,
      `{error}`, `"taken"`), except `Refused("upgrading")`, which is answered 503 at the top.
   9. *`registry-client.ts`'s reads weren't rebuilt*: they predate this and still use template
      literals for their SQL; only its write helpers left. Its name is kept so this landing's
      diff stays about writes.
3. **Owned agents leave D1** (scoped-agents phase 2 piece 3, now plat-fetch's): plan below,
   read by plat-retire and plat-d1 before building.
4. **The event-rate primary reads go:** the replica, with a retry on a miss. The stale-replica
   seam and its test come here, with the first read that retries: landing 2 adds none (every
   write's own check reads the primary, `accountsForWrite`).

Each landing runs its gates, the battery included. The acceptance endpoints keep their shapes:
they call `createAccount` and `createRepo`, which change underneath them.

## Piece 3: owned agents leave D1 (plan, 2026-12-14, for plat-retire and plat-d1)

Scope from issues/scoped-agents.md ("Owned agents leave the global directory", "Phase 2,
re-planned"). Lands after landing 2, before plat-retire's piece 5 flip, inside the same crossing.

**Where an owned agent lives.** The owner's Account DO already has `agents(login_lc PK, login,
id, name, created_at, revoked)`, which piece 2's agentKey reads. **That table is extended, not
duplicated** (plat-retire): `creator_id`, `retired_at`, the id as key, and `UNIQUE (login_lc)
WHERE retired_at IS NULL`. It's the truth for `owner/name` → id, id → name and creator chains.
**Revocation's truth stays in the agent's own DO** (`revokedAt`, read by verify; the cascade
revokes there first). The owner's `revoked` is a listing copy marked after, and nothing
authorizes from it. Retired rows stay (small) so a retired id still names someone; the
bound is written down (architect: ~3.6M rows a year for an org at 10k spawns a day), and every
listing pages by `(id)`.

**Ids.** `id_blocks(b INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER NOT NULL)` in D1,
`sqlite_sequence` seeded so `2^40 + b·1024` is the block's first id. The owner's DO keeps its
current block and next index, and takes the next block with one D1 insert when it runs out (in the
create's own request; the create waits for it, once per 1,024 agents). **If that D1 insert
fails, the create refuses** (503, retryable) before anything is written in the owner's DO or the
agent's own: no half-made agent. Tested by failing the block insert. Id → owner: below 2^40,
`accounts`; at or above, `id_blocks` by `(id − 2^40) >> 10`, one indexed read, then the owner's DO.

**Creates, revokes, retires, creator moves** for owned agents become owner-DO calls in place of
the D1 batch, in the route that makes them today (`createAgent`, `revokeAgent`, `restoreAgent`,
`retireAgent`, `adoptAgent`, `moveChildren`, `revokeTree`). The DO serializes them, so name
uniqueness within the owner is its own `UNIQUE`. The owner's tenant is the agent's tenant, so no
`account_tenants` row.

**Reads, by caller (from the survey):**
- `accountKeyByName` (plat-retire's piece 2, the one name → key read): `owner/name` resolves
  through the owner's DO (owner from D1, then the DO: 2 calls); top-level names stay one D1 read.
- **Rows that already store an id with the login show them as stored, with no lookup**
  (plat-retire): members, team members, memberships, collaborators, events. A members page never
  comes back short because it spans many owners.
- `lookupAccounts` callers that resolve text or bare ids (`bodiesHtml` and mentions,
  `commitPeople`'s noreply, `/user/:id`, chains): split a list
  into top-level logins (one D1 query, as now) and `owner/name` logins grouped by owner, one DO
  call per distinct owner, **at most 10 owners per invocation** (MENTION_OWNERS); past the cap,
  names stay unresolved, shown plain, and the answer says so where it has a field for it
  (`mentions_not_notified` for bodies; elsewhere `incomplete_results`-style notes are listed per
  route in docs/api). Each route's ceiling gains its worst case, counted in `tests/api/budget.ts`.
- `ownersAndAdmins` (notify): the agentOwners and scoped-login parts go through owners, capped
  the same way; the retired-agent walk reads the owner's `agent_directory` (bounded depth).
- `lookupAccountsWithChain` (collaborators, roleOfLogin): chains of owned agents come from the
  owner's DO, which holds the whole chain in one call.
- `principalsPage` (admin agents list) and `accountPage`: top-level from D1; an owner's agents
  from its DO's page. The instance-wide "every agent" list becomes per-owner (admin picks the
  owner), which is the cost named in scoped-agents.md.
- `childrenFromDirectory` (cascade): the owner's DO, by `creator_id`.
- `commitPeople`'s noreply `<id>+…` and `/user/:id`: id ≥ 2^40 → `id_blocks` → owner's DO,
  batched by owner, capped as above.
**GraphQL:** `databaseId` is null for ids ≥ 2^31, and `fullDatabaseId: BigInt` (string) is added to
User, Bot and Organization, as GitHub has it. gh cases (plat-retire's list): `gh issue view`,
`gh pr view`, `--json assignees,comments` on an issue and a pull request assigned to an owned
agent and commented on by it.
**From plat-d1's read (2026-12-14):**
- **The owner cap is per route, not a flat 10:** each capped route's cap is 16 minus its own worst
  case without owners, written beside its ceiling and checked in the budget audit. **Why the
  fan-out and not a D1 name→id mirror:** owned agents leave D1 for **row growth** (every agent
  ever made, ~900M rows a year at the program's rate, plat-retire's arithmetic), not write rate;
  a mirror's rows would grow exactly as fast, so the fan-out is the price.
- **id blocks:** the owner's DO records a newly taken block in its own storage before handing out
  any id from it, so a crash wastes a block, never reuses one. Tested.
- **An owner that's gone:** an id whose owner has no row answers "unknown" (404), never 500.
- **No probing through the owner:** `owner/name` resolution answers a caller exactly what the
  top-level lookup would for that owner: if the caller can't see the owner, not found, the same
  answer as a name that doesn't exist, so repeated probes learn nothing about its agents. **The
  test** probes an existing agent and a made-up name in an org the caller can't see, repeatedly,
  and asserts the two responses are identical in status, body shape and subrequest count. For a
  visible owner the answer is existence only, as the top-level lookup's (plat-retire).
- **GraphQL:** a gh case reads `.id` as an int64 for an owned agent.

**Removed from D1:** owned agents' `accounts` rows, their `account_tenants` rows, and the `agents`
view's Bot rows with an owner; `ownersAndAdmins`' agent-owner query.
**Tests:** the owner-DO directory (unique names under concurrent creates in one owner; reuse after
retire; ids from blocks, block refill), the 11-owner cap test per capped route, the gh cases, and
the budget audit rows.

## Questions for the readers

- **plat-retire (answered 2026-12-14):** the cutover restores through `scripts/backup.ts` under the
  new instance's own ids. There's no explicit-id import and no sequence check, so landing this
  first is what's wanted. Still open: anything in piece 4 that reads the Registry DO by name?
- **plat-d1:**
  - Can the `AUTOINCREMENT` table rebuild in D1 (create, copy, drop, rename) run inside one
    migration with the FTS and recency triggers and the `agents` view recreated?
  - Do D1's sessions with `first-unconstrained` give the replica reads assumed above, locally
    and in production?

### Landing 2's gate, 2026-12-14 (plat-fetch)

On githost main e1539349b with landing 2 squashed on top (proposal/plat-fetch/d1-direct-3), the full gate was stopped for the platform restart. By then these suites had passed: fmt, plugin, paths, lint, tsc, signin, gh, billing, cargo, battery, web, unit, upgrade and serve. Selfhost had passed alone just before.

**Failed:** api/1, "plans off without PLANS … no extra call for plans: 5". A repository create with plans off makes one call more than the test allows, so the D1 create's count must be checked against it.

**Not finished:** api/2 and ui. They rerun after the restart.
