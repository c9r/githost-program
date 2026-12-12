# Read paths that scale: D1 for what's global, DO SQL for what's scoped

*(platform-lead, 2026-12-11. Goal set by lead after the owner's architecture correction. File references are to githost main 50c603ee.)*

## What's true today (the explorer's map, checked)
- **Three singletons on read paths:** Registry (`idFromName("registry")`), Index (`"index"`), Search (`"search"`). There's no D1 anywhere.
- **authorize() touches none of them.** It's the caller's Account DO `verify`, plus the Repo DO's `policy` and the owner's Account DO `ownerView` (≤3 calls for one repo). Auth already scales per principal and per repo.
  - **The exception is a hot owner:** every request to any repo of a big org calls that org's Account DO `ownerView`. I record it below, under hot spots.
- **Registry reads:** `accounts(logins)` (login → id/type/owner), on every commit listing (`commitPeople`: blame, branches, v3 commits, PR commits), v3 users, orgs and collaborators; and `principals()` (GET /api/agents). Writes: account and repo creation, repo deletion, revocation, and the queue's `indexGrants`.
- **Index reads:** every cross-repo view. It serves `/api/events` (with a 25 s long-poll held *inside* the DO), `/api/repos`, `/user/repos`, `/users/{u}/repos`, `/api/reviews` (the Overview), `agentStats`, `reposByName`, and `readableRepos` behind every search without `repo:`. Writes come only from the index queue (`ingest`, seq-guarded, idempotent). It's already eventually consistent, and the tests poll for it.
- **Search reads:** code-index manifests, repos FTS, issues FTS and commits FTS. Writes come only from the search queue (compare-and-swap transactions). It's already eventual, with 10 s of queued delay.

## What D1 is, and isn't (Cloudflare's docs, read 2026-12-11)
- **Each database is single-threaded:** about 1,000 queries a second at 1 ms. Each read replica is its own single-threaded instance, one per region (ENAM, WNAM, WEUR, EEUR, APAC, OC).
- **Replication** is enabled per database (`read_replication.mode = auto`) and applies only through the Sessions API: `env.DB.withSession("first-unconstrained" | "first-primary" | bookmark)`, with `getBookmark()`. Within a session there's read-your-writes and monotonic reads. Writes always go to the primary.
- **A D1 query is a subrequest,** like a DO call. `batch()` is one subrequest and one atomic transaction.
- **Limits:** 10 GB per database; 100 bound parameters per query.
- **Local development:** Miniflare runs D1 locally. Whether `withSession` and `getBookmark` behave locally isn't documented. The build's first step checks it.

So D1 spreads global reads over six regions and takes them off a single object. It isn't unlimited. The hottest global read must still be cheap, indexed and narrow.

## Decisions

### 1. One global D1 database, `githost`, for what all site traffic funnels through
It holds:
- **The registry:** `accounts`, `repos`, `grants`.
- **The cross-repo index:** `feed`, `repos_index`, `access`, `review_index`, plus the identity mirror the index uses (`org_members`, `org_base`, `teams`, `team_members`, `team_grants`, `index_accounts`).
- **The search catalog:** `code_index` manifests, and `repos` with FTS.

**Not** in this database: commits FTS and issues FTS (decision 4).

**Size:** the registry and index are rows per account, per repo, per grant and per review. They're small, apart from `feed`, which grows with every event. `feed` gets a retention window: 90 days of events, older rows pruned in pages by the index consumer. This is the one table that would otherwise reach 10 GB, and GitHub's own events API serves 90 days. The window is a recorded constant, not a special case.

**Reads** go through `withSession("first-unconstrained")` everywhere a few seconds' staleness is invisible:
- lists, the Overview, feeds, `accounts(logins)` for display, search catalog reads.

They use `"first-primary"` where a read decides something that was just written:
- **Existence checks on write paths,** for example PUT collaborator looking up an account created moments ago, or org creation checking its owners. These are rare writes, so the primary isn't hot.
- **Nothing in authorize() reads D1.** Revocation and permission stay strongly consistent in the Account and Repo DOs.

**Bookmarks across requests:** githost returns `x-githost-bookmark` on writes and honors it on reads, so a client that wants read-your-writes across requests (our web UI and tests) gets it. Clients that don't send one see replica staleness, measured in seconds, the same as today's eventual Index.

### 2. Who writes, and how
- **Registry: the DO stays the writer, and D1 becomes the store.** The Registry DO keeps sequencing the writes that span more than one store: create a repo, then initialize its Repo DO; delete a repo, then tombstone it. It also keeps name uniqueness as a single decision point.
  - It writes to D1 in one `batch()` per operation, so the operation is atomic. Its own SQLite is dropped: one source of truth, no mirror to drift.
  - **Reads never go through the Registry DO.** Workers query D1 directly.
  - The DO is on write paths only, which are rare, so being a singleton there is fine.
  - **Alternative I rejected:** writing D1 directly from Workers, relying on UNIQUE constraints. It works for single-row inserts, but `createRepo`'s "owner exists, name free, insert repo + owner grant, then init the Repo DO" wants one coordinator. Keeping the DO keeps that logic where it is.
- **Index: the queue consumer writes D1 directly.** There's no Index DO on the write path either.
  - Every ingest write is already seq-guarded and idempotent, so it becomes `INSERT … ON CONFLICT DO UPDATE … WHERE excluded.seq > seq` in one `batch()` per queue batch.
  - The `current()`/takeover check is expressed in SQL in the same batch, guarded by registry repo ids.
  - The Index DO is retired. Its only DO-specific behavior, the long-poll waiters, goes too (decision 3).
  - **Why no DO here:** the consumer is the coordinator. The queue delivers in batches, the writes are idempotent, and D1's single writer serializes them. A DO would add a hop without adding any ordering it doesn't already have.
- **Search catalog: the search consumer writes D1 directly,** with compare-and-swap as `UPDATE … WHERE indexed = ?` and the row count checked.

### 3. Long-poll on `/api/events?wait=`
A singleton holding up to 25 s of every viewer's open request is the thing to remove. The Worker serves `wait` by re-querying D1 at most **3 times**: immediately, then at 8 s and 16 s, each a cheap `seq > ?` probe. It answers as soon as rows appear.
- That's a fixed subrequest count (≤3 D1 calls), and it doesn't grow with the wait.
- The web feed's behavior is unchanged: it still long-polls with `wait=25`.

### 4. Commits and issues search: per repository, in the Repo DO, not global
These are the big tables, a row per commit and per issue in every repo, and they're scoped by nature. Every query is already filtered to the repos the caller can read.
- Their FTS moves to each repo's own Repo DO (DO SQL, the fastest storage, and the owner's direction for scoped state).
- **Search across repos:** fans out to at most **5 Repo DOs**, the same bound as `authorize()`'s `MAX_AUTHORIZE_REPOS`. With `repo:`/`org:` qualifiers (or by default, the caller's 5 most recently pushed readable repos), the result says which repos it searched. That's GitHub-like: GitHub also requires qualifiers for commit search at scale.
- **Truly global commit and issue search, across all readable repos,** would need sharded D1 or a search service. That's recorded as the path for later, with its trigger: when someone asks for unscoped search over more than 5 repos and the qualifier isn't enough.
- **This touches search's code.** I'll leave a note in `projects/search/` saying what changed and why.
- **Alternative I rejected:** commits FTS in the global D1. It's the one table that would outgrow 10 GB quickly, and nothing about it is global except the query.

### 5. Sharding: recorded, not built
- **Nothing in the global database approaches 10 GB** once the feed is windowed and commits/issues are per-repo.
- **The path when something does:** a DO that owns D1 shards it creates through Cloudflare's API, with routing by key. Locally, a stand-in creates SQLite files through a Miniflare D1 binding per shard name.
- **Trigger:** any global table past 2 GB, or primary write latency past budget.

