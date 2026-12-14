# Platform's goal against githost main: the second audit (plat-d1, 2026-12-13)

platform-lead asked for a fresh audit, clause by clause, the way plat-retire's goal-audit.md did.
The goal, as lead last set it:

> githost's reads scale and every tenant is isolated, at hundreds of thousands of tenants on a
> plain Cloudflare account. What all traffic funnels through (names, identities and the tenant
> table) is a thin global directory read from D1, with writes coordinated by a Durable Object.
> Everything an account or tenant holds lives in its own stores: sessions, tokens and settings in
> its Account DO; repositories in their Repo DOs, with blobs in R2 under prefixes each Repo DO
> owns; its people's notifications and involvement in their Inbox DOs; cross-repository reads in
> its Tenant DO, one call per read. Nothing on a read path is a singleton except named, bounded
> fallbacks, and nothing crosses tenants except by design (the fork-network ledger, feed copies) or
> as a named, bounded fan-out. No limit silently truncates and denies what's allowed. It's on
> githost main with the acceptance battery passing, and ARCHITECTURE.md says how it actually works.

Checked against githost main at **b8a00fd5**. Paths are under `apps/gateway/src/` unless they say
otherwise.

**How it was checked.** Three read-only passes ran in parallel:
- the directory and singletons on read paths;
- the stores and every crossing between tenants;
- silent cuts and what grows with the instance.

Each pass had to cite file and line. I then read the code behind every gap filed here myself; those
lines are marked **(checked)**. The battery ran in full on the same commit.

## Summary

| Clause | Verdict |
|---|---|
| 1. Reads scale and tenants are isolated at hundreds of thousands of tenants | **Not yet.** The single event queues and the 6-tenant consumer cap are open, and plat-git is on both. The directory is one D1 database, by decision, with its split trigger recorded. One new gap: an administrator's repository search scans the directory |
| 2. The directory is read from D1, with writes through a DO | **Holds.** The only Registry reads left are an administrator's or a write's own check |
| 3. Each account's and tenant's data lives in its own stores | **Holds**, with forks' shared packs and the directory's public projections as the by-design exceptions |
| 4. No singleton on a read path, except named, bounded fallbacks | **Holds.** There are no fallbacks left; the Registry is the one constant-named DO, and the reads that reach it are an administrator's |
| 5. Nothing crosses tenants except by design or a named, bounded fan-out | **Holds.** Every crossing found is a feed copy, the fork ledger, or capped by a named constant |
| 6. No limit silently truncates and denies what's allowed | **Doesn't hold.** No role or grant is ever denied, but eight cuts hide allowed things without saying so; three issues filed |
| 7. On main with the acceptance battery passing | **Holds on our stand-in:** 56 of 56, the large repository included |
| 8. ARCHITECTURE.md says how it works | **Holds, except the events and queues section**, which plat-git rewrites after sharding (architecture-docs-drift) |

## 1. Scale at hundreds of thousands of tenants

What holds:
- **Nothing sweeps all tenants.** Neither wrangler file has a cron trigger, and no code enumerates
  `tenants` or `account_tenants`.
- **Every directory query on a request path uses an index:**
  - `login_lc` (UNIQUE);
  - `lower(handle)` and `lower(owner)` (`migrations/d1-accounts/0009-lookups.sql:9-10`);
  - the administrators' partial index;
  - `SignInIdentityLogin`;
  - `repo_tenants_tenant`.

  `agents-list-scans-accounts` is fixed: `/api/agents` is one Tenant call plus an indexed lookup
  (`events/tenant-reads.ts:228-276`).
- **The directory's growth is decided.** The split trigger is `D1_SPLIT_BYTES` (5 GB), checked on
  every write and alarm (`registry.ts:94,265`). Whole-table seeding is paged (`mirror.ts:276-290`).
  The numbers are in directory-writer.md.
- **A crawler doesn't wake engines per visit.** Strangers' code reads by commit come from the cache
  (`code/engine.ts`). The account's container ceiling is now in the deploy doc: 60,000 basic
  engines awake.

What doesn't, yet:
- **Every event goes through one events queue and one index queue,** and every queue is single
  (`events/queue.ts:32-40`, `wrangler.production.jsonc:58-81`). Cloudflare caps a queue at about
  5,000 messages a second, so that's the instance's ceiling. Open: **event-queues-single-ceiling**
  (doing, plat-git, part B gating) and **event-downstream-queues-single-ceiling** (todo).
