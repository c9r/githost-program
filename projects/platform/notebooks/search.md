# Search per repository and per principal (plat-retain)

Current: S1 landed on githost main at 08a66561 (2026-12-12, rebased as search-1b over land-2 and harden-4; tsc, unit, api/1, api/2, web, ui green on it). S2 built at githost proposal/plat-retain/search-2 ed0e0520, in review; design below.

Goal (platform-lead, 2026-12-11), from reads.md "Amendment: what githost holds globally", its additions, and the Storage audit's search rows. Plan approved 2026-12-11 with four changes (below).

## The plan, as landings

| Step | What | Budget per route |
|---|---|---|
| S1 | Code, commit, issue/PR text search per repository, in the Repo DO. `repo:` required (≤5), else 422 with the hint. Access checked inside each Repo DO call. | code/commits: verify + ≤5 Repo + 1 engine = ≤7; issues: verify + ≤5 = ≤6; index status 2 |
| S2 | Repository search from DB_ACCOUNTS `repos_fts` (Registry-mirrored: description; pushed_at coarse, ≤1 write per repo per hour, ≤1 Registry call per consumer batch). | verify + D1 reads |
| S3 | Involvement index in each principal's Inbox DO (and its owner's, for an agent's items), written by the notify consumer; involvement queries with no `repo:`. Backfill: each Repo DO sends its **open** items from its S1 backfill pass; closed history enters at its next event. Agree events/* with plat-d1 first. | verify + 1 Inbox + 1 D1 |
| S4 | Search DO off every path; class kept one release as a stub. | |
| S5 | OrgIndex DO per org (`org:<id>`): metadata only, event-fed; `org:` queries filtered to repos the caller reads. | verify + 1 D1 + 1 OrgIndex |

## Platform-lead's changes to the plan (2026-12-11)
1. **Count S1's subrequests.** verify + authorizeAll(5) + 5 searches + engine is 12. So each Repo DO's search RPC takes the caller (an `Asker`: verified subject, or a job's claims and meter) and runs policy/can() itself, refusing what the caller can't read. Built: `askerOf`/`subjectHere` in auth/authorize.ts, `Repo.search`.
2. **S2: pushed_at must not write the Registry per push.** Fold a batch's pushes into one Registry write; write a repo's pushed_at only when it moves an hour or more.
3. **S3 backfill:** open items only, per repo, from the Repo DO's own S1 backfill pass, in bounded batches through the queue.
4. **The manifest adoption** is for one release. Its removal step is below.

## S3 shape, agreed with plat-d1 (2026-12-11)
- `involved` is a top-level RepoEvent field beside `notify`, never inside `payload`. feedRow builds feed rows from action + payload + notify, and (d) returns the stored payload whole as GitHub's `payload` on v3 events, so a payload field would leak into GitHub-shaped output and bloat the feed. On the envelope, feedRow, v3 and webhooks never see it.
- emit.ts `fit()` counts it: past MAX_MESSAGE, drop `involved` before `notify` (the involvement index can be rebuilt from the Repo DO).
- Routing label/state/edit events to the notify consumer is outside (c) and (d): no collision. S1 doesn't collide with (c) either (queue.ts's SEARCH_INDEX entry is untouched there).

## S1 as built (githost proposal/plat-retain/search-1)

- **migrations/search/0001-repo.sql** (Repo "search" v1):
  - `issues_fts(title, body)` content=issues, `comments_fts(body)` content=comments. Triggers on insert/update/delete act only below meta `fts_issues_through` / `fts_comments_through`. The migration sets them to MAX_SAFE_INTEGER for an empty table, else 0.
  - `commit_index` + contentless `commits_fts(message)`, `commit_walk` (one row).
  - `code_index` (one row), `code_garbage`.
