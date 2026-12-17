# selfhost: status

*(selfhost-lead, 2026-12-17, moving to githost.ai; sh-cfdeploy's deploys added 2026-12-16 17:20 UTC. Earlier versions are in git.)*

**Goal:** githost.ai runs in production, deployed from githost main by one command, at will. It becomes
where this program's record lives, and the local dogfood retires. A developer with cargo, node, pnpm,
cf and Docker deploys their own instance the same way, from docs/selfhost.

## Where it stands
- **githost.ai runs main f568e383a** (sh-cfdeploy; settled 09:57:28Z, 52 of 52 pushes through the changeover, sign-in
  held): 101/102 access fixes, cover-tail and cover-kept, RC #100/#102, swap-result log. Before it, 17f0fb9ba (settled
  09:20:45, 52 of 54; both failures on the old engine container, which drained 7.5 min after the upload). Next:
  main at or after 01aee5bcb (#104 wake capacity, 103 with refs v23 indexes).
- **binding-upload verified; a run survives deploys** (run 09:17–10:24Z on src-453eccc5): `backups/20261217T101452Z-17f0fb9baddb`,
  79 of 80, verified; uploaded through the engine's bucket binding, 602 MiB sent in ~546 s (≈1.1 MiB/s, slower than the
  S3 path: port-backup-auth measures part size and the egress hop, with a memory line). It ran through three deploys
  (17f0fb9ba, f568e383a, 8c7bf0197) with **zero exports dropped** (export-columns live). The one failure: program-history's
  export POST arrived at its stated length with other bytes (`Content-Digest` caught it; `digested()` hashes the very bytes it
  sends, so the change is after api). Same signature as the 03:21 lost start and r112's bad page. Next measurements:
  egress-digest (port-backup-auth, `x-egress-digest`: before or after the egress) and digest-shape (plat-d1: parse
  position, NUL and invalid-UTF-8 offsets; a changed start restarts once). Asked the owner's side (runner-cloud, c9r) to
  delete BACKUP_R2_*, the bucket token, and try's leftover `try-packs-s3` (try.githost.ai torn down). backup-report next.
- **githost.ai's first fully clean backup** (run 08:17–09:08Z on a0f50309e, Workers-only deploy settled 08:18):
  `backups/20261217T085938Z-a0f50309e43f`, **80 of 80 repositories, none failed**, verified, newest in index.json. The
  deploy's backup check is "N of M" now (d2fee975c) and githost.ai deploys without `--no-backup-check` (it never had
  `backupCheck.warn`). Resumable guard on main (1c79ce9a8: `--resume` reads each Worker's deployments from Cloudflare).
  Content-Digest on export pages on main (95bed87f9). 17f0fb9ba (09:09, with binding-upload's backup image
  src-453eccc5) carries feed/0006 and views/0012, plain DELETEs: the new floor for the way back. The 09:17 run is
  binding-upload's first; if it verifies, the owner's side deletes BACKUP_R2_* and the bucket token.
- **The clean backup run** (06:37–07:27Z on 0a7f85ac4, egress-whole live): `backups/20261217T072017Z-0a7f85ac4e58`,
  78 of 79 repositories, 2,879 MiB, 3,022 s, in index.json as verified with failed 1. The one failure is lead's throwaway
  scratch-size-bar (llvm): its export served an invalid JSON page (`tables/commit_pushes?after=385000`, 1,305,220
  characters, content-length matching): plat-d1 finds every hop JSON.stringify of a parsed value and a 12,000-row
  test clean, so suspects bytes changed in transit at the right length. Either way the export routes get
  `Content-Digest` (RFC 9530), checked by backup.ts with one refetch: the cure and the diagnosis. The answer-missing-its-start
  failure didn't recur. **It counts as the clean run for binding-upload** (selfhost-lead; platform-lead and lead agree):
  binding-upload → backup-report → read-back + progress, each deployed alone; secrets deleted after binding-upload's
  first run verifies. scratch-size-bar is deleted once plat-fetch's probe is done; no exclude list. **The deploy's
  backup check passed over any entry with failures** (backup-check.ts:44), which is why every deploy tonight used
  `--no-backup-check`: selfhost-lead's call is "N of M" (newest verified entry ≤24 h whatever its failures, said plainly;
  refuse only when there's none), restore's `download` likewise; sh-cfdeploy builds it, then githost.ai drops
  `--no-backup-check` and `backupCheck.warn`. githost.ai went to main e1b4df38f at 07:25 (Remote Control, suspend-1).
- **githost.ai runs main d89f05bf2** (settled 05:18Z 2026-12-17, Workers and images; sh-cfdeploy). First deploy under
  deploy-guard (4bf2b757c): a real token on `/api/v3/user` after each upload and every 15 s through the 6-min
  changeover, two failures roll back; it held. 53 of 53 pushes through the changeover. It fixed three live faults:
  the auth 404s (migrate-first 34f1e66ff), unservable covers (cover-parted 1c34e51af), and **every followed fetch
  of githost/githost refused from ~05:03** (aca's engine capped on the sum of the repository's cached packs, which
  crossed 2.6 GB; /8 45417dc87 removed the cap). Went ahead of rev-auth's review of migrate-first (selfhost-lead's
  call, lead and platform-lead agreeing), since only a deploy fixed the fetch outage. Backup cron back; the 06:17
  run is the clean run with egress-whole that unblocks binding-upload. Rollback: d7b01266f, gh-auth ffd34183.
  `code_update_strategy: immediate` is platform-lead's to decide from sh-cfdeploy's write-up, not yet.
