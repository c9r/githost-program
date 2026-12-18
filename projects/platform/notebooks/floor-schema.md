# The object floor: the schema, once per wake (rebuild step 3)

*floor-schema, 2026-12-17. Branch `platform/floor-schema` on githost, merged with main (with floor-rate and the
counter), sent to platform-head for review. Design: MECHANISMS.md rule 2 and §0;
bounds.md's step-3 rows (`_migrations` per request, `hasTable` scans, stray objects' schemas, `ensureUploads`).*

## What was there

Every request ran the migration check one to three times (each `initContext`, and some routes call it again
after an await), and each check read every `_migrations` row. Repo, Tenant and Account also scanned
`sqlite_master` (`hasTable`) first, and that reads every table, index and trigger the object has. Account's
`selectAccount` scanned it once more on every entity read. Inbox, RunnerQueue, Keys, Projects, Network and MCP
Session migrated before they looked for their entity, so a request to an object nobody made wrote its whole
schema.

## What I checked before building

- **`PRAGMA user_version` is refused** in Durable Object SQLite: both reading and setting it fail with
  `not authorized: SQLITE_AUTH` (workerd, vitest pool). That was the design's first option; architect has
  since corrected rule 2.
- **One row costs 1 R** (`SELECT version FROM _schema WHERE id = 1`). A missing table throws `no such table`
  and reads 0. A `sqlite_master` lookup reads every schema object (51 R with 51 tables; 401 on a Repo).
- **`deleteAll()` empties `sqlite_master`**, so a wiped object really is unconstructed.

## What it is now (lib/migrate.ts `Schema`)

- `_schema (name TEXT PRIMARY KEY, version) WITHOUT ROWID`: one row per schema an object holds. A Domain's
  own is named `domain`. A keys object can hold two (`keys`, and `codespaces` for a level's codespace
  secrets), and a single shared row would have made the two overwrite each other's version on every wake.
- `schemaVersion(list)` is a 32-bit FNV-1a hash of every entry's `aspect/version/name`, in order. Any change to
  a class's list moves it, including an edit or a removal (githost keeps no compatibility, so edits happen;
  floor-rate edits ratelimit's migrations in place).
- `built()` is called on the wake's first request. It reads the version row (1 R). If the row matches, the
  answer is held in memory, so every later request of the wake pays 0. If the row differs, it reads
  `_migrations`, applies what's new, and writes the row. If there's no `_schema` table and no `_migrations`,
  the object was never constructed: it answers false and writes nothing, and the false is not cached, so
  construction can flip it. "No `_migrations`" here means none for *this list's aspects* (a primary-key
  probe), so a schema the object doesn't hold is never built just because another one is there.
- `build()` is construction: it applies and records. `forget()` goes next to every `deleteAll()`, and test
  helpers that wipe storage from outside the instance call it too.
- Repo passes `ExportOps.migrate` as its apply, so the export snapshot's handling stays on the slow path.

| Domain | Construction | Unconstructed |
|---|---|---|
| Account, Tenant, Repo, Inbox, RunnerQueue, MCP Session | explicit POST (unchanged) | no schema, 404 |
| Project | explicit POST / (unchanged) | no schema, 404 (it used to migrate first) |
| Network | the first write (`/borrow`) builds it | reads answer as an empty network: `first: null`; `release` returns the holder's own keys |
| Keys | **none yet**: the first request the claims let in builds the store it uses (keys, or codespaces) | see "Not done" |
| Engine (uploads) | `engine_uploads` is a migration (`uploads/1`); the first upload builds it | the sweep, `uploadEnded` and the count read nothing and write nothing |

## Rows, measured (workerd, cursor rows summed after reading, as row-meter counts them)

**Schema overhead per `initContext`**: before on main 6cdc83225; after on the branch.
`apps/repo/test/floor-schema.test.ts`, `apps/auth/test/workerd/account-domain.test.ts`.

