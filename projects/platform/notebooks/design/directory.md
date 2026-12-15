# The directory: target design (plat-fetch, 2026-12-14)

The directory is githost's global map from names to ids: which accounts and repositories exist,
what they're called, where they live (their tenant), and the public facts search reads. This
section describes the **target**, as the system assembles it in `system-design.md`, not today's
gateway. Its history and reasoning are in `registry-design.md`. Landing 2 (D1 directly, the
Registry DO deleted) is today's code. Facts move to their own stores in landing 1, and owned agents
leave in piece 3. Both are below, as they'll stand.

## What it is, and which Worker defines it

**The directory is not a Domain: no Durable Object fronts it.** It's D1 databases, written by
plain batches from the Workers that make each change, under one rule: **every table has exactly
one writer**, one module in one Worker. D1 has no read-only binding (checked against Cloudflare's
docs today), so a Worker that binds a database can write all of it. **The binding is therefore the
boundary**, and the design splits databases where the writers' trust differs:

| Database | Binding | Written by (Worker) | Bound by (reads) | What it holds |
|---|---|---|---|---|
| `directory` | `directory` | **auth** (accounts' names) and **repo** (repositories' names) | auth, repo, api, web, mcp | names → ids, ids → names, tenants, redirects, id blocks |
| `signin` | `signin` | **auth** only | auth only | sign-in identities, invites, the instance's sign-in policy, the site-administrator list |
| `facts` (`facts_<i>`, F stores) | `facts`… | **repo** (Tenant's alarm) | repo, api, web, mcp | public repositories' search facts, FTS, recency, reach |

**Why these Workers.**
- **auth writes accounts' names**, because the Account Domain is defined there, with credentials
  and the principal key (carrier.md, "The Worker layout"). An account's create is the
  `account/create` part 1 at the Account, in the same request. *If plat-retire's section places
  Account elsewhere, the accounts writer moves with it, and nothing else here changes.*
- **repo writes repositories' names and the facts**, because RepoService defines the Repo and
  Tenant Domains that make those changes: repo/create, repo/delete, and Tenant's facts and reach.
- **Sign-in leaves the shared database for `signin`, which only auth binds.** `SignInIdentity`
  maps a provider's subject to a login, so whoever can write it can take over an account, and
  carrier.md keeps that power out of the Workers that handle untrusted input. The
  site-administrator list goes with it (`signin.admins`), because it's authority and the shared
  directory must hold none (below).
- **git binds no directory.** It handles the most untrusted input (packs, and hooks through the
  Worker Loader). It resolves `owner/repo` in the call it already makes to repo: git's route on
  RepoService takes the name and answers with the repository's id and claims context. That's no
  extra subrequest for git, and one D1 read inside repo's invocation.
- **api, web and mcp bind `directory` and `facts` for reads.** Listings, profiles and search are
  their highest-volume reads, and one D1 query is cheaper than a hop to repo for each. They never
  write it. That's enforced by code, not the binding: a test reads each Worker's module graph and
  fails if any of them imports a directory write module, or if any module outside a table's writer
  writes that table (below). *Open question 1 asks whether lead wants the binding boundary here
  too.*

**The shared directory holds no authority.** Every column is a name, an id, a placement, a
redirect or a display copy. Nothing authorizes from it:
- access is checked at the Domains, from claims and their own rows;
- `site_admin` leaves `directory.accounts`. Its authority is the Account row's `siteAdmin`, the only
  thing verify mints the seal's claim from, with no subrequest. `signin.admins` is an index ("who are
  the admins", and the first-admin claim's lock), written after the row (plat-retire, 2026-12-14);
- `revoked` stays a listing copy, and revocation's truth is the agent's own DO.

So a front that wrote the directory through a bug could misname or hide things, but couldn't
grant itself anything.

## Tables, each with its one writer

`directory` (one D1 database; split later by tenant through `id_ranges`, registry-design.md "If
the directory is split by key later"):

| Table | Columns (target) | Writer: module · Worker · when |
|---|---|---|
| `accounts` | id PK AUTOINCREMENT CHECK (id < 2^40), login, login_lc UNIQUE, type CHECK IN ('User','Organization'), created_at, creator_id, revoked, retired_at, login_v | `accounts-d1` · auth · account/create part 1; revoke, retire and creator copies from Account's sagas; rename |
| `owner_redirects` | login_lc PK, account_id, at | `accounts-d1` · auth · an owner rename |
| `account_tenants` | id PK, tenant | `accounts-d1` · auth · account/create (the tenant is the account's own id for a root, else its owner's) |
| `tenants` | id PK, kind, hint, replicas | `accounts-d1` · auth · account/create of a root account |
| `id_blocks` | b PK AUTOINCREMENT, owner_id | `accounts-d1` · auth · the Account `agents` aspect taking a block (piece 3) |
| `repos` | id PK AUTOINCREMENT CHECK (id < 2^40), owner_id, name, name_lc, created_at, state CHECK IN ('pending','ready','deleting'), at; UNIQUE (owner_id, name_lc) | `repos-d1` · repo · repo/create (pending, then ready); repo/delete (deleting, then released); the sweep; rename |
| `repo_redirects` | (owner_id, name_lc) PK, repo_id, at | `repos-d1` · repo · a repository rename; a create at the name ends it |
| `repo_tenants` | id PK, tenant | `repos-d1` · repo · repo/create, repo/delete |
| `instance_meta` | k PK, v | the migration only (`storage_epoch`) |
| `refusals` | reason, with named CHECKs | nobody: `refuse()`'s insert exists only to fail a batch |
| `d1_migrations` | wrangler's | `wrangler d1 migrations apply` before a deploy; `applyD1` locally |

`signin` (auth's own database):

| Table | Writer |
|---|---|
| `identities` (provider, issuer, subject PK; account_id, email, created_at, last_used_at) | auth's sign-in aspect (`signin-d1`) |
| `invites` (email PK, invited_by, created_at, used_by, used_at) | the same |
| `settings` (key PK, value) | the same, for administrators only |
| `admins` (account_id PK, at) | the same. It's an index, not authority: grant and revoke write the Account row first, then this as a must-not-be-lost step. The first claim is a conditional insert here while it's empty, then the row is set, and a retry sets it again |

Identities move from login to `account_id`. A rename then touches nothing here.

`facts` stores (registry-design.md "Facts: off the shared database"; F = 1 today):

| Table | Writer |
|---|---|
| `repo_facts` (id PK, tenant, owner_lc, name, full_name, description, default_branch, pushed_at, state_v, vis_seq, public), `repos_fts`, `repo_recency` (triggers) | Tenant's alarm, `facts-d1` · repo: one coalesced write a run to `factStore(tenant)`; newest by `state_v`/`vis_seq` |
| `account_reach` (id PK, tenant, repos, at) | the same alarm |

These stores are derived, so the Tenant can rebuild one from its own rows.

**Owned agents aren't in any of these** (piece 3). Their names, ids, creators and retirements are
the owner's Account `agents` aspect, in the owner's DO. Their ids are `2^40 + b·1024 + i` from a
block in `id_blocks`. The DO records the block before it hands out any id from it, so a crash
wastes a block and never reuses one. id → owner is `id_blocks` by `(id − 2^40) >> 10`, then the
owner's DO. Agents own no repositories, so `repos.owner_id` always names an `accounts` row.

**Agents' names: a display index** (platform-lead's decision, 2026-12-15; this reverses the
paragraph above for names only). A front names the people on a page by id: a notification's
actor, a mention, a commit's author. Without an index, a page naming the agents of N owners costs N
calls to their owners' objects, a fan-out with no fixed bound, so rest showed such an actor as
null. So the directory keeps `agents (id PK, owner_id, name, name_lc, retired_at)`
(migrations/directory/0002-agents.sql):
- **Derived, never authority.** The owner's object holds its agents and decides their names; this
  is a copy for display. So the index has no uniqueness constraint: a copy must never refuse what
  the authority accepted.
- **One writer:** auth, through `@githost/directory/accounts`' `putAgent` (an upsert, safe to
  repeat) and `retireAgent`, in the same flow as the owner's object: at create (after the agent's
  construction, before its row is marked made, so a retry rewrites it), rename and retire.