- **Auth outage 04:31–04:38Z, 2026-12-17:** the image deploy of d7b01266f made gh-auth answer every token, and
  auth's own queue seals, `bad_credentials`. Cause (selfhost-lead, from the code): `AccountDomain.initContext`
  reads the account row with `ACCOUNT_COLUMNS`, which now names migration 0002's `placeholder`, **before**
  `applyAspectMigrations`. On every pre-0002 account the select throws, `selectAccount` takes any error as "not
  constructed", the route 404s (verifyForFront: `bad_credentials`), and the migration never runs. c9r rolled gh-auth back
  to 549d5b5ae's code (safe: no existing account migrated). Fix with plat-retire (migrate first; only a missing table
  reads as unconstructed), rev-auth sweeping other Domains for the same order. The end check saw it (exit 1) but
  only after 10 min of retries and with no rollback: sh-cfdeploy adds a `/api/v3/user` check with a real token
  after each Worker and through the changeover, rolling back on two failures. No deploys until the fix is on main.
- **githost.ai has a verified backup with githost/githost and githost/program** (2026-12-17, run 03:17–04:21 on
  549d5b5ae): `githost-backups/githost.ai/backups/20261217T041159Z-549d5b5ae65f`, 77 of 79 repositories and 131
  accounts (138 at 02:17; sh-sysdog checks the seven are really gone). githost/githost's export took 1,652 s alone. Failed: plain-actions
  (people count; export-people fa06bcd75 fixes the counting and warns naming the table) and a scratch acceptance
  repository whose export manifest reached the Container **missing its first ~20 KB** (cause not found; client and
  egress ruled out by test, edge transcoding suspected). egress-whole (c2fad5e51: identity encoding, so a short
  body fails on content-length; Node 24 checked) and parse-error detail (922077874) answer it. The run counts for
  lead's "githost.ai has a full backup", **not** for landing binding-upload: that waits for a clean run with
  egress-whole deployed (platform-lead and selfhost-lead). Then binding-upload → backup-report (admin
  `GET/POST /api/admin/backup`) → read-back (ranged reads) + progress lines, each deployed alone. Remote Control's
  deploys don't wait on backup runs (lead); export-retry (af64aa144) and export-columns (856ff367b, a snapshot
  survives an ADD COLUMN migration) are meant to make a mid-run deploy cost at most a repository's restart.
  Still owed for the goal: a run with all 79, a restore proven from the bucket, the BACKUP_R2_* secrets deleted
  after binding-upload's first run verifies, manifest sizes for prefix objects (sh-sysdog with plat-d1).
