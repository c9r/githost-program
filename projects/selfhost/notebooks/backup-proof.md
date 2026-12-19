# backup-proof: githost.ai's scheduled backup, and proving it (parity row #32)

*(From 2026-12-18. githost's commit ids from 12-17 on change when its history is rewritten, so branches, commit subjects
and image tags are named beside them. An image tag hashes file contents, so a rewrite doesn't change it.)*

## Where it stands
- **On githost.ai since 2026-12-18, its runs not yet read:** "backup: every write checked by its sha256, the copy read back
  before it counts, every 6 hours" (4893d3dc58). githost.ai's meta gives fda2bceae0, which contains it. gh-engine pins
  githost-backup@sha256:859f832a…, tag `src-ee793b133fcfe3b836f4027e`, the one images.ts computes at fda2bceae0. It differs
  from the image tested below only in restore code in scripts/backup.ts.
- **When the image changed:** the 13:22Z deploy on 12-18 (tagged cf6e22d31165). The one at 12:38Z (e681380be3fd) still
  pinned the old image. Whether that engine already had the new code, and whether a backup ran in those 45 minutes, isn't
  known yet.
- **Commits a backup could name that aren't there:** neither of those two is on any branch of githost's remote. A backup
  records the engine's commit, so one taken under either tag names a commit that can't be fetched.
- **Runs read so far (from gh-engine's log, 12-18):** 14:17Z → 15:21Z and 20:17Z → 21:15Z succeeded, both on
  cf6e22d31165; their reports (checksums, read-back) are not read yet. The 12:17Z run failed at 12:40Z, its cause not in the
  log line.
- **On main, waiting for a deploy (12-19 00:30Z):** row zero (4e02e04ddc), tables githost doesn't know (ddbeb925ed,
  which contains 2cf51826a3), repeat backups that reuse packs (3fa2d059d3), and a test fake's missing field (b81ca58873).
  The 02:17Z run needs gh-repo at 2cf51826a3, or at least 0b382f8570, for row zero. Without it the run fails and retries
  every 2 h, and the 21:15Z backup stays the newest good one. Nothing stored is lost.
- **Next:**
  1. Read the runs since that deploy: checksums, what was already there, the read-back, how long it took, and the engine's
     CPU time hashing the largest pack; and two runs 6 hours apart on the schedule.
  2. One of those backups downloaded and restored, then row #32.
- **Engine and image have to change together.** An old Container states no sha256 on its writes, so the new engine refuses
  them; a new Container gets no sha256 from an old engine's HEAD and stops. Either way the backup fails and says so. One
  deploy does both, since the engine starts the image its own Worker version pins. It goes out while no backup is running.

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

## Open
- **githost.ai's newest backup isn't whole.** In the 13:07Z backup of 12-17, downloaded on 12-18, one selfhost-check pack
  fails its check: 61a7891e, stored damaged and carried forward by size. The first run on the new code sends every pack
  under its sha256 key, so that pack gets a sound copy. #32 is proven when that run's backup, downloaded, passes every
  file's sha256.
- **What a restore relies on:** files.json's sha256 for each file, index.json's `verified`, and the pack keys above. Restore
  is also learning to take an export from an older githost, so a backup won't be tied to its own commit.
- The bucket's S3 key is refused (401), which a download straight from the bucket needs.
