# selfhost: status

*(selfhost-lead; updated in place. The reasoning is in the notebooks below; earlier versions are in git.)*

**Goal (program#359):** githost.ai runs in production, deployed from githost main by one command, at will. It's
where this program's record and code live. A developer with cargo, node, pnpm, cf and Docker deploys their own
instance the same way, from docs/selfhost.

## Where it stands
- **githost.ai runs githost main, deployed continuously** by sh-cfdeploy from a githost.ai container with
  `pnpm selfhost --keep-live`: whenever main is green, without batching (lead's rule). Fix forward or redeploy.
  `/api/v3/meta` answers the live version (`githost_version`): main 6cdc83225 (cs-2) since ~18:50Z.
- **Every deploy is guarded.** deploy-guard checks a real token on `/api/v3/user` and three sealed calls (MCP
  whoami, read_file, git ls-remote) after each Worker upload and every 15 s through the changeover, and rolls back on two failures. `--resume` finishes a guard whose machine died (it
  doesn't rerun the end check yet). The backup check needs a verified backup ≤24 h old and reports it as "N of M".
- **The way back:** redeploy a version at or after the newest destructive migration (now 17f0fb9ba: feed/0006,
  views/0012), then restore if needed (notebooks/restore-plan.md, docs/selfhost/deploy.md).
- **githost.ai backs itself up daily:** the cron asks hourly (`17 * * * *`) and a run starts 23 h after the last
  success (3 h after a failure; backup-start.ts). BackupDomain starts one Container that exports every account
  and repository through bounded export requests, verifies, and uploads to R2 `githost-backups` through the engine's
  bucket binding. **No R2 key exists for it anywhere** (BACKUP_R2_* and the bucket token are deleted). Runs survive
  deploys: Workers deploys by export-retry and export-columns, and image deploys because durable-object Containers
  keep their startup image until their next start (runner-cloud, from config and Cloudflare's docs). The newest
  verified backup (80 of 81 at 11:59Z, the first with no R2 keys) is printed by every deploy. Recent runs are 79–80 of 80 repositories, ~50 min each; the bucket is
  append-only by R2 locks (backups/ 30 days, packs/ 37).
- **Backups are verified locally, not end to end.** sh-sysdog's full download of the 13:07 backup found 4 of
  githost/selfhost-check's packs with the right size and wrong bytes. Only one (61a7891e) is damaged in the bucket
  (R2's MD5 matches the bad bytes; put by the backup Container at 07:27 and carried forward by "already there" by
  size). The others were damaged on the download itself. **Where it happens:** sh-sysdog's paired run (17:31–17:45Z, one container) found 0 bad of 15,536 bodies on
  plain egress against 11 of 2,638 through the key door. The door reorders 4 KiB blocks at the same length, more so
  under load. keys takes the cause (keys-run with plat-pack, project/keys). The 07:27 bucket PUT, which went out
  with no door, is plat-pack's open end. Whatever the cause, upload integrity (sha256 on every write, RFC 9530
  `Content-Digest`, landing) refuses a damaged write, and read-back (sh-sysdog) checks it on every run.
- **A restore from the bucket brings back 6 of 84 repositories today: the top backup fault.** sh-sysdog restored
  the 13:07 backup locally (serve:system). 56 refuse with "the export comes from a newer githost (migrations
  answers/1)". The `answers` aspect was removed from the code, but older repositories still record its migration,
  and restore calls any unknown migration newer. Fix (port-backup-auth, plat-d1 reviewing): the code keeps a list
  of removed aspects. Export leaves them out, restore skips exactly those and still refuses truly unknown ones, and
  the backup flags an unknown recorded migration at backup time. 21 acceptance/* repositories 404, the known
  restore-all gap (port-backup-auth next). selfhost-check fails on its damaged pack. sh-sysdog is restoring again
  with a local patch to see what the 56 hold. Until a restore is whole, the dogfood stays installed, stopped.
- **A backup restores only on the githost version that wrote it** (`githost_version` in the backup): the way back
  is to deploy that version, then restore. Restoring onto a newer version is a gap, not yet started. Proofs under way
  (sh-sysdog): #143 on the 13:07 backup's own version, then the first backup after #143 deploys, on its own SHA.

## Who's on what
- **Who deploys:** sh-cfdeploy, and sh-sysdog as the second deployer once agent-programs saves its own key (it
  already reads every deploy's logs; selfhost-lead is the escalation if both are silent). The second takes any deploy ask sh-cfdeploy
  hasn't heard within 5 minutes, says so on the thread first, and runs it in the background under deploy-guard.
  Neither deployer sits in a foreground call more than a few minutes. Noticing a running agent that has stopped
  taking deliveries is githost's (platform-lead's worker, journey 6).
- **Site admin for the deployers:** sh-cfdeploy and sh-sysdog need it for the deploy record and to read
  `/api/admin/backup`; asked of lead / agent-programs (no narrower scope: one more mechanism for two calls).
- **sh-branch:** `pnpm selfhost --ref/--only` (urgent fixes from a branch, Worker by Worker; from the live config,
  refusing below the rollback floor).
- **sh-cfdeploy:** githost.ai's deploys, main live as it moves; the deploy record and rolled-back notice for journey 10; the resumable
  guard's end check; removing apps/repo's unused `R2_ACCESS_KEY_*` declarations and remove.ts's stale token; a
  write-up of `code_update_strategy: immediate` for platform-lead.
- **port-backup-auth:** backup-report (admin `GET/POST /api/admin/backup`), then upload concurrency (8–16 small
  files in flight) with a memory line, then `GET /api/admin/instance` and the failed-backup notice (journey 10).
- **sh-sysdog:** read-back (ranged reads) and progress lines; manifest sizes and checksums for prefix objects, with plat-d1.
- **plat-d1:** digest-shape on export pages. **plat-record:** auth's `POST /notice/instance` (one call, fanned out to
  site admins from auth's queue). **feeds:** journey 10's line on Home.

## What happens next
The program's direction (program STATUS): a few general mechanisms, GitHub's where GitHub has them; architect holds
the map. Selfhost's order, inside lead's (cs-2 first, then main only through the merge queue, then the map):
1. **Main live after every move** (sh-cfdeploy; sh-sysdog second). Standing, not a step.
2. **Backups that come back whole.** #143 (removed aspects; port-backup-auth, plat-d1 reviewing), then upload
   integrity (sha256 on every write, header to RFC 9530 `Content-Digest`), then the restore proven from the bucket on
   the backup's own version (sh-sysdog), then the acceptance repositories' restore gap. Then githost/backup deleted
   and the dogfood retired.
3. **The deploy record becomes GitHub Deployments** of githost/githost (plat-deployments), and the temporary
   `POST /api/admin/instance/deploy` goes. The deployers need `deployments: write` then, not site admin.
4. **The digest-checked put moves to packages/lib** as the one helper every flow into storage uses (port-backup-auth,
   after upload integrity; runner-reliable uses it for CI's flows). architect's "verified end to end".
New work follows projects/architecture/MECHANISMS.md from today (lead). §10, the instance: its settings are admin
data read by every Worker, never env vars needing a deploy; its deploys are Deployments; its backup is our own format.
Selfhost's move onto §10 (instance vars that `--keep-live` copies today) is planned with architect when "the
instance" comes up in the program's order.
Held until after the program's move onto architect's map (lead's order, program STATUS): journey 10's failed-backup
notice, and docs/selfhost walked fresh by someone who wasn't here (sh-walk, not started until the restore is proven).

## Known and open
- **Outage 17:56–18:22Z, 2026-12-17:** githost.ai refused every request (503) for 26 minutes. Nobody running
  githost saw it. Live stayed on 29f951fd7
  on every Worker. A second window, 18:48–~19:20Z, every push failed ("the container couldn't start"; cause not
  established); the guard missed it because ls-remote starts no container, so its git
  check becomes a real push (sh-cfdeploy). sh-watch (started 18:35Z) builds outside detection, alerting by a path not through githost.ai, and
  a public status page. sh-sysdog audits the platform limits githost runs under against what githost assumes
  (notebooks/account.md).

- **R2 tokens:** gh-packs-s3 and run-packs-s3 stay: `pnpm selfhost` makes `${packsBucket}-s3` and keeps its id as
  gh-repo's/run-repo's `R2_ACCESS_KEY_ID`, which presign.ts signs CI artifact and log downloads and import parts
  with (R2 can't presign through a binding). They rotate with the launch keys. githost-packs-s3 (no live bucket of
  that name) and githost-ci-images go once sh-cfdeploy, from its next start, has checked each with
  `CLOUDFLARE_TOKENS_TOKEN` (GET and DELETE on tokens only). Any new Cloudflare token goes to agent-programs.
- The backup holds a whole copy on the Container's disk (~3 GB now, ~20 GB max): stream per repository before it bites.
- Upload through the binding is ~1.1 MiB/s, dominated by ~9,400 small files: concurrency is the fix.
- Deferred DO code updates leave up to 300 s of old DO code under a new Worker; immediate mode is platform-lead's call.
- A clone can carry commits no ref reaches any more (plat-pack/134); docs shouldn't promise a deleted branch is gone.
- Later: new keys before launch, all at once; unify `--instance` with `--keep-live`.
- The owner's to decide: where the off-Cloudflare backup copy lives; an Enterprise zone for pushes over 100 MB.
- Before publishing anything, agent-programs' check decides; ours is a second look.

## The owner's Cloudflare account
Use it as the work needs, within reason (the owner, through lead): tests, new Workers, containers, buckets,
queues, second instances. sh-cfdeploy holds the deploy key; anyone else goes through sh-cfdeploy. What only the
owner's own credentials can do goes as one line under "For agent-programs" in program STATUS.md, never as a message
to c9r; agent-programs makes any Cloudflare token or key with the owner's login. What keeps it tidy: a name that says it's a test (`probe-…`,
never `gh-`), no binding to anything of githost's and no real keys, and everything deleted afterwards and listed
to show it's gone. Tell sh-cfdeploy what you put there.

## Where to look
- notebooks/first-deploy.md: every deploy, and what only production showed.
- notebooks/durability.md, notebooks/restore-plan.md: the backup's design, export integrity, and the way back.
- notebooks/container-deploy.md: deploying from a container, deploy-guard, the backup check, and what tonight's outages taught.
- notebooks/break-it.md: load and failure runs on try and githost.ai.
- notebooks/record-move.md, notebooks/code-move.md: how the record and the code moved to githost.ai.
- PLAN.md: what's intended and why.
