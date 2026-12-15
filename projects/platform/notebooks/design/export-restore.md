# A repository's export and restore on the system (plat-record, 2026-12-15)

*A proposal for platform-lead. Who builds it is decided after this design. The parity rows it closes are B-1..B-10 in githost's tests/parity/backup.ts, and it unblocks `scripts/backup.ts export` and `restore` on a system instance.*

## What it's for

`scripts/backup.ts` copies one repository off an instance and onto another: every table, every pack and every object. It's how an operator keeps a backup that outlives Cloudflare's 30 days of point-in-time history, and how a repository moves between instances. Main serves it from its Repo Durable Object (apps/gateway/src/repo/export-routes.ts and export.ts):
- a manifest: format, migrations, tables with their columns and row counts, packs, R2 prefixes;
- paged table reads, an R2 listing by prefix, and object downloads;
- a staged restore: the manifest, then objects (whole or in parts), then table pages, then a commit.

The system has none of it (B-1..B-10 missing).

## Where a repository's state lives on the system

There are six stores, not main's one object. I mapped them from the tree:

| Store | What it holds for one repository | Exported? |
|---|---|---|
| RepoDomain `r<id>` SQL | ~100 tables over 22 aspects: refs and ref log, kept tips, issues, pulls, merge, record, decisions, CI, releases, packs index, protection, watches, imports, forks, search | Yes, every table not excluded below, with its reason |
| R2 `githost-packs` | `packs/r<id>/<id>.pack` (and `.roots`), `ci/r<id>/logs/…`, `releases/<id>/<asset>`, `search/r<id>/…` | Packs, CI logs and release assets; search segments are rebuilt |
| TenantDomain (the owner's) | `access`, `team_grants`, `invitations`, `repos` directory row, `usage_repos`, `reservations`, reviews, views | Grants only, through routes that already exist or are planned (E-9 grants restore, B-13 team grants); the rest is rebuilt |
| NetworkDomain `n<root>` | a fork network's pack borrows | No: a restore is a standalone repository, as main's was |
| Directory D1 | `repos`, `repo_redirects`, `repo_tenants`; facts' `repo_facts`, `repo_recency` | No: the restore's create makes the target's own rows |
| EngineDomain | uploads in flight, size cache | No: transient |

So the export is RepoDomain's tables plus R2's objects, as main's was. The Tenant's grants travel through the accounts half of backup.ts, by login, as they do from main.

## The design

**1. RepoDomain serves it, as an `export` aspect** (apps/repo/src/export: export-sql, export-ops, export-http). api routes `/api/repos/:owner%2Fname/export/*` and `/restore/*`, keeping main's paths so backup.ts changes as little as possible. They are authorized as `members:admin` on the repository through can() (B-1). Every request is one page, so the subrequests are fixed:
- a table page is one SQL read;
- an object list is one R2 `list` of at most 1000;
- an object is one R2 `get`, streamed through;
- a restore object is one `put`, or one part of a multipart upload.

The commit is a saga on the object's actor queue, one table page per alarm pass, as imports and the deletion saga already run.

**2. A consistent snapshot: freeze writes for the export's life.** Main took its snapshot inside one object. The system's tables are read over many requests, so either rows are copied or writes wait. My recommendation is to freeze:
- `POST …/export` marks the repository `exporting` until a deadline (an hour, extended by each page read, ended by `DELETE …/export/:id`);
- writes answer 503 with Retry-After while it's set: pushes, issues, pulls and settings;
- reads, fetches and clones carry on;
- packs are immutable, and the export pins the packs it lists against reclaim, as main pinned them.

The cost is a repository that can't take writes during its own backup. For the sizes we expect that's minutes, and an operator chooses when to run it. The alternative is copying every table into `export_*` shadow tables in actor steps: no freeze, but twice the storage and a copy that can lag writes. If measurements show the freeze hurts, that's the step up. I'd build the freeze first.

**3. Tables: every table is classified, and a test holds it.** Main kept a `NOT_EXPORTED` list with a reason per table. The system's equivalent is a table→reason map beside the migrations, and a test that every table the RepoDomain migrations create is either exported or listed. A new table can't be silently left out, or silently exported.
- Not exported:
  - derived: `code_index`, search segments, `ref_facts`, `pull_session_counts`;
  - in flight: `pack_jobs`, `pack_work`, `receives`, the imports tables, queue tables, `repo_transfer`, `repo_restore`;
  - the fork ledger: `fork_network`, `forks`, `fork_outgoing`;
  - replication cursors.
- `pack_live` and `pack_garbage` are rebuilt from the packs that are restored.

**4. Ids are this instance's: carry logins, and remap on restore.** This is the part main didn't need in the same form, and the main design risk.
- Account and agent ids appear in dozens of columns: author_id, agent_id, reviewer_id, owner ids and more.
- backup.ts restores accounts first, and the target instance gives them new ids.
- So the manifest carries a `people` table: every account and agent id the exported rows name, with its login, or `owner/name` for an agent.
- Each exported table declares which columns hold account ids, repository ids or network ids. That declaration lives in the same classification map, and the test checks it against the migrations' column names.
- On commit, each staged page is rewritten: logins resolve to the target's ids in one directory batch per page, which stays bounded because a page names at most a page of ids.
- A login the target doesn't have maps to the ghost account, so history keeps its rows without inventing people.
- The repository's own id, tenant id and network ids are the target's.

**5. Objects: packs, CI logs and release assets.**
- The manifest lists packs as `packs/{key}/<id>.pack` and the prefixes `ci/{key}/logs/` and `releases/{id}/`, with `{key}` and `{id}` stood in for the source's. B-5's check holds: no path outside them.
- A fork's borrowed packs are exported where they lie, under the owner's key, and restored as the fork's own.
- On restore, objects go through the engine's existing multipart upload path, the one imports use. The commit reserves their bytes at the payer before anything is live, as an import's finish does, so a restore can't take a payer past its plan.

**6. Restore into an empty repository only.**
- backup.ts creates it with the system's create route (B-12 notes it can call `/api/v3/user/repos` or `/api/v3/orgs/:org/repos`).
- `POST …/restore {manifest}` checks, in order:
  - the format;
  - every aspect's migration version against the target's, refusing a newer export;
  - that the repository has no refs, no issues and no pulls.
- Pages stage into `restore_<table>` tables.
- The commit saga then remaps ids, moves staged rows into the live tables, rebuilds the pack index state and search, writes the visibility and default branch through the usual facts so the Tenant and directory agree, and appends one `repo.restored` event.

**7. Format.** The system's export is format 2. No data moves at the switch, so restore doesn't read main's format 1.

## Decided (platform-lead, 2026-12-15)

1. **No data moves at the switch**: githost.ai is redeployed fresh. So format 2 only, and no format-1 adapter.
2. ~~**Freeze**, as recommended in point 2.~~ **Superseded the same day: port main's trigger snapshot, not the freeze** (plat-d1's correction of point 2, which platform-lead accepted). Main didn't freeze: `exportStart` recorded each exported table's highest rowid and installed triggers in one transaction, so the first update or delete of a row that existed saves it as it was into `_x_o_<table>`, and `exportRows` pages the live table up to that rowid, preferring the saved copy. RepoDomain is one Durable Object's SQLite, as main's Repo DO was, so it ports as is: every page belongs to one moment, writes never stop, and the extra storage is only the rows changed while the export is open.
3. **Keep main's paths** (`/api/repos/:r/export|restore`), so backup.ts barely changes.

