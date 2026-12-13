# Platform's goal against githost main: the audit (plat-retire, 2026-12-13)

platform-lead asked for what's true, not what we believe. Each clause is checked against githost main at **54d15cb8**. Paths are under `apps/gateway/src/` unless they say otherwise.

**How it was checked.** Four read-only passes ran in parallel:
- the directory and the tenant stores;
- the read paths and the DOs they reach;
- subrequest counts;
- scale and the docs.

Each pass had to cite a file and line, a test, or a measurement. I then re-read the claims each verdict rests on myself; those are marked **(checked)**. One is a measurement: the D1 migrations were replayed into SQLite and the query plan taken. Cloudflare's limits are from its documentation as fetched on 2026-12-13, with the URLs in the scale section. Nothing was changed in githost.

**Gaps are filed** under program main `projects/platform/issues/`, each with what done looks like. They're named in bold below.

## Summary

| Clause | Verdict |
|---|---|
| 1. The directory is read from D1, with writes through a coordinating DO | Holds, with gaps: a Registry fallback on public reads, and two admin reads |
| 2. A tenant's data lives in its own Tenant, Repo, Account and Inbox DOs | Holds for content, with named exceptions; the clause's wording needs three corrections |
| 3. Cross-repository reads are one call to the tenant | Holds for every listing, feed and index; bounded exceptions (Inbox, `repo:` search, the dashboard) |
| 4. No singleton DO on any read path | Holds for auth, git, REST, GraphQL, MCP and web. Exceptions: the Registry fallback on public reads, sign-in, and three admin reads |
| 5. Each Worker request and queue batch has a fixed subrequest count | Holds by design: no data-sized loop found. Enforcement has holes: DOs are uncounted, and three consumers are at or over 16 |
| 6. It holds at hundreds of thousands of tenants on a plain account | **Doesn't hold yet**: a full table scan per agents page, the index and notify consumers' tenant cap, single global queues, the engine ceiling, and a single directory writer |
| 7. ARCHITECTURE.md and the README diagram match the code | **Doesn't hold**: 16 ARCHITECTURE.md mismatches, and the diagram lacks Engine, Runner, five queues and several edges |

## 1. The directory: read from D1, written through a coordinating DO

The **Registry** is the coordinating DO. It's a singleton, `idFromName("registry")` (`env.ts:117`). Its writes reach D1 through the mirror:
- triggers fill `mirror_outbox` (`mirror.ts:142-159`);
- `drainPage` writes one D1 `batch()` (`mirror.ts:340-420`);
- each write returns D1's bookmark, which the next read honors (`registry.ts:279-281`, `registry-client.ts:129-136`, `d1.ts:91-103`).

| Data | Written | Read on request paths |
|---|---|---|
| Logins, ids, types | `Registry.createAccount` (`registry.ts:353`) | D1: `lookupAccounts`, `accountPage` (`registry-client.ts:16-22,143-169`), `tenantOfLogin` (`events/tenant-reads.ts:36-39`) |
| Repository names | `Registry.createRepo`, `deleteRepo` (`registry.ts:526,674`) | D1 (`registry-client.ts:93`, `search/repos.ts:63`). The Repo DO is found by name with no lookup (`env.ts:121-123`) |
| Tenant table | `account_tenants`, `tenants`, `repo_tenants` (`registry.ts:367-377,546-550`) | D1 (`tenant-reads.ts:37`) |
| Sign-in identities | `signinJoin`, `signinLink`, `signinUnlink` (`registry.ts:727-806`) | D1, **except a Registry fallback** (below) |
| Site settings | `setInstanceName`, `setSigninPolicy` (`registry.ts:827-837`) | D1, **except a Registry fallback** (below). Invites aren't mirrored (`registry.ts:64-65`) |
| Sessions and tokens | Account DO `tokens` (`accounts/account.ts:425-438`) | Account DO `verify` on every request (`auth/authorize.ts:182-184`). Revocation applies at once (`account.ts:397-400`) |
| Per-account settings | Account DO | Account DO |

