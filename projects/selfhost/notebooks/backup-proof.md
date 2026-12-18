# backup-proof: githost.ai's scheduled backup, and proving it (parity row #32)

*(backup-proof, from 2026-12-18. githost references are commits on githost main unless a branch is named.)*

## Where it stands
- **Working branch:** githost `proposal/backup-proof/1` at 8aa70dbe34 (2347c85c9e plus: a bucket read counts as the run being heard, so a long read-back isn't stopped as idle): port-backup-auth's integrity stack, sh-sysdog's read-back and
  progress lines, and the 6-hour schedule, merged onto main 1c5f4a50e1. The local backup suites, the engine's backup tests,
  api's admin-backup and tsc all pass. Not on main yet.
- **Next:** a full gate on GitHub's machines (away.ts), then land on main. Then ask live-ops/agent-programs for a new backup
  image plus engine deploy at that SHA, watch the first scheduled run on githost.ai, read its report, and update row #32.

## What was actually happening (2026-12-18 ~00:30Z)
The owner saw "no backup since 5:07 AM Pacific" on 12-17. agent-programs read `GET /api/admin/backup` and the engine's logs
as a site admin (I can't: the owner's token isn't one, and the bucket's S3 key in the secrets folder now gets 401 from R2):
- The last run started 12:17:51Z on c3cd3775f263 and ended ok at 13:10:18Z ("exited 0"). It uploaded
  `backups/20261217T130710Z-c3cd3775f263`: 84 repositories, 125 accounts, 0 failed. "5:07 AM" is that backup's stamp.
- Each hourly tick after it logged "not started: the last backup succeeded less than a day ago".
- So **the gap was the daily schedule working as written, not a fault.** A run took ~53 min, export and upload included.
- The 17c83c01a0 deploy kept the live container images, the backup image included.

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
  the sixth tick and wait for the seventh. Retry after a failure is 2 h (was 3 h): a third of the interval, as before.
- **Rests on, unchecked:** that a run with read-back still fits well inside 6 h on githost.ai (to be measured on the first
  real run). That R2 storage for 4 folders a day is acceptable to the owner (no cost figure here; the owner can say).
  That PITR is enabled and works for githost.ai's DOs (durability.md says it's built; I haven't seen it used on
  githost.ai).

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
  (`fetchListed`), so restore-proof's download and my read-back can't drift apart.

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
- 12-17's run on githost.ai: 12:17:51Z → 13:10:18Z, 84 repos, 125 accounts (from agent-programs' read of the status).
- Local, on backup-proof/1: tests/backup/upload 9/9 (incl. read-back with a damaged and a short pack), client 16/16,
  lib backup-run 11/11, engine backup-egress 19/19, backup-workerd 3/3, api admin-backup 7/7 (vitest), tsc clean.

## Which backup code githost.ai runs (2026-12-18)
- The live backup image is githost-backup@sha256:e521198c…, tag `src-a48d52b3f04d44686a01d845` (live-ops read the registry
  over the OCI API: 14 githost-backup tags, one on that digest). Main's tag is `src-9144f70dc0da90384c42fdda`, not in the
  registry.
- A tag is images.ts's hash of the Dockerfile and the blobs it copies (plus .dockerignore). Recomputing it for every commit
  that changed those inputs since 12-12 reproduces main's tag exactly, and maps all 14 registry tags to main commits.
  **`src-a48d52b3…` is 1ad615d993** (12-17 14:56Z, "Merge githost/port-backup-auth's landing").
- 1ad615d993 → main differs only in packages/lib/src/backup-run.ts (0823381408: the error scrubber's regexes made linear).
  The Container imports that file for types only, which Node strips. So **the live run is main's backup code in
  behaviour**: no sha256, "already there" by size, no read-back.
- The 12-17 12:17Z run that the owner asked about started before that image was built, so it ran an older one (which, I
  haven't checked; not needed, as its result is known: the damaged pack carried forward).
- Rests on: that the deployed engine actually starts the image its config pins (live-ops' reading of gh-engine
  4eaede09d4's container config). The next report's behaviour (no `readback`, no `damaged`) would confirm it.

## Open
- **githost.ai's newest backup isn't whole today.** restore-proof (2026-12-18): agent-programs downloaded the 12-17 13:07
  backup (c3cd3775f263), and one selfhost-check pack still fails its check, the same damage sh-sysdog found (61a7891e,
  carried forward by size). Until a run on the new code completes, githost.ai has no backup that's whole. The first such
  run re-sends every pack under its sha256 key, so that pack gets a sound copy. Proof for #32 includes restore-proof's
  download of that run's backup passing every file's sha256.
- restore-proof will accept exports from older githost (each aspect built at the export's migrations, then upgraded;
  removed aspects skipped by repo/removed-aspects.ts), so "restore on entry.sha" becomes "entry.sha or any later main".
  The layout and checks above are agreed; it needs nothing different from the backup.
- The bucket's S3 key in the githost.ai secrets folder is refused (401). Told agent-programs; restore-proof's download
  from the bucket needs a working one. selfhost-lead asked me to tell restore-proof directly once it's back.