plat-d1 will likely build it, since it rides on the imports multipart path they wrote.

## Size

- **Format 2:**
  - the export aspect with its classification map and test;
  - the freeze;
  - the restore staging and commit saga;
  - api's routes;
  - backup.ts's calls moved to the system's create, members and teams routes (B-11, B-12, B-27, B-28).
  - About two to three pieces of a worker's time, landing in that order: export (B-1..B-5), then restore (B-6..B-10), then backup.ts end to end against `serve:system`.

## Build (plat-d1)

**2026-12-15: export (B-1..B-5)** is proposed as `proposal/plat-d1/export-1`.
- **Snapshot.** apps/repo/src/export uses main's triggers. The 29 tables WITHOUT ROWID can't be bounded by a rowid, so they're copied whole into `_x_c_<table>` at the start. They're the link tables (labels on issues, reviewers, reactions, watches and the like).
- **Classification.** `export-tables.ts` marks 49 tables exported and 64 left out, each with a reason. The export refuses to start on an unclassified table, and `test/export.test.ts` holds every table the migrations make. Within the hour it caught two new CI tables (`ci_retention` is exported; `ci_prune_armed` is left out).
- **People.** The manifest's first table is `people`: every account id the rows name (`export_people`, filled at the start), with its login. It costs one directory batch per page of 500.
- **Objects.**
  - Packs are listed as `packs/{key}/…`, with `r2` giving where each lies now.
  - The prefixes are `ci/{key}/logs/` and `releases/{id}/`. Release asset keys carry the repository's id, not its storage key. Logs ZIPs (`ci/{key}/logs-zip/`) are derived, so they're left out.
  - RepoService refuses any path that isn't a listed pack or under a listed prefix.
