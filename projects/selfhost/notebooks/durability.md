# Durability: migrations, upgrade proof, export and backup

*(sh-durability, from 2026-12-11. githost references are to commits on main.)*

## Decisions

### 1. One migration mechanism for DO SQLite, per aspect (owner's model)
- `apps/gateway/src/migrate.ts`: `Migration = {aspect, version, name, sql | run}`. `applyAspectMigrations(storage, list)` runs on every start. It reads `_migrations(aspect, version, name, at)` once and applies each unrecorded entry in list order, each in its own `transactionSync` together with its record.
- **Why per aspect:** the owner's backend conventions (backend-sql, backend-domain), and githost's Repo DO already splits by stream (core, collab, ci, provenance, access, decisions, releases, forks, events, hooks, rate, protection). Streams append without coordinating one version number. The list's order is the apply order, so a cross-aspect dependency (decisions ALTERs collab's `verdicts`) is ordered by position.
- **Version 1 of each aspect = the old idempotent code, frozen.** I left it where it was (each function gets a "Frozen" comment) instead of copying SQL into new files. Less churn for streams mid-flight, and the frozen code is what actually ran on existing state.
  - I first considered one version per DO class, then switched to per aspect after the owner's skills arrived.
  - Rejected: re-running the baseline on every start with numbered steps after it. That keeps try/catch ALTERs alive as a second way to change schema, and "one general mechanism" was the brief.
- **Rollback tolerance:** recorded entries the code doesn't know are ignored. Expand-then-contract (selfhost-lead) means old code serves migrated state.
- **CI's lazy `ensureSchema`** is now version 1 of the Repo's `ci` aspect. The Repo constructor marks it ready (`markSchemaReady`), so it never re-runs lazily in a real Repo DO. Unit tests that use a bare storage still get it lazily.
- `checkMigrations` refuses gaps and repeats in an aspect's versions (a silent skip or repeat is the failure mode).
- `.sql` files import as text: wrangler `rules` Text `**/*.sql` in both configs, plus `src/sql.d.ts`. Checked: the vitest Workers pool honors it too.