**Wording.** Sessions, tokens and per-account settings aren't directory data. They live in the Account DO, which is per account and has no D1 lag on revocation. The code is right; the clause should say so.

**Gaps** (**registry-fallback-on-public-reads**):
- `signinSettings` and `signinIdentities` fall back to the Registry while D1 lacks the `mirrored` marker (`registry-client.ts:341-342,367`) **(checked)**. `signinSettings` serves `GET /api/instance` on every front-page view. The only test covers the mirrored case (`test/signin-mirror.test.ts:51`).
- The admin account export reads identities from the Registry instead of D1 (`api.ts:1309`).
- `auth/readable.ts:176` queries `DB_ACCOUNTS` directly, outside the request's session, so it ignores the caller's bookmark **(checked)**.

Accepted as admin-only, to be named in the clause: `GET /api/admin/export/accounts` (`api.ts:1248`, deliberate) and `GET /api/admin/signin` (`signin/api.ts:136`).

## 2. A tenant's data lives in its own DOs

| DO | Key | One per |
|---|---|---|
| Tenant | `` `t${tenant}` `` (`env.ts:127`) | tenant |
| Repo | `fullName.toLowerCase()` (`env.ts:122`) | repository name |
| Repo (ledger) | `` `@network/${id}` `` (`forks/store.ts:15`) | fork network, which can span tenants |
| Account | `login.toLowerCase()` (`env.ts:132`) | login |
| Inbox | `login.toLowerCase()` (`events/notify.ts:276`) | login |

Outside those DOs, the global stores hold the following:
- **Directory data:** names, ids, the tenant table, `creator_id` and `retired_at`.
- **Derived projections:** public repositories' facts and `repos_fts` (private ones are excluded, `registry.ts:534-545`), `repo_vis`, and `account_reach`.
- **Personal data:** sign-in emails (`SignInIdentity`).
- **R2 `PACKS`:** every repository's packs, release assets, CI logs, artifacts and caches, under repository-keyed prefixes (`packstore.ts:18-27`, `ci/names.ts:32-34`).

There is no KV.

**Wording.** Three corrections:
- Blobs live in R2 under prefixes the Repo DO owns.
- The fork-network ledger is a cross-tenant Repo DO.
- A Tenant DO also holds copies of items fed to its people from other tenants (`tenant.ts:1004`).

None of these is a defect. They're what the design is.

**Decided by design, not filed:** Repo, Account and Inbox DOs are keyed by name. A deleted and recreated repository reuses its DO ("counts from 1 again", `registry.ts:666`). `authorizeAs` guards a re-registered login by id (`auth/authorize.ts:629,656`). If platform-lead wants id-keyed DOs, that's a design change, not a gap.

## 3. Cross-repository reads are one call to the tenant

Every listing, feed and index read is one Tenant call, found from D1 in one query:
- `/api/repos` (`api.ts:1536-1548`);
- `/user/repos`, `/users/:u/repos` and `/orgs/:o/repos` (`api/v3-accounts.ts:193-211`);
- `/api/pulls` (`api.ts:1654-1677`);
- the events feed (`api.ts:848-854`);
- agent stats (`api/agents.ts:244-259`);
- repo search without `repo:` (`auth/readable.ts:152-165`).

GraphQL has no cross-repository fields (`api/graphql/schema.ts:13-17`). None of these calls the Registry.

**Bounded exceptions.** All are bounded by a named constant. They're to be named in the clause, not fixed:
- Notifications, watches and involvement search read the caller's **Inbox**, a per-person index, not the Tenant (`events/notifications.ts:75`, `search/metaapi.ts:519-541`).
- `repo:`-scoped search calls at most 5 Repo DOs (`search/scoped.ts:14,67-75`). A site administrator's calls at most 5 Tenants (`auth/readable.ts:184-193`).
- The web dashboard makes at most 3 Repo calls for unknown mergeability (`apps/web/src/pages/index.astro:30-40`) **(checked)**.
- A `wait=` long-poll probes the same Tenant at most 3 times (`events/tenant-reads.ts:94`).