- **Pins.** The snapshot's packs are pinned (`export_pins`). Collection leaves pinned garbage alone and doesn't count it as "oldest", so it can't spin. When an export ends or expires, collection is re-armed.
- **Access.** A caller without admin gets 404 on a public repository too, as can() answers an admin route.

**Restore (B-6..B-10): the questions the classification raised, and what I intend.**
- **Team ids** (`pull_reviewers` where kind = 'team', `reviews.teams`, protection's `bypassTeams`, `issue_events.data.team`): map them by slug through the teams the accounts half restores. A slug the target lacks is dropped.
- **`pulls.head_repo_id`** for a fork's head: null. The restore stands alone.
- **`repo_events`:** the export's rows replace the target's own `repo.created`, as main replaced its tables. `subject_id` is remapped only where `subject_kind = 'repo'`. Payload ids are remapped by event type, with a test over every emitter.
- **CI runs still queued or in progress:** marked cancelled. **Release assets still `uploading`:** dropped.
- **Re-armed after a restore:** the sweeps (the `*_sweep` marks), kept-tip expiry, the log prune and the record pass. Their marks aren't exported.
- **`auto_merge`:** kept, but disabled, with a timeline entry. An automatic merge shouldn't fire on the target without its enabler there.
- **AUTOINCREMENT counters:** restored from the `sqlite_sequence` page.

**Restore: the plan (plat-d1, 2026-12-15).** This ports main's `restoreStart`, `restoreRows` and `restoreCommit` (apps/gateway/src/repo/export.ts), with the system's id remap added.
- **Staging lives in `_r_*` tables made at the start** (`_r_state`, `_r_people`, `_r_rows`, `_r_uploads`), outside any migration. The commit drops and rebuilds the schema, and these must survive it.
- **`POST …/restore {manifest}`** (B-6): the body is at most 4 MiB, the format is 2, and the shape is checked.
  - Every export migration must be one this instance knows; a newer export is refused.
  - The repository must be empty: no refs, packs, issues or releases.
- **`POST …/restore/:id/tables/:t`** (B-7): `{columns, rows}`, within 2 × PAGE_BYTES. Ids are rewritten as they're staged, so the commit only moves rows.
  - `people`: each page's logins are resolved to the target's ids in one directory batch. A login the target lacks maps to the ghost.
  - Account columns map through `_r_people`, by the manifest's `ids`.
  - `repo` columns become the target's id, or null for another repository (a fork's head, a parent).
  - JSON that embeds ids is rewritten per `JSON_IDS`. That matters for safety: a bypass list naming account 12 would otherwise grant whoever is 12 on the target.
- **Objects** (B-8..B-10): a whole PUT of at most PART, or a multipart upload owned in `_r_uploads`. A path must be a listed pack or under a listed prefix, filled in with the target's key and id.
- **`POST …/restore/:id/commit`** is one transaction, as main's was, with 0 subrequests:
  - Keep the queue aspect's tables and their `_migrations` rows, plus the target's identity (repo_id, owner, tenant, name, state, generation).
  - Drop every other table. Apply the export's migrations, insert the rows by column name, then apply the newer migrations.
  - Fix up the rest: pack keys under the target's key; the AUTOINCREMENT counters; event seqs past the target's own; the items listed above.
  - The bytes are reserved at the payer before anything goes live, as an import's finish reserves them. That's one Tenant call, before the transaction.

