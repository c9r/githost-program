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