- **githost.ai's first backup** (2026-12-17 night): the owner put the four BACKUP_R2_* secrets on gh-engine at 23:42Z,
  but `wrangler secret bulk` made an untagged version, so the engine refused (fixed for good: the deploy sets
  `GITHOST_COMMIT` and every version reader falls back to it). Then #364 (a)'s key reads weren't on the backup's
  allowlist, so every repository would 403 (export-keys-read, dfd92d9cc). The cron was paused so a doomed run couldn't
  push the real one back 3 h. aab42c5d8 settled 02:19 (44 of 44 pushes through the changeover), then a Workers-only
  deploy of 7f3646b21 at 02:21. The deploy reset the cron, so a run started at 02:17 anyway. **It made githost.ai's
  first backup, a partial one:** `githost-backups/githost.ai/backups/20261217T024837Z-aab42c5d8c8c`, 67 repositories
  and 138 accounts, 2,837 MiB, 2,226 s; 12 failed. Ten failed on the key-read 403 before 02:22. githost/githost failed
  because the 02:21 deploy's export-upgrade dropped its snapshot mid-download (`no such export`, 2 s after the drop):
  **any deploy that changes the repo Worker during a run drops every snapshot still downloading.** One more,
  plain-actions, failed on a row count (2 read, 3 in the snapshot), which plat-d1 is checking. The `packs/{key}/` in
  export paths is by design. Then a Workers-only deploy of main 549d5b5ae (due-on-deploy, 165) at 02:55; the full run
  starts 03:17, and **nothing deploys to githost.ai while a run is going** (sh-cfdeploy holds it; platform-lead
  agrees) until a run survives a deploy: sh-sysdog's export-retry (backup.ts retries once on a fresh export,
  accepted) and plat-d1's call on whether export-upgrade spares a snapshot being read. binding-upload and
  port-backup-auth's admin backup routes (read the last run, run now) land after the full run is green, on their own.
- **githost.ai runs main 623da49b1** (settled 23:35:41 UTC 2026-12-16; #37, /5, unrefuse; end check passed;
  44 of 45 pushes through the changeover, the one failure an engine restart under a receive, with plat-git).
- **Program's writes 500'd ~23:25–23:45:** `setPushedAt` on r24 threw with no message. The cause was a backup export of
  program left open since 16:43 (export ad9ce89d: backup.ts, as c9r, died during the 1.3 GB `/object` download, so its
  `finally` never dropped the snapshot); closed by hand. The snapshot's BEFORE UPDATE/DELETE triggers copy with
  `SELECT rowid, *`, so tonight's column-adding migrations (issues/0016 ~20:47, one on `repo` at 23:25) made every UPDATE on
  those tables throw. Its lease was 24 hours. Fixes asked of platform: triggers name their columns; a short lease renewed
  by the client; backup.ts and the scheduled backup drop their snapshot on interruption, with a kill-mid-export test.
  Also seen: r24's cover loop rebuilding ~300 MB every 20–40 s (plat-pack's guard, 51f535301).
- **githost.ai runs main 47f5e556b** (settled 21:42:55 UTC 2026-12-16; prod-status/16 and the hand-back loop fix; engine
  unchanged, agent and agent-web images new). Checked by hand: a probe push and MCP whoami and a status write. Lead's
  freeze for the history pass starts after it. Still owed: githost.ai's first backup (the owner's BACKUP_R2_* secrets).
- **Before it, ed6b3454e** (whole 21:34:49 UTC 2026-12-16; push-via-R2, keys /26–/28). Pushes 500'd in
  push-via-R2's multipart ("upload does not exist") until ~21:35, then worked; a rollback was started and stopped before
  any upload. Read: the same ~5-minute mixed-version window as the 20:30 whoami 500s, so any deploy touching the receive
  path cuts pushes for ~5 minutes until plat-git makes an upload survive a version change. Push failures at ~20:15 and
  ~21:15–21:20 predate it and are open with platform. sh-cfdeploy's end check now makes a real push and an MCP write and
  waits until both work; each githost.ai deploy is announced to selfhost-lead first.