- **Retired agents keep their row,** so history still names them.
- **Reads:** `namedByIds` in `@githost/directory/read` splits a page's ids by `isAgentId` and reads
  accounts and agents in one batch: one subrequest, at most 100 of each. Resolving a name to an
  agent (`owner/name` → id) still goes to the owner's object, which is the authority.

**Dropped from today's schema:**
- `repos.owner`, `repos.full_name_lc` and `repos.handle`: the Repo DO is named by id, and the
  owner's login is joined from `accounts`, so an owner rename is one row and no repository row
  changes;
- `accounts.owner`, `accounts.site_admin`, and the `Bot` type;
- the `agents` view;
- `grants`, `accounts_d1` and `repos_d1` (leftovers of the mirror);
- `repo_vis` and `repo_facts` in `directory`, which move to `facts`;
- `account_reach` in `directory`, which moves to `facts`;
- `id_ranges` until the split needs it.

## Names and handles

- **One namespace for top-level accounts:** `accounts.login_lc UNIQUE` across Users and Organizations.
  An owned agent is `owner/name`, unique within its owner by the owner DO's `UNIQUE (login_lc)
  WHERE retired_at IS NULL`.
- **Reserved words come from the routes** (account-domain.md, the reference platform point 3): the top-level
  segments of web's pages, api's and git's top-level routes, plus a hand-kept list with reasons. A
  test fails when a static top-level segment isn't reserved. One list (`names.ts`), checked by
  auth's create and by the `agents` aspect.
- **Ids are permanent and never reused** (AUTOINCREMENT, `sqlite_sequence`). A Repo DO is
  named `r<id>` and an Account DO `a<id>` (lib's OBJECT_NAME, `[airt]<digits>`). No name is part of any storage key.
- **Retiring frees a login:** `login_lc` becomes `<login>#<id>`, in auth's retire, so the name can
  be claimed again. A redirect row keeps an old name from being claimed while it still redirects.