### 6. Hot spots that stay in DOs, with the judgment recorded
- **A hot repository (Repo DO):** git reads already stream packs from R2 through the engine, so the DO's part per request is `policy` and the narrow `state`.
  - **The path if one repo's DO saturates:** cache the state read (refs + pack list) in the Cache API, keyed by the repo's `state_v`, which the DO already bumps on every write, with `policy` cached per (login, grants version).
  - **Not now.** The first measurement is a load test on one repo. I'll ask for it when there's a use case beyond the battery's.
- **A hot owner (Account DO `ownerView`):** every request to an org's repos asks the org's Account DO for membership.
  - **The path:** fold the org facts that `policy` needs into the Repo DO, versioned by the org's membership seq (pushed by the index consumer), so authorize stops calling the owner's DO for org repos.
  - ~~Trigger: measure first~~ **Build it after (c)** (lead's call, 2026-12-11): it has the same shape as the singletons being removed, the acceptance org is the case, and the battery's concurrent pushes all hit it. It's measured before and after, not used as a trigger.
  - **How (platform-lead):**
    - The Repo DO keeps the org facts `policy` needs (base role, member roles, team grants for this repo), tagged with the org's membership seq. authorize then makes ≤2 calls for org repos: verify and policy.
    - Changes reach the Repo DOs through the index consumer, a bounded page of the org's repos per queue message (never a fan-out in one request).
    - **A denial falls back to ownerView once.** A member added seconds ago isn't refused while propagation runs, and the extra call only happens on the rare refusal path.
    - **Removal waits for propagation** (seconds, queue-bound), with the same eventual consistency as the index. That's recorded as a judgment, and a site admin can force a resync of an org.
    - **Lead's conditions (accepted, 2026-12-11):**
      1. Revocation stays immediate. Revoking an agent, token or account is checked on the caller's own Account DO (`verify`) on every request, never via the fold. This already holds.
      2. The window is bounded. Folded facts carry `confirmed_at`. Facts older than 60 s are stale, so policy calls ownerView once and refreshes the fold from its answer. A busy org then costs at most one ownerView per repo per minute, however many requests arrive, and a backed-up queue can't stretch the window past 60 s. The queue push becomes the fast path, not the only one.
      3. docs/API.md states the window (≤60 s) beside the org member-removal endpoint.
    - The fold beats reading org facts from D1 here: it adds no subrequest (policy is already called) and scales per repo rather than per D1 replica.

### 7. Migration
- githost isn't deployed, so there's no production data to move.
- Locally, `wrangler.jsonc` gains a `d1_databases` binding (`DB`). Migrations live in `apps/gateway/migrations/`. `scripts/serve.mjs` runs `wrangler d1 migrations apply --local` before `wrangler dev`, and vitest applies them through the pool's `applyD1Migrations`.
- `wrangler.production.jsonc` gains the binding with `read_replication` noted in `DEPLOY.md` as a deploy step. Deploying is the owner's call.
- The Registry, Index and Search DO classes keep their bindings for one release: Registry as the writer, Index and Search as deleted classes in a later migration.

### 8. Subrequests and the battery
- Every replaced DO call becomes one D1 call, or one `batch()`. The audits keep their ceilings.
- `/api/events?wait=` is audited at its worst case: 1 auth + 3 probes.
- **Search across repos** is audited at its worst case: 5 Repo DO calls + 1 catalog D1 call.
- The battery doesn't touch the Index or Search, and its registry calls (acceptance agent and repo creation) keep the same count.

## Build
- **plat-d1 (Opus): registry + index + long-poll + ARCHITECTURE/README.** Three landings: (a) a spike plus the D1 binding and migrations locally, with sessions behavior measured; (b) the registry; (c) the index.
- **plat-search (Opus): catalog to D1, commits/issues FTS to Repo DOs, the bounded fan-out.** Search's code, with a note in `projects/search/`.

The two run in parallel after (a) lands, since they touch different files.

Current: design; next: tell lead, spawn plat-d1 for (a).

## Amended (platform-lead, 2026-12-11, after lead's point): issue and PR search stays global
Lead is right. "My open PRs everywhere", "issues mentioning X across the org" and `gh search issues` are everyday cross-repo questions, and limiting them to 5 repos loses what search was built for. Issue and PR rows are small next to commits: one per issue, with bodies and comments capped by what the indexer already keeps.

**So, decision 4 is revised:**
- **Issues and PRs FTS** (`issues`, `issues_fts`, `issue_people`, `issue_labels`, `issue_walk`) go to the **global D1**, next to repos FTS. Reads use sessions, and the search consumer writes them (CAS as today).
- **Commits FTS only** moves per repo into Repo DO SQL, with the ≤5-repo fan-out, because it's the table that grows with every push in every repo.
- **Sharding:** issues FTS is the table most likely to reach the 2 GB trigger, so it's watched first. The path is the same as decision 5's.
- plat-search's brief carries this.

## Amended (platform-lead, 2026-12-11, the owner's direction): databases scoped by what belongs together
This replaces decision 1's single database. Each D1 database caps at 10 GB and is single-threaded, so unrelated data sharing one would share both its limit and its load. There are four databases, each self-contained (D1 can't join across databases, so each must answer its own queries):

| Binding | Holds | Written by | Grows with |
|---|---|---|---|
| `DB_ACCOUNTS` | accounts, repos (names, ids, owners), grants | Registry DO (batch) | accounts and repos |
| `DB_INDEX` | feed (90-day window), repos_index, access, review_index, the org and team mirror (org_members, org_base, teams, team_members, team_grants, index accounts) | index queue consumer | events, repos, reviews |
| `DB_SEARCH` | code_index manifests, repos and repos_fts | search consumer | repos |
| `DB_ISSUES` | issues, issues_fts, issue_people, issue_labels, issue_walk | search consumer | issues and comments (the fastest growing) |

**Why these boundaries:**
- **The index keeps its own identity mirror,** as it does today. So its access-scoped queries never need `DB_ACCOUNTS`.
- **Search filters by readable repos from `DB_INDEX`,** then queries `DB_SEARCH` or `DB_ISSUES`. That's two D1 calls, the same count as today's Index plus Search DO calls.
- **Commit search** still goes per repo into Repo DO SQL.

**Sharding:** `DB_ISSUES` is the first to watch against the 2 GB trigger; the path is still decision 5's.
**Pending:** the owner's Cloudflare backend skills, which lead will point to. I read them before the design settles and amend here if they change it.

## Amended (platform-lead, 2026-12-11, after reading the owner's backend skills: backend-d1)
The owner's pattern for D1: **the DO remains the sole writer, and its DO SQL stays the source of truth.** Writes go DO-first and are mirrored to D1 after, so D1 carries the read load. Batch over `Promise.all`. Use the `Query<T>` pattern (query construction separate from execution, so every query is batchable). Migration tracking for a DO-owned database lives in the DO's SQL. This changes decision 2.

**Writes, revised:**
- **Registry DO:** keeps its SQLite as the source of truth, with name uniqueness and sequencing as today. After each write, it mirrors the changed rows to `DB_ACCOUNTS` in one `batch()`.
- **Index DO:** keeps owning the index writes. The queue calls `ingest` as today, and ingest then mirrors the batch's changed rows to `DB_INDEX` in one `batch()`. Lead and the owner confirmed that a singleton writer is fine when writes are relatively infrequent, which they are: one call per queue batch.
- **Search DO:** owns the catalog and issue-search writes the same way, mirroring to `DB_SEARCH` and `DB_ISSUES` (plat-search).

**Mirroring that converges:**
- Each writer DO keeps a `mirror_outbox` of row keys changed since their last successful mirror, written in the same transaction as the change.
- The mirror batch upserts the current rows (and deletes the gone ones), then clears the outbox entries it sent.
- If D1 fails, the DO's alarm retries. That's the actor-queue pattern from backend-actor. D1 lags the DO by at most one retry and never diverges.
- Upserts are guarded by each row's seq or version, so replays are harmless.

