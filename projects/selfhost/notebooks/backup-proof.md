# backup-proof: githost.ai's scheduled backup, and proving it (parity row #32)

*(From 2026-12-18. githost's commit ids from 12-17 on change when its history is rewritten, so branches, commit subjects
and image tags are named beside them. An image tag hashes file contents, so a rewrite doesn't change it.)*

## Where it stands
*(12-19, 05:15Z)*
- **A scheduled run was seen verified:** started by the tick at 03:17Z on 12-19 on aa993a6396, ended 04:12Z, exit 0, 89 of 89
  repositories, `backups/20261219T035936Z-aa993a639662`. On that commit exit 0 means nothing failed to export, every file
  read back from the bucket matched its sha256, every repository passed its export's checks, and the index entry was
  written. Then downloaded from the bucket with githost's own download: 89 of 89 repositories verified, all 10,928 listed
  files present and nothing more. Its readback.json says 89 of 89, 10,928 files, 2.51 GB, 0 problems; no repository is
  marked damaged, 137 accounts. The selfhost-check pack damaged in the 12-17 copy came out sound, so Open's first item is
  closed by this run.
- **A run started by hand at 05:48Z on 12-19** (`force=1`, on 26fd7dd4ef, the first on the new engine and backup images).
  A run by hand moves the schedule: the next is due six hours after it ends, at the first tick past that.
- **To prove row #32:** that next run starting by itself, about 12:17Z if this one ends near 06:50Z. 26fd7dd4ef holds
  90c1955a97 and aa993a6396.
- **Live:** checksums on every write, the read-back, every 6 hours, row zero (4e02e04ddc), tables githost doesn't know
  (ddbeb925ed), packs reused between repeat backups (3fa2d059d3), wikis (365798ddc9), a failed start said and tried again.
- **On main, needing a new engine and backup image together:** 90c1955a97. A cut-off download is asked for again, a run that
  ended unseen is judged by its report, `storeDamaged` in the report, and published log lines name no account or team.
- **githost/githost#190:** every Tenant and Project table is sorted, and a test fails on a new one (09e503a8de). Projects out
  and back are on feat/190-projects-in-backup, reviewed, and land when their full run is green. A Project came back the same
  on a second instance in the round trip, before the rebase onto the wiki restore.
- **Good runs read from the engine's log:** 14:17Z → 15:21Z and 20:17Z → 21:15Z on 12-18. Their reports weren't read.
- **Next:**
  1. A run on the live images with 0 failed, its read-back whole, and the next one starting on schedule. Then row #32, and
     the backup's folder name to restore-proof for its whole restore.
  2. Projects out of a backup and back into an instance, then statuses.
- **Engine and image have to change together.** An old Container states no sha256 on its writes, so the new engine refuses
  them; a new Container gets no sha256 from an old engine's HEAD and stops. Either way the backup fails and says so. One
  deploy does both, since the engine starts the image its own Worker version pins. A deploy that changes what the two say to
  each other goes out while no backup is running, because a running Container keeps its old image and meets the new engine.

## The start that failed (12-19, 02:17Z)
- **What happened:** on 495128d2a0, about seven minutes after a deploy and with a new backup image, gh-engine logged
  `backup: not started: The container has not been started`. No run was recorded and Cloudflare listed no active Container.
- **What the message says:** nothing. It's the platform's, and it's in neither Cloudflare's docs nor the part of workerd's
  container.c++ that was read. `start()` only checks its options; a Container that then can't come up tells its reason to
  `monitor()`, which BackupDomain asked only after a start that had worked. The likeliest call to have thrown is
  `setInactivityTimeout`, right after `start()`.
- **Seen once before:** 12-17, the engine's own Container, for some minutes after an account-wide outage, on a version that
  then worked (container-deploy.md). So it can pass by itself. Whether that's the case here isn't known.
- **The fix (aa993a6396):** the run is recorded and watched the moment `start()` returns; a failed start keeps the
  platform's reason, and the first one if later ones differ; four tries 10 minutes apart, then the hourly tick; a Container
  that came up though its timeout was refused goes on, and the timeout is set at its next call. Tested with a pretend
  Container only.
- **Why not go back to the older backup image:** it lacks the wiki fix, and the engine now live may not agree with it on
  checksums.

## What a deploy does to a running backup
- **It doesn't end it, by design, with or without new images.** Every Container here has the `durable-object` scheduling
  policy, and Cloudflare's docs say such a Container isn't part of a rollout and keeps running on the image it started with.
  The object restarts; its next call sets the inactivity timeout and watches the Container again.
- **Seen:** 12-17 02:21Z, a Workers-only deploy during a run, which went on; and three deploys during the 12-19 03:17Z run,
  which finished whole. Not seen: one with a new backup image.
- **What a deploy could cost:** a download cut off partway failed its repository and so the run. The client tried again only
  a request that got no answer. fix/backup-cut-off-downloads asks again for the body too.
- **An end nobody saw** counted as a failure, and the run was made again 2 hours later, though its report said the copy read
  back whole. The same branch takes the report for the end: it's the last thing a run sends, and says what its exit does.
- **So a deploy needn't wait for a backup,** except as in "Engine and image have to change together".

## What no backup holds (githost/githost#190, #197)
- Found by sorting every table of the Tenant and the Project (apps/repo/src/export/owner-tables.ts). Nothing of a Project is
  in a backup. From the Tenant: statuses that name no issue, agents' messages, when their sessions ran, issue types, pending
  invitations, the audit log, that an agent was stopped, which repositories an agent made, and the limits an administrator
  raised.
- **Why a list of what's missing, and not only what's left out:** "left out" reads as fine. A table leaves `missing` in the
  change that backs it up.
- **Rests on reading, not a restore:** that a stopped agent comes back with nothing saying so (the accounts export has its
  grant and no stop).
- **Ids in a Project that point outside it** (views-work, from main 495128d2a0): the directory's project id, owner and the
  repository id inside `folder`; people in `collaborators` and in `creator`; `items.repo_id` with its number, and the ids
  inside `items.facts`. Field, option, iteration, item and view ids stay as they are, `item_ids.last` with them. A Project is
  whole only with its directory rows (`projects`, `project_numbers`, `project_links`) and each repository's `project_items`
  and `folder_projects`.

## Projects out of a backup and back (githost/githost#190, 2026-12-19)
- **Where they sit:** `_projects/<owner>/<number>/` in a backup, in the shape of a repository's export, so one check reads
  both. No login starts with an underscore. Backed up and restored after the repositories whose issues they hold.
- **Who may export one:** a site administrator, the scheduled backup, and a backup token; not the Project's own admins.
  The token's list names the exact paths with digits for ids, and each export it starts is in its administrator's audit
  log as `{project}`. Tests hold the token off every ordinary Project route, GraphQL and the restore.
- **An issue's text isn't in a Project's export,** going out or coming back, since the repository's own backup has it and
  its readers may be fewer. Only a draft's body is the Project's. Dropping it on the way in covers older backups too.
- **Back as private,** whatever it was, like a restored repository: nothing is published before someone has looked.
- **Ids of repositories that aren't back are moved up by 2^40,** so one can't be taken for another repository that has that id on
  the new instance. Such an item shows as one nobody may read. Rests on directory ids staying far below 2^40.
- **People come back by login,** live accounts only; anyone else gets no role, and what they did shows the ghost. Rests on a
  login meaning the same person on both instances, as a repository's restore does.
- **After the commit, a lost answer is asked again.** A second restore would find the number taken and repair nothing, so the
  client sends the commit and each repository's telling again. The start isn't: it would claim the number twice. If the
  start's answer is lost, the number is held for a day, and the failure line says so.
- **Publishing still works:** telling a repository about its items records no event there. The round trip publishes a
  repository that has an item on a restored board, so a change to that would fail it.
- **Not carried:** an owner's last Project number. If the newest Project was deleted, its number is given out again. To be
  backed up with statuses, since it's the owner's and in the directory.
- **A mention's copied sentence:** main 7568aca9c3 clears those out of old mentions. Older backups still hold them. A restore
  puts rows in at the export's migrations and then migrates forward, so they should be cleared again; from reading
  restore-sql.ts, not a test. restore-proof checks it in the whole restore.
- **A test that posted GraphQL an empty body got 200,** not 403: GraphQL answers "a query is required" before it reads the
  credential. With a real query the token is refused. Worth knowing before calling it a hole.

## The gap on 12-17 was the schedule, not a fault
No backup ran for over 11 hours after 13:07Z. `GET /api/admin/backup` and the engine's logs say why:
- The last run started 12:17:51Z on c3cd3775f263 and ended at 13:10:18Z, "exited 0". It uploaded
  `backups/20261217T130710Z-c3cd3775f263`: 84 repositories, 125 accounts, 0 failed.
- The hourly ticks after it logged "not started: the last backup succeeded less than a day ago". The log search found no
  line for the 18:17Z tick; I haven't looked into that one.

## Decisions

### 1. Every 6 hours, not daily
- **Why:** githost.ai now carries agents' live work: pushes, issues, reviews, the program's own history. A daily backup
  means one bad night (a deploy that damages objects, an account-level loss) can cost up to a day of that. Six hours bounds
  the loss to about one working session.
- **Why not hourly:** a run took ~53 min before read-back, and read-back reads the whole copy again. Hourly would mean
  exporting nonstop, with copy-on-write snapshots open on every repository most of the time.
- **Why not 3 h:** every run writes a new `backups/<stamp>` folder (tables, accounts: ~600 MiB on 12-17), kept N = 30 days
  under the bucket lock. Packs are shared per week, so they don't multiply. 4 runs a day is 4× that folder's storage; 8 would
  be 8× for a loss window that the DO's own point-in-time recovery (30 days, decision 7 in durability.md) already covers
  for SQLite state. What PITR doesn't cover is R2 objects and the account itself, and that's what this backup is for.
- **How:** `EVERY_MS = 5.5 h`. A run starts a few seconds after its `:17` tick, so a flat 6 h would fall just short at
  the sixth tick and wait for the seventh. A failure is retried after 2 h (it was 3), so one failure and its retry still
  fit in one interval.
- **Rests on, unchecked:** that a run with read-back fits well inside 6 h on githost.ai, which the first real run will
  measure; that four `backups/` folders a day is acceptable storage; and that PITR works on githost.ai's objects
  (durability.md says it's built; I haven't seen it used there).

### 2. The index entry waits for the read-back, and says whether it passed
- sh-sysdog's read-back ran *after* `upload()` had already written `index.json` with `verified: true`. A download or a
  deploy's check taking "the newest verified" could take a copy that hadn't been read back yet, or that failed to.
- Now `upload(..., {index: false})` returns the entry, the run reads back, then `addToIndex` writes it with
  `verified` = read back whole. A failed read-back is still listed (`verified: false`), so what was sent can be found.
- `verifiedAfter` (the instance line on Home) counts a run only with a clean read-back in its report. A Container on an
  older image sends none, so after a Workers-only deploy the line stays on the last read-back-verified run until the image
  moves. That's deliberate: an upload alone isn't proof.

### 3. Read-back checks bytes, not only exports
- Each file is checked against the sha256 that `files.json` lists for it (what was hashed on the Container's disk before
  sending), then each repository goes through `verifyExport`. This catches a copy stored or read changed even where the
  export's own checksums wouldn't (packs, accounts). `download()` and `readBack()` share one checked fetch
  (`fetchListed`), so a restore's download and the read-back can't drift apart.

### 4. What I took from the branches, and what I didn't
- **Taken whole:** upload-integrity and pack-marker (port-backup-auth). Main had barely moved under them (two unrelated
  commits). sha256 in pack keys means old size-only copies, 61a7891e's damaged one included, are never "already there".
  The first run re-sends every pack (~3 GB).
- **Taken and changed:** sh-sysdog's read-back (now sha256-checked, before the index), ranged reads of large objects,
  progress lines (every 10 repositories during read-back), and name redaction in the Container's log.
- **Not taken:** sh-sysdog/backup-reuse (fetch only new packs on export), cf-api-download, ref-proof. They're about export
  speed and tooling, not integrity. To revisit if the run's time becomes a problem at 6 h.
- **Merge bug caught by a test:** the auto-merge kept both versions of `bindingTarget`'s `head()`; the old size-only one
  shadowed the digest one, so every write in parts looked "stored as (none)". The egress-binding test failed on it.
- **Backend skills:** none of this touches an aspect or route in a Domain. It's the backup Container's scripts, the egress
  (service-scope fetch handler), lib's report parser and BackupDomain's schedule constant. MECHANISMS.md keeps the instance
  backup as githost's own format with ≤50 R / ≤4 W per repository per run, which this doesn't change: the read-back
  reads the bucket, not DO rows.

## Measured
- 12-17's run on githost.ai: 12:17:51Z → 13:10:18Z, 84 repos, 125 accounts (from its status).
- The branch with main merged: 61 of 61 backup tests (upload, client, report, digest, egress, workerd) and tsc. On
  GitHub's machines just before that merge: backup, backup-scheduled, serve, cargo and web green.
- Red in that run and not from this change: fmt (apps/web/src/lib/account/team.ts), the parity record test
  (apps/web/test/gaps.test.ts) and apps/repo's tenant-domain feed row. The last two pass with main merged. In the same
  local tenant-domain run (280 of 281), "more repositories than one request tells" hit its 60 s limit at load ~240; it
  wasn't among the failures on GitHub.
- The image, built from the landed commit with the deploy's flags and run with no network: without settings it stops at
  "GITHOST_URL is not set" (exit 2), so every import resolves. With settings it reaches the export, retries and exits 1.
  Node 24.24.0, user `node`, its six copied files equal to the commit's. tests/backup/upload passes 9 of 9 inside it, where
  it had only run on Node 26. The pushed digest itself hasn't been started; its tag says the inputs are the same.

## Dead end: only writes kept the Container alive
BackupEgress told BackupDomain it was heard on writes alone, and the read-back is nothing but reads. Past IDLE_MS (60 min)
the Container would have been stopped as idle in the middle of proving its copy. A successful bucket read now counts.

## Which backup code githost.ai runs (2026-12-18)
- The live backup image is githost-backup@sha256:e521198c…, tag `src-a48d52b3f04d44686a01d845` (the registry
  holds 14 githost-backup tags, one on that digest). Main's tag is `src-9144f70dc0da90384c42fdda`, not in the
  registry.
- A tag is images.ts's hash of the Dockerfile and the blobs it copies (plus .dockerignore). Recomputing it for every commit
  that changed those inputs since 12-12 reproduces main's tag exactly, and maps all 14 registry tags to main commits.
  **`src-a48d52b3…` is 1ad615d993** (12-17 14:56Z, "Merge githost/port-backup-auth's landing").
- 1ad615d993 → main differs only in packages/lib/src/backup-run.ts (0823381408: the error scrubber's regexes made linear).
  The Container imports that file for types only, which Node strips. So **the live run is main's backup code in
  behaviour**: no sha256, "already there" by size, no read-back.
- The 12-17 12:17Z run started before that image was built, so it ran an older one. Which, I haven't checked.
- Rests on: that the deployed engine actually starts the image its config pins (read from the live
  gh-engine's container config). The next report's behaviour (no `readback`, no `damaged`) would confirm it.

## Row zero: an export counts a row it never serves (2026-12-18)
- The acts migration (apps/repo/migrations/acts/0001-acts.sql) inserts a row with id 0 into every repository. The export's
  snapshot counts every row (`COUNT(*)`), but pages serve only `rowid > after`, and the client starts at `after=0`. So
  row 0 is counted and never served, and scripts/backup.ts throws "table acts: N-1 rows read, the snapshot has N".
  `people` had the same fault on 12-17 for ids at or below 0, and the export already leaves those out.
- **Reproduced on main (fda2bceae0):** one new repository in apps/repo's test pool, exported, every table's first page
  read. `acts` holds only id 0 and is counted 1, served 0. Every other table matched. A throwaway test file, deleted after.
- Only the rowid branch of `selectPage` is affected. The "copied" branch reads a CREATE TABLE AS copy, whose rowids start
  at 1.
- **Fixed in 4e02e04ddc** (secrets-held): the first page starts below every rowid, and no page ends at or below 0, which as
  `after` would mean the first page again.

## Tables githost doesn't know (2026-12-18)
- The export threw on any table export-tables.ts doesn't name, so one such table cost a repository its whole backup. As a
  check while developing that's right, and export.test.ts keeps it. On a live instance it trades every known row for nothing.
- **Now (2cf51826a3):** a site administrator's export, which the scheduled backup is, carries the rows and marks the table
  `unknown`. A restore leaves them in the copy, since no migration makes a table to put them in. A repository admin's own
  export leaves the table out and names it in `unlisted`: nobody has judged whether those rows may be handed out, and some
  tables are kept out on purpose, such as what each agent spent.
- A virtual table (a search index) is always left out and named: it takes no triggers, so it has no snapshot.
- A run with carried tables is a success, because the copy holds the rows. With an older backup image the mark is in
  manifest.json and gh-repo's log, not in the backup's own.
- An id column the classification names and the table lacks is named in `missing_ids`: a restore can't map ids it isn't told
  about. Reading such a column failed the export before.
- The manifest type is also used by apps/api's test fake. A new required field there needs every package's typecheck, not
  only apps/repo's: `node scripts/astro-types.ts`, then `pnpm -r typecheck`.

## A repeat backup reuses packs (2026-12-19)
- A backup into a folder that already holds one hard-links a pack when its length matches the manifest, its sha256 the
  recorded one, and git's own SHA-1 at its end holds. Size alone would pass one damaged pack into every later copy.
- **Why git's checksum too:** the recorded sha256 is of the bytes that came, so it vouches for a pack that came damaged.
- Every fetched pack is checked against it, in the scheduled backup as well. One that fails is kept, logged, and listed in
  contents.json's `damaged`; the run is still a success, because a retry would fetch the same bytes.
- **Next:** put that in the run's report, under a name that can't be mistaken for the report's own `damaged`, which is
  about copies in the bucket. This one means the live store's pack is damaged.
- Not checked: a real disk without hard links (the test makes the link impossible another way), and whether git's checksum
  would have caught the selfhost-check pack under Open.

## The 12-19 05:48Z run, before main's deploy (2026-12-19)
- Started by hand at 05:48:41Z on 26fd7dd4ef11 (the first run on the new engine and backup images), ended 06:41:52Z, exit 0.
  Report: 195 accounts, 89 repositories done, 0 failed, 0 gone, 0 damaged, 0 store-damaged; read back 89 of 89, 0 problems.
- Exit 0 alone already says it: backup-scheduled.ts exits 0 only when nothing failed, the copy read back whole and the
  index entry was written. The report's counts were read to cover what exit 0 doesn't (store-damaged packs).
- It was the way back past the queue change. It holds no Projects (26fd7dd4ef predates them).
- A hand-started run moves the schedule: the next can start only on the :17 tick at least 6 h after this one ended, so
  about 11:17Z (not 10:45Z, as I first said).

## Where a backup's time goes (2026-12-19)
- **restore-proof's split of the 12-19 03:17Z run,** from the copy's own timestamps (manifests, index, verify,
  read-back files): accounts about 1 min; exports 40.5 min, one repository at a time; index at 41.7 min; then verify
  7.7 min and read-back 5.6 min, one after another; end at 55.1 min.
  - A small repository cost about 15 s whatever its size (median 15.5 s): 53 under 5 MB took 14 min between them.
  - The slowest took 973 s: 4,052 stored CI objects of about 16 KB each (63.9 MB), fetched one at a time. Its 173k
    rows (repo_events 85,834, ref_log 35,298, commit_pushes 30,551) were about 35 pages, a few seconds.
  - The largest by bytes, 1.35 GB of packs, took 40 s. Bytes aren't the cost; calls one after another are.
- **About 230 ms a call** through BackupEgress (the 12-17 upload: 546 s for 602 MiB at 8 at once, all small files).
- **The page query isn't slow (measured):** export-sql.ts selectPage's union, on node:sqlite, plans as a MERGE of two
  rowid searches and streams. 20k and 40k rows of 2 KB: 17 to 21 ms a page, the same whatever is left. A guess that
  pages grew with the table was wrong.
- **The fix written (perf/backup-in-parallel):** 4 repositories at once, each one's packs, tables and objects 6 at a time,
  the read-back 4 repositories at once, the client beginning at most 40 requests a second (BACKUP_PER_SECOND).
  - Why 40: the scheduled backup's own limiter key (`instance-export`, CredentialLimiter) allows 500 each 10 s, and past
    it a request is told to wait 10 s. The key is the backup's, not the administrator's it reads as, so a fast backup
    can't lock a person out.
  - Rests on, unchecked: that the limiter counts per location, so one Container sees all 50 a second.
- **Still to do:** read back each repository as its upload ends, not all after; and the egress through a service binding.

## The egress through a service binding (2026-12-19; on main at a30bb0ba1d)
- Every call from BackupEgress went to the instance's public origin with fetch(), through the front door and back to
  api. The backend skills reach another Worker by service binding and a typed client, and the front door costs a TLS
  round trip and the edge's own handling on each of a backup's ~11,000 calls.
- **The graph:** config/workers.ts is a DAG deployed leaves first, and api and repo bind engine, so engine → api closes
  a cycle. It is the one edge marked `against` the order; check:workers names it and fails any other cycle.
- **Probe on Cloudflare (probe-bk-a/b, cf 1.1.0, wrangler 4.173.1, both deleted after):** a binding to a missing Worker
  is refused ([10143]); a cycle between existing Workers deploys; a named entrypoint not yet exported deploys and falls
  back to the default export; `workers delete --force` on either Worker of a cycle is refused ([10142]) until one side
  is redeployed without its binding.
- **What landed:** apps/engine/src/api-egress.ts calls api's default entrypoint through `ApiService`, with the
  instance's origin as the URL api sees, the caller's own seal, and only the caller's methods under /api/. No fallback
  to the public fetch. It asks api for `identity` encoding, so an answer keeps the length the Container's client holds
  its body to (port-backup-auth.md, "The lost start"). The bucket half refuses writes for a Container that only reads.
- **The deploy side (outside-watch's):** on a fresh instance engine goes up once without the edge, then api, then
  engine again (scripts/selfhost/order.ts). On a live instance engine simply goes before api. Removal redeploys engine
  without the edge before deleting, because of [10142]. A placeholder Worker under api's name would have needed a
  package of its own, since cf can't upload a bare script.
- **Not yet proven:** a fresh instance's first deploy and its removal across the cycle. restore-proof's #300 test
  instance does both. The speed it buys is measured on the first githost.ai backup that runs with it, against the
  ~230–240 ms a call measured through the public origin.

## Projects in the backup (2026-12-19; on main at 8059d9808a, githost/githost#190)
- A backup exports every Project with its fields, options, iterations, items, views, collaborators, workflows, charts,
  auto-adds and auto-archive; a restore brings each back under its own number, after the repositories it holds, and
  tells each restored repository which of its issues are items (and whether an auto-add takes from it).
- An auto-add whose repository didn't come back is left out rather than pointed at another repository.
- **Rows:** each export and restore route declares a ceiling worked out from the Project's limits (MAX_ITEMS 50,000 ×
  MAX_FIELDS 50 values, MAX_STANDING_REPOS, PAGE_ROWS 5000), written as the sums in projects-routes.ts. A snapshot counts
  and scans every table, so start, commit and drop scale with the Project up to those limits, not with history: the
  Project's audit log isn't in the export. MECHANISMS.md's "≤ 50 R, ≤ 4 W per repository per run" doesn't hold for an
  export of this shape; a per-page snapshot would be the work that makes it hold.
- **Checked:** apps/repo's 150 test files locally on main's tip; projects-backup.test.ts round-trips a full Project and
  fails if the auto-add registration is left out; backup suites on GitHub (444 s).
- **Checked on githost.ai (12-19, the hand run below):** 4 Project folders, 19 files each (76, 0.66 MB). The same file
  names in every folder. #190 stays open for a Project's restore (#300's second instance) and for statuses.
- **The backup holds no Tenant's migrations:** repository manifests carry RepoDomain's `_migrations` only, and
  owner-tables.ts lists the Tenant's as internal. A question about which Tenant migrations ran can't be answered from a
  backup.

## Two runs either side of the binding (2026-12-19, from R2's object times)
| Run (Pacific) | Code | Export | Upload | Read-back | Total |
|---|---|---|---|---|---|
| 11:10 PM, 12-18 | public origin | 41 min | 4 min | 5.5 min | 50.5 min |
| 1:12 AM, hand-started | 89092db493: Projects + engine→api binding | 35.5 min | 4 min | 5 min | 45 min |
- The 1:12 run: 11,030 objects; 204 packs 3,178.3 MB; 6,654 table files 81.7 MB, 277,215 rows; 4,372 other 110.1 MB.
  89 of 89 repositories read back, none failed, gone or damaged. The binding carried every call.
- **Reading:** about 13% off the export by taking the front door out, while the run did more (Projects). Upload and read-back
  barely moved: those go to the bucket, not to api. The export is still one repository at a time; the parallel export is
  the next change, measured alone on the run after it deploys.
- The hand start moves the schedule: the next scheduled run is the first :17 tick at least 6 h after 1:57:47 AM.

## The access set in the backup (2026-12-19; designing, on feat/access-set-backup from feat/access-set)
A backup carries what an agent holds now, never the withdrawal marks: a mark lives only while its cascade runs, and a
restore makes a fresh Tenant with none. So the export leaves out a row a live mark withdraws, and carries a capped row
at its cap. The rule is one SQL term, not two copies.
- **(a) The grants page, effective.** reach-sql gets one `accessRank(x)` = MIN(roleRank(x.role), withdrawnCap(x, …)),
  which agentRank's own and all-of terms use too. listAccess joins `repos r` and selects it, leaving out rows where it
  is 0. Each row's role is roleAt of it, with giver_root as main carries it. A person's row has no creator_path, so no
  mark caps it.
- **(b) "All of <owner>'s repositories", listed per owner Tenant.** An agent can hold all-of from several owners, and
  the backup already walks every owner's account line, so it's a page per Tenant rather than a read per agent.
  `GET /reach/agents/all?after=&limit=`, for site admins only, selects
  `FROM agent_all al, (SELECT 0 AS repo_id) r`: withdrawnCap(al, false) then counts only owner-wide marks (a mark on
  one repository that excepts becomes a shut_out row, which the repository's export already carries). It leaves out
  0 and gives accountId, roleAt, giverRoot.
- **(c) The writes.** The Tenant gets `PUT /reach/restore/agents/:accountId/all {role, giverRoot}`. given_at is the
  restore's time, and creator_path is stamped by the give, as restoreAccess does for a collaborator row. The api
  admin route takes logins and refuses (422) a giver outside the agent's own tree (inOwnTreeQuery, as the admin grant
  route on main does). The export route maps ids to logins and leaves out a root that isn't in the tree.
- **backup.ts:** each owner's account line gains `agentsAll: [{login, role, giverRoot}]`, restored after the
  repositories and grants. Its calls go into RESTORE_CALLS (apps/api/src/admin/instance-restore.ts), and a round trip
  goes through restore-run.ts.

## Open
- **Event segments (12-19, to do after access-1):** past 90 days a repository's events move to R2 segments, which
  export-tables.ts says no export carries. So from about mid-March older history would be in no backup. Copy the
  segments as they are (immutable), verify and read back like packs, and restore under the target's prefix,
  repointing whatever indexes them. Deadline: no segment can exist on githost.ai before about 2027-03-14 (events-log:
  a row moves once its `at` is past 90 days and the fan-out has passed it; the log came to main 2026-12-14).
  - Format (apps/repo/src/events/events-window.ts): `r<repoId>/events/<firstSeq>-<lastSeq>.jsonl` in the packs bucket,
    one log row per line, machinery rows left out. Index: the Repo's `event_segments` (first_seq, last_seq, first_at,
    last_at, events, key; key "" for a page that held only machinery). Never rewritten; only a purge deletes one; the
    orphan sweep matches packs only.
  - So: export `event_segments` (export-tables.ts lists it as not exported today) and the segment objects; the restore
    puts each object under the target's prefix and rewrites `key` to it.
- **Closed (12-19):** the damaged selfhost-check pack of the 12-17 copy. The 12-19 03:17Z run's copy holds a sound one,
  read back and downloaded whole.
- **What a restore relies on:** files.json's sha256 for each file, index.json's `verified`, and the pack keys above. Restore
  is also learning to take an export from an older githost, so a backup won't be tied to its own commit.
- The bucket's S3 key is refused (401), which a download straight from the bucket needs.