**2026-12-15: restore (B-6..B-10)** is proposed as `proposal/plat-d1/restore-1`. platform-lead read the restore answers above and agreed. Where the build departs from the plan, it says so here, with the reason.
- **An export restores only on the githost version that wrote it** (plat-pack, proposal/plat-pack/117, superseding restore-2's carry-forward). restore-2 had the commit rebuild each aspect that owns an exported table at the export's migrations, insert the rows, then migrate the rest of the way, so an older backup came forward as main's did. That was reverted by platform-lead's assignment to plat-pack: an export from an older githost (one lacking a migration this githost has) is refused with 409 naming those migrations, as a newer one already was, and the commit applies each aspect's migrations once and then inserts the rows. docs/selfhost/backup.md says the same. What it costs: a backup restores on the release that made it, so an operator restores before upgrading, not after; carrying old exports forward would need the rebuild back, with its limit (a data migration reading another aspect's table sees today's schema).
  - Aspects that own no exported table are left alone: the actor queue, replication's outbox and cursors, `stored`, the export's own. They hold this repository's work in flight.
- **The repository's row keeps its identity** (id, owner, tenant, name, visibility, state) and takes the export's description, homepage, default branch, settings and created_at. The commit then records `repo.edited`, so the directory and the Tenant take the restored facts.
- **`repo_events`: the export's rows replace the target's own `repo.created`.** Only the web activity feed reads them by seq. The Tenant, inboxes and notifications are fed by the replication outbox when an event is recorded, so restored rows aren't delivered again. The counters in `sqlite_sequence` only climb, so the next event numbers past both.
- **Ids** (restore-remap.ts):
  - An account id maps through `people`: logins are resolved here in one directory batch (a new `DirectoryPort.ids`). A login this instance doesn't have becomes the ghost (0): the rows still say someone acted, and no one here is credited with it.
  - The exported repository's id becomes the target's. Any other repository becomes null, a fork's head among them, because the restore stands alone.
  - Team ids are dropped (team review requests, `teams` and `bypassTeams`). A team's id there is another team here, and a wrong one in a bypass list grants. backup.ts's regrant brings teams back by slug once the accounts half (B-11..B-30) lands.
  - JSON that embeds ids is rewritten by its column's declared shape and never guessed. An id left as it was would name whoever holds that id here.
- **Work in flight on the source doesn't run here.**
  - Queued and running CI runs and jobs end cancelled: their runners belong to the source.
  - Release assets still `uploading` are dropped: their bytes never arrived.
  - `auto_merge` is dropped, not kept disabled as the plan said. An automatic merge shouldn't fire without its enabler having asked here, and dropping it needs no timeline entry naming someone who may be the ghost.
- **Bytes:** every object the restore stores counts toward one reservation, taken at the payer before the commit and settled inside it.
- **Objects:**
  - A whole object goes through RepoService: Domain key, R2 put, Domain records its size; four subrequests.
  - A part is three subrequests. An upload is the restore's own: the Domain makes a handle for it, keeps R2's id behind it, and answers 404 for any other handle.
- **The Domain's segment is `/export-restore`.** `/restore` is already a deleted repository's undelete.
- **Left for later:**
  - Objects stored by a restore that is abandoned or expires stay in R2 until the repository's own are purged.
  - The sweeps' marks, kept-tip expiry, the log prune and the record pass aren't re-armed by the commit; collection is. Each re-arms on its next cause.

**2026-12-15: the accounts half (B-11..B-30), the plan (plat-d1).** backup.ts's accounts calls, against what the system has. "v3" means an /api/v3 route that already serves; "below" means an auth Account or `/service` route, or a Tenant `/reach` route, that api doesn't expose yet.
- **Move backup.ts onto routes that already serve:**
  - B-11: GET /api/v3/repos/:owner/:repo.
  - B-12: POST /api/v3/user/repos, or /orgs/:org/repos.
  - B-27: GET /api/v3/orgs/:org/members. Paged by cursor; the role is read through `?role=admin`.
  - B-28: GET /api/v3/orgs/:org/teams.
  - B-25: POST /api/v3/admin/organizations, then the bio and base role through their own calls.
  - B-23 (people): POST /api/v3/admin/users, then the site-admin flag and bio through their own calls.
- **Expose at main's paths, as thin api routes over what's below:**
  - B-14, B-16: auth `/service/signin/settings` and `/service/signin/instance`.
  - B-17: the Account object's `GET /`, `/tree` and `/grant`, in one read.
  - B-18, B-19: plan. There's a PUT below; the GET needs a read of the assignment.
  - B-20: the Account object's `/rate`.
  - B-22: grant. The Account object takes repository ids, so api resolves names first, in one directory batch.
  - B-24: the Account object's `POST /revoke`.
  - B-13, B-29, B-30 and team members: the Tenant's `/reach/teams…`. Its slugs and logins are resolved to ids.
- **New below api:**
  - B-15: an invite restored with its invitedBy, createdAt and usedBy.
  - B-21: an administrator's identity link, plus an administrator's read of a person's identities for B-17. auth only has the sign-in flow's own.
  - B-26: an administrator adding a member directly. The Tenant only invites today; its `/reach/restore` grants repositories but adds no members.
- **B-23 (agents):** a restore makes an agent for its owner, with a creator and a grant pending. That belongs with plat-actors' owner-agent work, so it's built only with them.

**2026-12-15: the accounts half as built, B-11..B-20 (plat-d1).** B-21..B-25 went to port-backup-auth and B-26..B-30 to plat-webhooks.
- **B-14..B-16** (accounts-1, merged): GET/PUT /api/admin/signin, POST /api/admin/signin/invites and PUT /api/admin/instance in `apps/api/src/admin/admin-signin.ts`, over auth's `/service/signin/*`. Invites carry logins; a restored invite keeps invitedBy, createdAt, usedBy and usedAt (auth `parseInviteBody`'s `restored`).
- **B-17..B-20** (`apps/api/src/admin/admin-accounts.ts`):
  - GET /api/admin/accounts/:name reads a person with sign-in identities (auth's new GET /service/signin/accounts/:login/identities), an organization, or an agent with its owner, creator and granted repositories by name. The agent read is at api's limit of 10 subrequests: the tree, grant and caps run together, then one directory batch names the owner, the creator and the repositories.
  - An organization's base role reads null until the Tenant has an administrator's read; port-backup-auth is adding one.
  - The plan routes answer 404 to anyone but a site administrator, as main did. A restored plan is recorded as the administrator's: a plan bought through billing on one instance isn't billed on another.
  - The rate-limit PATCH has no CSRF check, because api takes bearer credentials only.
- **B-11, B-12:** backup.ts's restore checks GET /api/v3/repos/:o/:r and makes the repository with POST /api/v3/user/repos or /orgs/:org/repos. A site administrator can't make one in another person's account (GitHub has no route for it), so that person restores their own.
- **Found while doing B-13: the system's backup loses repositories' collaborators and team grants.** They're the Tenant's reach, not RepoDomain's tables, so the repo export has no `collaborators` or `team_grants` table, and regrant's loops read nothing. The org export (plat-webhooks) carries members and teams, not grants. The fix: backup.ts records them at export through the v3 reads (collaborators, teams) beside the export, and regrant puts them back through PUT /api/admin/repos/:r/grants/:login and PUT /api/repos/:r/teams/:slug.

**2026-12-15: a site administrator's export and restore (plat-d1; platform-lead's decision on plat-pack's finding).** The system doesn't make a site administrator admin on every repository, as main's `can()` did, so the whole-instance backup's export answered them 404.
- **The decision:** keep that rule, and don't restore the blanket role. Instead there's one narrow way in. api asks auth's site-admin once and, if the caller is one, calls the Repo's export or restore on S(api, admin), acting "for" them. The Repo accepts that claim on the export and restore routes only (`requireExportClaims`, and `ExportOps.admin`, which restore now shares). The same purpose acting "on" a seal is 403. Everyone else stays on their own seal and members:admin (B-1).
- **Who counts:** api's isSiteAdmin answers yes only for a person on their own full credential, so an administrator's fine-grained token, agent or connector doesn't get in this way.
- **Cost:** every export and restore call pays the one auth call, so their bound is CALLER_CALLS + 2.
- **Parity:** B-31, "different". backup.ts's exportRepo now fills in `acceptance/` for a bare name, as restoreRepo did.
- **Status:** githost `proposal/plat-d1/admin-export-2`; rev-authority reviewed it: sound, no findings.

**2026-12-15: B-14, an omitted verifiedEmail (plat-d1; found by plat-webhooks).** PUT /api/admin/signin answered 400 to a body without verifiedEmail, where main kept the current value. Now auth's PUT /service/signin/settings takes it as optional: when it's omitted, nothing is written, and the answer is the policy as stored, read in the same batch (still one subrequest). githost `proposal/plat-d1/signin-keep-2`.