## 4. No singleton DO on any read path

| Binding | Key | Scope |
|---|---|---|
| REGISTRY | `"registry"` | **global** |
| TENANT | `` `t${id}` `` | per tenant. The constant `t1` is the acceptance org's tenant, which the built-in administrator reads (`events/tenant-reads.ts:24`) **(checked)** |
| REPO | the full name, or `@network/<id>` | per repository, or per fork network |
| ACCOUNT, INBOX | the login | per account |
| ENGINE (production) | the repository (`budget.ts:93`) | per repository |
| RUNNER (production) | the dispatch (`ci/runner.ts:59`) | per CI dispatch |

**Authentication never touches the Registry.**
- A credential is verified by one Account DO, named by the login in the token (`auth/authorize.ts:182-184`).
- `Account.verify` makes no outbound call (`accounts/account.ts:1106`).
- Job and admin tokens are key checks (`auth/jobtoken.ts:78`, `auth/credentials.ts:47`).

Git fetch reaches Account, Repo, owner Account and Engine (`git.ts:116-155`). REST, GraphQL, MCP and OAuth reach Account, Repo, Tenant and Inbox. The web app has no DO bindings: it calls the gateway through `UiApi` (`apps/web/wrangler.jsonc:10`).

**Reads that reach the Registry:**
- The public fallback in clause 1 (**registry-fallback-on-public-reads**).
- Every sign-in: `registryWrite(signinResolve)` (`signin/flow.ts:370`) **(checked)**. It's a write, since it stamps `lastUsedAt`, but every sign-in waits on the singleton. The same issue asks for the identity to be read from D1, with a write only when something changes.
- Three admin reads (clause 1).

Nothing guards this. No test runs the read routes with a Registry that throws (the same issue).

## 5. A fixed subrequest count per request and per batch

**The mechanism.**
- `budget.ts:13` sets `BUDGET = 16`, and `budgeted()` counts every binding: DO stubs, R2, D1, queues, WEB, and `fetch` through AsyncLocalStorage.
- It's applied in exactly two places, the Worker `fetch` (`index.ts:505`) and `queue` (`index.ts:547`) **(checked)**.
- The web app has its own `Budget(16)` (`apps/web/src/middleware.ts:75`).
- Tests that drive routes at worst-case data:
  - `tests/api/budget.ts` holds each route to a ceilings table and fails on an unlisted route;
  - `tests/api/audit.ts` covers collab and checks collab's `max_batch_size`;
  - `test/queue-budget.test.ts` runs each consumer at N=100;
  - `ci-queue-budget.test.ts` covers CI, and `search-walk.test.ts` a 100k-commit history.