**Read-your-writes, simpler now:**
- A write path that must see something just written asks the **writer DO**, which is strongly consistent. Example: PUT collaborator checks the account in the Registry DO. These paths are rare, so the singleton isn't on a hot path.
- Every other read goes to D1 through sessions (`first-unconstrained`). The bookmark header stays for clients that want monotonic reads across requests.
- `"first-primary"` is no longer needed.

**Unchanged:**
- the four scoped databases;
- the long-poll as ≤3 D1 probes;
- commit FTS per repo in the Repo DO;
- sharding recorded, not built. When it's built, it'll be per-Domain D1 provisioned through the REST API, with ids in DO SQL and a local stand-in for that API.

## Amended (platform-lead, 2026-12-11, with sh-durability): migrations and rebuild
- **D1 migrations are owned by the writing DO:** Registry owns `DB_ACCOUNTS`, Index owns `DB_INDEX`, Search owns `DB_SEARCH` and `DB_ISSUES`. The DO applies them on first use and records the version in its own SQL (the owner's backend-d1 pattern), using sh-durability's `apps/gateway/src/migrate.ts` discipline (numbered, append-only). The SQL files live under `apps/gateway/migrations/<db>/`. There's no `wrangler d1 migrations` step in serve, tests or deploy.
- **D1 is rebuildable:** each writer DO has `remirror(filter?)`, which pages its rows (all, or one repo's or account's) into the outbox, drained by the alarm in bounded batches. Backup covers DO state; restore = restore DOs, then remirror.

## Build (plat-d1)

### (a) spike, 2026-12-11 (githost main 50c603ee; wrangler 4.171.1, miniflare 5.20261203.0-beta in the vitest pool)
**What local D1 does** (apps/gateway/test/d1.test.ts asserts each):
- `withSession`, `getBookmark` and a session's `batch()` all exist and work, in vitest and `wrangler dev`.
- **There are no replicas locally.** Every read reports `served_by_primary: true`. A bookmark is a counter (`00000000-0000000N-…`) that advances per query. `getBookmark()` is null before a session's first query. Any string is accepted as a bookmark, including garbage.
- **Consequence:** no local test can catch a read-your-writes bug, as with the subrequest limit. Correctness against replica lag is by construction and review: request paths read D1 only where staleness is acceptable, and "must see a fresh write" goes to the writer DO.
- `batch()` is atomic: a failing statement rolls back the whole batch.
- **One JSON parameter carries many rows.** `INSERT … SELECT value->>0, … FROM json_each(?)` wrote 2,000 rows in one statement in about 6 ms. The 100-bound-parameter limit doesn't bind the mirror, which writes one statement per table per batch.
- **DO SQL supports triggers.** AFTER INSERT/UPDATE/DELETE triggers write the changed key into an outbox table in the same transaction. That's the mirror's change capture: no write site has to remember to record what it changed (index-do.ts has dozens of them).
- **Several D1 bindings** (DB_ACCOUNTS, DB_INDEX) coexist with no special setup. Each has its own sqlite under the persist dir.

**Cost, local** (vitest pool, load average 380–470 on the shared machine; interleaved blocks of 30 calls; workerd's clock moves only on I/O, so per-call timings are block averages):

| call | ms/call |
|---|---|
| D1 point query (`accounts(logins)` SQL), plain | 7.0 |
| same, in a reused `first-unconstrained` session | 3.7 |
| same, a new session per call | 3.6 |
| same, a `first-primary` session | 5.3 |
| D1 `batch()` of 3 statements | 6.2 |
| Registry DO `accounts()` RPC | 7.8 |
| 50 concurrent: D1 / DO | 268 ms / 358 ms total |

Local D1 is itself a DO inside miniflare, so a D1 call and a DO call cost the same locally (within the noise of a loaded machine). Locally, the move changes nothing measurable. In production the gain is in concurrency (replicas, no single object), which can't be measured here.

**Migrations (per the migrations amendment):** `src/d1migrate.ts`. Files `migrations/<db>/NNNN_*.sql` are bundled as Text (a wrangler `rules` entry, honored by both `wrangler dev` and the vitest pool). The writer DO runs `migrateD1()` in `blockConcurrencyWhile` in its constructor: one `batch()` per file not yet applied, with the version recorded in its own `_migrations` table, list `d1:<db>` (sh-durability's table and API; `schemaVersion`/`setSchemaVersion` move to their `migrate.ts` when it lands). Files use IF NOT EXISTS, because the DO can stop between D1's commit and recording the version. serve.mjs and the vitest config are unchanged.
- **Open edge:** a read of D1 before its writer DO has ever started finds no tables. (b)/(c) readers treat "no such table" as empty, which is true: nothing has been written yet.

**Budget:** `budget.ts` has a `d1` binding kind. Each `first`/`all`/`run`/`raw`, `batch()` and `exec()` counts one; `prepare`, `bind` and `withSession` count zero. Statements stay the runtime's own objects, because a Proxy breaks D1's batch, which reads their private state.

**Design check:** nothing in the spike contradicts the amended design. The mirror is built as triggers → `mirror_outbox` → alarm drain, with one `batch()` per drain step: one statement per table carrying a JSON array of current rows, plus deletes for keys whose rows are gone.

### Fresh reads stay with the write (platform-lead, 2026-12-11, from lead's note)
Only the request that wrote reads its writer DO for freshness: the DO's write RPC returns the rows the response needs. Every other read, including auth, the Overview, lists, feeds and the next request from the same client, reads D1. A client that needs to see its own write carries `x-githost-bookmark` from the write's response, which is the Sessions API's answer. No read path may fall back to the Registry, Index or Search DO "to be safe". That would bring back the singleton hot spot by another door. In review: any DO call on a GET path that isn't per-repo or per-account is a finding.

Current: project/platform@(this commit) (design note); gate: n/a; next: plat-d1 landing (a).

### Deploy-time migrate (with selfhost-lead, 2026-12-11)
Workers read D1 directly, so after a deploy, new code can query a schema that a quiet writer DO hasn't migrated yet. Each writer DO therefore exposes an admin-only `migrate()` RPC that wakes it, applies its pending D1 migrations and returns the versions, and `pnpm setup` calls it for each writer after deploy (sh-setup wires it; sh-durability tests it in the upgrade test). Releases expand before they use, as written practice in the docs, not a mechanism: the setup call closes the window. Missing tables read as empty; a missing column fails loudly.

Current: project/platform@(this commit) (design note); gate: n/a; next: plat-d1 landing (a).

### (b) and (c) built, 2026-12-11 (plat-d1; githost branches plat-d1/b 47733ee3 and plat-d1/c d705c46a, on plat-d1/a d2df5dd4)
**The mirror** (`apps/gateway/src/mirror.ts`, shared by the Registry and the Index):
- **Change capture is by triggers.** Each mirrored table gets AFTER INSERT/UPDATE/DELETE triggers that write the row's key (JSON array of the PK) into `mirror_outbox(n AUTOINCREMENT, tbl, k, UNIQUE(tbl, k))`.
- **Dead end:** `INSERT OR REPLACE` inside a trigger. SQLite applies the *firing* statement's conflict policy to a trigger's statements, so an outer `INSERT OR IGNORE INTO feed …` made the trigger's insert abort or ignore. That surfaced as "UNIQUE constraint failed: mirror_outbox" in events.test.ts. Triggers now do `DELETE` and then a plain `INSERT`. The fresh `n` is also what keeps a drain in flight from clearing a newer change: a drain deletes only the `n`s it read.
- **Drain:** a page of up to 500 keys and 512 KB, sent as one `batch()` with one statement per table. An `INSERT OR REPLACE … SELECT value->>0, … FROM json_each(?)` carries the current rows as one JSON parameter, and a `DELETE … WHERE (k…) IN (json_each)` handles keys whose rows are gone. D1 always gets the DO's current row, so retries and replays converge.
- **Drains are serialized** by an in-memory promise chain. Two concurrent drains could otherwise land an older row after a newer one.
- **A write's RPC awaits up to 8 pages before returning.** One page wasn't enough: a backlog from earlier writes, or a few large feed rows, left the caller's own change behind. The alarm takes the rest and retries failures (5 s).
- **`remirror(filter?)`** pages keys into the outbox with local SQL, and the alarm drains them. Tested: wipe D1, remirror, and D1 equals the DO table by table (registry-mirror.test.ts, index-mirror.test.ts).
- **The first start after the mirror** runs remirror() once (version `mirror:<db>` in `_migrations`), for kept state directories.
- **Subrequests** are the DO's own, never the Worker request's. A Worker's write is still one DO call.

**Reads** (`src/d1.ts`):
- `Query<T>` builders, run via `query()` or `batch()` through the request's session per database. Sessions live in an AsyncLocalStorage set by `index.ts`'s fetch.
- **Bookmark header:** `x-githost-bookmark: accounts=…,index=…`. Requests honor it, and responses carry the newest bookmark the request read or wrote. Registry writes return `{value, bookmark}`, and `registryWrite()` records it.
- **"no such table" means empty.** That's the window before the writer DO first wakes. Selfhost's setup calls `migrate()` after a deploy to close it.

**Registry (b):**
- Reads: `lookupAccounts`, `principals` (`src/registry-client.ts`).
- **Write paths that check an earlier request's write read D1, by the lead's rule:** PUT collaborator, org owners, an agent's owner, org member PUT. In production, a client that creates an account and references it in the next request without sending the bookmark can see a 404 for the length of the replica lag. The battery is unaffected: `/acceptance/repos` resolves writers inside the Registry DO.
- The DO's in-class `accounts()` remains for its own write paths (createRepo's owner and grantees).

**Index (c):**
- Reads: `src/events/index-reads.ts`. It's the DO's own SQL with `done = true` (rid as is). Rows the rid backfill hasn't reached are hidden, not looked up by handle, and appear once the backfill's updates mirror.
- **`readersOf` stays on the DO.** It's the notify consumer's fresh-grant check, with no request path. Its `behind` logic needs the DO's seen_seq and grants from the same snapshot, which a paged mirror can't promise.
- **`wait=`:** up to 3 probes, each a batch of rows + `MAX(seq)` (one subrequest), at 0, step and 2·step, where step = min(8 s, wait/3). `/api/events` ceiling 2 → 4, `/api/repos/{r}/events` 4 → 6 (tests/api/budget.mjs).
- `agentStats` is now one query per page (json_each), where it was 2 statements per agent.

**Not done, recorded:**
- The feed's 90-day retention window (decision 1). Nothing prunes `feed` yet, in the DO or in D1.
- Search (`readableRepos`) reads DB_INDEX now. Its catalog moving to DB_SEARCH is plat-search's.

**Measured:** gateway vitest 244/244 on plat-d1/c, tsc clean. Gates are below.

### platform-lead's read of a/b/c (2026-12-11; a d2df5dd4, b 47733ee3, c d705c46a)
Accepted:
- the mirror (triggers; a new outbox rowid per change, so an in-flight drain never clears a later change; serialized drains; current-row upserts);
- the d1.ts sessions and bookmark ALS;
- idempotent, bounded migrateD1;
- `wait=` as ≤3 probes with ceilings 4 and 6;
- readersOf on the Index DO (notify consumer only, no request path).

One change before b gates: write paths that validate an earlier request's write (PUT collaborator, org owners) ask the writer DO, folded into the write RPC where possible. The freshness rule above keeps *reads* off singletons. Writes are infrequent and already call a DO. Without this, create-then-grant without a bookmark (gh, git, the battery) 404s under replica lag, which nothing local shows.

Current: proposal/plat-d1/c@d705c46a (all three built); gate: a waiting for load; next: land a, fix b's write checks, land b, then c.

### State and owed ports, 2026-12-11 13:20 (plat-d1)
- a = 0c0c454d (rebased on main 84adc801; migrate.test filters `d1:` records). Gate re-running tsc,unit,web (earlier full gate on 70e46b0d: all else green; unit timed out under load, web hit the known flaky search landmark-unique). b and c still need rebasing onto landed a.
- When rebasing (c), port into events/index-reads.ts whatever has landed on main by then:
  - managed/harden-3 (5324198f): the Index Reader's `repos: string[] | null` (a fine-grained token's handles) narrows repoPage, events and reviewPage. Add `repo IN (SELECT value FROM json_each(?))` when it's non-null, and keep harden-finegrained.test.ts passing.
  - collab/names: events with no `types=` leave out `review.%`. agentStats counts the agent's pull_request opened and synchronize rows alongside ref.updated.
- Before the next full gate: `cargo clean -p githost-runner` in cache/target-plat-d1 (a stale CARGO_BIN_EXE path makes binary_serves_the_contract fail NotFound).
- Queued after (a), not blocking b/c: can.ts:185's 403 names an internal action. Each ACTIONS row gets a human `does` phrase (members:admin → "administering this repository (its settings, access or deletion)").

### Remirror after point-in-time recovery: prune (platform-lead, 2026-12-11, with sh-durability)
After a writer DO is recovered to an earlier moment (sh-durability's POST /api/admin/pitr), D1 still holds rows created after that moment, and an upsert-only remirror never deletes them: a deleted account would stay readable. So `remirror({ prune: true })` runs in two phases, driven by the alarm and returning at once: first it re-sends every row, then for each table it pages D1's keys (keyset, ≤500 per query), checks them against the DO's SQLite and deletes the ones that are absent. `mirrorStatus()` → `{ pending, pruning, done_at }` is what the recovery CLI polls. It lives in mirror.ts, so the Index and Search mirrors get it too.

Current: proposal/plat-d1/b (prune to add); gate: queued behind managed and selfhost; next: plat-d1 adds prune to b or a follow-up.

### Forks out of code search (product-lead's call, 2026-12-11)
Following GitHub, forks stay out of code search unless the query says `fork:true` or `fork:only`, or names the fork with `repo:`. There's no stars exception, since githost has no stars. The qualifiers get documented in docs/API.md and in AGENTS.md's search section. plat-search takes it, since it's rewriting the search read paths anyway. When it lands, tests/web/run.mjs's "both README.md results" check (from proposal/plat-d1/reds) changes to expect the fork only with `fork:true`.

Current: plat-search not yet started (waits for (b) and lead's release); next: include in its brief.

## Amendment: what githost holds globally (platform-lead with product-lead, 2026-12-11; PRODUCT.md "What githost holds globally", project/product 8caf3c9)
The owner asked whether githost needs search across repositories. The principle: hold globally only what's truly global and small per entry (names, identities, instance settings). Content stays with its repository. "Mine across repositories" stays with the principal, fed by events. On Cloudflare, scoped DOs scale without limit; a global index of every file or issue is a purpose-built cluster's job.

What changes in this design:
- **DB_SEARCH is dropped.** Repository search (by name and description) moves into DB_ACCOUNTS as `repos_fts` beside `repos`, one row per repo, mirrored by the Registry like the rest.
- **DB_ISSUES is dropped.** Issue and PR full text, labels and qualifiers live per repository in Repo DO SQL (FTS5), like commits.
- **Code search is per repository.** The code-index manifest moves from the Search DO into the Repo DO; segments stay per repo in R2. There's no global catalog.
- **The Search DO is removed entirely.** Its singleton is gone, not just moved off the read path. Its class is deleted in a later migration, after one release.
- **Scope of a query:** code, commit and issue/PR text searches need `repo:`. Up to **5** `repo:` qualifiers are allowed, one Repo DO call each, so a search is ≤5 + auth subrequests. Without `repo:`, or with more than 5, the answer is 422 with a hint naming `repo:`. The one exception is involvement queries.
- **Involvement queries stay global per principal:** `author:`, `assignee:`, `review-requested:`, `mentions:`, `involves:` (including @me), plus state and text terms within that set. They're served from an involvement index in the principal's own Inbox DO: one row per issue or PR they're involved in, with state, title and updated_at. The notify consumer writes it, since it already computes participants. That covers `gh pr status`, `gh search prs --author @me` and "my open PRs everywhere". It's one DO call.
- **Kept global:** DB_ACCOUNTS (names, identities, grants, repo search) and DB_INDEX as built in (c) (the feed is a 90-day window; repo lists are a row per grant). The Overview's "waiting on you" may later come from the involvement index. It isn't moved now.
- **Given up deliberately, until a real need:** code search across everything a principal can read, and org-wide code or issue text search. If one appears, it's engine-driven (Container) and org-scoped.
- **UI:** the global /search page offers repositories, accounts and "involves me" issues and PRs. Code search lives on each repository's pages (design-director).
- plat-search's goal is rewritten to match before it starts.

Current: plat-search not started; gate: n/a; next: rewrite plat-search's brief; tell lead and design-director.

### Additions from lead via product-lead (PRODUCT.md a016138), platform-lead's design
1. **Org index: step two of plat-search, after the principal's index.** It uses the same event-fed mechanism and holds metadata only (state, labels, assignees, author, milestone, title words), no body text. It serves `org:acme is:open label:bug`.
   - **Where:** its own DO per org (`OrgIndex`, `idFromName("org:<id>")`), not the org's Account DO. The Account DO is the hot owner the org-facts fold is taking load off, and one write per issue event in a busy org shouldn't share its single thread with auth. One DO per org scales per org, as Repo DOs do per repo.
   - **Bounds:** ~0.5 KB per issue or PR against a DO's 10 GB cap is ~20M items per org. A query is one DO call.
   - **Who may read:** the org index answers only for repos the caller can read. It keeps each item's repo id and filters by the caller's readable repos for that org, a set computed once per query from the folded org facts plus the caller's grants and passed in.
2. **A person's index also holds the items of the agents they own** (`author:<my agent>`, "open PRs by my agents"). The notify consumer writes an agent's involvement rows into its owner's Inbox DO too, one extra write and one level only. The owner comes from the Bot's owner (agent_owner). Org-owned agents' items are already in the org index.
3. **Qualifiers map exactly to GitHub's:** `author:`, `assignee:`, `mentions:`, `review-requested:`, `involves:` with `@me` or a login that's the caller or one of its agents; plus `is:`, `label:`, `draft:` and title words.
   - With no scope (no `repo:`, `org:` or such an involvement qualifier), the answer is 422 in GitHub's Validation Failed shape (`resource: "Search"`, `field: "q"`, `code: "missing"`), with a hint naming `repo:`, `org:` or `involves:@me`.
   - An involvement qualifier naming someone else without `repo:` or `org:` gets the same 422.

Current: plat-search not started; next: brief with steps (1) per-repo search + principal index, (2) org index.

## Storage audit: every store against the 10 GB cap (platform-lead, 2026-12-11)
Each D1 database and each DO's storage caps at 10 GB. Bulk bytes belong in R2. Retention windows are product-lead's (PRODUCT.md "How long githost keeps things", project/product 3176515): who-did-what and the work itself are kept forever; notifications, logs, feed and delivery detail expire. The inventory (main 127ce622) was taken by an explorer and checked against the code; file:line references are in its report, summarized here. Rates are "busy" figures for an agent-heavy repo or instance, chosen to find the first wall, not averages.

**One rule found on the way:** `repo/export.ts` snapshots by `CREATE TABLE _x_t AS SELECT *`, so during an export a DO briefly holds its exported data twice. Until that changes, a Repo DO's usable cap is ~5 GB, not 10. → sh-durability: snapshot without a full copy (page by a consistent high-water seq or rowid instead), or every bound below halves.

### Repo DO (one per repository)
| table | row | grows per | busy rate | today | bound or split |
|---|---|---|---|---|---|
| ref_log | ~200 B | ref update | 10k/day → 0.7 GB/yr | forever, no prune | **Kept forever, stays in SQL.** About 25M updates fit in 5 GB, roughly 7 years at the busy rate. The acceptance /log returns every update in one response, so archiving to R2 would make that endpoint's reads grow; SQL keeps it one DO call. Revisit at 2 GB (an alarm logs it). |
| commit_pushes | ~200 B | commit pushed | 30k/day → 2 GB/yr | forever | **Kept forever** (provenance). The same bound and the same 2 GB revisit. This is the first Repo table to reach a wall at extreme rates. Its archive path is R2 segments by seq past 1 year, with a manifest. Not built now. |
| repo_events | 1–10 KB (≤120 KB) | event | 10k/day × 5 KB → **50 MB/day: 10 GB in ~200 days** | sent rows flagged, never deleted | **The urgent one.** It's an outbox, not a record: the feed and webhooks have their own. Delete sent rows older than 7 days (the queue's redelivery horizon) in bounded alarm pages. |
| ci_events | event + payload | CI event | like repo_events | never deleted | **Same outbox treatment:** delete sent rows after 7 days. |
| hook_deliveries | ≤256 KB | event × hook | 20 hooks × 500 × 256 KB = **2.5 GB worst** | 500 per hook | **30-day window** (product), plus the 500 per hook cap, and stored bodies cut at 64 KB, so the worst case is 640 MB. |
| issues, comments, reviews, verdicts, revisions, issue_events, releases, decisions | 0.2–5 KB, bodies inline | issue/PR activity | 2k comments/day × 2 KB → 1.5 GB/yr | forever | **Kept forever** (product). About 3 years at a rate no human repo reaches. Archive path when a repo reaches 2 GB here: closed items older than 1 year move to R2 segments under `archive/{key}/`, served through the same paged API, exported (sh-durability's prefixes). Not built now. |
| ci_runs, ci_suites, ci_statuses | ~200–500 B | run / sha | 1k runs/day → 0.2 GB/yr | forever | **Kept forever** (run records). Small. |
| ci_checks (steps, output inline) | ≤1 MB each (MAX_JSON) | job | 3k jobs/day × 20 KB → **22 GB/yr** | forever | **Kept forever, made small.** Cap `output.summary` and `output.text` at GitHub's 65,535 characters each, and steps at 1,000 × name/status/times. Past 90 days, move `output.text` and `steps` to R2 with the log, keeping title, summary, conclusion and times in the row. Then a check row is ≤2 KB after 90 days: 3k/day → 2 GB/yr. → ci-lead. |
| ci_annotations | ≤1 KB, 1000 per check | check | heavy with lint | forever | **Expire with the log at 90 days, with no count cap** (product-lead). Afterward the check run reports how many it had and that they expired. |
| ci_artifacts, ci_caches, ci_summaries | metadata | upload | | rows kept after expiry | Bytes in R2 already expire (90 days, LRU). **Delete expired and evicted rows** 90 days after expiry. → ci-lead. |
| CI full logs (R2 `ci/{key}/logs/`) | ≤64 MB | job | | **never deleted** | **90 days from the job's `completed_at` row time** (not lifecycle), with a repository setting to shorten it. Not counted toward plan storage. → ci-lead. Live parts keep their 7-day lifecycle rule: they're never exported. |
| packs (R2), release assets (R2) | bytes | push / upload | | | R2. Unbounded by design; counted toward plan storage (managed). |
| commits FTS (moving here from Search) | | commit | 1.3M commits (linux) | | **External-content FTS5:** store oid, time and author id. Display fields for a result page come from git in one engine call. About 0.3 KB per commit, so 1.3M commits is 0.4 GB. → plat-search. |
| issue/PR FTS (moving here) | | issue/PR | | | **External-content FTS5 over the issues/reviews tables** (`content=`), so text isn't stored twice. The index is about the size of the text it covers. → plat-search. |
| code search | manifest ≤8 segments | push to default | | | Manifest in SQL (small); segments stay in R2. Segments aren't exported: they're rebuildable from git, and BACKUP.md says so. → plat-search. |

### Account DO (one per account)
- Small everywhere: tokens, members, teams, and agents (≤10,000).
- The org `repo_events` outbox gets the same 7-day prune as the Repo DO's.
- Revoked and expired PATs: delete 90 days after revocation or expiry, or they accumulate for agents that rotate daily.
- Bound: under 100 MB for any realistic org.

### Registry DO and DB_ACCOUNTS (instance-wide)
- Accounts, repos and grants are ~150 B each, plus repos_fts (~300 B per repo with description).
- 10M repos + 10M accounts + 30M grants is about 9 GB, near the cap at a GitHub-like scale, far beyond githost's for years.
- **Split, recorded and not built:** shard by account-id hash into a fixed number of databases (the owner's DO-owned D1 path). Reads touch one shard by name, or a fixed number for lists, so the subrequest count stays fixed. Trigger: 2 GB.

### Index DO and DB_INDEX (instance-wide)
- **The feed has no 90-day window today,** in the DO or in D1. It's the instance's fastest-growing store.
- **Bound with the window:** events/day × 90 × row size ≤ ~5 GB. At today's ~1 KB rows that's ≤55k events a day instance-wide.
- So, three changes:
  - **(1)** Prune past 90 days, in bounded alarm pages, by the row's `at`. The mirror deletes follow automatically.
  - **(2)** Slim feed rows to ~300 B: ids, type, seq and a small summary. Full payloads stay with the repo's own event APIs. That raises the ceiling to ~180k events a day.
  - **(3)** A cursor older than the window gets **410** with a resync hint (product).
  - Beyond ~180k events a day, the recorded split is the feed sharded by repo-id hash into a fixed number (4) of D1 databases. A read probes all 4 in one request each, a fixed count.
- review_index (~1 KB per PR, instance-wide): **drop items closed more than 90 days ago.** The Overview shows active work; "my closed PRs" comes from the involvement index. The bound is then active PRs × 1 KB.
- access, team_grants, repos, accounts and org tables: rows per grant or person, the same scale as DB_ACCOUNTS. Same split path.
- → plat-d1, as part of (c) or right after it. The DO and the D1 share the bound because the DO is the source of truth.

### Inbox DO (one per principal)
- threads (~500 B) have no retention today. **Window (product):** everything gone 5 months after its last update. A busy agent at 10k threads a day is ~750 MB at steady state, which fits.
- seen: already pruned at 7 days.
- **Involvement index** (new, plat-search): ~300 B per issue or PR involved in, kept forever. That's 3.65M a year for an extreme agent, ~1 GB a year. Split if ever needed: by year, into R2 segments for closed items. Not built.
- → platform (Inbox prune).

### OrgIndex DO (new, plat-search step two)
- Metadata only, ~0.5 KB per issue or PR in the org: ~10M items in 5 GB. Kept forever.
- Split if an org ever nears it: closed items older than 1 year move to R2 segments. Not built.

### Search DO
- Removed (amendment above). Its global `commits` table was the instance's largest unbounded store, every commit of every repo, and it goes with it.

### What this asks of whom
- **plat-d1:** the feed 90-day prune, slim rows, the 410 for old cursors, and the review_index closed-item prune, with (c).
- **platform (a worker after plat-d1):**
  - repo_events, ci_events and the Account outbox: a 7-day prune of sent rows;
  - hook_deliveries: 30 days, 64 KB bodies;
  - Inbox: 5 months;
  - revoked PATs: 90 days.
- **ci-lead:**
  - CI logs: 90 days from completed_at, with a per-repo setting;
  - check output and steps: capped, then moved to R2 past 90 days;
  - expired artifact and cache rows: deleted;
  - annotations: per product's answer.
- **plat-search:** external-content FTS, commits and issues per repo, manifest in the Repo DO.
- **sh-durability:** export without a full-table copy; `archive/{key}/` added to the export prefixes for whenever the archive is built.
- **Not built now:** R2 archiving of kept-forever tables, and sharding. Each has a trigger at 2 GB, and an alarm-time size check logs when a store crosses it, so we learn before the wall.

Current: audit recorded; gate: n/a; next: tell lead, product-lead (annotations), ci-lead, sh-durability, plat-d1.

### The two calls, back with platform-lead (2026-12-11)
- **No D1 per repository.** I agree on the merits. DO SQL is the fastest storage. githost's repositories are agents' working repositories, not crowd-read monoliths. A hot repository's path is the cached state read (§6). I'd revisit with numbers.
- **Org facts: a simpler form, built after (c).** The bounded window made the queue-propagated fold mostly redundant. With a 60 s staleness bound, the repo already re-asks the owner once a minute. So I build only the cache: the Repo DO keeps ownerView's answer for the subject's org facts for ≤60 s, refreshes it with one ownerView call when it's older, and re-asks once on a refusal, so a member added seconds ago isn't refused.
  - No index-consumer fan-out to repos, and no membership seq plumbing. That's less machinery for nearly the same effect: a busy org costs ≤1 ownerView per repo per subject per minute instead of one per request.
  - Revocation stays immediate, through verify on the caller's own Account DO. Membership removal takes ≤60 s, documented in API.md.
  - Measure before and after with the battery's concurrent-push case.
  - The earlier "fold via the index consumer" text above is superseded by this.

Current: n/a; next: the org-facts cache, after (c) (plat-d1).

### Queue after (b), 2026-12-11 15:10 (plat-d1)
- (b) approved at proposal/plat-d1/b b2745c78 (ca7e292e Registry reads, 12dfdb25 prune, 084262c6 sync with two doors, b2745c78 comment). Gates after plat-retain's stack. Then: land under the lock, tell sh-setup about `POST /api/admin/mirror/sync` → `{pending, accounts:{pending,pruning,done_at}}`, repeated until pending 0.
- (c): rebase. Port harden-3's `repos` filter and collab/names' feed changes if they've landed. The Index joins mirror-sync.ts with sync(), and its migrate() goes.
- (d) the feed window (storage audit): 90-day prune by `at`, slim rows ~300 B, 410 for old `after=`, review_index drops items closed >90 days, a 2 GB size log.
- (e) org facts (reads.md 7739e476): the Repo DO caches ownerView's org facts ≤60 s per subject and re-asks once on a refusal. No fan-out, and revocation untouched. API.md: removal takes effect within 60 s. Measure ownerView calls per push in the battery's concurrent case, before and after.
- Then the can.ts 403 wording.
- (e) org facts, addition (platform-lead, 2026-12-11): plat-retain's search S1 (b8b542a6) adds a second ownerView caller, `subjectHere()` in auth/authorize.ts, which Repo.search calls. The 60 s cache must cover it as well as authorize().
- Bookmark cookie (own branch, after (c)): it lives in apps/web, because the web worker calls the gateway with a bearer session. A write response with x-githost-bookmark → page response appends Set-Cookie githost_bookmark (HttpOnly, Lax, Max-Age 60, Path=/). The middleware sends it back as x-githost-bookmark, and the header wins at the gateway. Touch only middleware + one helper, and tell design-director when starting. sh-signin's redirects append several cookies, so use append.
- (d) known breakage at 5c3c0cd5 (proposal/plat-d1/d-wip): `while (await runDurableObjectAlarm(ix()))` loops never end, because the retention passes keep a future alarm. Bound them, or loop on mirrorStatus. retention.test "outbox prune runs from the Repo DO's alarm" needs the keep-newest-300 rule. Also switch Mirror.sizeCheck to plat-retain's warnIfLarge (storagewatch.ts) for the DO side.

### Handover: (a), (b) and (c) landed, 2026-12-11 (plat-d1)
**On githost main:**
- (a) ad75426e: DB_ACCOUNTS/DB_INDEX bindings; D1 migrations owned by their writer DOs (`migrations/d1-<db>/`, recorded in the DO's `_migrations` as `d1:<db>`).
- (b) f3b4e1bb (2e359456..f3b4e1bb): the Registry mirrors to DB_ACCOUNTS through `mirror_outbox` (triggers; drained by batch(); the alarm retries). Every registry read on a request path comes from D1 via sessions (`src/registry-client.ts`, `src/d1.ts`). Writes that check an earlier request's account ask the DO (`accountsForWrite`). The mirror prune is `remirror({prune:true})` + `mirrorStatus()`. Post-deploy sync: `src/mirror-sync.ts`, behind POST /api/admin/mirror/sync (site admins), /internal/mirror/sync (loopback; serve.mjs waits for pending 0, 60 s deadline) and sh-setup's /-/setup/migrate.
- (c) f8f14f2e (c3f6f8a4..f8f14f2e): the Index mirrors to DB_INDEX the same way. Every cross-repo read comes from D1 (`src/events/index-reads.ts`, with harden-3's token `only` filter ported). /api/events?wait= is ≤3 D1 probes (ceilings: /api/events 4, /api/repos/{r}/events 6). The Index joins mirror-sync. Only `readersOf` (notify consumer) still reads the DO.
- Also: reds 82e5db27 (limits page-view test by bursts; search results labeled by full_name).

**Gates:** each landed with the full gate green on its SHA (11 suites; ui not run where no pages changed). See LANDING rows 142–144.

**Measured (local, under load):** D1 ≈ a DO call (3–7 ms). The win is replica spread in production, which can't be measured here. Local D1 has no replicas, so read-your-writes rests on the bookmark header (and soon the cookie) and on accountsForWrite.

**Open, in order** (details above under "Queue after (b)" and the notes after it):
1. Bookmark cookie in apps/web (own branch; middleware + one helper; tell design-director).
2. (d) feed window, at proposal/plat-d1/d-wip 5c3c0cd5: 90-day prune + feed_window + 410, slim rows (C), v3 repo events from the Repo DO (≤300, ≤90 d), outbox keeps newest 300 (Repo only), review_index closed > 90 d, size log. Known breakage is listed above. Still to do: tests (collab.mjs payload asserts → v3 endpoint; events.test body length), docs (RETENTION.md, API.md webhooks wording, reads.md).
3. (e) org-facts 60 s cache in the Repo DO, also covering subjectHere() (search S1). Measure ownerView calls per push in the battery's concurrent case, before and after.

### Round: cookie, (d), (e) ready, 2026-12-11 (plat-d1)
**Approved, queued in LANDING after search-1** (the lock is free; land-2, harden-4, search-1 ahead):
- Bookmark cookie, proposal/plat-d1/bookmark-cookie ab476410. apps/web `lib/bookmark.ts` + middleware (+7) + `api()` takes a `Bookmarks`. The test browser in tests/web keeps the cookie and checks it on the revoke form post. land-3 also touches lib/api.ts: whoever lands second merges.
- (d), proposal/plat-d1/d 49234d33 (lead's two fixes in):
  - feed_window is written ahead of the deletes via prunePrefix's `before` hook. The outbox drains in n order, so D1 never shows rows gone with the old window.
  - `sha` and `ref` are in slimData's IDENTITY. Identity keeps the source key order (provenance's JSON check) and one level of objects (delegation's chain hops); lists keep the first 4 and the last (the dashboard's `sessions.at(-1)`).
  - Index alarm-loop tests use a bounded `settle()` on mirrorStatus, because the retention alarm stays set.
- (e), proposal/plat-d1/org-facts 6644b6ff, sent for review:
  - Repo DO `access(login, fresh?)` returns {part, owner, cached}. The owner view is cached per subject in memory for ≤60 s (max 1000 subjects).
  - authorizeAll is 1 + repos calls; with a `want` (git, /api repo routes, /api/v3 route action), a refusal on cached facts re-asks fresh once. authorizeAs asks fresh.
  - API.md: removals take effect within 60 s.
  - **Still to do when search-1 lands:** subjectHere() should call the Repo DO's own `ownerFacts()` instead of `accountStub().ownerView()`.

**Measured, (e), battery without the large repo, `OVIEW`/`GITREQ` log lines counted in serve output (instrumentation never committed):**

| | ownerView calls by the 5 concurrency agents | their git requests | ownerView, whole battery |
|---|---|---|---|
| before (main f8f14f2e) | 115 | 115 | 633 |
| after (6644b6ff) | 5 | 115 | 13 |

So a push (2 git requests) went from 2 ownerView calls to ~0: one per agent per minute. The battery passed 44/44 both times.

Current: cookie and (d) approved and queued; (e) in review; next: land cookie, then (d), under the lock after search-1; port subjectHere into (e) after search-1.

### Round: all three landed, plus H4, 2026-12-12 (plat-d1)
- Bookmark cookie: **landed 8683a0f2.** (d) the feed window: **landed cbea5175.** H4 rate limits everywhere: **landed 7826b0b3.** (e) org facts: **landed ffe78fa9.**
- (e) as it landed is five commits: the cache; Want.write and coalescing; subjectHere on ownerFacts(); tests that accept H6 invitations; and **Want.fresh** (3022c868).
- **What the gate found:** the first full gate failed api/1 and api/2. `GET /api/repos/:r` and `GET /api/v3/repos/:o/:r` reported the cached role for up to a minute after a base role was raised or a team grant given. These answers *are* the caller's role, and no refusal ever made them re-ask.
- **Rule (platform-lead approved):** decisions keep the cache, and a refusal re-asks. Answers that report the caller's role ask fresh (`Route.fresh` in v3, `repoCtx(..., fresh)` in /api). Both cost the same Worker subrequests, because the Repo DO makes the owner call.
- The code-budget ref-only push went from exactly 6 to ≤6: 5 on cached facts.
- **Dead end:** a gate on a stale node_modules fails at build (managed/front's @fontsource). Run `pnpm install --frozen-lockfile` after main adds packages.
- **Still open, small:** keepNewest counts only *listed* events (platform-lead's follow-up to (d)). Branch plat-d1/keep-listed exists with no commits. The next piece is 4c-people (tenants.md spec), built now, landing after plat-tenant's 4c+4b and facts and plat-push's access.

## Tenants: complete isolation (platform-lead, 2026-12-12; the owner's direction via lead, githost-product's constraints)

**The principle (owner, agreed by githost-product, PRODUCT.md "Tenants"):** a tenant is a root project, an org or a person's own account. Everything that holds a tenant's content lives in stores of its own, mods' dispatch namespace included. Only a thin directory is shared, and the 10 GB caps apply per tenant.

githost-product's constraints:
- hold at hundreds of thousands of tenants (githost.ai's free tier makes every person one);
- self-hosting needs nothing beyond a plain account.

### The store per tenant: a Tenant DO, not a D1 per tenant

Per-tenant D1 loses on all three counts that matter here (Cloudflare docs, read 2026-12-12):
- **Bindings are static.** A Worker can only use a D1 that's bound at deploy, so a database created at runtime is reachable two ways.
  - Through the REST API: no Sessions API ("not yet available via the REST API"), so no read-your-writes and no replication. It's a fetch to api.cloudflare.com per query, under account-wide API rate limits, with an account API token in the running Worker.
  - Through a per-tenant user Worker in a Workers for Platforms namespace, which can carry a D1 binding set at upload. That's a paid add-on, which breaks "a plain account", and Sessions in user Workers isn't documented.
- **Scale:** D1 allows 1,000,000 databases per account (100,000 included). It fits, but each create is an API call holding an account credential, and each delete is an external deprovision that must run before local state is cleared (the owner's backend-d1).
- **Local:** there's no runtime D1 creation in workerd, so the stand-in would differ from production exactly where it matters.

**A Durable Object per tenant has none of these problems.**
- `TENANT.idFromName("t<accountId>")`. It's created on first use with no credential, there are millions of them, its SQLite is capped at 10 GB per object, and it runs the same locally.
- Privacy by construction: a request for tenant T can only reach T's object by name. No shared table exists to filter wrongly.

So the decision is: **one Tenant DO per root project is the tenant's index store and its read path.** It's coordinated and written the same way the Index DO is now. The Index DO holds feed, repo lists, review index, org members, teams and team grants for everyone today. Those tables move into each tenant's DO, keyed by nothing global.

### What stays in the thin directory (the Registry and DB_ACCOUNTS, global by nature)

- names: account logins → account id, type, owner id, **tenant id**; repository full names → repository id, tenant id;
- identities and sign-in: identities, sessions and invites, as sh-signin keeps them in Registry SQL; credentials still verify in each Account DO;
- instance settings;
- the tenant table: tenant id → kind, location hint, replica count (below);
- **public** repositories' search facts (name, description, pushed_at). Public information is the directory's business, like GitHub's Explore. A private repository's facts move to its tenant. Note for S2: it puts every repository's facts into DB_ACCOUNTS. That's right for the current goal; when tenants are built, private rows move.

The directory never holds content: no feed, no issue text, no member lists, no grants beyond names.

### What moves per tenant

- **Tenant DO:** the tenant's feed, repository list, review index, org members, teams and team grants (the org mirror), the OrgIndex (org: search), and private repositories' search facts.
- **Already per tenant:** Repo DOs, Account DOs and Inbox DOs are per object. Search moved into Repo DOs (S1). Nothing changes there except that each is tagged with its tenant.
- **Mods:** one dispatch namespace per tenant is githost-product's V8/V9. Workers for Platforms is a paid add-on, so on a self-hosted plain account mods need a fallback, for example running in the tenant's Container or being off. That's flagged for V8, not decided here.
- **DB_INDEX goes away.** DB_ACCOUNTS stays as the directory's replicated read copy.

### The one cross-tenant flow: a person's own view

A person's dashboard, their repositories across orgs, and their inbox are fed **into the person's own tenant** (their Tenant DO and Inbox DO) by the event consumers, never read across tenants. The dashboard is one call; an org page is one call to the org's Tenant DO.
- What's fed is only what the person may see: items of repositories they hold a role on, the same rule as today's readersOf.
- **Leaving hides at once.** githost-product wants items gone on read the moment access goes.
  - Removing a member or collaborator already makes one write to the org's Account DO or the Repo DO. That write also makes one call to the removed person's Tenant DO, which drops the org's or repository's rows in the same request. That's immediate, and bounded by one per removal.
  - Team removals and base-role changes, which can affect many people, go through the queue in bounded pages, so they take seconds.
  - Opening an item always checks the Repo DO, so nothing stale is ever readable, only listed briefly.

### Hot tenants: replicas the tenant owns

A Tenant DO serializes its reads. Most tenants are small, but a large org's dashboard and lists could saturate one object.
- The mechanism is the D1 mirror pattern pointed at DOs: the Tenant DO's outbox also feeds N replica objects (`t<id>/r<k>`), and readers pick one by hash of the reader. Freshness follows the same rule: only the request that wrote reads the writer.
- N is in the directory's tenant table and is 0 by default. It's raised when a tenant's read rate passes a threshold, measured from the Tenant DO's own counters.
- The replicas still belong to the tenant, so isolation holds. That's my judgment on hot tenants.

**Second option (the owner, 2026-12-12): an instantiated D1 per hot tenant**, the backend-d1 pattern from the owner's backend skills.
- The hot tenant's Tenant DO provisions its own D1 through Cloudflare's REST API, stores the database id in its SQLite, mirrors to it the same way the Registry mirrors to DB_ACCOUNTS, and deprovisions it before clearing its own state.
- **When:** the owner expects no tenant to exceed a DO's ~1,000 requests a second, so neither option is built now. Reach for replica DOs first (no credential, same local runtime). Use instantiated D1 if a tenant outgrows that, or needs D1's read replication across regions.
- **Why it's postponed:** the code is easy; testing is the hard part. Miniflare has no mock of Cloudflare's API, so it means mocking that API (create, delete and query a database) and backing local D1 with node's SQLite.
- Reading a database created at runtime still needs a binding or the REST API (see "The store per tenant" above). Whoever builds it decides how reads reach it then, for example through a Workers for Platforms user Worker on githost.ai.

### Build order (after the current goal; not started)

1. TENANT DO class; tenant id in the directory (accounts and repositories); events carry their tenant.
2. The index consumer writes each event to its tenant's DO as well as the Index DO, and a bounded backfill runs per tenant from the Index.
3. Reads switch per surface: org pages and lists to the org's Tenant DO; the dashboard and "my repositories" to the person's, fed by the consumers; the direct-removal hide.
4. Remove the Index DO's content tables and DB_INDEX after one release (expand, then contract).
5. Replicas for hot tenants, when measurements show a tenant that needs them.

Each step keeps the subrequest rule: every read is one tenant call, and every write's fan-out goes through queues in bounded pages.

**How this squares with the current goal:** the goal says cross-repository reads come from D1, and that's what's on main now (DB_INDEX). With tenants, those reads become within-tenant (one Tenant DO) or personal (one call), and only the directory stays in D1. That's a change to the goal for lead to make when this is scheduled. Until then, the current work carries on.

**Accepted (2026-12-12):**
- lead: the goal is updated to carry this. Order: finish S2, (d), (e), H4 and the push speedups first, then the tenant build. Staging runs on today's design meanwhile.
- githost-product: on self-hosts, mods run in the tenant's Container, never off (notebooks/mods-2026-12-12.md).
- S5's OrgIndex isn't built as its own class; it goes into the org's Tenant DO.
- Sizing: steps 1–4 about $80 with one worker; step 5 when a hot tenant is measured.

Current: design accepted; gate: n/a; next: in-flight work lands, then staff the tenant build.

## Sign-in settings and identities from D1 (plat-d1, 2026-12-12; platform-lead's brief)

GET /api/instance and /api/signin (every public front-page view) and GET /api/me/identities asked the
Registry DO each time. Now the Registry mirrors `SignInSetting` (name, join, claimed, policy, domains:
one key/value table) and `SignInIdentity` into DB_ACCOUNTS (accounts D1 0004, registry v5 in githost
4f137e83, renumbered if plat-tenant's v0.3.0 lands first). Reads go through the request's D1 session:
settings are one query; identities one batch (marker + rows by loginLc, ≤ MAX_IDENTITIES). Registry
migration queues the existing rows and then a `mirrored` marker row; until the marker is in D1 a read
falls back to the DO, so a deploy never shows an empty sign-in page. Settings writes (instance name,
policy, unlink) return `{value, bookmark}` and the route sets x-githost-bookmark, so the admin reads
their own change. Budget audit: each of the three routes ≤ 2 subrequests; test/signin-mirror.test.ts
reads with a REGISTRY that throws.

Stays on the DO, and why:
- writes and resolves (signinLink, signinResolve, signinJoin, setRevoked, createRepo, ...): the DO is the truth and serializes them.
- accountsForWrite: read-after-write right before a write; a lagging replica would be wrong.
- mirror sync / remirror: the mirror's own machinery.
- admin-only reads (exportAccounts, signinAdmin with its invites, the admin account export's identities): the operator's traffic, where read-your-write matters and volume is tiny.

Landed githost e49b2d7b (plat-d1, 2026-12-12), after v0.3.0: registry v6, accounts D1 0005. The
gate's signin suite caught a read-after-write gap: linking an identity (signinLink), restoring one
(signinRestoreIdentity) and signing in (signinResolve stamps lastUsedAt and email) changed mirrored
rows without flushing, so the next read of /api/me/identities from D1 missed them until the alarm.
They now return `Written` through registryWrite like every other mirrored write (c7957309). The rule
for whoever adds a write to a mirrored table: if a person reads it back next, flush (this.written).
The Worker's subrequest count is unchanged (the flush runs in the Registry DO). The sign-in callback
isn't in tests/api/budget.mjs.

## agent_owner: one shape (platform-lead approved, 2026-12-12; plat-d1 building)

`agent_owner` is `{login, type} | null` everywhere (was a bare login except GET /user/agents); type is
User | Organization | Bot, or null when unknown. Directory reads (lookupAccounts/accountsQuery) self-join
accounts on the owner in the same D1 query: always current, and a renamed or deleted owner gives null.
Account DO: AccountInfo.ownerType, written at agent creation. Actor rows: one `*_owner_type` column per
table that already keeps the owner, one migration per DO aspect (in this release's migration where the
aspect already has one), written from Actor.ownerType. Rows and agents from before show type null: no
lookup at read, no guessed type. API.md says so; CHANGELOG "Behavior — API" under Unreleased.
