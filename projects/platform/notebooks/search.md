# Search per repository and per principal (plat-retain)

Current (2026-12-12): S1 landed 08a66561, S2 landed fa021792, S4+S3 landed 118f01b5, author-owner landed 2fba858b (search items, issues and pulls name an agent's owner, `agent_owner`). S5 (OrgIndex) dropped by platform-lead: org: search goes into the tenant build's Tenant DO. Left, for a later release: delete the Search DO class one release after S4 (below). plat-retain's search goal is done.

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

## S3 as built (githost proposal/plat-retain/search-3 bc8691c7)
- **Snapshot at send time, not at write time:** OutboxHost.involved(numbers) (events/emit.ts) builds each item's snapshot once per outbox batch, as it is now, so no schema change to repo_events and the snapshot is never staler than the event. `involved` is top-level beside notify (agreed with plat-d1), and fit() drops it first.
- **Who is involved:** author, assignees, requested reviewers (not teams), commenters (DISTINCT comment authors, live), and everyone ever mentioned. Mentions are kept in a new `issue_mentions` table, written by issues/store.ts record() from the text it already parses for notifications, so a person mentioned only in an old comment still gets later state changes. Lists are capped at 50 each.
- **Delivery:** the notify consumer merges involvement into the same Delivery as notifications (one per login and event): notification participants first, then the people involved, then their agents' owners (one DB_ACCOUNTS query per batch, via lookupAccounts; type Bot with owner). Recipients are only readers (the existing Index readersOf call), ≤50 per event. Snapshots make deliveries bigger, so sending is byte-aware (≤100 and ≤240 KB per sendBatch), with a per-invocation budget DELIVER_BYTES = 8 batches; past it, the event is retried. Ceiling: Index 1 + D1 1 + 9 sendBatches = 11 of 16.
- **Inbox:** inbox/3 adds `involved` (one row per repo handle + number) and `involved_fts(title)` with its own content. Newer or equal updated_at wins. A row whose repo_id differs (the repository was recreated under its name) is replaced. Query: people via json_each on the stored lists, is:/label:/draft:/no:/dates/comments:, title words.
- **API:** /search/issues without repo: and with ≥1 person qualifier, all of them @me, the caller, or a Bot the caller owns (D1 check), goes to the caller's own Inbox. Readable repositories come from readableEach (new in auth/readable.ts: one verify and one DB_INDEX query, can() for issues:read and pulls:read). Issues are filtered by one list and pulls by the other (when they differ, two Inbox asks merged). Body null. Cost 3, or 4 with an agent login.
- **Backfill (change 3):** search/2 sets `involve_backfill_through` and a `search_involve` retention pass due at once. Each pass sends 10 open items as `githost.involve` messages straight to NOTIFY_QUEUE. It runs at the repository's next alarm; a quiet repository waits for its next activity.
- **Known limits (in API.md):** words match titles only; items have no body; items with >50 people update the first 50; repositories past 500 readable give incomplete_results.

## S3's landing: two failures behind one check (2026-12-11)
api/2's "delegation: the delegate is notified with reason 'delegated'" failed twice, for two different reasons.
- **The Index DO's readersOf kept only the last event's readers per repository** (pre-existing; S3's extra logins exposed it). Fixed in 6ca2addf: readers add up over a batch. Test: search-involve "the Index's readersOf". plat-tenant ports it to tenant.ts.
- **Snapshot write amplification (S3's own):** every issue or pull request event sent the item's snapshot to everyone involved, even when only updated_at changed. On the collab worst case (collab-audit.mjs: issues with 10 assignees, 100 comments, cross-references), one api/2 run made **41,907 notify-deliver messages from 4,675 notify events**, about 9 per event. Local dev drains a queue serially, so kim's delegation notification sat behind about 4,670 deliveries and missed the test's 15 s window. In production it's the same write amplification: 100 comments on an issue with 12 people meant 1,200 Inbox writes.
  - **Fix (e5b6b43d):** the Repo DO keeps `_involve_sent(issue, digest, updated_at)` (search/2, unreleased, so edited in place; NOT_EXPORTED). A snapshot goes out only when its digest (everything but updated_at and comments) changes, or updated_at has moved INVOLVE_STEP_MS = 1 h since the last one sent. It's one per item per batch, on its first event, and recorded after the send succeeds. A comment alone sends nothing, except a new commenter's first comment. The tradeoff, in API.md and AGENTS.md: involvement search's `updated` and `comments` sort and filters are accurate to the hour.
  - After (api/2 on 118f01b5, the landing run): **25,417 notify-deliver messages from 3,874 notify events, 6.6 per event** (before: 41,907 from 4,675, 9.0 per event). The delegation check passed, and the serve log is clean (no errors, no retries; notify consumers ≤ 4 subrequests per invocation in the audit). Most of what's left is notifications themselves: each of the worst case's 100 comments notifies the issue's ~12 participants, which main sends without S3 too. That's an inference; I didn't run main alone for a notification-only count.
- **Rebase over the tenant build (118f01b5):** readableEach reads the home tenant's repoPage. The notify consumer keeps main's tenant routing (ownersAndAdmins → ≤ 6 Tenant readersOf, which has the batch union) and gets agents' owners from a third statement in ownersAndAdmins' one D1 batch, included only when an event carries a snapshot; lookupAccounts is gone from notify. DELIVER_BYTES is 7 batches: 1 + 6 + 7 = 14 ≤ 15 (queue-budget).
- Landing runs on 118f01b5: tsc, unit, api/1 and api/2 green (730 s). The first attempt failed only in build: my checkout lacked main's new `mermaid` dependency until `pnpm install --frozen-lockfile`.
- Also seen once, not S3: "merge queue: dequeue" (tests/api/queue.mjs:191) races, because the pull request's CI already passed, so the queue lands it before the DELETE. Reported to platform-lead.

## Removing the Search DO (S4, then one release later)
1. S4 (githost proposal/plat-retain/search-4 37b8ec2c, stacked on S2): no path calls the Search DO. platform-lead's call (2026-12-12): S4 is what closes "no singleton reads", so adoption goes now, not a release later. A repository whose Repo DO has no manifest gets a full build in the engine (the Container's work, once per repository). A deleted repository's index goes with its Repo DO's wipe, and its R2 sweep includes `search/<key>/`. So `repository deleted` no longer goes to the search queue, and earlier releases' `{kind:"deleted"}` messages are acked and dropped. 6 subrequests per `{repo}` message. The class, its migrations, the SEARCH binding and search/do.ts, meta.ts and issues.ts stay, unused, for one release.
2. One release later, in one change: delete search/do.ts, meta.ts's schema and issues.ts (keep the types the Repo DO uses); replace the class with a `deleted_classes` wrangler migration for `Search` in wrangler.jsonc and wrangler.production.jsonc (this wipes its global tables); drop the SEARCH binding and SearchEnv.SEARCH. Segments the Search DO era wrote under `search/<key>/` that no Repo DO manifest names are orphans, swept when the repository is deleted. For live repositories, a bounded sweep (list `search/<key>/` a page per alarm pass, delete keys not in the manifest or code_garbage, once per repository) belongs in that change.

## Measurements
- Gate reruns: web green on 03f69e56; unit + api/1 green on d45de1a1 (api/1: a commit search now starts the walk before the push's delayed index run writes the repository row, so the repositories check waits for it; and `repository deleted` still drops the Search DO's rows, else a recreated repository inherited the old `pushed_at`).
- Gate 1 (cc75ea47, 963 s): the consumer had stopped writing the Search DO's repository row, so /search/repositories went empty for new repositories. Restored in the same Search DO call that reads the old manifest (`upsertRepoAndManifest`), keeping a `{repo}` message at 7 subrequests (14 of 16 for a batch of 2).
- S1 targeted vitest: search-repo, search, search-walk (100k commits, ≤3+2·LOG_PAGES subrequests per step), export (FTS rebuilt on restore), migrate, retention, v3, routes, authorize-cap, jobauth: green.

## Why author-owner's landing left main's ui red (2026-12-12, platform-lead)
2fba858b's gate skipped ui ("no web change"). No apps/web file changed, but pullJson began carrying agent_owner, and the pull rows render it ("for ines"), so the baselines no longer matched. Lesson: skipping ui is safe only when nothing the pages render changed, API shapes included. collab-overlap retook the pulls baselines.

## Signed-out search, scoped to public repositories (plat-d1, 2026-12-13; githost main cfb2faa0)

- Code, commit, and issue search answer a stranger when every `repo:` names a public repository.
  The answer goes through the stranger scrub, and the search is charged to the address's anonymous
  limit (`ip:`; the 61st in a minute is refused).
- A private or missing repository answers 404, as its pages do (it was 401). Signed in, an outsider
  still gets GitHub's 422. Without `repo:`, 422 as before.
- `/search/repositories` with `repo:` still answers 401 signed out (metaapi.ts); nothing asked for
  it to change.
- Cost, local serve: anonymous code search 3 subrequests (the limiter, the Repo DO, the engine), the
  same as a member's (tests/api asserts the two are equal); issue search 2. Latency c=1 p50 21 ms,
  c=32 112/s, about one repository read; a code page makes about 10 reads.

## Review qualifiers, phase 2 (plat-git, 2026-12-15)

The Tenant's reviews index now answers the rest of main's issue and pull request qualifiers. It
came in three proposals: A for people, B for labels, C for dates and the merge queue. Each is a
table or columns the review/upsert keeps. No old event shape is accepted, since no fixture replay
needed one.

- **People (A).** `review_people(repo, number, account, roles)`, where roles is a bitmask: 1
  assigned, 2 asked to review, 4 mentioned, 8 commented. An upsert replaces bits 1 and 2 from the
  entry's whole lists. Bits 4 and 8 come from the event's own `added` (its mentions, at most 50 a
  text, and a comment's author) and only ever grow. So a long thread's commenters and mentions are
  never capped. A 100-cap was considered and rejected as a silent wrong answer (platform-lead).
  `involves:` is the author OR any bit.
- **Labels (B).** `repo/label` is sent once per label created, edited, deleted or restored, never
  once per issue. The Tenant keeps `repo_labels` (name, name_lc, color, deleted) and
  `review_labels` (ids). A rename is one row. A deleted label's rows stay, hidden, so a restore
  shows it again with nothing re-sent. Labels an issue creates by name now record their own
  `issues.label_created`; before, nothing told the Tenant they existed. `label:a,b` is any of a
  group, and repeated `label:` is every group, both case-insensitive.
- **Dates and queue (C).** created_at, closed_at and merged_at are columns. A pull's queue entry
  (base, seq, shown state, enqueued_at) lives in `review_queue`, and its position is counted at
  read among the same repo and base (at most the Repo's 100 a queue), so a pull leaving sends
  nothing for those behind it. Queue steps change the shown state without an event, so
  merge-queue-ops calls `ReplicationOps.recordReview` for each change:
  - build started, and build failed;
  - locked to land, and settled to failed;
  - each entry a jump or removal requeues (at most MAX_ENTRIES).
- **Directory counts (admin-principals).** `repo_counts(owner_id, n)` counts ready repositories,
  kept by triggers on `repos`, and accountsPage joins it, so a site administrator's list reads its
  counts in its one query. Repo's test helper for the directory now keeps a trigger's BEGIN…END
  whole; Miniflare's migrations already did.

### One repository's search, for every reader (plat-git, 2026-12-15)

`/reads/reviews?repoId=` no longer reads the reader's own sources. It reads the repository's own Tenant, which costs 2 calls: the directory's `repo_tenants` row, then the Tenant's `/feed/pull`. It reads on the reader's seal, or on an anonymous claim for a stranger, so the Tenant ranks whoever reads. Before this, a reader who reached a repository only because it was public got a false empty, because the merged read never had that Tenant among their sources. The answer's cursor is the merged reads' own (`c1.`), with one source. The issue-search-reach gap is gone.

What didn't hold: web's mock review entries didn't carry the Listed fields that the qualifier phases added. Search then read `createdAt` from an entry that lacked it, and /search?type=issues returned a 500. The mock now fills those fields by default. When an entry type grows, update the mock in the same change.

## Code and commit search on the port (plat-retire, 2026-12-15)

- **`GET /api/v3/search/code`** is `packages/rest/src/search.ts`. It reads each repo: (at most 5) once, through repo's code read `search` on the caller's claim, and merges the results by score. text_matches come with the text-match media type. With several repositories, each is asked for the merged page's end, so only the first 100 merged results are served (422 past that); main asked the engine once over every segment. Each named repository is charged against the caller's core rate, as main did. A repository the caller can't read is GitHub's 422 for someone signed in, and 404 for a stranger. Rows G-440, G-444 and G-468..G-471 read same.
- **Index status (G-441) and reindex (G-442) are declined.** GitHub serves neither; both were main's additions. The search answer says when an index is behind (`incomplete_results`, `unindexed`), and the index follows pushes on its own.
- **Commit search** keeps the default branch's history in the Repo's search aspect (search 0002: `commit_index`, `commits_fts` over messages, `commit_walk`). It follows main's walk (`addCommitPage`):
  - `packs/commits` reads one engine `log` page of 500 from the frontier, with the indexed tip hidden;
  - the next frontier is the old one plus the new commits' parents, less everything indexed;
  - a push walks only its new commits;
  - a failed step keeps its place and is retried after 5 minutes.
- **Messages and signatures are stored, unlike main.** Main kept a contentless FTS and read display data from git with one engine call a page. Storing them makes a result page a single SQL read with no call, at the cost of about 1 KB a commit in the Repo's storage.
- **The `searchCommits` code action** parses GitHub's qualifiers in `search/commits-query.ts`: author/committer name and email, `author:` and `committer:` (name or email), dates with > >= < <= and a..b, merge:, hash:, parent: and tree:. It sorts by score or by a date. rest and api serve `/search/commits` with the same repo: scoping as code search, and the repository's Commits search page reads the action directly. That closed the `code-search` gap.
