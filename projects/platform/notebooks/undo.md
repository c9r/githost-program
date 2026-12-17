# Undo: kept tips and deleted repositories

plat-actors, 2026-12-14. platform-lead made undo the top priority: every change can be undone,
shipping from githost main first.

## Kept tips (gateway, proposal/plat-actors/kept-tips-1)

- **When a tip is kept.** A ref update that deletes a ref, or replaces its tip with `forced !== false`,
  keeps the old tip. The update's own transaction writes
  `refs/archive/<ref without refs/>/<yyyymmddThhmmssZ>[-n]` (UTC). This happens on every branch and
  tag, protected or not. Merge-queue refs (`refs/heads/gh-readonly-queue/`) and the archive itself
  are not kept.
  - `forced` comes from the engine's protect check on pushes. Other paths leave it undefined, which
    counts as forced, so a tip is kept when in doubt.
  - Paths that know they fast-forward pass `forced: false`: commitFiles, merges and suggestions.
- **Hidden by key ranges, never by filtering.** Every read of the live refs uses `LIVE_REFS`, a table
  expression of two unioned ranges of the refs key.
  - An `OR` of the two ranges made SQLite scan every row. `test/archive-bounded.test.ts` caught it by
    counting cursor `rowsRead` with 10,000 kept tips.
  - The advertisement's paged `refsAfter` takes the archive's end as the second range's single lower
    bound. Two lower bounds also scanned.
- **Pushes to `refs/archive/*`** are refused in auth/can.ts.
- **Routes:**
  - `GET /api/v3/repos/{o}/{r}/archived-refs`, which takes `?ref=` or `?deleted=1`, and `before`.
  - `POST …/archived-refs/restore` with `{archive, ref?}`. A restore is a ref update under pushCheck
    and protection, and it keeps the tip it replaces.
  - Each entry's `archived_by` and `reason` come from the update's ref_log row, through a new index
    on `ref_log(old)`.
  - Each ref log row's `archived` is one range lookup on the refs key.
  - `?deleted=1` walks deletions by `ref_log(new)`, at most 500 rows a page.
  - No table and no column was added. platform-lead ruled that indexes are fine under the schema
    rule.
- **Expiry is plat-pack's pass,** `archive_expiry`. Because `apply()` is synchronous, `archiveTip`
  records `keptDue`, and `flush()` calls `retainBy` once the transaction is done. Reclaim treats
  every refs row as a root, so kept objects stay.
- **Docs:** docs/api/archived-refs.md.

## Deleted repositories (next, after tips land)

What deletion does today, from a survey of the code:

- The Repo DO is addressed by name, and deleteRepo wipes it with `deleteAll`.
- The Registry deletes its `repos`, `repo_facts`, `repo_vis` and `repo_tenants` rows, so the name is
  free again.
- The Tenant keeps its row with `deleted = 1`.

The plan, with platform-lead's agreement on 2026-12-14:

- **Delete.** The DO keeps its data and sets meta `deleted_at` and `deleted_by`, and every route
  answers 404. The Registry keeps the `repos` row, which holds the id and the name. plat-pack keeps
  the packs in R2.
- **Restore.** The owner or an org admin can restore. It re-announces the repository's state the way
  PITR recovery does.
- **The name stays held for 90 days.** Recreating it within the window answers 409 with the date and
  "restore or purge it first".
- **Purge.** A site admin or a repo admin can purge, and the purge is recorded. Purge, and expiry at
  90 days, both run today's wipe.
- **Copy.** design-head wants the copy changed in the same commit, and to review the wording first.
  The strings are at settings/index.astro:62 and :146, and docs/api/repositories.md:57.

### Deleted repositories: what the code says, and the plan (plat-actors, 2026-12-14)

All paths are in githost's apps/gateway/src.

- **One gate for every route.** `readMeta(sql)` (repo/access.ts) feeds `accessInfo()`, and that is how auth reads the repository. If readMeta answers undefined while the `meta` row `deleted_at` is set, every route already answers 404, with no per-route change.
  - A few places read `access_meta` directly and must check the same mark: `logIfExists` (repo.ts), plans/plans-ci.ts, and events/emit.ts. export.ts reads it to restore exports.
- **Delete** (accounts/create.ts `deleteRepo`, then RepoDO.deleteRepo, then Registry.deleteRepo) becomes:
  - uncount storage, as today;
  - emit `repository/deleted`, as today;
  - set meta `deleted_at` and `deleted_by` (JSON actor);
  - arm a 90-day purge pass with `retainBy("repo_purge")`.
  It no longer runs deleteAll, the R2 sweeps or the Registry delete.
  - The Registry keeps the `repos` row, so the name and id stay held. It still drops `repo_facts`, `repo_vis` and `repo_tenants`, so the repository leaves the public listings and the D1 mirror.
  - **Open:** the plan's repository limit counts `repos WHERE owner`, so tombstones count until purged. Decide whether that's acceptable, or whether the count should exclude rows without `repo_vis`.
- **Tenant (tenant.ts).** `applyDeleted` sets `deleted = 1`, deletes the access, team_grants and review_index rows, and nulls `created_at` and `updated_at`. Nothing ever sets `deleted = 0`. A restore needs a `repository/restored` event: it sets `deleted = 0`, and `resyncRepo` (it already exists, paged by `accessPage`) brings the access rows back.
  - The deleted-repos list can be the Tenant's rows with `deleted = 1` for an owner. To give it a time, applyDeleted could keep `updated_at` as the deletion time instead of NULL. That's an existing column.
  - Who deleted it: the deleted event's actor in the Tenant's feed, or meta in the Repo DO (one call per listed row; not bounded, so avoid).
