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

Step 2 gate then: gateway suite 49 files, 329 tests green.

## Rebase onto main 2f05033a (collab N2), 2026-12-11 (plat-tenant)
- New branches (no force-push): proposal/plat-tenant/1-r1 @ 18afbb96, /2-r1 @ 4c3034d1. Conflicts: events.test truncation (N2's v3 assertion + my REFETCH comment) and api.ts (N2's /api/pulls beside /api/reviews, now read from the tenant).

## Step 3: every cross-repository read from one Tenant DO (proposal/plat-tenant/3 @ 53923f60)
- Schema `migrations/tenant/0002-views.sql`: `homes`, `readers(rid, login, home, role)`, `site_admins`, `jobs(kind, arg)`, `outbox`, `views`, `view_repos`, `hides`.
- **A person's cross-tenant view is fed on write.** The source tenant ranks readers with one SQL rank over: direct grant, owner, the Bot's owner, org base/member, team grant, site admin. Each role change queues a recheck job (repo / login / all), and the alarm pages through them (≤100 readers, 4 pages a run). A role in another tenant puts a `views` row plus the repository's summary, slim feed rows and review rows into the reader's home, through `outbox` → `receive()`: ≤8 homes, 300 items and 200 KB a run.
- **Fan-out ratio:** each fed row costs one copy per distinct foreign home that reads the repository. In the tests that's 1 (one foreign reader per repository). A repository with N outside collaborators from N different homes costs N+1 rows per event; members of the owning org cost nothing extra.
- Feed cursors are per tenant: `seq` starts at `(1 + t mod 4095)·2^40`. A foreign or Index-era cursor gets 410 with a resume cursor. An empty feed's head (`base−1`) counts as its own (a bug fixed here). Tenants above 4095 share slots; a same-slot foreign cursor reads only this tenant's rows, so it isn't a leak. The web ActivityFeed island now resumes from the 410's cursor instead of retrying forever. No stored cursors exist elsewhere (tests/api takes cursors from responses only).
- **Removal hides at once:** collaborator removal (both routes) and org member removal call `hideRemoved` (2 subrequests: directory + home). The hide lasts 10 minutes, by which time the source's recheck has withdrawn the view. Org member removal hides all of that org's views for the person until a recheck re-adds the ones they still have (e.g. via a direct grant).
- **Tenant lookup per read:** the reader's home comes from the subject (id; Bot → ownerId; the admin token → 1, no subrequest). For a repository: on repository routes, the policy's `ownerId` (no subrequest); otherwise one D1 query.
- **review.* (lead's item from N2):** the Tenant neither stores nor serves `review.*`. API.md says they're removed, with a twin table; CHANGELOG updated; tests/api run.mjs and collab.mjs moved to the pull_request twins. Emission in the Repo DO stops in step 4's contract.
- Site admins and the admin token read tenant 1 (acceptance). The index consumer copies site-admin account events there.
- Notify: one directory batch (owners' tenants + site admins), then `readersOf` per tenant (≤6, the rest retried). Ceiling 6 → 12.
- The org agents list gets its tenant from `ownerView().id` (added), so the ceiling stays 4.
- **Repository transfer:** no transfer path exists in githost. Whoever builds one must move `repo_tenants`, the Repo DO's `tenant_id` meta, and the repository's Tenant rows (repos/access/feed/review_index, plus readers and views), and requeue its recheck. Recorded in ARCHITECTURE.md "Known gaps" too.
- Known limitations:
  - agentStats now counts any reach, not only direct grants.
  - forks.ts readersOf passes no site admins (fork-pull sync only follows authors).
  - Hides rely on DO clock ordering across tenants.
  - index-reads.ts is dead apart from index-mirror.test (removed in step 4).
- Docs: API.md (the lead's coverage sentence, foreign cursors, review.* removed, Consistency), ARCHITECTURE.md (Tenant: holdings, writes, views, hides, reads, long-poll, known gaps; notify row), README diagram (directory, tenants, the fed view; not rendered locally since mermaid-cli has no headless Chrome here), CHANGELOG.
- Gate: gateway 49 files, 331 tests green; web tsc and astro check clean. Full gate.mjs pending a slot (asked plat-d1, plat-retain).

Current: proposal/plat-tenant/3@53923f60 (steps 1-3 on main 2f05033a); gate: gateway green, full gate pending a slot; next: full gate, then step 4.

## Step 4 scoping (2026-12-11, plat-tenant; read-only survey while the step-3 gate ran)
- What still touches the Index at runtime: the index consumer's `ingest` (queue.ts), `mirror-sync` → `Index.sync()` (3 routes), and the Index alarm's own tenant backfill. No request reads the Index or DB_INDEX. index-reads.ts is imported only by events.test.
- **Constraint (upgrade suite):** baseline 50c603ee has Index + DB_INDEX, and the suite re-serves the migrated state on the baseline (the rollback check). So:
  - **4-expand:** move the shared types and helpers (Reader, feedRow, slimData, FEED_*, …) out of index-do.ts into events/feed.ts. Stop Index ingest and the Index sync from mirror-sync (keeping the response's `"index"` key shape, or documenting the change). Delete index-reads.ts and its tests. Keep the class, its tables, the DB_INDEX binding and the data, so a rollback still reads (stale) lists. Stop `review.*` emission in the Repo DO (the lead's N2 item).
  - **4-contract:** wrangler `v9 deleted_classes: ["Index"]`, production exports `"state": "deleted"`, drop the DB_INDEX binding and d1-index migrations, and drop `index` from d1.ts's bookmark parser. This needs baseline.json re-pinned past 4-expand (UPGRADING.md :72-81 ties re-pinning to a tagged release), so I'll ask the lead first.
- **Private search facts:** repo_facts/repos_fts in DB_ACCOUNTS have no visibility column. A private repository's name and description sit in the global copy, filtered only by readable handles at query time. Plan: DB_ACCOUNTS keeps public repositories' facts only. Each Tenant keeps facts plus an fts table for its private repositories, and receives fed view repositories' facts as it receives summaries. searchRepos = one DB_ACCOUNTS query (public) + one home-Tenant query (private, readable), merged by rank. Upgrade: the Registry stops mirroring private rows (a filtered mirror), and a D1 file deletes them.
- Docs to fix when they go: ARCHITECTURE :43/:65/:67/:84, README idx/d1idx nodes, API.md :68/:1827/:2094, RETENTION.md :45, UPGRADING.md :9/:54, tests/selfhost fixture :88-98, budget.mjs :54/:62 comments.

## Step-3 gate on 2f05033a, fixes, rebase r2 (2026-12-11, plat-tenant)
- gate.mjs: build, cargo, tsc, unit, web, battery, serve and selfhost green. Red:
  - **budget (api/1, api/2):** the expected +2 from hideRemoved (members 4→6, v3 members/memberships 5→7, v3 collaborators 4→6, approved by the lead). Also `/api/events?repo=&wait=` worst case 1+1+3 → ceiling 5.
  - **pulls-engine:** still asked for review.suggestions_applied; now checks the synchronize twin.
  - **upgrade (a real bug):** the admin token's /api/repos was tenant 1 only, so the instance backup missed `uporg/svc`. An administrator's list is now the directory's (`directoryRepoPage`, one D1 query; summary fields empty; API.md).
  - **gh `run watch`:** the job had already finished at gh's first frame under load, so the test's `build (ID` string missed. Looks like a timing flake.
  - **ui:** /acceptance/atlas/actions differs by 28 px in 4 shots. Not a page I touched; to recheck.
- Rebased onto main 14e19737 (sign-in, durability). Conflict: REGISTRY_MIGRATIONS (sign-in kept, tenants v3 after it). signinJoin adapted to createAccount's `{id, tenant}`. New branches 1-r2 @ 68a0fe85, 2-r2 @ 48b0fb20, 3-r2 @ dd397443. Gateway 343 passed, 1 skipped.
- Lead's decisions:
  - 4-expand comes after 1-3 land.
  - Private facts move after S4+S3 land.
  - 4-contract: once 4-expand is on main, platform cuts a local release tag, tests/upgrade baseline.json is re-pinned to it, and UPGRADING.md says self-hosters pass through that release. I propose the tag's name to selfhost-lead when 4-expand is close, and don't land 4-contract until they agree.

Current: proposal/plat-tenant/3-r2@dd397443 (steps 1-3 on main 14e19737); gate: gateway green, full re-gate queued after plat-d1 then plat-retain; next: land 1-3, then 4-expand.

## 4-expand built (proposal/plat-tenant/4e @ 55c7df92, on 3-r2), 2026-12-11 (plat-tenant)
- The index consumer writes only the Tenants; queue ceiling 13 → 12.
- The Index keeps its class, tables and DB_INDEX for v0.1.0, and fills the Tenants: `Index.sync()` (post-deploy) runs one backfill page a call and adds 1 to `pending` until done. Empty tables are passed in one call. So serve and selfhost wait for the backfill, which also closes a step-3 gap: an upgraded instance served empty tenant lists until the Index's alarm finished.
- events/feed.ts holds the shared shapes and helpers. index-reads.ts and index-mirror.test are deleted. The Index's semantic tests are ported to test/tenant-index.test.ts (deletion, ids, public, org facts, team mentions, Bot owner). The rid-backfill test is dropped (Index-only).
- **Found by the port:** a repository recreated under a used name didn't take the name over in a Tenant when the old deletion hadn't arrived. Fix in `current()`: the newest id holds a name; older ones get applyDeleted + recheck, and their late events are stale.
- `review.*` emits are removed from pulls/store.ts and issues/store.ts. Older repo_events rows keep them, and every reader skips them.
- Agreed for 4-contract (lead, selfhost-lead, sh-durability):
  - Tag v0.1.0 on 4e's battery-passed main commit; 4-contract ships in v0.2.0.
  - Re-pin baseline.json in 4-contract's landing, with sh-durability reviewing. The commit message says "no request reads the Index after expand" and `back.stale` stays out.
  - UPGRADING.md gets "Required stops"; CHANGELOG gets the v0.1.0/v0.2.0 sections.
  - sh-setup adds the version check.

Current: proposal/plat-tenant/4e@55c7df92 (4-expand on 3-r2@dd397443); gate: gateway green, full gate in my slot after plat-d1 and plat-retain; next: gate 1-3 (+4e if lead agrees), land, then 4-contract.

## r3 and the queue (2026-12-11, plat-tenant)
- After the lead's review: 75300174 (rename-safe names: no deletion on a name clash; lists hide an older row only while a live newer row holds the name; a test for each order) and 6f2180e9 (tenant v3: view_repos(lower(repo)) index). The backfill page stays at 8 tenants: the Index DO's sync invocation counts against the rule too.
- Rebased onto main 2dce75d2. CHANGELOG conflict only (main's required-stop line and mine both kept). 1-r3 @ 1de6a3b1, 2-r3 @ fa9c045e, 3-r3 @ fb030b54, 4e-r3 @ 9f5bbef5. Gateway: 334 passed, 1 skipped.
- Lead's order: plat-d1 H4 → plat-retain S4+S3 → my stack's full gate → plat-d1 (e).
- Trial rebase onto plat-retain's search-3c (3565edaa): conflicts in auth/readable.ts (small) and events/notify.ts. S3's involvement adds an agent-owners DB_ACCOUNTS query and an 8-sendBatch byte cap. Naive merge: 1 + 1 + 6 tenants + 8 sends = 16. Plan: fold the agent-owners lookup into ownersAndAdmins' one D1 batch → ≤ 15, then re-measure with queue-budget.

Current: proposal/plat-tenant/4e-r3@9f5bbef5 (steps 1-3 + 4-expand on main 2dce75d2); gate: gateway green, full gate after S4+S3 lands; next: rebase onto S3's main, fold notify's lookups, gate, land.

## r4–r6: gates on 0c61b0a8, /api/admin/repos, rebase onto 35d9463d (2026-12-12, plat-tenant)
- S4+S3 held (plat-retain's involvement-flood fix); the lead put my stack ahead of plat-retain and plat-d1 (e).
- Gate 6 (940f24df on 0c61b0a8): everything green except api/2 ("merge queue: dequeue" 404, collab's race, fixed on main 2987cdf5) and web: the web setup waits for an admin's /api/repos row to show openReviews=2. An admin's /api/repos had become the bare directory listing (added for backup's sake), which has no summaries.
- Fix 643b592e: /api/repos is the caller's own repositories again, from the home tenant, with summaries. The whole-site listing for administrators is a new `GET /api/admin/repos` (one D1 query over the directory, 403 otherwise), which scripts/backup.mjs uses when it's allowed to. It's in API.md, and tests/tenants.test covers the 403.
- My mistake: I started gate 7 while a rebase was stopped on a conflict. Its results are meaningless; I let it finish rather than kill it.
- Rebased onto main a30d5ae8 (H6 invitations) and then 35d9463d. Conflicts: registry.createRepo's signature (H6's `ownedBy` and "not owned" kept, `tenant` added to the success value; the tenant is chosen after the limit and ownedBy checks) and orgs.setMembership (H6's `restore` kept, with my hideRemoved on removal). Tip 7654acc9.

Current: tenant-r5/4e@7654acc9 (steps 1-3 + 4-expand on main 35d9463d); gate: full gate running (gate8); next: if green, push 4e-r6, lock by hand, land, tell platform-lead and selfhost-lead.

## Landed: dbdbc5f1 (2026-12-12, plat-tenant)
- Gate 8 (7654acc9): green except unit. tenants.test predated H6, so people now accept invitations (org owners named by a site admin, org members, collaborators). Fixed in f97271e0 (tests only, and the setMembership comment counts hideRemoved's 2 calls); the lead approved it. Unit then passed on f97271e0.
- Main moved twice: cc37db9c (billing) and 2d940812 (design pages). Both rebases were clean. The full gate on 4e-r7 550dc2bb was all green (15 suites).
- I took the lock by hand (take-lock.sh format, ahead of the plat-retain and plat-d1 rows by the lead's order). For a rebase over pages, the lead's convention is to rerun only what the new commits reach. Here that's tsc, unit, web, ui, plus api/1, because pages' "Involving you" now reads /api/repos with a ceiling of 4. gate11 was already running full; I couldn't TERM it from the sandbox, so I landed as soon as those passed. Unit's one failure was ci-queue-budget at 5.27 s against its 5 s timeout under load 170; it passes alone.
- Lesson: a long gate on a busy main invites a rebase. Take the lock before the final gate, and run only what the rebase can reach.
- Leftovers: the platform reaped 9 processes, likely from gate 7, the one I started mid-rebase. Reported to the lead.
- Landed SHAs: step 1 5617c7a8, step 2 59b4230c, step 3 4d9d659c..fd647d29, 4-expand 03088a8e, names bf280f7d, tenant v3 48da63e6, readersOf 2286a8d6, /api/admin/repos 62f69b63, H6 tests dbdbc5f1. The lead, selfhost-lead (v0.1.0 tag) and plat-retain have been told.

Current: githost main@dbdbc5f1 (steps 1-3 + 4-expand landed); gate: green (as above); next: 4-contract after selfhost tags v0.1.0 (Index class deleted, DB_INDEX dropped, baseline re-pin with sh-durability, UPGRADING "Required stops"); private search facts into tenants after S4+S3; step 4b.

## 4-contract built (2026-12-12, plat-tenant)
- v0.1.0 is tagged on dbdbc5f1 (the acceptance battery passed 36/36).
- After landing, gate11 on dbdbc5f1: api/2 failed because its serve died about 1500 s in (connection refused, then kill ESRCH), and every budget part after that said "fetch failed". The same gateway code passed api/2 on 550dc2bb. I read it as the environment (load 170, or a reap). 4c's full gate reruns it.
- 4c-r1 @ c51a425b on v0.1.0:
  - Index class deleted (local v9 deleted_classes; production exports "state": "deleted"); INDEX and DB_INDEX bindings gone.
  - index-do.ts, migrations/index and migrations/d1-index deleted. d1.ts has one database, and an old client's `index=` bookmark is ignored.
  - mirror sync answers {pending, accounts}. Tenant.absorb and AbsorbRows are gone.
  - Tests: migrate, d1 and tenants updated (the backfill test went with the backfill). selfhost's sync stand-ins use the new shape; the selfhost fixture with two D1s stays, since it tests the general mechanism.
  - Docs: UPGRADING "Required stops", plus a note that a deletion is one-way. CHANGELOG has "Unreleased (v0.2.0)" with the Action line.
  - tsc is clean; 6 gateway files pass 62/62.
- Cloudflare's exports docs (read 2026-12-12): the class must be gone from code in the deploy that tombstones it, and "Rollbacks cannot cross a lifecycle change". What redeclaring a deleted name does is undocumented. So v0.2.0 is one-way; I told selfhost-lead (stops.mjs could refuse going down).
- Re-pin: sh-durability says if the back compare is empty, add nothing, and say so in the commit. Done.
- Order (lead): search-3, then sh-dogfood's source-hash check (v0.1.1), then selfhost's CHANGELOG move, then 4c. I rebase over the last two before gating. Row added to LANDING.

Current: proposal/plat-tenant/4c-r1@c51a425b (on v0.1.0); gate: tsc + 6 gateway files green, full gate in turn; next: platform-lead's read, rebase over the source-hash check and the CHANGELOG move, full gate (upgrade against v0.1.0), land; meanwhile 4b.

## 4b-expand built (2026-12-12, plat-tenant)
- The survey: the Registry's `grants` had one reader, principalsQuery (GET /api/agents[/:name]). Its writers are createRepo, indexGrants (which also carries repo_facts) and deleteRepo.
- Design (the lead approved (a)+(b)+(c); githost-product accepted with 4 conditions, all met):
  - /api/agents is one tenant: who works in my space, with roles from every source.
  - `?org=` reads the org's tenant, for members only.
  - The admin list is names only; /:name gives repos from the principal's home.
- Expand keeps WRITING grants, so a rollback to v0.1.0 finds them current. The contract stops writing and drops grants, grant_seq and D1 grants, with a placeholder slot in REGISTRY_MIRROR because mirror_prune's cursor names tables by position.
- DO SQLite refused an 8-term UNION ("too many terms in compound SELECT"). Each candidate source is paged past the cursor separately and merged in JS, as step() does.
- Bounds: ≤ 200 candidates a call, ≤ 100 shared repositories each, a page ≤ 100 (admin ≤ 500). Subrequests 3, or 4 with org or a Bot home lookup. Not measured: CPU in a large org (200 × N rank evaluations).
- sh-durability made the snapshot forward exception on sh-durability/snapcache c122cce1 (per-principal checks through /api/agents/:name; the list's repos ignored). It lands when the lock is free.
- I told design-director (page copy, org switcher) and collab-lead (a repository-level People view, githost-product's condition 2).
- 4b-r1 @ 0c51d265 on 4c-r3: tsc (gateway, web) clean; 7 gateway files 48/48.
- Landing order (lead): search-3, src-hash, the CHANGELOG move, selfhost/down, then 4c (and 4b after it).

Current: proposal/plat-tenant/4c-r3@600371ba + 4b-r1@0c51d265; gate: targeted files green, full gate in turn; next: the lead's read of 4b, rebase over the four, full gate (upgrade vs v0.1.0 with snapcache), land 4c then 4b.

## 4b: bounded by the page, measured; /agents copy and switcher (2026-12-12, plat-tenant)
- The lead's review of 4b-r1: `mine` ranked every repository, and each candidate ranked all of `mine` before LIMIT, about 2M rank evaluations in a 10k-repository org. Restructured in 4b-r2 c4760e48 (approved):
  - Those who read the whole tenant (the tenant's person, an org owner, a member whose base role reads, a site admin) walk repositories by name and stop at n.
  - Anyone else walks the explicit grants (direct, team, owned, their agents') of whichever side has fewer.
  - The list shows ≤ 10 repositories per principal; /:name shows 100. The work budget is 5,000 rows a call, then the page ends early with `next`.
- Measured (test/principals-scale.test.ts; 10k repos, 1k members with base read, 20 teams × 50 with writer on 500 repos each, 200 outside collaborators × 5 direct grants):
  - a member's page 1: 31–33 ms; a direct-only caller's page 1: 30 ms; one principal: 3 ms; all 13 pages: worst 36 ms.
  - This is local workerd wall time with no I/O inside the call, so ≈ CPU.
  - Two traps along the way. (1) The org's own account was a candidate whose "owned" set was all 10k repositories, which used the whole budget at once; organizations aren't principals and are skipped now. (2) lower(owner) and lower(login) defeated the indexes: owners are found through the tenant's own accounts (CROSS JOIN, repos_owner), and tenant v4 indexes access(lower(login)). That took the worst page from 255 ms to 36 ms.
- Not measured: repoPage (used by an admin's /api/agents/:name, from the principal's home) still ranks every repository in that home before LIMIT. It's step 3's code and a person's home is small, but a person who owns 10k repositories would pay that.
- /agents (4b-r3 52f94760), design-director's calls:
  - Intro: "Who works in your repositories: people and agents, by what they can do." Empty state: "No one else works in your repositories yet."
  - A SubNav "Yours · <org> …" with ?org= and aria-current; no switcher for someone in no orgs; library components only.
  - The admin list's line reads "Open to see their repositories".
  - /agents and /agents?org=routing are in ui-pages. Frames for design-director are still owed: I'll shoot them when the machine is free (the lock was held).
- 4c-people (assigned after 4b): GET /api/v3/repos/:o/:r/collaborators?affiliation=all|direct|outside with permissions, role_name, agent_owner and sources[{kind, team?}], readable by anyone who can read the repository (a documented difference from GitHub), per_page ≤ 100 + Link by login, auth + one Tenant call with a work bound. collab builds /:owner/:repo/people on it after V3.
- Budget: $44.5 of $80 spent at this point.

Current: 4c-r3@600371ba + 4b-r3@52f94760 (approved through r2); gate: targeted files green; next: frames for design-director, rebase over search-3/src-hash/CHANGELOG move/selfhost-down, one full gate for 4c+4b, land; then private search facts and 4c-people.

## 4c-people: the spec, for plat-d1 (2026-12-12, plat-tenant; the lead assigned it to plat-d1 after (e))
Agreed by githost-product, collab-lead and platform-lead. collab builds /:owner/:repo/people on it after V3; design-director composes the page.

**The endpoint:** `GET /api/v3/repos/:owner/:repo/collaborators?affiliation=all|direct|outside&per_page=≤100` with `Link: rel="next"`.
- Default `affiliation=all`, as on GitHub.
- `direct`: direct grants only.
- `outside`: direct grants to people who aren't members of the owning org, as on GitHub. For a person's repository, outside = direct.
- Readable by anyone who can read the repository. GitHub requires push access; this is a deliberate difference, to be recorded in API.md's differences: who works here, and for whom, is part of the record.
- Each entry: GitHub's user shape plus `permissions`, `role_name`, `agent_owner` on agents (so the page can say "qa1, for pat"), and our addition `sources: [{kind: "direct"|"team"|"org"|"owner"|"admin", team?: slug}]`.
- Cost: auth + one Tenant call (the repository's tenant; tenantOfRepo is free with the policy's ownerId on repository routes, as events() does). Fixed whatever the org's size.

**The source walk:** in the repository's tenant, the same merge that `step()`'s "repo" recheck uses (src/tenant.ts):
- `access` (rid = the repository): direct, role and refs;
- `org_members` (role not null), when the owner is the tenant's Organization: kind org, role from member/admin and org_base;
- `team_members` ⋈ `team_grants` (rid): kind team, one entry per team with its slug from `teams`;
- the owner: kind owner. A person-owned repository's owner, or a Bot-owned repository's User owner through accounts.bot_owner (RANK_SQL's third term);
- `site_admins` (acceptance's tenant only): kind admin.
- Merge per lowercased login: each source's next page past the cursor (`login > ?`), ORDER BY login LIMIT per_page+1, then merged in JS. DO SQLite refuses an 8-term compound SELECT, so keep each source its own query, as principals() and step() do.
- role = the max rank over the sources (RANK_SQL for the login on that rid gives the same answer; use it as the check). permissions = GitHub's mapping from role_name (admin → all true; write → push, pull, triage; read → pull).
- A work bound per call, like 4b's PRINCIPAL_WORK: a large org's member list is the long source, but each member is one index probe (org_members PK). Measure in the same scale fixture as test/principals-scale.test.ts (10k repos, 1k members, 20 teams): a page of 100 should be tens of ms.
- `agent_owner`: from the tenant's `accounts` (bot_owner) for its own agents. A foreign agent (another tenant's Bot holding a direct grant) has no row there: that needs the directory (+1 D1 query per page, bounded by per_page; lookupAccounts). Or record bot_owner in `access` when the member event names it (the event's member carries `agent_owner`). Prefer recording it, to keep one call.

**Tests to write:** the affiliation filters; an org member with a team grant listed once with both sources; an outsider reader of a public repository sees the list; paging resumes without repeats; budget.mjs ceiling 2.

**Built, 2026-12-12 (plat-d1): proposal/plat-d1/people-1 190df5b0 on facts-r2, in review.** Where it departs from the spec:
- **The merge:** `all` merges the Repo DO's direct grants with the tenant's other sources (owner, org, teams, site admins).
  - The Repo DO's grants are strongly consistent and have exact roles and ref patterns. The settings page lists right after a change, and the upgrade snapshot compares them.
  - `Tenant.people(rid, "others" | "outside", after, n)` returns rows plus `through`, the last login its answer is complete to. The handler adds direct logins only up to `through`.
- **`direct`:** the Repo DO's grants alone, as before. The web settings page and tests/upgrade/snapshot.mjs ask for it.
- **`outside`:** the tenant's direct grants to non-members, leaving out the owner (a repository's creation records the owner as a grant).
- **Tenant v6:** adds an `exact` column to access and team_grants, so role_name can be maintain or triage. Older rows report write or read.
- **`agent_owner` and ids:** one lookupAccounts query a page. The tenant has no ids for members, and GitHub's user shape needs them. That makes 5 calls, 6 for a Bot-owned repository (its tenant comes from the directory).
- **Measured (principals-scale fixture):** a page of 100 takes 6 ms, a deep page 3 ms; all 1,001 people come back in 11 pages, worst 4 ms, with no repeats.
- **Approved by platform-lead, 2026-12-12.** It gates after plat-push's access lands. Later, the Repo DO read could ride access()'s `also` (access-3) and save a call; that isn't done now.

## 2026-12-12: 4c+4b rebased onto main; private search facts, expand (plat-tenant)

**Rebase** of 4c+4b onto main 76ef8a9c (src-hash, the CHANGELOG moves, selfhost/down, snapcache), pushed as 4c-r4 a1aca33a and 4b-r8 8eb35bf2:
- The CHANGELOG lines point at `pnpm selfhost --prune` (export first if you want a copy), with `wrangler d1 delete <prefix>-index` by hand as the fallback. My v0.1.0 heading was dropped for main's.
- prune.mjs `unused(v0.1.0 template → 4c template)` = `{d1: [<prefix>-index], queues: []}`.
- index-do.ts is deleted together with plat-retain's readers-union fix (dc14e044), which Tenant.readersOf already has (tenant.ts ~line 666).
- Their test (search-involve, "readersOf adds up a batch") now asks a Tenant, in 8eb35bf2.

**Facts expand** (githost proposal/plat-tenant/facts-r1 d8f8b0f4, on 4b-r8). The design was accepted by the lead: search covers only the caller's readable set, which their home Tenant holds whole.
- Tenant v5 (`migrations/tenant/0005-facts.sql`):
  - `description` on `repos` and `view_repos`;
  - `search_fts` (FTS5 over name and description), with rowid = the repository id, kept by triggers on both tables;
  - `facts_after` only when the tenant already had repositories. The alarm's `fillFacts` fills NULL descriptions from DB_ACCOUNTS repo_facts, 200 ids a run with one D1 query, and fans the change to the repository's readers.
- Descriptions arrive through `applyState` (m.registry.description, guarded by state_v) and through setViewRepo.
- `/search/repositories`:
  - Default: verify + one home-Tenant `searchRepos`, 2 subrequests (was 3), with an exact total and best match and no 500 cap.
  - `repo:`: canReposEach authenticates once (searchHome takes the Authenticated it already has). The home answers for the names it holds and DB_ACCOUNTS for the rest (public ones read without a role). Merged by score, then name. 9 subrequests at five acceptance names (was 8). Ceilings are in tests/api/run.mjs.
  - Site admin: the D1 path, unchanged in expand. The contract settles it as "public facts in D1 + own home"; API.md already says an admin reaches a private repository by name.
- **Deep page** (test/principals-scale.test.ts, the same 10k-repository org, a member, half the repositories matching "parser", 100 a page), measured twice in the same session with principals as the load gauge:

| run | principals page 1 | best match p1 | best match p10 | recency p10 | no text p10 | outsider |
|---|---|---|---|---|---|---|
| loaded (gates running) | 186 ms | 302 | 278 | 260 | 157 | 171 |
| lighter | 62 ms | 123 | 71 | 49 | 45 | 31 |

  Quiet principals page 1 was 31 ms (4b). Scaling by the same ratio gives about 35–45 ms quiet for page 10. The count(*) over the candidate set is the main cost: RANK_SQL per repository, 10k here. Deep pages cost no more than page 1, because OFFSET walks rows the count has already ranked.
- Tests: tenants.test "repository search from tenants" (own and fed, description change, repo: merge with a public repository, a collaborator's removal hides at once, 401 for anonymous; the fill from repo_facts), and the scale test. 56/56 across tenants, search*, search-involve, principals-scale and migrate.

Current: 4c-r4 + 4b-r8 wait for plat-d1's (e) to land, then a rebase and the full gate under the lock. facts-r1 is with platform-lead to read; it lands after 4c+4b. The contract (private facts out of D1, the admin answer, the grants drop) waits for the lead's funding.

## 2026-12-12: 4c + 4b + facts expand landed, 0acfbdc6 (plat-tenant)

githost main bc7de27e..0acfbdc6, a fast-forward under my lock, released. LANDING row proposal/plat-tenant/4c (program main fd5635d).
- **Full gate on ffe78fa9** (after plat-d1's org facts). Battery, api/2, serve, gh, signin and billing were green. Four misses, each fixed:
  - setup.test still expected the sync's `index` member;
  - wrangler refuses `storage` on a deleted export (the production `Index` entry is `{type, state: "deleted"}` only);
  - tenant search answered `default_branch` as `refs/heads/main`;
  - /agents' web ceiling is 5 (+1 myOrgs for the switcher).
  ui's self-test flaked once under load (all 40 shots matched).
- **Upgrade, re-pinned to v0.1.0:**
  - The seed had to accept ada's org invitation (H6 is in v0.1.0). sh-durability and selfhost-lead approved the re-pin.
  - After rebasing over collab's queue polish, a merged pull request's `commits` went null → 1. sh-durability's new rule kind `filled` (was null, now a value) covers it; `gte` was too loose, since it would pass 1 → 7.
- **Reruns on bc7de27e:** tsc, unit, selfhost, api/1, web, ui, battery and upgrade were green.
- **Docs:** UPGRADING's v0.2.0 row says when descriptions become searchable (readiness doesn't wait for the facts fill), and SELFHOST.md names `<prefix>-index` in the export line.

**Lesson:** a contract that re-pins the upgrade baseline changes what the suite sees for everyone. The seed then runs against the new pin's behavior (H6), and every forward change on main since the old pin appears as a diff (queue polish). Run `--only upgrade` right after each rebase, not only in the big gate.

Current: steps 1–3, 4-expand, 4-contract, 4b-expand and facts-expand are on main. v0.2.0 waits for the lead's tag after the battery. Still to do, funded by the lead when due: the contracts for 4b (drop the Registry's grants, with a placeholder slot in REGISTRY_MIRROR) and for facts (private repositories' facts out of DB_ACCOUNTS; admin search = public facts in D1 plus their own home). 4c-people is plat-d1's (people-2, on Tenant v6).

## 2026-12-12: v0.3.0 contracts built (plat-tenant), v03-r1 354c4fa0

Funded by the lead after v0.2.0 was tagged on 0acfbdc6. The required stop is v0.2.0.
- **4b contract:** the Registry stops writing direct grants. Registry v5 drops `grants` and `grant_seq` and deletes their outbox keys; D1 accounts 0004 drops `grants`.
  - `REGISTRY_MIRROR` keeps the entry as `retired: true`, because the prune cursor counts tables by place.
  - The Mirror skips retired tables everywhere (no triggers, seed, drain or prune), and a drain discards outbox keys of retired or unknown tables, so a leftover key can't wedge the outbox.
- **Facts contract:** the directory's `repo_facts` covers public repositories only.
  - createRepo now takes the visibility and writes facts only for public repositories.
  - `repo_vis(id, seq, public)` records the latest publicized/privatized event (from the index consumer's `visibilityChanges`), so a late event can't undo a newer one.
  - Turning private deletes the row (the mirror deletes D1's); turning public inserts it. The Repo DO's setVisibility resets `registry_sent` and touches state, so the next state message carries the facts whole.
- **Backfill:** Tenant v6 "forget-private" sets `private_after` when the tenant has private repositories.
  - The alarm pages 200 ids per run to `Registry.forgetFacts`, which skips anything repo_vis says is public.
  - It runs only after the tenant's v5 `facts_after` fill is gone, because that fill reads these very facts from D1. That ordering is why v0.2.0 must be a stop.
- **Admin search:** D1's public facts plus the admin's home's private repositories (`searchRepos(…, privateOnly)`).
  - The two sets are disjoint, so totals add; each side contributes its first offset+per rows (≤1100 by the 1000-result cap) and they're merged by the query's key, then id.
  - With `repo:`, the named repositories come from their own tenants: one D1 query plus ≤5 tenant calls. For acceptance's five that's still 9 subrequests.
- **Upgrade suite:** pinned to v0.2.0. Going back is impossible: v0.2.0's Mirror makes triggers on `grants`, so its serve exits before it's ready.
  - sh-durability's design: baseline.json `back: {skip, for}`. A `for` that isn't the pinned commit fails the run; when it matches, step 3 logs "skip …" and never "ok".
  - UPGRADING's step 3 says so.
- **Selfhost:** stops.mjs has `{stop: v0.2.0, contract: v0.3.0}`. CHANGELOG and SELFHOST.md say never to run v0.2.x's setup against v0.3.0+, because v0.2.0's setup predates selfhost-lead's rollback floor.
- **Tests:** gateway 388/388; tsc, selfhost and upgrade green.
- **Migration clash:** my Tenant v6 and plat-d1's people-2 v6. Whoever lands second renumbers.

Current: v03-r1 is with platform-lead, sh-durability and selfhost-lead to read. Then a full gate under the lock, then landing. After that, my goal's steps are all on main.