**No subrequest loop grows with data.** Every fan-out found is capped by a named constant. Long work continues on the next alarm or message with a cursor: retire, cascade, mirror, sweep and the search walk. Worst cases (the subrequest pass's counts; constants re-read where marked):

| Entry point | Worst case |
|---|---|
| Clone, streamed | 11 (`MAX_STREAM_PACKS = 8`, `packstore.ts:8`) |
| Push | about 10 (`git.ts:338-640`) |
| GraphQL | at most 10 planned (`api/graphql/plan.ts:53-55`) |
| MCP | 12 |
| Queue `index` | 12 (`TENANTS_PER_BATCH = 6`) **(checked)** |
| `ci` | 8 |
| `hooks` | 6 |
| `hook-deliveries` | 12 |
| Registry alarm | 8 D1 batches (`mirror.ts:46`) |
| Tenant alarm | 11 (`tenant.ts:110`) |

**Gaps:**
- **do-subrequests-uncounted.** Durable Object invocations (alarms, RPC, `fetch`) and the EngineEgress and RunnerEgress entrypoints run on the raw `env`, uncounted **(checked**: `budgeted(` has no other caller). The Repo and Account alarms come to roughly 45 by the pass's estimate. No test counts an alarm's subrequests, and most fan-out (retire, cascade, tenant delivery, sweep) lives there.
- **queue-batch-caps-in-code.** Three consumers:
  - **collab** is at exactly 16, with no headroom, and three comments disagree on its count (`pulls/consumer.ts:15`, `pulls/forks.ts:38,113`).
  - **notify** packs deliveries into `sendBatch` by count and bytes (`events/notify.ts:252-272`) **(checked)**. Its worst case is about 26, over 16. Its test has no large involvement snapshots.
  - **search** declares `MAX_BATCH = 2` and never uses it (`search/consumer.ts:16`) **(checked)**, so its bound exists only in wrangler.

  Git and `/internal` are count-only in production (`wrangler.production.jsonc:109`), so a regression only logs.

## 6. Hundreds of thousands of tenants on a plain account

**Limits** (Workers Paid, fetched 2026-12-13):
- D1: 10 GB per database, single-threaded (https://developers.cloudflare.com/d1/platform/limits/).
- Durable Objects: unlimited objects, 10 GB each, about 1,000 requests a second each (https://developers.cloudflare.com/durable-objects/platform/limits/).
- Queues: 5,000 messages a second per queue, 250 consumers, batches of 100 (https://developers.cloudflare.com/queues/platform/limits/).
- Containers: 60 TiB of memory at once per account (https://developers.cloudflare.com/containers/platform-details/limits/).

**Size.** At 300k tenants (250k people, 50k orgs, 30 agents and 10 repositories each, 30% public), D1 is about 3.0 GB and the Registry about 3.2 GB. That's under the platform limits. But it's already past the Registry's own 2 GB split trigger (`registry.ts:248`), and no split exists. D1 reaches 10 GB at about 140 agents per tenant, while `MAX_AGENTS` is 10,000 per owner (`accounts/account.ts:227`). `d1SizeCheck` only warns (`mirror.ts:254`).

**Gaps:**
- **agents-list-scans-accounts.** Measured: the non-admin `GET /api/agents` query (`events/tenant-reads.ts:243-246`) plans as `SCAN accounts`. Its `lower(a.name) IN (…) OR a.admin = 1` uses no index. So every agents page reads every account: about 9M rows at this scale, on a single-threaded database. Five admin-only listings and searches scan or OFFSET-page too (`tenant-reads.ts:175,207`, `auth/readable.ts:177`, `registry-client.ts:94`, `search/repos.ts:61-65`).
- **index-notify-tenant-cap.** The index consumer writes at most 6 tenants per batch of up to 100 and retries the rest (`events/queue.ts:205,306-308`) **(checked)**. Notify does the same (`NOTIFY_TENANTS = 6`, `events/notify.ts:38`). With many tenants per batch, most messages are retried every round. If explicit retries count toward `max_retries: 10` (the docs don't say), index updates end in `githost-dead`.
- **event-queues-single-ceiling.** Every event goes through `githost-events` and then `githost-index` (`events/queue.ts:112`). Each is capped at 5,000 messages a second. Over 300k tenants that's about one event per tenant a minute. Past it, sends throw and Repo outboxes back up.
- **engine-ceiling.** There's one engine container per repository, `standard-2`, 6 GiB (`container.ts:22`) **(checked)**. The account's 60 TiB allows about 10k awake at once. Each stays up 30 minutes, and prewarm wakes it on a signed-in page view. About 3% of tenants active within 30 minutes reaches the limit. CI runners share the pool.
- **directory-single-writer.** There's one Registry writer, and its D1 flushes are chained one at a time (`mirror.ts:177-192`). Writes come from creation, sign-in, `setReach` from every Tenant alarm (`tenant.ts:461`), and `indexFacts` on pushes (`events/queue.ts:331-333`). The drain rate wasn't measured. `remirror()` and two Registry migrations seed whole tables in one call (`mirror.ts:105,229`, `migrations/registry/0004-tenants.sql:36-38`), which is a CPU-time risk at about 10M rows.
- **truncation-at-500.** `policyFor` loads team grants with `LIMIT 500` (`repo/access.ts:211`) **(checked)**. A role granted only through a team past the 500th is silently denied. Collaborators, team grants, team members, memberships and teams list at most 500, with no paging (`repo/access.ts:232,243`, `accounts/account.ts:3062,3145,3172`).

**Not a gap:** there's no cron, and nothing walks all tenants on a schedule. Post-deploy sync is paged (`mirror-sync.ts`). Tenant ids above 4095 share feed-cursor slots (`tenant.ts:88`), but a shared slot reads only the tenant's own rows; it's documented (ARCHITECTURE.md:75).

## 7. ARCHITECTURE.md and the README diagram

**architecture-docs-drift** has the full list, with the line, the claim, the code and the fix for each. The most consequential:
- **Routes.** The routes table names 4 routes, out of about a dozen (`index.ts:322-380`).
- **Search queue.**
  - ARCHITECTURE.md says issue and PR events reach `githost-search`. Only default-branch pushes and repository creation do (`events/queue.ts:138-150`).
  - The search cost is given as at most 5 in one place and 6 or 7 in another (the code says 6 and 7, `search/consumer.ts:2-6`).
  - Push counts a search send that has no caller (`search/seam.ts:152`).
- **Producers and routing.** The queue producers and routing omit:
  - the Account DO feeding `githost-events` (`accounts/account.ts:602`);
  - CI's `merge_group`;
  - the dead-letter queues.
- **Gate checks.** The gate section misdescribes piece 6's checks: `sources.ts` refuses casts and directives, not just JS extensions. It also omits six suites.
- **Paths and keys.**
  - The tenants migration path is wrong (`0004-tenants.sql`, not `0003`).
  - The Repo key is given as `idFromName(name)`, not the lowercased full name.
  - The `@network` ledger is unmentioned.
  - The `index=` bookmark is gone.
- **The README diagram** lacks:
  - the Engine and Runner DOs, and the UiApi entrypoint;
  - five queues and the dead-letter queues;
  - the writes to the Registry from the index consumer and Tenant alarms;
  - Repo → Account, Repo → engine from alarms, and Repo → D1.

## Clause wording to settle (platform-lead's call)

Four places where the code is right and the goal's words aren't:
1. Sessions, tokens and per-account settings are Account DO data, not directory data.
2. R2 holds repository blobs under prefixes the Repo DO owns.
3. The fork-network ledger and the copies a Tenant holds for its people's feeds cross tenants.
4. The Inbox is the per-person index that notifications and involvement search read.

The bounded fan-outs in clause 3 and the admin-only Registry reads in clause 1 belong in the clause too, as named exceptions.

## Closed since the audit (plat-retire, 2026-12-13)

Four of the gaps this audit filed are closed, each issue on program main with its SHA and what was checked:

- **truncation-at-500** at cbf7a22c. Authorization reads the caller's own teams' grants by index, and listings page. The sweep found a "changes requested" block that failed open past 100 reviewers; it is now refused at write time. The clause "no limit silently truncates and denies what's allowed" holds for every cap swept.
- **agents-list-scans-accounts** at 4cf91642. Every directory query uses an index, and test/d1-plans.test.ts fails on any SCAN.
- **queue-batch-caps-in-code** at 22a20cfa, with notify lowered to 12 at af030e5d. Every consumer enforces its batch bound in code. Notify resumes with `resume_after` instead of overrunning. Collab's fork re-sync is its own envelope.
- **do-subrequests-uncounted** at 1cbf3021. Every DO and egress invocation is budgeted (src/counted.ts, src/ceilings.ts). The Account and Repo alarms are split into turns. Unit tests enforce the budgets, and test:api audits every invocation.

Still open, and platform-lead's to decide: the design gaps (event queues, directory writer, engine ceiling), registry-fallback-on-public-reads (since landed by its owner on main as 5c56f26a), index-notify-tenant-cap and architecture-docs-drift.

What would be worth doing next: production only counts DO budgets, the same as git. A log alert on `subrequests over budget` in production would make a regression there visible. That needs the owner's deploy.