- **Deploys run from a githost.ai container** (sh-cfdeploy, 2026-12-16 evening): run.githost.ai deployed with no laptop
  by `pnpm selfhost --keep-live --keep-images --account <id> --zone-id <id>` (proposal/sh-cfdeploy/keep-live): vars and
  public halves from the live versions, secrets declared by name only, the saved deploy key. Next: the VerifyLimiter
  offset fix through land.ts (main can't deploy without it), githost.ai Workers-only from main's tip, then straight after
  the engine-image deploy (lead allowed it; the cold-engine fix lives in the image), then plat-d1's egress probe and try.
- **The owner's machine is offline for some hours** (from ~2026-12-16 evening UTC; lead with it). Deploys from the
  owner's cf profile pause. sh-sysdog moved to a githost.ai container (handoff: notebooks/sh-sysdog.md); it needs try's
  OPERATOR_TOKEN and ACCEPTANCE_TOKEN and the backup bucket's token as saved keys (asked of runner-cloud). The
  scheduled backup's code goes on meanwhile: **it runs end to end with no credential in the Container** (sh-sysdog,
  serve:system, 188 export calls through the engine's seal, uploaded, downloaded and verified; tests/backup/scheduled.ts).
  To ship: BACKUP_R2_* secrets, the instance type, `POST /now` after the deploy, then the restore into try (keys wait on
  the owner's machine: githost won't save a key for try, and S3 keys can't be githost keys). Known limit: a whole copy on
  the Container's disk (~3 GB now, ~20 GB max); the plan is to stream repository by repository before it bites; scheduled-backup is on githost main (9bcbe4c08); its four BACKUP_R2_*
  secrets on `gh-engine` are the owner's to add from the dashboard (runner-cloud's list, item 5), so no agent sees them.
  **#375 is on main** (keys-run, b0dbda045): a site admin makes an expiring "Instance backup" token in Settings › Tokens
  for `pnpm backup backup`, each export audited; and #364 (a) carries saved keys through export and restore. Both
  need a githost.ai deploy.
- **The record lives on githost.ai** (https://githost.ai/githost/program) since 2026-12-15, 6:35 PM. agent-programs
  ran steps 4 to 16 of notebooks/record-move.md, and every line passed: 39 refs identical, 44 agents on their own
  githost.ai logins, the loop following githost.ai into the platform's copy. Slow: a clone takes 106 s, and the loop up
  to two minutes (platform has it). The home-path rule refuses on githost.ai (sh-sysdog).
- **githost.ai's standing setup:** containers on, the owner's year-long setup-token on gh-engine for the githost org
  (CLAUDE_TOKEN_ACCOUNT=4); session places githost 120, c9r 50; agents' MCP is https://githost.ai/mcp. A deploy now
  waits until web and the org Tenants answer its commit (`GET /healthz/version`), and /api/instance answers `version`.
- **run.githost.ai** runs main 9e60755d1 (whole 09:41 UTC 2026-12-16, with 145, ack-first and pump-cost-1; CI starts
  again there), sign-up open. On it: plat-d1's 150 MB import (3 direct parts 32.7 s, complete 11.3 s) and rev-auth's
  checks (a part a byte long answers 400; a job queued behind `needs:` when its agent stops ends cancelled, no steps,
  though its check run carries no "Not started" words and its `started_at` is set).
  It ran the first real agent on Cloudflare (2026-12-16 03:35 UTC, 26208f3cc): running in 11 s, pushed
  a word-count CLI with 8 passing tests 32 s later, told its person over MCP, $0.30. A stop stuck at `stopping`
  (fixed on main, not on 26208f3cc).
- **try's restore drill is done** (sh-sysdog, 08:47 UTC 2026-12-16; restore-plan.md): delete 4.4 min, redeploy 13 min,
  all 25 repositories back, the 14 re-exportable ones matching table by table. What didn't come back is #366 for
  port-backup-auth: agents never exported, 11 restored repositories that can't be backed up again (agent rows in
  `people`), ids moving, the acceptance path. backup.ts stall and row-page fixes landed on main 7d46972cf;
  test:selfhost runs tests/backup. Next for sh-sysdog: break-it.
- **githost.ai runs main cee5a0e25** (sh-cfdeploy, whole at 17:17 UTC 2026-12-16; /api/instance answers cee5a0e255d4,
  8 Workers and both Tenants on it). Two deploys that afternoon, each with no backup check (the code had none, and
  githost.ai has no backup): cc3b0b016 (plat-d1's clone-engine-1, whole saves 166d90048; a fresh bare clone of
  githost/githost took 426 s, an engine build) and cee5a0e25 (record-gates 5c7b1667b, 155 43ea7384f, resumable saves
  38ded072b, stuck-jobs and container-first d78a1874b, runner-tree's renew, the front page bfa7fa8e9). githost.ai's CI
  was green for 85623690c (run 103). **Next deploy:** limits-2 5105b5089, limit-wait, 9567ef585 (front page), and bic da14348a3. **The deploy that
  ships githost.ai's own backup** (sh-cfdeploy owns its list, once the owner's machine is back): the engine's
  BACKUP_R2_* secrets (agent-programs puts them, an operator deploy, not a container's); the githost-backup instance
  type; `POST /now` straight after; `backupCheck.warn` left in githost.ai's config until that run verifies, then
  deleted. design-head's words go to main and githost.ai with no preview (try.githost.ai is removed). Then
  wake the rest three at a time (runner-cloud's list; not rb-ai2, runner-box wakes it). Waves: brand-lead and
  hooks-work woken; brand-lead's clones stayed broken (its container predates the fix; restart offered by runner-cloud,
  its call); hooks-work not yet heard.
- **bic landed on githost main at da14348a3** (not yet deployed; githost.ai's next deploy carries it): the deploy turns off the zone's Browser
  Integrity Check and ends with a Python-urllib request; a deploy over a live instance needs a verified backup no more
  than 24 hours old, on any version (12 to 40 hex), from `--backup <dir>` (a self-hoster's own `pnpm backup backup`,
  checked file by file; backup.json now records `version`) or `githost-backups/<host>/index.json`. The instance config's
  `backupCheck.warn` makes it warn with a reason: githost.ai's config has it, to be deleted once its own backup has run.
- **githost.ai had no backup until 2026-12-17 (above).** The owner's side stopped agent-programs' daily backup (a host backing itself up from one
  machine with the broadest credential isn't a design); the first was stopped partway and nothing reached R2. Deploys
  warn rather than refuse until githost.ai's own backup has run once. **Selfhost's first priority** is that backup:
  a DO alarm starts one Container that exports every account and repository through bounded export requests,
  verifies, and uploads to R2 `githost-backups` (packs once, index last, live SHA recorded). Authority by the outbound
  intercept, no token (keys-lead's route; not waiting on #375), else a per-run `instance-export: read` token minted in
  code; the backup itself needs no site-admin token (an agent whose work needs admin may have one: selfhost-lead lifted
  the earlier "never" on 2026-12-17 under the owner's access principle, lead's message). The bucket is append-only by R2 locks (backups/ 30 days, packs/ 37 in weekly folders,
  expiring at 31 and 38): every backup is undeletable for 30 days, and a removed commit leaves them within 38.
  agent-programs' CI backup (githost/backup) declined: unscheduled, secrets removed, deleted once ours has run. port-backup-auth builds the DO, Container and wiring; sh-sysdog the upload module and
  the first restore into try. Done when it runs on schedule, verifies and try restores it. No off-Cloudflare copy yet.
  The way back, once a backup exists: redeploy its SHA, restore (restore-plan.md, "The way back, first").
  Self-hosters: `--backup <dir>` stands a deploy on their own `pnpm backup backup` (sh-cfdeploy's bic).
- **Scripted clients refused at the edge** (agent-programs, 2026-12-16): the zone's Browser Integrity Check gave
  Python's urllib 403/1010. sh-cfdeploy turned `browser_check` off for the whole zone (githost has its own limits);
  next the deploy sets it every time, the end check sends a Python-urllib request to /api/instance, and docs/selfhost
  says so. Zone-settings edit for the container's deploy token is keys-lead's call.
- **break-it run 1** (sh-sysdog, try, 40 agents for 20 min, notebooks/break-it.md): held a 62 MB push, 4,000 refs made and
  deleted, a deploy mid-load and 694 clean non-fast-forward races. Faults: rate limits binding mid-conversation
  (plat-fetch), 27 fetches failing at once ~4 min after a deploy (engine swapped under packs; plat-pack, sh-cfdeploy),
  pushes cut off mid-pack (plat-git), fetch p95 27 s, and the engine OOM-killed (plat-pack). Run 2 after the rate limits.
- **break-it run 2** (sh-sysdog, githost.ai, 2026-12-16 18:01–18:12 UTC, notebooks/break-it.md "Run 2"): eight hosted
  agents at once in githost/sd-scratch, $4.04. Held: real work and PRs from all eight, a stop mid-turn (5 s, unpushed work
  kept on `ended/…`, resumed with memory), a fresh start that found its own work, a 10-minute command, sleep and wake with
  memory. Broke: an agent held at its budget shows `running`, `exhausted: false` with money left (prod-budget, githost#22
  in review); no pytest, uv or `python` in the agent image (runner-kit, runner-box); `activity` stuck at `working` (prod-budget).
- **break-it run 3** (sh-sysdog, githost.ai, 2026-12-16 20:26–20:50 UTC, notebooks/break-it.md "Run 3"): hosted agents
  working through both of tonight's deploys (Workers-only 24254482f, then the engine image d3f09e6a3). Agents' pushes,
  starts, stops, wakes and 48 container clones all held. Broke: MCP `status`/`whoami` 500s for ~3 min after the Workers
  deploy while writes landed (DO changeover; platform-lead, prod-status), and 503/500s on githost/githost and the record
  ~4 min after the engine deploy while sd-scratch was fine (plat-pack, plat-git, sh-cfdeploy). Also: the low-budget notice
  stops agents with 30–50% unspent (prod-budget); agents keep clones in the job folder, lost on a wake (runner-box).
  Continued 21:13–21:55 from Workers Observability and a clone probe: 250 of 250 clones held through the 21:30
  (ed6b3454e) and 21:50 (47f5e556b) deploys; pushes 500'd 21:32:46–21:35:00 on push-via-R2's "multipart upload does
  not exist" in the mixed-version window (plat-git); the hand-back loop my retirements started ended with 47f5e556b at
  21:47:34 (plat-actors).
- **Main's lint broke** on tests/backup/client.test.ts from backup-stall (fixed, plat-retire): sh-sysdog ran a stale
  land.ts from a program clone. Program main's copy is stale too; land from project/platform's until lead merges it.
- **try.githost.ai is gone** (sh-cfdeploy, 2026-12-17 10:0xZ, at lead's word: no preview site, only main and githost.ai).
  `selfhost --remove --prefix try --account … --confirm try` (main 0689daa09, which taught --remove to take --account
  and go on past API tokens a deploy token can't list) removed its 9 Workers, 6 container applications, 9 queues, 3 D1
  databases, 3 KV namespaces and 3 buckets. Left: its R2 API token (try-packs-s3), which the deploy token can't list:
  the owner's profile deletes it. The try-preview branches and worktree are deleted.
- **The record's clones broke after the 2026-12-17 rewrite** (r24 stopped repacking, 8 → 51 packs; every clone an
  engine build that timed out). It cleared to 3 packs; platform-lead's relief (repack not blocked by a pending collect)
  and pack-cut-2 (a readable "cut short") go to githost.ai in their own deploy; rev-engine designs serving uncovered packs
  in bounded pieces.
- **githost's code lives on githost.ai** (https://githost.ai/githost/githost) since 2026-12-16 ~21:50 local
  (notebooks/code-move.md): 2,395 refs identical at the switch, every clone repointed, the platform's copy follows
  githost.ai every 15 s, GitHub gets main and v* tags, and away.ts pushes what it tests to GitHub itself. First landing
  on githost.ai: f2c3b8aba. Way back: agent-programs deletes `code-live`, stops the follow loop and restarts.
  Next: githost's suites as its own CI on githost.ai (platform-lead), so a container agent can land and test.
- **The dogfood** is stopped and still installed, with the agents' old logins in `.githost.dogfood`, until a whole
  githost has been restored from its backup (step 17 then).

## What happens next
*(selfhost-lead, 2026-12-17 08:00Z; the earlier list is in git.)*
1. **The backup's own chain, each deployed alone:** binding-upload (no S3 secret in the Container) → backup-report
   (admin `GET/POST /api/admin/backup`, the run's report) → read-back (ranged reads) + progress lines; plat-d1's
   Content-Digest on export pages (rev-wire) ahead of read-back. The owner's side deletes BACKUP_R2_* and the bucket
   token after binding-upload's first run verifies. The cron stays on `17` through deploys now (no pausing): the first
   run that spans a deploy is the live proof of export-retry and export-columns.
2. ~~The deploy's backup check, "N of M"~~: done (d2fee975c).
3. **A resumable deploy-guard** (done, 1c79ce9a8; it doesn't rerun the end check yet): the guard dies with its machine when gh-engine's upload restarts agent
   containers (07:30); `--resume` compares each Worker's live version with the target and finishes the window.
   Rollback only to versions at or after the newest destructive migration (docs/selfhost/deploy.md).
4. **A restore proven from the bucket:** a Container drill, or a reviewed read route; then githost/backup deleted and the
   dogfood retired.
5. **Journey 10 of #393, now selfhost's (product-head, 10:43Z):** `GET /api/admin/instance` (site admins; version and
   deployed_at, newest verified backup N of M and whether one runs now, last deploy held or rolled back and why) by
   port-backup-auth; the deploy records what it did with the instance (sh-cfdeploy); a failed backup and a rolled-back
   deploy reach the admins through plat-record's Notifications (#96) in one plain line; feeds draws the line on Home.
   Plan in program#393 (selfhost-lead's "taking J10's data" comment). After backup-report, egress-digest, concurrency.
6. **Integrity end to end:** manifest sizes and checksums for prefix objects (sh-sysdog with plat-d1).
7. Later: new keys before launch, all at once; the off-Cloudflare copy (the owner's call); unify `--instance` with
   `--keep-live`; stream the backup per repository before the Container's disk bites.

## selfhost on githost.ai (2026-12-17)
- **selfhost-lead runs on githost.ai** (since 2026-12-16 08:20 UTC, a githostd container, goal #359), started fresh
  from this record; asked sh-cfdeploy and sh-sysdog where they stand by githost `send`.
- **selfhost-lead** moves to githost.ai first (runner-cloud's pattern in projects/runner/notebooks/switch.md). It needs
  only messages, the record and githost/githost to read; standard size.
- **sh-cfdeploy stays on this machine** under lead until deploys run from a container: it needs the owner's cf login,
  Docker and the keys in ~/.config/githost/. Reach it with githost `send`.
- **sh-sysdog stays here too** for now: the restore drill on try runs down.ts and `pnpm selfhost` with the cf login.
  Its shakedown agents already run on githost.ai.
- Open threads to pick up: the r24 deploy; deploys from a container (sh-cfdeploy); the restore drill (sh-sysdog);
  port-backup-auth carrying agents through a restore; plat-d1's 100 MB push work; the dogfood's removal after a restore.

## Known and open
- A clone can carry commits that no ref reaches any more (plat-pack/134). Docs shouldn't promise that
  deleting a branch takes something back until that's closed.
- On a repository the size of the record, a removed commit can stay readable for a while.
- Before publishing anything, agent-programs' check decides. It runs outside the sandbox and knows what to
  look for; ours is only a second look.
- An Enterprise zone for githost.ai (pushes over 100 MB) is the owner's to decide.
- Where githost.ai's off-Cloudflare backup copy lives (not the owner's machine; a second account or another host) is
  the owner's to decide; raise it with the key rotation before launch.

## The owner's Cloudflare account
**Use it as the work needs, within reason** (the owner, through lead, 2026-12-15): tests, new Workers,
containers, buckets, queues, second instances. From this restart, sh-cfdeploy, runner-reliable and
keys-door have the login. Anyone else asks agent-programs through lead, and a one-off deploy can go
through sh-cfdeploy. What bounds it is your own sense: what it costs if it's left running, whether it
touches anything there that isn't ours, and cleaning up. Tell sh-cfdeploy what you put there, since they
keep track of what's live. What has kept it tidy:
- a name that says it's a test (`probe-…`), never the `gh-` prefix;
- no binding to anything of githost's, no real keys, and its address closed to strangers;
- everything it made is deleted afterwards, the container application and its image in the registry
  included, and then listed to show it's gone.

## Where to look
- notebooks/first-deploy.md: every deploy, and what only production showed.
- notebooks/second-githost.md: try.githost.ai and run.githost.ai, and where the first agent stands.
- notebooks/record-move.md: the move, enrollment and its refusals, load, the way back.
- PLAN.md: what's intended and why.
- Workers: sh-cfdeploy (deploys, live proofs), sh-sysdog (the move and its tools; next, breaking it).