- **The index and notify consumers take 6 tenants a batch and retry the rest**
  (`TENANTS_PER_BATCH`, `NOTIFY_TENANTS`). Open: **index-notify-tenant-cap** (doing, plat-git).
- **`githost-collab` has `max_batch_size: 1`** (`wrangler.production.jsonc:72`), so its throughput
  rests on how many consumer invocations run at once. Noted to plat-git for the downstream queues
  issue.
- **New: an administrator's repository search scans the directory (checked).** It runs `count(*)`
  over every public repository, then `ORDER BY` an unindexed expression with `OFFSET`
  (`search/repos.ts:49-64`, reached at `search/metaapi.ts:411-419`). It's admin-only, but D1 is
  one thread per database, and that database serves every sign-in and lookup. Filed:
  **admin-repo-search-scans-directory**.

## 2. The directory: read from D1, written through a DO

- `registry(env)` (`env.ts:137-139`, `idFromName("registry")`) is called only from:
  - `accountsForWrite`, a write's own check (`registry-client.ts:129`), used by grants, admin
    creation, collaborators, orgs and restores;
  - `registryWrite` (`:137`);
  - the accounts export (`api.ts:1360`);
  - point-in-time recovery and remirror (`api.ts:1614,1632`);
  - the post-deploy sync (`mirror-sync.ts:12`);
  - the administrator's sign-in page and invites (`signin/api.ts:136,198,219`).
- **Sign-in reads D1 only** (`registry-client.ts:338-349,390-396`), and asks the Registry only when
  something changed (`signinUnchanged`, `signin/flow.ts:373-377`).
- **Only the Registry's mirror and its migrations write D1** (`mirror.ts:542`, `d1migrate.ts:82`).
  `tenant.ts:573` reads D1, for a background fill.
- **Every directory read on a request goes through the request's D1 session**, with bookmarks
  (`d1.ts:91-134`). `index.ts:553-557` marks any response whose request reached the Registry, and
  tests/api's audit allows that only on the two admin reads (`REGISTRY_READS_ALLOWED`).
- **One stale comment fixed.** The Registry's `signinIdentities` and `signinSettings` said they
  were a fallback until D1 was mirrored. They're the tests' oracle, and their comments now say so
  (githost 55d2b992).

## 3. Each account's and tenant's own stores

- **Sessions and tokens** are rows of the Account DO's `tokens` (`kind` `s` and `p`;
  `accounts/account.ts:436-449`). So are connector grants, members, teams, agents, invitations,
  plans and billing.
- **Every R2 key carries the repository's storage key `r<id>`** (`accounts/names.ts:114`):
  - `packs/` (`packstore.ts:18`);
  - `tmp/<key>/fetch-…` and `archive-…` (`:19`; the R2 lifecycle rule expires them);
  - `tmp/imports/<key>/`;
  - `assets/<key>/`;
  - `ci/<key>/` logs, artifacts, summaries, cache and checks, and `ci/live/<key>/`;
  - `search/<key>/`.

  A deleted repository's Repo DO sweeps each prefix, except `tmp/`, which the lifecycle rule ages
  out (`repo.ts:1281-1292,2322-2337`).
- **By design:** a fork's packs can live under the repository it forked from. The network's ledger
  (`@network/<id>`, `pack_holders`) frees a pack only when no repository of the network holds it.
- **Notifications, involvement, decisions asked, devices, mutes and stats** are in the person's
  Inbox (`events/inbox.ts`). Watches are kept by the Repo DO and copied to the Inbox.
- **Cross-repository reads are one Tenant call after one D1 lookup:**
  - `/api/repos`, `/api/pulls` and the feed;
  - `/user/repos`, `/users/:u/repos` and `/orgs/:o/repos`;
  - agent stats, principals and readable repositories;
  - repository search;
  - the dashboard, as one `reviewIndex`.

  Bounded exceptions:
  - `repo:`-scoped search, ≤ 5 Repo DOs;
  - an administrator's `repo:` search, ≤ 5 Tenants;
  - `wait=` long-polls, ≤ 3 probes;
  - `authorizeAll`, ≤ 5 Repo DOs;
  - `user/decisions`, one Tenant call and one Inbox call.

  `scripts/notify-stats.ts` asks every principal's Inbox, but it's an operator's tool, one request
  per login.

## 4. Singletons on read paths

Only the Registry has a constant name. `TENANT` is `t<id>`, `REPO` the full name or
`@network/<id>`, `ACCOUNT` and `INBOX` the login, `ENGINE` the repository and `RUNNER` the
dispatch. Tenant 1, the built-in `acceptance` org's, is one organization's own tenant, not shared.