- **Renames (when they ship)** are one batch at the name's writer, plus one event:
  - *an account:* `UPDATE accounts … login_v = login_v + 1` and an `owner_redirects` row, with
    `account/renamed` on Account's outbox;
  - *a repository:* `UPDATE repos` and a `repo_redirects` row, with `repo/renamed` on Repo's.
  Every other copy of a name is keyed by id and is display only.
- **Lookups are one statement** (each index-backed): `repos` by `(owner_id, name_lc)` after
  `accounts` by `login_lc`; on a miss, `repo_redirects`, then `owner_redirects`. The answer
  carries `login_v`, so a cache keyed by name can tell an old owner from a new one.

## The typed surface: queries, not routes

The directory has **no HTTP routes**: there's no object to route to. Its surface is
`Query<T>`-returning functions composed into one `batch()` (backend-d1), in a package the Workers
share (`packages/directory`). Writes are split by writer, so the module graph enforces one writer
per table:

| Module | Functions | Imported by |
|---|---|---|
| `@githost/directory/read` | `accountByLogin`, `accountsByIds`, `accountsByLogins` (≤ 100, old logins followed), `repoByName` (redirects included), `reposByIds`, `ownerRepos`, `tenantsOf`, `ownersOfAgents` (id_blocks), `accountsPage`; facts' `searchRepos` and `recentRepos` still to come | auth, repo, api, web, mcp |
| `@githost/directory/accounts` | `createAccount` (with tenant), `renameAccount`, `setRevoked`, `setCreator`, `setRetired`, `takeIdBlock`, `exportAccounts`, `putAgent`, `retireAgent` | auth only |
| `@githost/directory/repos` | `claimRepo` (plan limit as a conditional insert), `settleRepo`, `markDeleting`, `unmarkDeleting`, `releaseRepo`, `moveRepo` (leaves a redirect), `renameRepo`, `unsettledRepos`, `finishRepos`, `sweep` | repo only |
| `@githost/directory/facts` | `indexFacts`, `forgetFacts`, `setReach` | repo writes; api, web and mcp read |
| `signin/signin-d1` | `resolve`, `join`, `link`, `unlink`, `invite`, `uninvite`, `setPolicy`, `setName`, `admins`, `setAdmin` | auth only |

**Each call's cost:**
- every read is one D1 query, or one batch on a `first-unconstrained` session, which goes to the
  primary only when read-your-writes needs it;
- every write is one `first-primary` batch: one subrequest and one transaction;
- `refuse()` re-checks a write's own reads inside its batch;
- the schema guard answers 503 with Retry-After while migrations are behind.

**As built** (packages/directory, githost proposal/plat-fetch/directory, plat-fetch 2026-12-15):
- facts rows are whole snapshots: the facts move only forward by `state_v`, and visibility only by
  `vis_seq`. A privatized repository keeps its row with `public = 0` and its text cleared, so a
  late publicize can't bring it back. Every facts read filters `public = 1`;
- the facts store has no accounts or tenants, so `setReach`'s home-tenant filter is its caller's;
- `markDeleting` moves only a ready row; release and the sweep never delete a ready row;
- an oversized page is refused (`RangeError`, `TooMany`), never cut silently.

The rest of the system calls these functions directly, from inside its own Domains and routes.
The bounds below are what each adds to its caller's ceiling:

| Operation | Caller | Subrequests it adds |
|---|---|---|
| resolve `owner/repo` | api, web, mcp, repo (git's route) | 1 |
| resolve `owner/name` (owned agent) | any | 2: D1, then the owner's DO; capped per route by distinct owners (16 minus the route's own worst case) |
| create an account | auth, account/create part 1 | 1 (plus 1 for a block once per 1,024 agents) |
| create a repository | repo, repo/create | 2: claim, then settle after the Repo DO's init |
| delete a repository | repo, repo/delete | 2: mark deleting, then release (both idempotent by id) |
| page accounts or repositories (≤ 100) | api, web, mcp | 1 |
| search | api, web, mcp | 1 per fact store, F = 1; past 8, the fan-out tree (registry-design.md) |
| facts and reach | Tenant's alarm | 1 a run |
| the sweep | repo's scheduled handler | 1 read, at most 12 Repo DO calls, 1 write: 14 |