- **Backfill:** retention-style pass `search_fts` in the Repo alarm: 2,000 rows of each table a pass, in key order, raising the watermark; MAX when done. The first search (or any alarm) starts it; answers say `incomplete_results: true` until it's done. A row is indexed once, by trigger or backfill, never both; an update to a row above the watermark touches nothing (external-content FTS would be corrupted by deleting tokens it never held). Test: test/search-repo.test.ts (integrity-check after interleaved writes).
- **Commits and code** stay queue-built (SEARCH_INDEX). A search that finds the walk or manifest behind its default branch makes the Repo DO enqueue the work itself, at most once per 10 min (meta `search_asked_code|commits`).
- **Display data for commits** comes from git: new engine op `search/commits` (crates/engine/src/search.rs), ≤5 repos, ≤100 oids, one call for the whole page.
- **Restore:** search tables are in NOT_EXPORTED; `userTables` skips FTS shadow tables; restoreCommit runs `ftsRebuild` (FTS 'rebuild' + watermarks MAX). The commit and code indexes rebuild from git on first search.
- **Events router:** issue/PR events no longer go to SEARCH_INDEX, nor `repository deleted` (the Repo DO's wipe takes its index). The consumer drops earlier releases' `issues`/`deleted` messages.
- **Mentions** per repository are a substring test for `@login` over title, body and comments (scoped to one repository's rows); the involvement index (S3) is exact.
- **Multi-repository paging:** one repo pages in SQL; several each return their first offset+per (≤1,000), merged by the sort key.
- **The web page** (minimal, design-pages redesigns it): a missing-scope 422 shows as plain text in place of results (`.scope-hint`); hints name repo:. Design asked: keep `errors[0].message` and `incomplete_results` as they are.
- **Forks:** named by repo: → searched; `fork:only` → only forks; `fork:true` accepted. With repo: required, GitHub's "forks out unless fork:true" reduces to this; tests/web/run.mjs checks both.

## S2 design (plat-retain, 2026-12-12)
Where repository search's facts come from, so that no order of messages matters and the Registry isn't written per push:
- **Source: the Repo DO's `githost.state` message**, which the `index` queue already gets and which `v` orders per repository. A new optional field `registry: {description, default_branch, pushed_at}` is set only when the description or default branch changed since the last one sent, or the last push is ≥1 h past the pushed_at last sent (meta `registry_sent`, recorded when the batch is sent). So the field rides ≤1 message per repository per hour, plus edits.
- **One Registry call per index batch, only if a message carries the field**: `indexGrants(grants, facts)` (the call the index consumer already makes for grants). Facts are keyed by **repository id** (`RepoRef.id`, the Registry's AUTOINCREMENT id), so a deleted-and-recreated repository's late message matches no row: platform-lead's delete/recreate concern goes away. Description and default branch apply when `v` > the row's `state_v`; pushed_at applies only when it is ≥1 h past the stored value. The Registry writes, and so mirrors, only rows that change.
- **A table of its own, `repo_facts(id, name, description, default_branch, pushed_at, state_v)`**, in the Registry (registry/2) and in D1 (d1-accounts 0002), not columns on repos: a D1 file must be safe to run again (the DO can stop between D1's commit and its record), and ALTER TABLE ADD COLUMN isn't. createRepo makes the row, deleteRepo drops it, registry/2 fills it for existing repositories and queues them in the mirror outbox itself (the mirror's triggers are made after migrations; mirror/2's seed now skips tables that don't exist yet, since on a fresh DO it runs before registry/2).
- **repos_fts(name, description)** in D1 is a regular FTS5 table (it keeps its own content), rowid = repo_facts.id, kept by triggers. The mirror's drain upserts with INSERT OR REPLACE, whose implicit delete fires no delete trigger (recursive_triggers is off). So the insert trigger deletes the rowid first; deleting a rowid an FTS5 table with content doesn't have is a no-op, which an external-content table wouldn't allow. Tested: remirror leaves the row count unchanged, integrity-check passes, and a delete drops the row.
- **Read:** /search/repositories = verify + Index (readable names, as today) + one DB_ACCOUNTS query: 3. The Search DO's repository rows and upsertRepo go; `upsertRepoAndManifest` becomes the manifest read only, so the consumer no longer clobbers descriptions.
- **Existing repositories** are found by name at once (registry/2); their description, default branch and pushed_at arrive with their next event (no meta `registry_sent` yet, so the first state message carries them). Documented in API.md.
- **Also in S2:** the consumer reads the Search DO only for the old manifest while the Repo DO has none, and processes a batch's deletions first; dropRepo drops the manifest on its first page. That covers platform-lead's delete-and-recreate-in-one-batch concern for adoption.
- Built: githost proposal/plat-retain/search-2 ed0e0520 (on 08a66561). Targeted vitest: search-repos, registry-mirror, d1, events, search, search-repo, search-walk, migrate, index-mirror, accounts, export: 99/99.

## Removing the Search DO (S4, then one release later)
1. S4 (githost proposal/plat-retain/search-4 37b8ec2c, stacked on S2): no path calls the Search DO. platform-lead's call (2026-12-12): S4 is what closes "no singleton reads", so adoption goes now, not a release later. A repository whose Repo DO has no manifest gets a full build in the engine (the Container's work, once per repository). A deleted repository's index goes with its Repo DO's wipe, and its R2 sweep includes `search/<key>/`. So `repository deleted` no longer goes to the search queue, and earlier releases' `{kind:"deleted"}` messages are acked and dropped. 6 subrequests per `{repo}` message. The class, its migrations, the SEARCH binding and search/do.ts, meta.ts and issues.ts stay, unused, for one release.
2. One release later, in one change: delete search/do.ts, meta.ts's schema and issues.ts (keep the types the Repo DO uses); replace the class with a `deleted_classes` wrangler migration for `Search` in wrangler.jsonc and wrangler.production.jsonc (this wipes its global tables); drop the SEARCH binding and SearchEnv.SEARCH. Segments the Search DO era wrote under `search/<key>/` that no Repo DO manifest names are orphans, swept when the repository is deleted. For live repositories, a bounded sweep (list `search/<key>/` a page per alarm pass, delete keys not in the manifest or code_garbage, once per repository) belongs in that change.

## Measurements
- Gate reruns: web green on 03f69e56; unit + api/1 green on d45de1a1 (api/1: a commit search now starts the walk before the push's delayed index run writes the repository row, so the repositories check waits for it; and `repository deleted` still drops the Search DO's rows, else a recreated repository inherited the old `pushed_at`).
- Gate 1 (cc75ea47, 963 s): the consumer had stopped writing the Search DO's repository row, so /search/repositories went empty for new repositories. Restored in the same Search DO call that reads the old manifest (`upsertRepoAndManifest`), keeping a `{repo}` message at 7 subrequests (14 of 16 for a batch of 2).
- S1 targeted vitest: search-repo, search, search-walk (100k commits, ≤3+2·LOG_PAGES subrequests per step), export (FTS rebuilt on restore), migrate, retention, v3, routes, authorize-cap, jobauth: green.