- **Restore** (owner or org admin) clears the meta, re-inserts the Registry's facts, vis and tenants, emits `repository/restored`, then runs `touchState` and `flush`, as `recovered()` does after a point-in-time recovery.
- **Purge** (a site admin or repo admin, recorded), and the purge pass at 90 days, both run today's wipe tail: deleteAll, sweeps and pack releases, then Registry.deleteRepo. plat-pack keeps the packs in R2 until then.
- **Create over a tombstone** answers 409 with `restorable_until`. Registry.createRepo already refuses a taken name, so it needs only the tombstone's date, which is one DO read on the refusal path.
- **Copy:** settings/index.astro:62 and :146, and docs/api/repositories.md:57. design-head reviews the wording first.

## Deleted repositories in Repo (plat-actors, 2026-12-14)

The earlier sections describe the gateway. Deleted-repository restore is built only in Repo, and
ships with the switch (platform-lead). The gateway gets no restore, and nothing on main claims one.
Repo's kept tips are on proposal branch plat-actors/repo-kept-tips: kept_tips, GET /refs/kept, and
POST /refs/kept/:seq/restore.

The plan for Repo (apps/repo/src/repo). Directory work is plat-fetch's (packages/directory), and the
copy is design-head's.

- **States.** `live | deleted | deleting`. `deleted` lasts RESTORE_WINDOW_DAYS. Every route answers
  404 in it, except restore and purge. `deleting` is today's purge tail, which can't be undone.
- **DELETE /.** One transaction does the following:
  - sets the state to `deleted`, with the time and who;
  - writes the `repo.deleted` event;
  - writes the job row;
  - enqueues `repo/delete`.

  The window's parts are:
  - the directory row goes to `deleted` (name held, `at` = deletion time, which the sweep skips);
  - the stream drains;
  - the Tenant uncounts (repos -1);
  - the Tenant unlists the repository.

  The saga then schedules `repo/purge` for deletion + window. It doesn't release the name or the
  packs, and doesn't wipe.
- **POST /restore** (the owner, or an admin through the Tenant's role, via can() with `deleted`
  allowed). 409 until the window's parts are done.
  1. Reserve at the payer (repos +1). A refusal is 403 over-limit, and nothing changes.
  2. One transaction sets the state back to `live`, writes `repo.restored` (the stream turns it into
     `repo/created`, so the Tenant lists it again with no change on its side), and enqueues
     `repo/restore`.
  3. `repo/restore` moves the directory row from `deleted` back to `ready`, then settles the
     reservation.

  The scheduled purge finds the repository live and does nothing.
- **Purge** (`POST /purge`): the repository's admin, or api's `purge` service seal (a site admin;
  api checks who). It's recorded as `repo.purged` on the stream before the wipe. Expiry at the end of
  the window runs the same purge. Purge runs today's tail:
  1. release the directory row (the name is free);
  2. the packs (plat-pack's);
  3. the wipe.
- **Directory (plat-fetch).** What Repo needs:
  - `markDeleted` (ready to deleted);
  - `restoreRepo` (deleted to ready);
  - `releaseRepo` taking deleted rows;
  - the sweep leaving deleted rows alone;
  - the create's name conflict saying `restorable_until` when the row is deleted;
  - the deleted-repositories list, an owner's deleted rows, newest first, paged. The directory
    answers it with no Repo call per row.

### Built (plat-actors, 2026-12-14)

On project/platform: Repo's kept tips, the directory's `deleted` state (packages/directory, put
into 0001 itself, since nothing is deployed), and the routes' collab accepts. Proposed:
plat-actors/repo-deleted-1, the window in Repo. The proposal differs from the plan above in a few
places:
- **The Tenant isn't told `repo/removed` at delete.** A new `repo/deleted` drops only the listing
  row, so a restore finds collaborators, team grants, invitations, reviews and feed where they were.
  `repo/removed` comes at the purge.
  - The Tenant has no reads of reviews or feed yet. When one lands, it should join the listing so a
    deleted repository's rows stay hidden.
- **A restore re-lists the repository through `repo/created` with `createdAt`.** The Tenant takes
  that over the event's time, so a restored repository sorts and counts as itself.
- **The uncount's settle id carries the deletion's start time.** A second delete after a restore
  then settles again.
- **What's left:**
  - the fronts' deleted-repositories list, gated to the owner or an organization admin;
  - the packs release at purge, which is plat-pack's;
  - the copy, which is design-head's.

### Landed (plat-actors, 2026-12-14, later)

- **repo-deleted-1 is on project/platform,** merged after repo-create-1. The only conflict was the
  export list.
- **The deleted list is a rest function,** `listDeletedRepos` in packages/rest/src/deleted.ts. api
  mounts it at `GET /user/deleted-repos` and `GET /orgs/:org/deleted-repos` once its router is in
  (plat-fetch).
  - Only the person or an org owner sees it. Everyone else gets a 404, which says nothing of what
    was deleted; that includes a site admin, an org member, and for now an owner's agent, until
    delegation decides otherwise.
  - Paging is a keyset cursor (`d.<at>.<id>`), and the list costs 3 subrequests.
- **The packs stay through the window.** The saga returns before part 5 while `purgedAt` is null.
  The restore test asserts that neither release nor unlist ran and that the deletion row is gone
  (plat-actors/restore-keeps-packs).
  - plat-pack's purgeStep has to take `purgedAt`, not `startedAt`, so its 15-minute grace runs from
    the purge.