### 2. D1: same discipline, applied by the owning DO (agreed with platform-lead, plat-d1)
- Each of the four D1 databases has one writer DO: Registry → DB_ACCOUNTS, Index → DB_INDEX, Search → DB_SEARCH and DB_ISSUES. The writer applies `.sql` files from `apps/gateway/migrations/<db>/` and records them in its own `_migrations` as aspect `d1:<db>`. platform writes the runner on my `recordMigration`/`appliedMigrations`.
- There is no `wrangler d1 migrations apply` step anywhere, so local, tests and production behave the same.
- D1 is a mirror of DO state (platform's design), so backup covers DOs. Restore = restore the DOs, then `remirror()` (plat-d1 adds it) re-feeds D1 through the outbox in bounded alarm runs.
- After deploy, `pnpm selfhost` calls each writer's admin migrate RPC (4 calls) before it reports success (selfhost PLAN decision 13). Readers stay one release behind, as practice.

### 3. DO classes: keep declarative `exports` in production
- From Cloudflare's docs (read 2026-12-11): `exports` and `migrations` are mutually exclusive per config, and there's no going back after an `exports` deploy. Lifecycle goes through `state: deleted | renamed | transferred` tombstones. Deleting removes all data permanently with no trash. Removing an entry without a tombstone fails the deploy (`provisioned_class_missing_from_config`). Gradual deployments aren't supported with `exports`, and rollbacks can't cross a lifecycle change.
- So `exports` is fine for a fresh production deploy. It *is* the class history, and the rule is "never remove an entry; tombstone it". It's written in the config comment and in docs/UPGRADING.md. Local `wrangler.jsonc` keeps its `migrations` array (Miniflare).

### 4. Upgrade proof: tests/upgrade/run.mjs, in the gate
- **Baseline:** 50c603ee, main before versions began. That's the upgrade every existing local state takes, and the commit the frozen version-1 entries describe. Re-pinning means one line in `tests/upgrade/baseline.json`, set to a release tag's commit.
- The baseline is checked out with `git archive` (no worktree: `.git/worktrees` is read-only in the sandbox), installed offline and built once per machine per baseline under `<target>/upgrade/<sha>`, with a lock. It's then seeded once through its own API and git and snapshotted. The seed and snapshot are cached beside it.
  - Measured: the baseline build takes 3 min 12 s (engine and runner from scratch, under load), and the seed 9 s idle, 22 s loaded, including a real workflow run.
- **Every run:**
  1. This code serves a copy of the state. The snapshot must match (`compare`: every leaf of the old snapshot equal in the new one, extra fields allowed, tiny ignore list).
  2. It takes writes (exercise.mjs: push, comment, a new PR numbered after the seeded ones, a fresh agent and repository).
  3. `schema.mjs` compares the SQLite files of fresh and upgraded objects of each class that have applied the same migrations. A difference means someone edited a shipped entry.
  4. The baseline serves the migrated state and must match again (selfhost-lead's rollback rule).
- Why a snapshot compare and not hand-written assertions: it checks everything readable, and it keeps checking as the seed grows.

### 5. Export and restore: a DO snapshot, read out in pages (changes PLAN decision 4's "into R2")
- `POST …/export` copies every exported table into `_x_<table>` in one transaction: a consistent moment, as local SQLite work with no subrequests. The client reads pages of at most 4 MiB, then downloads packs (they're single R2 objects) and the R2 objects under the repository's prefixes (listed 1,000 at a time), one object per request.
- **Why not assemble the export in R2 first:** it adds a copy, storage to expire, and a multipart assembly whose parts R2 wants equal-sized, with the same bounds and no gain for a client-driven download. A one-click download for people can come later, through the engine.
- **Every table is exported unless `NOT_EXPORTED` names it, with the reason:** rate windows, pack GC, fork ledger, CI secrets (encrypted to the instance key), caches, CI work in flight. New tables are therefore exported by default.
  - Webhook secrets are scrubbed. A restore switches webhooks off, so a test restore never fires at production endpoints.
- **Restore** stages rows, then commits in one transaction:
  1. drop the tables;
  2. apply the migrations the export had;
  3. insert the rows by column name;
  4. apply the remaining migrations (the upgrade path, so older exports restore into newer code);
  5. put back the target's identity (meta keys, access tables);
  6. rewrite pack keys to the new storage key, mark events sent, and set reviews dirty so the index hears them.
  - Event seqs continue past what the target already sent. An export from a newer githost is refused ("upgrade first").
- The dropped tables and copies are O(data) local CPU in one invocation. That's acceptable (SQLite copies hundreds of MB/s) but it is a limit, written down.
- **Consistency while writes arrive** (selfhost-lead, 2026-12-11; in BACKUP.md "How an export stays consistent"): the snapshot is copied inside the DO in one transaction, then paged out. Writes after that go to the live tables and wait for the next export. Packs are immutable and are downloaded first, because a repack deletes old packs 15 min later. R2 objects are listed when the client gets to them: a newer asset may come along with no row (harmless), and one deleted meanwhile fails the export, which the next run retries.
- **Authorship on another instance is text** (BACKUP.md): rows keep the logins they recorded, and nothing links them live. A login that exists on the target (restored accounts, or the same name) shows as that account. Old numeric ids aren't used to look anyone up.

### 6. Accounts: exported by an admin API, restored through the ordinary write calls (2026-12-11)
- `GET /api/admin/accounts` (Registry page, 1 subrequest) and `GET /api/admin/accounts/:login` (Account DO profile + rate caps, 2). The client adds org members (paged), teams and team members through the existing org reads. One JSON line per account in `accounts.jsonl`. **No token, session or hash.**
- **Restore replays through existing calls** (`POST /api/principals` with `token: false`, `POST /api/orgs`, members, teams, `PATCH …/rate_limit`, `DELETE …/token` for revoked). **Why not write the Account DO's tables directly:** the Index learns org membership, teams and base roles from the `organization`, `team` and `membership` events those calls emit, and the owner's agents list is written by the create path. A table copy would leave the cross-repo views wrong. **Why not preserve ids:** repo restore already treats authorship as text, and new ids avoid any collision on a non-empty target.
- Order: people, orgs, agents (owners exist by then), then members, teams, caps and revocations. Then each repo, then its grants again by login/slug (`regrant`, from the export's `collaborators` and `team_grants`).
- Changes this needed: `POST /api/principals` gained `token: false`, and an admin-made agent with a person or org owner now enters the owner's agents list. Admin revoke and rotate now also mark that list (they didn't before: a real gap, found here). Budget test updated: rotate 5, revoke 4.
- Sign-in identities: sh-signin's `Registry.signinIdentities(login)`, plus a `signinRestoreIdentity` I'll add on top of #146 (link without a provider round trip; refuses "other" and "full"). Also SignInSetting and invites, per sh-signin.

### 7. Follow-ups from selfhost-lead's read of BACKUP.md (2026-12-11), on githost branch sh-durability/recover2 (stacked on accounts)
- **Pins** (79c98759): collectPacks leaves out `pack_garbage` keys that the live snapshot's `_x_packs` lists, until the export is dropped (which collects them then) or expires. With only pinned garbage left, the alarm comes back at the snapshot's expiry. I also found exportStart and restoreStart armed no alarm, so their state outlived its day when nothing else woke the DO. Both now arm it. One snapshot per repository: a second export replaces the first, which is documented.
- **PITR as a command** (9429681c): `POST /api/admin/pitr {object: repo|account|registry, name, at|bookmark}` → `{bookmark, undo}`, plus `pnpm backup pitr`. Three Worker calls: `pitr` (getBookmarkForTime, then onNextSessionRestoreBookmark), `restart` (ctx.abort, so the caller always sees an error and ignores it), then for a repo `recovered()`. That re-sends state to the index and checks packs against R2 with one list per pack prefix (at most 4). **Why the pack check:** PITR restores SQLite only, so a repack after the moment, plus 15 min, has deleted packs the recovered refs need. Then the answer is to restore from the export.
- **Snapshot limit** (a15c83c8): opt-in `GITHOST_SCALE=<issues>` test, 10 comments per issue, which times exportStart and reads databaseSize before and after. Not run yet: the machine is under load and waiting its turn. I'll run 10k issues and extrapolate, so disk doesn't fill.

### 8. Retention and export (product-lead's retention, product 3176515; 2026-12-11)
- Export must carry everything kept forever. New tables are exported by default; the remaining ways out were `_`-prefixed tables (silently skipped), stale NOT_EXPORTED entries and missing reasons. A test in export.test.ts now catches all three (4c4c098a).
- **When archiving lands** (platform builds it), archive segments must be exported: under a manifest prefix, with keys rewritten on restore like packs. platform-lead has been told to coordinate with me.
- **Retention windows count from rows, not R2 upload time.** Restore re-uploads every object, so upload time or a lifecycle rule would restart the window. Today artifacts use `ci_artifacts.expires_at` (restored as is), whole logs don't expire, and `ci/live/` parts (a 7-day lifecycle) aren't exported. The rule is in UPGRADING.md and BACKUP.md. When the 90-day log window is built, it must count from the job's completed_at.
- D1 after PITR: platform-lead's (b) adds `remirror({prune: true})` (alarm-driven: re-send, then prune D1 keys the DO doesn't have) and `mirrorStatus()`. The pitr endpoint will call it and `pnpm backup pitr` will poll it.

### 9. The export snapshot becomes copy-on-write (2026-12-11; replaces the CREATE TABLE AS copy in decision 5)
- **Why:** platform's storage audit (reads.md 2762f0f2). The full copy doubled a Repo DO's storage while an export ran, so usable size was ~5 GB, not 10. It also spent CPU proportional to the repository in one request, which was selfhost-lead's follow-up #2.
- **How** (5d5d1682): at start, in one transaction, record max(rowid) per exported table (the moment) and install triggers that save a row's pre-image once, into `_x_o_<t>` with a unique index on `_rowid_`. BEFORE UPDATE (the row, plus rows NEW would collide with), BEFORE DELETE (WHEN OLD.rowid <= top), and BEFORE INSERT on PK/unique-index collisions. That last one exists because REPLACE fires no delete triggers unless recursive_triggers is on. Paging: live rows with rowid in (after, top] not in the shadow, UNION ALL the shadow's, ordered by rowid. sqlite_sequence is still copied (tiny). Pins are `_x_pins`.
- **Guards:** an upgrade during an export gives 409 "start again" (the applied-migration set is compared on every page). A unit test covers update twice, delete, REPLACE, insert, and no storage growth at start.
- **Edge, accepted:** an UPDATE that changes an INTEGER PRIMARY KEY would show the moved row twice. githost never updates ids.
- **Open:** that DO SQLite allows CREATE TRIGGER (first test run). Scale numbers come from GITHOST_SCALE.

### 10. Measured and gated (resumed 2026-12-11)
- Copy-on-write snapshot at 10k issues and 100k comments (110,007 rows, 53.4 MiB): fixing the moment takes **29 ms** and adds **0.4 MiB**. The cost is a count and a max(rowid) per table, so it grows with the number of tables, not rows. No chunking needed. The number is in BACKUP.md.
- Triggers work in DO SQLite: export.test's CoW case (update twice, delete, REPLACE, insert, reused rowid) passes.
- Search S2 put FTS5 tables in the Repo DO. export.ts skips their shadow tables, and the coverage test now does too.
- export2 (ff5ed7ee): full gate:quick green, 12 suites. Waits for the exclusive order (plat-d1/d, collab N2, N1), then signin/1.
- accounts2 (fa71597a, on export2): accounts export and restore-all, PITR, the Registry remirror wait, and the export reading the Registry DO. The upgrade suite is green with restore-all onto a second instance, accounts compared field by field. The only fix needed was matching collaborators by login, because the new instance has new ids. Identities come after signin/1 lands (signinRestoreIdentity on SignInOps.link).

### 11. Sign-in in the accounts backup (2026-12-11, on accounts2 7d1a7504)
- **Identities:** the admin profile carries a person's `identities` (provider, issuer, subject, email, createdAt, lastUsedAt) from `Registry.signinIdentities`, adding 1 subrequest (budget 3). Restore uses `POST /api/admin/accounts/:login/identities` → `Registry.signinRestoreIdentity`: one transaction, people only ("missing" → 404), through `SignInOps.link`. link now takes optional times, so `createdAt`/`lastUsedAt` survive. Refusals: other → 409, full → 409.
- **Settings and invites** go in the accounts.jsonl header (`signin: {name, join, domains, verifiedEmail, invites}`), from `GET /api/admin/signin`. **The claim is left out:** the target has its own first admin. Restore uses the existing `PUT /api/admin/instance`, `PUT /api/admin/signin`, and `POST /api/admin/signin/invites`, which now also accepts `invitedBy/createdAt/usedBy/usedAt` (one mechanism rather than a restore-only endpoint).
- **Order matters:** invites come after identities. link uses up a matching open invite, which would stamp usedAt as now, so restoring invites last with their recorded usedBy/usedAt keeps their history exact.
- The upgrade export-check seeds a person with an identity, a domains policy, and two invites, one used by that identity. It checks the header and identities match exactly on the second instance (green).

## Landings
- **29b70a32** (sh-durability/accounts2): accounts backup with sign-in identities, settings and invites; restore-all; PITR command. First full gate: budget failed (admin revoke 3 > 2, from an extra profile read). revokeAll now returns the owner, and ceilings for owned agents were raised by +1 (platform-lead approved). Second full gate green, except the merge-queue dequeue race in tests/api/queue.mjs (green on rerun). Rebased onto plans (04d57229); the coverage test passed with plans_ci_charges exported by default.
- **Open:** plans_account (an account's plan, source stripe|admin) isn't in the accounts backup yet; asking managed-plans how a restore should treat Stripe-sourced plans.
- **e84c7ef6 + 677e9107** (sh-durability/plans): the accounts backup carries each owner's plan assignment (the admin plan GET's `assignment`; PUT takes `source` and `changed_at`). Stripe-sourced plans stay `stripe`. Billing's relink (customerId and subscriptions keyed by account id) is managed's post-launch follow-up, recorded in their stripe notebook; BACKUP.md says to reconcile against Stripe's dashboard until then.
- **1c8fc038, 63ce9b74, 1a127b45** (sh-durability/seedwait): (a) an upgrade seed whose workflow run hasn't finished is never cached, and a cached one that recorded an unfinished run reseeds itself (collab-overlap's stale seed). (b) Restore ends CI runs in flight as `cancelled`, "Cancelled by a restore", and frees concurrency (CiStore.restored beside queue.restored). That was selfhost-lead's decision; ci_dispatches stays unexported. Before, the watchdog failed them 10 min later and held their concurrency groups until then. Test: apps/gateway/test/ci-restored.test.ts.
- **v0.3.0 contracts** (plat-tenant): the upgrade pin is v0.2.0 with `back: {skip, for}`. My design: tied to the pinned SHA, logged `skip`, never `ok`.
- **Tenants 4c+4b landed** (plat-tenant, bc7de27e..0acfbdc6): the upgrade baseline is v0.1.0 (dbdbc5f1), with no `back` exceptions. The seed now accepts ada's org invitation (H6 is in v0.1.0). One forward rule, kind `filled` (null → value only, which I asked for instead of `gte`), covers a merged PR's `commits` since queue polish. The Tenant DO is derived from events, so restore-all through the ordinary APIs rebuilds it, as it did the Index. It needs no export of its own and no PITR object.
- **e5ca5978** (sh-durability/snapcache): the upgrade snapshot takes each principal's `/api/agents/:name`, and the list's `repos` are ignored, ahead of tenants 4b dropping them. **Bug found:** the baseline's cached seed and snapshot were keyed by commit only, so edits to snapshot.mjs or seed.mjs compared against a stale snapshot. The cache is now `seeded-<hash of both>`.
- **Reviewed tenants 4c's re-pin** (proposal/plat-tenant/4c-r3 600371ba): baseline = v0.1.0 (dbdbc5f1, which the tag resolves to), no `back` field (nothing reads the Index since v0.1.0). The BACKUP.md wording was fixed to "its owner's tenant". Approved pending their upgrade run.
- **Reviewed managed/land-h10 04f816ef** (H6 invitations): with invitations, org members and repo grants would come back empty on restore. Restore now uses admin routes, `PUT /api/admin/orgs/:org/members/:login` and `PUT /api/admin/repos/:repo/grants/:login` (events carry `restore: true`). That was my choice and selfhost-lead's over a `restore` flag on the public PUTs: the public PUTs keep one meaning. Team members and team grants aren't invitations. `gate --only upgrade` passed on 04f816ef (main needs `pnpm install` for mermaid). Approved.
- **Dropped:** the pitr wait for `index`. Only a Registry PITR needs a mirror wait (accounts). The Index isn't a pitr object, and tenant step 4 deletes it.
- **14e19737** (sh-durability/export2): copy-on-write export, pins, coverage test, retention rule. Rebased on 19a4f161 (signin/1). Full gate green on ff5ed7ee; tsc, unit, upgrade and export+migrate vitest green on the rebase.
- **94e1da76** (LANDING #145): migrate.ts, every DO class's frozen baselines, the R2 layout in each Repo DO (core/2, the first `.sql` entry), docs/UPGRADING.md, and the gate's `upgrade` suite.
  - Checked: gate:quick all 10 green (api/2 took 1,649 s at load ~400), plus `--only upgrade` green. Main hadn't moved.
- **84adc801** (sh-durability/migtest): migrate.test builds pre-version state from the baselines alone, so later entries can be plain DDL (managed-plans hit this). tsc and unit green.
- **2c8066ec** (#147): export/restore, `pnpm backup`, docs/BACKUP.md. gate:quick all 11 green (api/2 1076 s).

## Measured
- Baseline build: 3 min 12 s from scratch. Seed: 44 s in the harness, including a real workflow run. A cached upgrade run: 18 s (forward, back, writes, drift); with export/restore/backup, 46 to 57 s.
- Export of the seeded `upa` (215 rows, 44 tables, 4 objects): 0.3 to 3.4 s, depending on load.
- The drift check catches a column added to one Repo object's `forks` (a synthetic edit on a copied state).

## Dead ends and bugs the tests caught
- The first backward check compared the baseline against the seed snapshot *after* exercise's writes. Writes look like changes, so the order is now forward, back, then forward again with writes.
- **Restore lost CI history silently:** CI's `ensureSchema` has a made-once WeakSet, and the Repo constructor marks it ready, so re-applying the `ci` baseline after a restore's DROPs made no tables, and rows for unknown tables were skipped. The drift check found it. Fixes: the ci baseline forgets the cache first (no schema change), and restore now refuses rather than skips when a table is missing.
- Restore's inserts collided with meta rows that migrations seed, so it uses INSERT OR REPLACE (the export wins).
- In-repository cross-references stored the old full name, so a restored copy pointed at the original. They're rewritten on restore. Other history keeps its recorded names.
- plat-d1's interim D1 tracker used the same table name `_migrations` with another shape; renamed on their side before either landed.

## Export bytes changed in transit (selfhost-lead, 2026-12-17; open)
On githost.ai, a backup run now and then gets an export body (a manifest, a table page, or the answer to the export's
POST) that has its stated length but different bytes: an invalid JSON page at a matching content-length, or a start
answer missing its first ~20 KB. plat-d1 found every hop JSON.stringify of a parsed value, and a 12,000-row test came
back clean, so the server isn't the suspect. The export routes now send `Content-Digest` (RFC 9530), and backup.ts
checks it and refetches once. That is the cure and the diagnosis: `digested()` (apps/api/src/rest/export-ops.ts) hashes
the same ArrayBuffer it sends, so a mismatch means the bytes changed after api. The egress sends identity encoding, so a
short body fails on content-length. A changed POST answer is DELETEd only if it parses, then restarted once, because
an export we can't parse might have no snapshot to drop. Still open: which hop changes them. egress-digest
(`x-egress-digest`: changed before or after the egress) and digest-shape (parse position, NUL and invalid-UTF-8
offsets) are there to answer it.

## Why the instance backup is githost's own, not a GitHub convention (selfhost-lead, 2026-12-17)
PRINCIPLES.md says githost builds GitHub's thing under GitHub's name where GitHub has it. For backing up a whole
instance, GitHub doesn't: GitHub Enterprise Server is backed up by backup-utils from a separate host, and GitHub's
repository and organization migration archives export one owner's data for a move, not an instance for disaster
recovery. So the hourly backup (BackupDomain, the backup Container, `GET/POST /api/admin/backup`, the bucket layout)
is our own mechanism, kept general: one per instance, the same for every self-hoster. Where a piece of it does have a
GitHub convention, it moves to that: the deploy record goes to GitHub's Deployments (environment = the host) once
platform builds them, and the version goes in `GET /api/v3/meta` as `githost_version` (not GHES's `installed_version`, which clients parse as a GHES release; rev-wire).

## Bytes reordered in Container egress, around deploys (selfhost-lead, 2026-12-17 ~15:30Z; open)
What we know, from sh-sysdog, plat-pack and runner-cloud (evidence: githost/sd-scratch `evidence/egress-blocks`;
plat-pack's notebook `projects/platform/notebooks/egress-blocks.md` on project/platform):
- One pack in githost-backups is damaged: selfhost-check's 61a7891e, uploaded once at 07:27:20Z by the backup
  Container's direct S3 PUT (no githost code on its bytes), and carried into every later backup by "already there,
  same size". Three more came out damaged on sh-sysdog's download at 15:09:59–15:10:11Z, through an agent
  container's key stand-in; their bucket copies are sound.
- Both happened **during an all-Worker deploy that included gh-engine** (07:25–07:29, 15:06–15:16); an hour of the
  same download before 15:06 was clean, as were ~3.8 GB of plain-egress soaks and 6.7 GB of Node-only loopback.
- The shape: right length; one ~4 KiB stream chunk delivered ahead of the ~10 before it, in a 36–52 KiB window,
  chunk boundaries not page-aligned. A chunk out of order, not a page permutation.
- Working hypothesis (unproven): a Container's outbound connection crossing a redeploy of its host Worker can
  deliver a chunk out of order. Repro under way: a probe Worker with a Container streaming tagged chunks while it is
  redeployed every minute (plat-pack).
- Whatever the cause, the backup must never call a damaged copy verified: sha256 on every upload, checked by R2;
  "already there" by checksum; content hash in pack keys (port-backup-auth); read-back on every run (sh-sysdog).