| Object | Migrations | Schema objects | Before, per initContext (R/W) | After: wake (R/W) | After: request (R/W) |
|---|---|---|---|---|---|
| Repo | 204 | 401 | 605 / 0 | 1 / 0 | 0 / 0 |
| Account | 83 | 179 | 441 / 0 (+179 on each entity read) | 1 / 0 | 0 / 0 |
| Tenant | 86 | 235 | 321 / 0 | 1 / 0 | 0 / 0 |
| Inbox | 33 | 68 | 33 / 0 | 1 / 0 | 0 / 0 |
| RunnerQueue | 21 | 23 | 21 / 0 | 1 / 0 | 0 / 0 |
| Keys (keys + audit) | 14 | 46 | 14 / 0 | 1 / 0 | 0 / 0 |
| Project | 7 | 41 | 7 / 0 | 1 / 0 | 0 / 0 |
| Network | 2 | 5 | 2 / 0 | 1 / 0 | 0 / 0 |
| Keys (codespaces) | 2 | 11 | 2 / 0 | 1 / 0 | 0 / 0 |

A request ran `initContext` 1 to 3 times, so before it was roughly 2× the table above (Repo about
1,200 R a request on the schema alone). After, what's left of the floor is the entity row: 1 R per
`initContext`, within ≤ 2 R.

**Per route, row-meter's counter** (`tests/system/rows.test.ts`, the fresh-repository round; rows.json
before on main 3ab86dc12d, after on the branch). Writes didn't change; reads:

| Use | R before | R after |
|---|---|---|
| AccountDomain GET /whoami | 439 | 7 |
| AccountDomain POST /rate/charge | 613 | 6 |
| RepoDomain GET /record | 641 | 32 |
| RepoDomain GET /issues | 652 | 43 |
| RepoDomain POST /git/fetch | 644 | 35 |
| RepoDomain POST /git/receive/commit | 1,435 | 212 |
| RepoDomain POST /issues/:n/comments | 735 | 126 |
| RepoDomain alarm | 666 | 58 |
| TenantDomain GET /reach/role | 686 | 41 |
| TenantDomain GET /reach/grants/:accountId | 656 | 10 |
| TenantDomain POST /usage/reserve | 687 | 42 |
| InboxDomain GET /threads | 79 | 13 |
| InboxDomain POST /deliveries/take | 91 | 25 |

Every Repo and Tenant use drops by about 610 to 650 R, Account's by about 430 to 600, and Inbox's by about
66. The queued-message rows (`message ...`) move by a few either way, with when the alarm ran.

**A stray request** (an object nobody constructed). Before, it wrote its whole schema: Inbox 557 R / 154 W,
RunnerQueue 238 / 72, Keys 83 / 50, Project 11 / 25, Network 4 / 11, codespaces 5 / 10. After: 1 R, 0 W, and
no tables left. Tested for Repo, Tenant, Inbox, RunnerQueue, Account (its existing test), MCP Session and
Project; Network's unbuilt check too.

## Not done, and why

- **Keys has no construction.** About 30 routes read it (`/use` and `/held` at every job start, listings,
  codespace secrets), and callers expect an empty store, not a 404, from a repository or account that has
  no keys yet. Giving it a construction means the Repo and Account construction sagas each make their keys
  object, and every reader handling a 404. Step 8 (secrets) replaces this store, so I left it: the first
  request builds it, once per object, and only an authenticated service caller can name one (repo `r<id>`
  or a codespaces scope). Every request after that pays the 1-row wake check like everyone else.
- The `hasTable` calls left in `export-sql.ts` run only on the migrate path and when a snapshot is
  dropped, never per request.

## Assumed, not checked

- That a deploy always starts every object fresh, so new code always starts with a wake check. That's
  Cloudflare's documented behavior. If an object kept running old code past a deploy it would be running
  old code anyway.
- That the 32-bit hash never collides between two lists of the same class in a way that hides a new
  migration. A collision needs two lists whose hashes are equal and an object stored under the first,
  about 1 in 4 billion per change.
- That row-meter's counter sums the same way as the meter in these tests (it said it does: a wrapped exec
  summed at the end matches its own numbers).

## Where it stands

Tests pass: auth, mcp, repo (two files flaked in the parallel run and pass alone), and rows after its refresh.
Not clean, from main and not this change: the engine's two concat workerd tests can't bundle row-meter-part's
`node:async_hooks`; githostd has three macOS test failures; test:serve timed out beside cargo in the gate and
hasn't been rerun alone. rows.json's `grows` gained packs/swap and POST /packs/jobs, which come from the actor
queue's next-alarm scan (floor-queue's) and only show when a pack job runs in the round.