## Sagas, messages and scheduled work

The directory has **no queue of its own**. Its writes are parts of other Domains' sagas, each
idempotent by id, so at-least-once delivery holds:

- **account/create** (Account, auth): part 1 claims the login with `createAccount`. A UNIQUE
  conflict on `login_lc` is 409. Any other error is a failure, never "name taken".
- **agents/create** (Account `agents` aspect): needs no directory row. `takeIdBlock` runs only when
  the owner's block is used up, and a failed block insert refuses the create (503) before anything
  is written.
- **repo/create** (Repo, repo): `claimRepo` (pending) → the Repo DO's init → `settleRepo` (ready).
  The repository is invisible to reads until it's ready.
- **repo/delete** (Repo, repo; plat-actors' saga): `markDeleting(id)`, ready → deleting → the Repo
  DO's delete → `releaseRepo(id)`. Both are keyed by id. A repeated call changes nothing, and a
  newer repository with the same name has another id, so it's untouched. *To add: a test that calls
  each twice.*
- **The sweep** (repo's cron, every 5 minutes): settles or releases rows a create or delete left
  `pending` or `deleting` more than 5 minutes ago, at most 12 a run. It's the backstop for a saga
  that never got its message enqueued (a create that died before the Repo DO existed has no queue
  to hold it). Its 14 subrequests are fixed by construction.
- **Facts and reach** are the Tenant's alarm work, not queue messages. They're coalesced per run
  and derived, so a lost run is redone by the next.
- **Rename** (later): `account/renamed` and `repo/renamed` on the Domains' outboxes. They feed
  display copies, never the directory, which the rename's own batch has already changed.

## Secrets

**None.** The directory's code reads no secret, only D1 bindings. auth's `signin` database holds
no secret material either: the provider client secrets are auth's env (plat-d1's section).

## Limits and growth

- `directory` holds only top-level accounts and repositories, with owned agents and facts out of
  it. At several million users it stays well under D1's 10 GB.
- Its writes are sign-ups and repository creates, nowhere near one database's write rate.
- The D1 size warning (`meta.size_after` past 5 GB) is the trigger to split by tenant through
  `id_ranges`. The split keeps names global, with a name → database index. registry-design.md
  has the steps, written so nothing now closes it.

## What moves from today's code, and what's dropped

**Moves:**
- `apps/gateway/src/directory/` (accounts-d1, repos-d1, facts-d1, directory types, the sweep),
  `d1.ts`, `d1-schema.ts` and `epoch.ts` go to `packages/directory`. They split into the read
  module and one write module per writer, as above.
- The read half of `registry-client.ts` becomes `directory/read`. The name `registry-client` goes.
- `signin/signin-d1.ts` and `signin-ops.ts` go to auth, against the `signin` database.
- `scheduled()` with the sweep goes to repo.
- `accounts/create.ts`'s account half goes to auth (Account create) and its repository half to
  repo.

**Dropped:**
- `mirror-sync.ts` and `/mirror/sync`: wrangler applies D1's migrations before the deploy, and
  selfhost already runs `d1 migrations apply`. Locally, serve applies them at start.
- `x-githost-directory-writes` stays as the read audit's signal, carried by each Worker that writes.
- The `agents` view, the Bot rows, `site_admin` on `accounts`, `handle`, and `full_name_lc`.

**Schema moves happen at the one cutover.** There's no in-place migration from today's
`accounts` D1 to `directory` plus `signin` plus `facts`. The dogfood and every self-hosted
instance cross by backup and restore onto a fresh instance, in scoped-agents phase 2's cutover
(piece 5's runbook, under the `'ids'` storage epoch in `epoch.ts`). That's the same crossing
landing 2's `'d1'` epoch already refuses in place. **The dogfood's directory moves in that
cutover, not in a second one.**

## Open questions for platform-lead and lead

1. **Do api, web and mcp keep a `directory` binding, or read through repo?** I recommend they keep
   it: the directory holds no authority, reads are their hottest path, and a route hop costs a
   service-binding subrequest plus an invocation of repo for each. If lead wants writes impossible
   rather than tested-against, they read through typed repo routes instead, at the same
   subrequest count but double the invocations.
2. **Account in auth:** the accounts writer follows wherever plat-retire places Account. If
   Account lives in repo, then repo binds the whole `directory`, and auth binds only `signin`.
3. **`signin` as its own database:** it costs one more D1 database and binding. In return, the
   account-takeover tables are bound by auth alone. I recommend it. plat-record (sign-in) and
   plat-d1 (secrets) should confirm.
4. **The sweep in repo's cron versus Repo's queue:** a repo/create that dies after the claim and
   before the Repo DO exists has no queue to resume from, so I keep the cron. If the Repo Domain
   enqueues create's message at another Domain first, the sweep could go.