Checked in the new code:
- notification stats are Inbox-local counters (`events/stats.ts`);
- presence is the caller's own Inbox (`push/presence.ts:40`);
- public plans come from the `PLANS` var;
- the image proxy and the stranger caches are the Cache API, keyed per image or per repository.

`engineFetch`'s `"default"` instance name (`budget.ts:104-108`) is unreachable: every caller names
a repository. There's no KV binding. The goal's "named, bounded fallbacks" have nothing left to
name: the sign-in fallback went with the directory writer.

## 5. Crossing tenants

- **By design:**
  - index ingest to the owner's Tenant, ≤ `TENANTS_PER_BATCH` 6;
  - feed copies through `deliver`, ≤ `DELIVER_HOMES` 8, 300 items and 200 KB a run;
  - the fork ledger.
- **Named, bounded fan-outs:**
  - notify, ≤ 10 events × 50 recipients, 6 `readersOf` and 4 sends;
  - Inbox settle, one `readersOf` a turn;
  - the record's decisions, ≤ 20 logins;
  - invitations, ≤ 2 Account DOs and an Inbox;
  - org membership, 2 calls and a hide;
  - team grants, 2 calls;
  - revocation and retirement, `CASCADE_PAGE` and `RETIRE_PAGE` 8 a turn;
  - fork re-sync, ≤ 3 pull requests;
  - CI dispatch, ≤ `MAX_REPOS`.
- **Administrators' reads of one other tenant:** notification stats for one login, one account's
  principals, and `repo:` search.
- **Projections of public facts:** the directory's `repo_facts` and `repos_fts` hold only public
  repositories, and lose a repository when it goes private (`registry.ts:614-619`).
- **No cache mixes tenants.** The stranger engine cache keys on the storage key and serves only
  anonymous callers; the image proxy keys on the signed path.

## 6. Silent cuts

**No role, grant or membership check is ever cut (checked).**
- `repo/access.ts:199-212` looks up the caller's own login and chain, by key, not by row order.
- The Tenant's `rank` is a full aggregate.
- Inbox settle drops only slots it was told are unreadable (`events/inbox.ts:468-473`).
- Every listing of grants, teams, repositories, reviews, principals, GraphQL connections and MCP
  notifications says when there's more.
- Hooks, identities, invitations and merge-queue entries are capped when written, not when read.

The cuts below are silent. None denies access; each hides something the caller may see.
- **Five listings (checked):**
  - `user/decisions` searches only the first 500 readable repositories;
  - MCP `repos` and `overlaps` have no cursor;
  - tokens are listed only to 500, with no cap on creating them;
  - connector connections are listed only to 100, also uncapped at creation;
  - `/api/agents` reads at most 5,000 grants for shared repositories.

  Filed: **listings-cut-without-saying**.
- **Notifications past 50 recipients are dropped (checked)** (`events/notify.ts:38,197,267`), as
  are a mentioned team's members past 50. Filed: **notify-recipients-cut-at-50**.
- **Auto-merge reconsiders only the 20 oldest waiting pull requests (checked)**
  (`pulls/automerge.ts:227`), and a head's changed checks reach only 20 pull requests
  (`pulls/store.ts:320`). Filed: **automerge-scan-first-20**.
- **Left unfiled, as advisory or cosmetic:**
  - non-required failing checks past the 50th aren't shown (`pulls/gate.ts:462`); required
    checks are always kept;
  - release notes autolink at most 100 logins and SHAs.

## 7. The battery

**Holds on our stand-in.** tests/battery ran in full, the large repository included, on b8a00fd5
against a local serve: 56 passed, 0 failed. Among the timed checks:
- the 273 MiB push (3,000 commits, 59,469 objects) takes 162.3 s on this loaded machine;
- a full clone of it takes 34.7 s, and fsck passes;
- the 273 MB import takes 40.0 s, at 7.6 MB/s.

The owner's own battery runs on every move of main. This is our stand-in for it, not the owner's
result, and a local serve can't check production's subrequest limit.

## 8. ARCHITECTURE.md

architecture-docs-drift's pass landed in githost b8a00fd5. Every binding in
`wrangler.production.jsonc` and the web's `wrangler.jsonc` is traced to its section, and the
modules, routes, Registry, D1, Durable Objects and gates match the code. The events and queues
section (items 11, 12 and 14–16) waits for plat-git's sharding, as agreed with them. The README
is no longer part of the goal.
