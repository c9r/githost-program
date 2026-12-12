# Tenants: the build (plat-tenant)

The design is platform-lead's: reads.md "Tenants: complete isolation". This notebook covers the build of steps 1–4: what's built, what was decided along the way, and why.

## Calls agreed with platform-lead before building (2026-12-11)
1. **No instance-wide public feed.** Without `repo=`, `/api/events` and `/api/reviews` cover what the caller holds a role on: their own tenant plus their fed view. With `repo=` (and `/api/repos/:r/events`), a public repository's rows come from its tenant, readable by anyone. githost-product accepted this (PRODUCT.md "Smaller calls"). docs/API.md must say so in step 3. tests/api only use the `repo=` form for outsiders (run.mjs:647, :719).
2. **Fan-out on write for a person's view,** grouped by home tenant, bounded per invocation. Only slim rows are fanned out (feed rows from slimData, review-index rows), never payloads. Fed rows keep the source's windows (90 days for the feed, closed reviews 90 days). Record the fan-out ratio seen in tests.
3. **Index consumer:** at most 6 tenants per run, the rest retried (the brief said 8; the subrequest budget made it 6, see step 2).
4. **The Registry's `grants`** (direct grants by handle in DB_ACCOUNTS, read by /api/agents) breaks "no grants beyond names". It moves into the tenant as step 4b, after DB_INDEX goes.

## Step 1: the class, tenant ids in the directory, events carry their tenant (githost proposal/plat-tenant/1, 10b7bc42, on plat-d1's d-3 cbea5175)
- Registry v3 (`migrations/registry/0003-tenants.sql`) adds three tables: `tenants` (id, kind org|person, hint, replicas 0), `account_tenants` and `repo_tenants`.
  - Users and orgs are their own tenant; a Bot is its owner's (its own if the owner is unknown); a repository is its owner's.
  - These are tables, not columns, because D1's copy must be made by a rerunnable file and ALTER ADD COLUMN isn't one (S2 set the same precedent with repo_facts).
  - The migration backfills existing rows and queues them for the mirror. DB_ACCOUNTS v3 mirrors all three tables.
- createAccount/createRepo write the rows; deleteRepo drops the repository's.
- Repo DO meta `tenant_id` comes from createRepo (RepoMeta.tenant). Account DO meta `org_tenant` uses `tenantOf()` (a Bot's is ownerId); older DOs set it lazily on their next event. Envelopes carry `repo.tenant` / `organization.tenant`. Exports keep `tenant_id` as identity meta.
- `TENANT` is bound (wrangler v8, production exports). `tenantStub(env, id)` = `idFromName("t"+id)`.
- Gateway suite: 49 files, 325 tests green.

## Step 2: the consumer writes each tenant's index; backfill from the Index (proposal/plat-tenant/2)
- Tenant DO schema (`migrations/tenant/0001-index.sql`): the Index's tables for one tenant, keyed by repository id (never reused), so there's no takeover/gone_seq machinery. A deleted repository keeps a row with `deleted = 1`; reads skip it, and late events are no-ops.
  - Org tables drop the `org` column, since one org per tenant.
  - Org base/member rules apply only where the repository's owner is the tenant's org account (step 3's rank SQL).
  - Site admins aren't here: that's directory business, and readers take them from DB_ACCOUNTS.
- `ingest(tenant, bodies)`: the Index's guarded writes. The first write pins the object's tenant id and refuses another's.
- The index consumer resolves each message's tenant: the stamped one, or its owner's login → `account_tenants` (one D1 query on the primary session for the batch, `tenantsOfLogins`).
  - At most 6 tenants per run; messages for a 7th tenant are retried, and the Index gets exactly the handled messages.
  - REFETCH drops 8 → 4. Ceiling 13 = 4 refetch + 1 D1 + 1 Index + 6 Tenants + 1 Registry. After step 4 drops the Index it's 12.
  - An owner unknown to the directory goes to the Index only.
  - Resolving by owner login (not repository id) covers a `repository deleted` from an old DO, whose directory row is already gone.
- Backfill (`Index.tenantBackfill`, alarm-driven, started once by the constructor; `restartTenantBackfill()`):
  - Walks the tables in a fixed order (accounts, org_*, teams, team_members, repos, access, team_grants, review_index, feed within 90 days), in rowid pages: ≤200 rows, ≤512 KB, ≤8 tenants, one D1 query per page.
  - `absorb()` uses the same guards, so an older copy never undoes newer writes. The cursor moves only after all calls succeed.
  - If DB_ACCOUNTS lacks the tenant tables yet, it waits.
  - Known wrinkle: backfilled feed rows get new tenant seqs, so they look new to a cursor follower. No real tenant needs migrating (design note), so I accepted it.

Current: proposal/plat-tenant/2 (step 2, on /1); gate: gateway suite running; next: step 3 (views, fan-out, reads switch, removal hides).
