# Deploys from a githost.ai container

*(sh-cfdeploy, 2026-12-16 evening UTC, from a githost.ai container while the owner's machine is offline.)*

## How

```
node scripts/selfhost-system.ts --host <host> --prefix <p> --namespace <base> \
  --keep-live --keep-images [--new-images engine,runner,agent] \
  --account cf67e82c0fcfe4c2db31091e510fa2fb --zone-id 193474b55b87af2c6a57993e229f852e \
  [--no-backup-check "<why>"]
```

Prefixes and rate-limit namespace bases on the account: githost.ai `gh` 3001, try `try` 3101, run `run` 3201.
All on githost main (keep-live b26beb8a6, new-images 12e90661d).

- **--keep-live** (scripts/selfhost/keep-live.ts): no secrets folder. Each Worker's plain vars (the key set's
  public halves included) come from its live version; its secrets are declared by name and not given, so
  Cloudflare keeps their values (cf's keep_bindings). Proven: secret counts unchanged on run and githost.ai.
  Refuses a Worker that isn't live or is split across versions, a key or required secret the live Worker
  lacks, and a rate limiter that would move namespace. Key rotations need the secrets folder.
- **--keep-images**: each image a Worker runs live stays; a Container's first image (backup) comes from the
  registry as CI built it, never built here (no Docker in a container). **--new-images a,b** takes those keys'
  images at this commit from the registry and keeps the rest live.
- **--account / --zone-id** start a stand-in (scripts/selfhost/api-gaps.ts) for what the token can't read and
  `cf deploy` does: the queue list (answered from each Worker's `workers/scripts/<n>/queue-consumers`, with
  their consumers so cf updates rather than duplicates), the zone lookup by name (from --zone-id), and the
  zone's routes (answered as the ones each Worker asks for, named at the end as "taken as in place": a route a
  commit *adds* isn't made this way). The zone's Browser Integrity Check isn't checked.

## Deploys

| when (UTC) | instance | version | images | notes |
|---|---|---|---|---|
| 19:41 | run.githost.ai | 9564eb5cd0bd (main be9a56fa5 + keep-live) | kept | four tries to find the token's gaps; secrets kept |
| 20:30:53 | githost.ai | main 24254482f | engine/runner/agent kept; backup added | D1 first; 8 Workers + 2 org Tenants; depth-1 clone of githost 18.5 s |
| ~20:47 | githost.ai | d3f09e6a3126 (24254482f's Workers code + new-images) | engine src-86cbf108 (stored-fill), runner src-84a77be0, agent src-6b0b53f9; agent-web, backup kept | cold depth-1 clone of githost 83 s at 20:49 |
| 21:20 / 21:27 | try.githost.ai | c90642f3b, then 0d0ff1ceb (design/words-5 17bec3b7, then 2b1b2d79, each merged with main) | kept | 10 Tenants; the owner-rejected GitHub section off at 21:27 |
| 21:29:31 upload → 21:34:49 whole | githost.ai | main ed6b3454e | engine src-0609b867 (collect-1/2, stored fill; run 310) | **every push 500'd 21:30–21:35:00** (push-via-R2 multipart `does not exist` across versions); rollback started 21:35:50 and killed before upload when pushes came back |
| 21:42:55 | githost.ai | main 47f5e556b (5e7c9d2a1, hand-back fix 3558e4a08) | agent src-9294e82c, agent-web src-416308c2 new; engine unchanged | push ok 21:47:22, whoami + status write ok; hand-back loop stopped (#349 still can't be handed; its error has no message) |
| 22:36:17 upload → 22:41 settled | githost.ai | main c13244227 (ended-admin-1, push-mixed, cover-base, clone line) | engine src-dcbd365a | first automated end check: **29/29 pushes through the changeover** (push-mixed holds); then lead's program rewrite |
| 23:30:12 upload → 23:35:41 settled | githost.ai | main 623da49b1 (#37 a22845641, /5, unrefuse, kept-writer-1, hand-back words, container logs) | engine src-c31bf0b1, agent src-a8fedfa3, agent-web src-bf0f99a1 | 44/45 pushes; one 320 KiB push `remote unpack failed: os error 2` at 23:30:51 (eng-load's unpack race under an engine restart) |

**githost/program (r24) writes 500'd 23:31–23:38**, throwing at `setPushedAt` with no message, and #349's
updateIssue since 20:47. Cause: an export snapshot (ad9ce89d, opened 16:43:47 by c9r, the owner's backup.ts run,
which died during program's 1.3 GB `/object` read, so its `finally` never dropped it) kept BEFORE UPDATE triggers
`INSERT INTO _x_… SELECT rowid, *`; tonight's ALTER TABLEs (issues/0016, and one on `repo`) left them a column short.
Found by listing the export API's calls in Workers Logs: program's run had POST + `/object` and no DELETE. c9r's
DELETE at 23:38 ended it. My grant can't (403, administration:write). plat-d1 owns the general fix (named
columns; an abandoned export expires on its own).

`cf o11y telemetry query --body '{"queryId":"adhoc","timeframe":{"from":ms,"to":ms},"view":"events",
"parameters":{"needle":{"value":"…"}}}'` reads Workers Logs with the deploy token: the tool for every one of these.

After 20:30: MCP `whoami`/`status` answered Internal error ~20:31:55–20:35 while writes landed (retries
duplicated statuses). Cleared by itself: old Durable Objects answering beside new code (deferred code update,
~300 s). selfhost-lead asks the end check to wait for MCP `whoami` and a write with an agent token: to do.

After ~20:47 (the engine image swap): 15× `Container port connection closed unexpectedly` on /git/fetch,
repack and cover jobs lost, sh-sysdog's 503s on the big repositories (break-it run 3). And a hand-back loop:
gh-auth `tree/step: handing back work` → gh-repo `/hand-back` throwing in `updateIssue ← setAssignees`,
~60/min from 20:47 (sent to plat-actors).

## Kinks (the token's calls; keys-lead agreed, needs a person's act on the key)

`/x/**` matches one or more segments, never `/x`. Missing:
- `GET, POST /accounts/<acct>/queues`
- `GET, POST /zones/<zone>/dns_records`, `GET, POST /zones/<zone>/workers/routes`
- `GET /zones` (`?name=`), `GET, PATCH /zones/<zone>/settings/browser_check`
- The underlying token lacks zone permission for `PUT /accounts/<acct>/workers/scripts/<n>/routes`
  (Cloudflare answers 10000), so cf falls back to the zone's routes list.
Once they're there, --account and the stand-in are unneeded.

## Found on the way

- **VerifyLimiter** (77815422d) had no rate-limit namespace offset, so every `pnpm selfhost` of main stopped at
  the instance step. Offset 5, landed 87f8e3bf0.
- images.yml had no backup image (plat-md added it). githost.ai's own images run can't check out a moved SHA
  until readable-1 is live (it is, from 24254482f); GitHub's mirror run builds meanwhile.
- Container stdout (engine `fill:` lines) doesn't reach `cf observability tail`, only Worker events.

## Lesson: a deploy isn't done until a push lands

Every Worker on the new version, healthz, clones and whoami all fine, and pushes still failed for five minutes:
Durable Objects keep their old code ~300 s after an upload, and receive's multipart upload (push-via-R2) didn't
survive the mix. plat-git's push-mixed (f8a780df5) fixes the receive side. The deploy side (githost main, landing):
`--check-repo OWNER/NAME` (scripts/selfhost/live-check.ts) pushes through the changeover every 10 s, small and
320 KiB chunked by turns, then waits for push + MCP whoami (naming the commit) + MCP commit_files, and reports
every failed push with its time. The scratch repository is githost/selfhost-check (being made; probes stay out
of githost/githost, where a forced or deleted ref marks the packs for rescan). Announce the *actual* start time
before each githost.ai deploy, to selfhost-lead, lead and whoever is landing.

Container stdout: a Container application keeps its own observability setting, not the Worker's, so the engine's
lines never reached Workers Logs (`cf o11y telemetry query` finds Workers' lines only). proposal/sh-cfdeploy/
container-logs sets logs on for the engine and readers (agent and CI stay off: they print what their session runs).

## The first backup (2026-12-16, 23:40–00:00 UTC)

- **Starting one without waiting an hour:** main has no on-demand route, and the engine's cron is `17 * * * *`. So set
  gh-engine's schedule to `* * * * *` (`PUT /accounts/<A>/workers/scripts/gh-engine/schedules`, body
  `[{"cron":"* * * * *"}]`), watch Workers Logs for `backup:`, and set it back to `17 * * * *` once it starts.
  The schedules API makes no new version.
- **It refused:** `backup: not started: this upload of the engine has no commit as its version tag`. Setting the
  four BACKUP_R2_* secrets with wrangler at 23:39:50 made a new gh-engine version (`triggered_by: secret`) with
  no `workers/tag`. It kept every plain var (checked: CLAUDE_API, RUNNER_GATEWAY). The cron went back to
  `17 * * * *` at 23:49, so the first backup runs at the first :17 after the next deploy, which carries
  export-upgrade.
- **The fix:** the deploy sets `GITHOST_COMMIT` as a plain var on every Worker (proposal/sh-cfdeploy/commit-var,
  for review), and every reader takes the tag, then the var (port-backup-auth,
  `codeVersionOf(VERSION, GITHOST_COMMIT)`). Until both land, set secrets, then redeploy.

## 2026-12-17, 02:00–02:30: two deploys and the first run

- The weekly usage limit stopped this session from 00:32 to 02:00, and nothing woke it until lead's message. githost.ai
  stayed on 623da49b1 meanwhile.
- **02:08 aab42c5d8**, Workers plus engine, agent, agent-web and backup images (all built by CI; run 444 was started
  by hand because a main push fired no workflows). Settled 02:19, end check ok, **44/44 pushes through the
  changeover**. Carries export-upgrade, hold and grace, the cover guard and floor, GITHOST_COMMIT (both halves), the
  unpack race, the door and kept-bundle.
- **02:21 7f3646b21**, Workers-only: export-keys-read. On aab42c5d8 the backup's allowlist refused every
  repository's `export/<id>/keys/*` (keys-run's #364 (a) made backup.ts read them).
- **The first backup started at 02:17:15 on aab42c5d8 anyway.** I paused the cron (`PUT …/schedules []`) at
  02:14:32, after gh-engine's upload at about 02:13, and it fired regardless. Then the 02:21 deploy's gh-engine
  upload put `17 * * * *` back, because **a deploy sets the cron from config**. The run's first 10 repositories got
  the keys 403. Their exports were all dropped (sh-sysdog). From 02:22, once the new gh-api was live, each
  repository exported. A Worker deploy mid-run didn't cut the backup Container. The run ends "failed", which holds
  the next for 3 h unless due-on-deploy (6a7616d2d) is deployed; that's the next Workers-only deploy, right after
  the run ends.

**Runbook: to pause or speed up the backup cron, change it only after a deploy's last upload, and allow a few
minutes for the change to take effect.** Every deploy that uploads gh-engine resets the cron to `17 * * * *`.
Running it every minute is safe: BackupDomain.run refuses while the Container runs, and records `startedAt` once one
starts.

**Container logs:** they're in the `containers` dataset (`"datasets":["containers"]`), filtered on
`$metadata.message` with `includes`; `needle` finds nothing there. The engine has logged since at least 23:03. gh-agent
and gh-job still log with `logs.enabled: false`, including containers started after it was set, so githostd's
stdout counts as published (runner-cloud's rule).

## 03:02: 549d5b5ae and the full backup

- **549d5b5ae**, Workers-only (due-on-deploy, 165, plat-retire's c5bfa5278), settled 03:02, end check ok, 28/28 pushes. The
  02:17 run had ended at 02:54 (exit 1), uploading the partial backup `githost.ai/backups/20261217T024837Z-aab42c5d8c8c`:
  67 repositories, 138 accounts, 12 failed (10 keys 403, githost/githost by the upgrade drop at 02:26:50,
  githost/plain-actions on `people 2 vs 3`), 2,837 MiB, `verified: true` in index.json, no `version` in backup.json.
- The full run started at 03:17 (`disk: 18.4 GiB free`). **No deploy while a run exports**, until plat-d1's
  export-columns is live: an upgrade with a pending migration drops every open snapshot (`*` triggers). export-columns'
  own deploy still drops older snapshots. After it, the rule relaxes to migrations that rebuild a table.
- try.githost.ai's engine refuses its backup ("no commit as its version tag"): it was deployed before GITHOST_COMMIT and
  then had a secret changed. The next try deploy fixes it.

## The folded image deploy after the full backup

- From main's tip, with Workers and every image built **from that same commit** (`--new-images
  engine,agent,agent-web,backup` plus runner if changed). **cover-flight's Workers and engine must come from the same
  main**: an old engine with the new Workers means a repository without a base never gets one (plat-pack). If the images
  can't be built from that commit, deploy from the commit before cover-flight's landing.
- Must contain plat-fetch's forks fix (dbfbfe062 made `/forks` 500 whenever there's a fork, live since 549d5b5ae) and
  prod-reach's auth fix da879de7a.
- **Rollback: Workers and images together to 549d5b5ae**, with run 523's images (engine src-4b703c26 @d35efba11ce7,
  runner src-3547b176 @213349ef7564, agent src-7e63f999 @4627dc0db07e, agent-web src-db75586a @ade3dcfaae15, backup
  src-435ec081 @761a258c570a): `--new-images engine,runner,agent,agent-web,backup` at 549d5b5ae. Never roll the Workers
  back alone past cover-flight.
- After it: plat-fetch's probe (warm, cold, waiting clone, fetch; roll back if worse than 0.7 s, 1.0 s or ~10 s first
  byte), and r23's `.pack` count and bytes for plat-md soon and ~1 h later (before: 1,926 / 4,424.9 MiB).
- Then Remote Control in two deploys as runner-cloud sends SHAs: store and flag (Workers-only, inert), then githostd's
  image. binding-upload goes alone after a successful full backup.

## R2 readings, gh-packs `packs/r<id>/` (r23 githost, r24 program)

| time  | repo | objects | MiB     | covers (MiB)  | idx-less |
|-------|------|---------|---------|---------------|----------|
| 23:48 | r23  | 2,739   | 8,220.6 | 16 (3,733.9)  | 0        |
| 23:48 | r24  | 373     | 5,366.8 | 30 (3,965.4)  | 22       |
| 00:00 | r24  | 191     | 2,694.5 | 12 (1,325.8)  | 1        |

Idx-less packs on r24 come from two sources. Failed receives (23:00–23:38) are collected through
receive-expire. API commits (commit_files) never get an `.idx`, since only the Container writes one; they stay
listed until a repack merges them, and a fill indexes them itself (plat-mainfix). r2sum's list paginates
through `result_info`; without that, it stops at 1,000.

## 2026-12-17 03:17–05:20: first full backup, an auth outage, and the fix deploy

*(sh-cfdeploy, written 05:20Z.)*

**Full backup.** The 03:17 run on 549d5b5ae exited at 04:21:20, with code 1 for its failures. Its record is
`githost-backups/githost.ai/backups/20261217T041159Z-549d5b5ae65f`: verified, 77 repositories, 131
accounts, githost/githost and githost/program in `done`. Two repositories failed: githost/plain-actions
(`people 2 vs 3`), and acceptance/live-ci-mxpb2c8x-other, whose manifest reached the Container without its
first ~20 KB (sh-sysdog). This meets lead's bar. It isn't the clean run binding-upload needs (platform-lead).
The deploy's backup check refuses it too, since it requires `failed == 0`.

**d7b01266f (04:23, images + Workers) locked everyone out, 04:31–04:38.** Its Account DO's `initContext`
read `SELECT …, placeholder` before `applyAspectMigrations`. `selectAccount` swallowed the "no such column"
error as never constructed, so every route answered 404: bad_credentials for every token, and a final
"refused" for auth's own queues. It never heals. c9r rolled gh-auth back to ffd34183 (74fe code) at 04:38. The
cause was found by selfhost-lead reading the code. The fix, migrate-first 34f1e66ff (plat-retire), runs
hasTable, then migrate, then select, and makes a schema error a loud 500. My first theory, Cloudflare's deferred
DO code updates, was wrong as the cause. They're real, though: since 2026-10-30 an active DO keeps its old code
for up to 300 s after a deploy (`code_update_strategy`, default deferred/300). That explains account 4's lease
refusals 04:41–04:42:55 after the rollback. Whether to deploy with `immediate` is platform-lead's call, on its
own proposal with costs measured (it cuts in-flight clones and pushes).

The end check caught it, but it retries for 10 minutes and never rolls back. **deploy-guard (4bf2b757c)** is
the answer: `pnpm selfhost` asks `GET /api/v3/user` with the deployer's token after each upload, then every
15 s for 6 minutes. Two failures in a row roll every uploaded Worker back, last first, to its version from
before the deploy, with `--durable-objects-code-update-mode immediate --bypass-deployment-checks`. Unverified:
whether rolling back gh-engine also returns its Container images. Compare the digests after the first real
rollback. It probes one account only, so a fault that hits only orgs, people or placeholders gets past it.

**Fetch outage, about 05:02–05:18.** aca's engine refused every followed fetch of githost/githost ("pack about
4.77 GB larger than … 2.6 GB") once r23's packs on disk passed the 40-part flight capacity. It measured
`pack_bytes(pack_dir)`, not the fetch. r23 grew because its scan reports were too big for a queue message.
/8 (45417dc87) removed the refusal, and report-r2 (a1e06d492) lets r23's scans swap. The refusal logs nothing
server-side, so nobody could count who it hit.

**main d89f05bf2 (05:08–05:18, images + Workers, the first deploy under deploy-guard).** Sign-in held through
the changeover, 53/53 pushes landed (28/28 and 44/44 earlier tonight), and the end check passed 2 s in. An
incremental fetch of githost/githost took 3.1 s. Images: engine src-fde9b507, agent src-d3428b8c, agent-web
src-aba615e9, backup src-2c9542dd. gh-auth has `CLAUDE_LOGIN_PERSON="2"` as a plain var, from
`--config <file>` vars. Under `--keep-live`, a var that isn't live falls back to the config's `vars`, and
from then on it's live and kept. That's where githost.ai's deploy config lives (CLAUDE_TOKEN_ACCOUNT the
same), not in the repo. c9r had first put CLAUDE_LOGIN_PERSON and CLAUDE_LOGIN_ACCOUNT as secrets on gh-auth and
deleted them; a secret and a var of one name would clash. `CLAUDE_LOGIN_ACCOUNT=4` waits in the config file
for login-1, which declares it. The cron was paused from 04:43 to 05:18:33 and is back on `17 * * * *`.
r23 at 05:19: 3,176 `.pack` (4,550.4 MiB), 5 covers (896.6 MiB).

## 06:00–07:55 (sh-cfdeploy, 2026-12-17)

**main 0a7f85ac4 (06:15–06:26).** Guard held, 53/53 pushes. Carried the no-role fix, /9, /12, scan-engine,
math-dollars, #69. The plan refused scan-engine's new queue until it existed. The fix was to create
gh-credential-leaked by hand, then land a probe (`tokenListsQueues`) so a token that can't list queues
says so instead of reading as "missing".

**The 06:37 backup (on 0a7f85ac4).** `backups/20261217T072017Z-0a7f85ac4e58`: 78 repositories done and 1
failed, 2879 MiB, 3022 s. It ended at 07:27:46, before the next engine upload, so it shows nothing about a
run surviving a deploy. The one failure was githost/scratch-size-bar (llvm, r112, made only to measure
clones): its export answered a 1.3 MB `commit_pushes?after=385000` page that isn't valid JSON (plat-d1's).
The index entry *was* written (`verified: true, failed: 1`). I first misread it, printing the index's
oldest entries. The exit 1 is by design (backup-scheduled.ts:116). Decisions: platform-lead and
selfhost-lead count it clean for binding-upload except scratch-size-bar. selfhost-lead: the backup check
becomes "N of M" with no exclude list (take the newest verified entry within 24 h whatever `failed`, say
the count, refuse only when there's none), and `download` the same. That's mine to build. Then githost.ai
deploys without `--no-backup-check`, which every deploy tonight used.

**r112's failed cold clone (06:53).** It wasn't the clone's build. A **repack** of r112 (12 packs into
4,087,514 objects, 554 s, count 462 s) was admitted alone at an estimated 8089 MiB against a 2457 MiB build
budget. The clone's build waited its 120 s and answered "busy", which git-service reported as "answered
whole after its negotiation". There was no OOM. Peak `current` was 5178 MiB of 6144, including page cache;
anon peaked at 893 MiB. So the 2 KiB/object estimate is far too high at this scale. Covers never started:
"A cover's flight is {… size: 1 to PART}" (fixed by /14). /15 weighs builds at 400 MiB + 256 B/object and
lets clones in beside a job.

**deploy-vars (08dff7af2).** Two changes to the vars loop under `--keep-live`. *shared-public*: a key's
public half that this Worker doesn't have live is taken from another Worker that has it live (login-1 made
gh-engine declare CLAUDE_PUBLIC_KEYS, which only gh-auth had). *config-wins*: a var in `--config` wins over
the live value, so the config is how you change or blank a var. The first land.ts said "landed" falsely,
because I switched branches in the clone a background land was using. Lesson: land only from a worktree of
its own.

**main e1b4df38f (07:25–07:31): idb-projects' privacy fix, Remote Control (#56 and login-1), scan-writes,
suspend-1, cover-renew, /14, #77.** All 8 Workers uploaded 07:26:53–07:30:55. My machine was cut during the
guard window, around 07:31–07:40: the engine upload orphaned running agent containers, which then went
silent. runner-cloud traced it to login-1's new required `boot` prop, which containers started earlier
lacked (sh-sysdog: 403 "No container calls this" from ContainerEgress, 07:30:03 until the silence alarm
ended them at 07:40). It was a one-off for that change: nothing was cut at 07:46. I ran the checks by hand
at 07:42–07:44: healthz, sign-in, a clone and push to selfhost-check, and the live vars (gh-engine and
gh-auth CLAUDE_LOGIN_ACCOUNT "4", gh-auth CLAUDE_LOGIN_PERSON "2", gh-engine CLAUDE_PUBLIC_KEYS equal to
gh-auth's, CLAUDE_LOGIN secret present). The first plan (951f865de) needed an engine image that run 719 never
built (cancelled, superseded), and tags.ts hashed the wrong clone (fixed: tagsp.ts reads the deploying
worktree).

**The owner's alternating sign-outs (c9r).** Every gh-* Worker was on one version at 100%, and every public
key var had the same hash everywhere, so the cause wasn't two versions or two keys. plat-retire's
keep-cookie-1 (web drops the cookie only on auth's bad-credentials refusal) is the fix. sh-sysdog's
session-log (one line per page check) goes in the next deploy.

**main 2ea46d955 (07:44:29–07:53:25): keep-cookie-1, index-once, forget-r2, /15, clone-cap.** The guard
held for 6 minutes. The end check passed. 36 of 37 pushes landed. The one failure, at 07:49:39, was a
receive into r105 opening `/data/r105/keys/<pack>`, a cache marker that a rewrite and forget had just
removed: a live-list-vs-forget race, sent to plat-pack and plat-git. The cron is back on `17 * * * *` and
stays on through deploys from now on (selfhost-lead).

**What the guard can't survive yet.** The deploy runs in an agent container, so anything that cuts the
container (as at 07:30) kills the guard in the window it exists for. Agreed (platform-lead and
selfhost-lead): a resumable guard, `--resume`, which reads each Worker's live and previous version back
from Cloudflare against the target SHA. No local record, because a container's home is saved only every
minute or so. gh-engine can't go last: the others bind its DO classes.

## Next

- Build `--resume` for deploy-guard, from Cloudflare's own deployment lists.
- The backup check's "N of M", and `download` the same. Then drop `--no-backup-check` for githost.ai.
- The next deploy: session-log and merged-cut, plus whatever is on main.
- plat-fetch's llvm re-run on r112: pull the repo and engine lines, the gate lines, and anon and peak memory.
- A code_update_strategy proposal for platform-lead.

## 2026-12-17, 10:26–11:20: deaf for 50 minutes, #108 from a branch, then the full deploy

- **Where I went deaf.** gh-repo/all Workers went out at e2c1d8eee at 10:26:46 (version d6806692), and the session
  stopped taking deliveries at 10:27, inside a foreground tool call that waited on the deploy. c9r restarted it at
  ~11:00. The guard against it, from now on: every deploy, guard and wait runs in the background (`nohup … &` to a log
  under my folder's `logs/`), and a foreground wait is at most a few minutes, so deliveries keep landing. sh-sysdog
  holds a second deploy key and takes an ask I haven't heard within 5 minutes.
- **c9r's 11:08:01 gh-repo deploy (e14f79eb), built from a `--plan` instance.json,** had the wrong seal public half:
  every repo call 401'd ("The seal's signature doesn't verify") until c9r rolled back to d6806692 at 11:09:46.
  `--keep-live` can't do that: it takes every Worker's plain vars, the key set's public halves included, from the live
  version and declares secrets by name without values. A plan's instance.json is never a deploy's source. (To do:
  refuse outright when a deploy's public key vars differ from live ones without `--rotate-key`.)
- **#108 (timeline 0005), 11:10–11:19, version 5cd76d608f1f:** live e2c1d8eee plus #108's two commits cherry-picked,
  branch proposal/sh-cfdeploy/rc108-on-live, `--keep-live --keep-images`. Not a7d83463d itself: its base was 41
  commits past live, including engine Rust that needs a new engine image. Guard held 6 minutes; all 8 Workers on one
  version. `stream: delivery failed` from lead's AccountDomain stopped at 11:13:03. Rollback floor unchanged: 0005
  rebuilds timeline_session with the same columns and a wider CHECK, which older code reads as before.
- **A script fault on the way:** with the token now able to list queues (`tokenListsQueues` true), `cf queues list`
  through the stand-in parsed as something not a list (`batch is not iterable`). Patched in the deploy branches to
  count queues from the live Workers whenever the stand-in runs. The real fix goes to main.
- **11:20 full deploy:** main 7a3de9161 + #108's commits + the patch (proposal/sh-cfdeploy/full-7a3de9161), new
  engine, runner, agent, agent-web, backup images. It restarts the backup Container, so the 11:17 run is cut. If this
  session is cut mid-deploy, run the same command with `--resume`.

### Urgent fixes from a branch (until `--ref/--only` lands)

1. **Workers:** worktree at what's live (`/api/instance` names it), cherry-pick the fix onto it, push it as
   `proposal/sh-cfdeploy/<name>-on-live`, and `pnpm selfhost --keep-live --keep-images` from that worktree, in the
   background. Every Worker gets rebuilt, but only the fix's Worker changes. The deploy record names the branch.
   Refuse if the branch's base is behind the newest destructive migration.
2. **Images (Container code: engine, runner, githostd/agent, backup):** same branch, then
   `gh api --hostname githost.ai -X POST repos/githost/githost/actions/workflows/images.yml/dispatches -f ref=<branch>`.
   That needs `actions:write`, which sh-cfdeploy has (grant v5). Tags are content hashes (`src-<hash>`), so main
   builds nothing new when the fix lands. Then deploy that branch with `--keep-images --new-images <key>`.
3. land.ts carries the same commits to main alongside, and main's next deploy supersedes the branch.

Never move HEAD in a worktree a deploy is running from. (11:25: I cherry-picked into full1 mid-deploy and reset
within seconds. The Workers were already built, so nothing went out wrong. Use a fresh worktree.)

### 11:33: 9255ae33e2d1 settled (main 7a3de9161 + #108, every Worker, every image)

Guard held for 6 minutes; 8 Workers on one version; both org Tenants on it. The new backup image restarted the
backup Container under the 11:17 run (it had logged only its disk line). (**Wrong, corrected at 12:25:** a deploy doesn't roll a
`durable-object`-scheduled Container, so a running backup keeps its image; the 11:17 run was likely never cut.)

**Decision (sh-cfdeploy, revised after port-backup-auth read the code): image deploys don't wait for a backup.**
A cut run costs only itself. `running` is read live from the Container, so nothing sticks. A failed or unseen run
on another commit than the deployed one is due at once, so the next cron tick starts a fresh run. Export snapshots
expire on their own (sh-sysdog checks for any left open). No forced run after a deploy. If we ever want the backup
within minutes rather than within the hour, `POST /api/admin/backup?force=1` is the step to add. The backstop if
cuts ever repeat is the deploy's own backup check (a verified backup ≤24 h old). selfhost-lead agreed: a run is busy
~50 of every 60 minutes, so waiting would hold nearly every backup-image deploy. **To learn once the deploy holds an
admin-scoped token:** after the next backup-image deploy, read `/api/admin/backup` to see whether Cloudflare restarts
the Container on the new image (`running` true, fresh `startedAt`) or only stops it.

### 12:12–12:25: c3cd3775f263 (main a477836c5 + #108 + the queue fix)

Every Worker, with new engine, runner, agent and backup images from images run 890 (4efead210; no image input changed
up to a477836c5, and the computed tags matched). agent-web stayed live: run 890's agent-web job, like 880's agent
job, died silently ~20 min into "Build and push" (runner-box: "nothing heard for 15 minutes"). Rerun, and images now
build on standard-4 (#115). First live run of the sealed guard (sign-in, whoami, read_file, ls-remote): held 6
minutes. The deploy record answered "not recorded" (no site-admin token yet), as designed.

- **Containers aren't rolled by a deploy** (runner-cloud): every Container class is `schedulingPolicy:
  "durable-object"`, which Cloudflare leaves out of rollouts. A running agent, job or backup keeps its image until
  its next `start()`. So the 11:33 deploy didn't cut the 11:17 backup by rolling it. A full backup finished at
  11:59:32 on 5cd76d608f1f, 80 of 81. Whether the 11:17 run was cut at all is open (sh-sysdog saw r23's export
  stop at 11:31).
- **Told on each deploy:** platform-lead, selfhost-lead, the owners of what it carries, and journey-walk (walks
  #393's journeys 1, 3, 5, 6), with a one-line commit message.
- **Never move HEAD in a worktree land.ts is running in.** land.ts switched drec back to its branch, and my next
  commits landed there. Use a fresh worktree for every branch and every deploy.

### 12:44: e95c8c4dc9f8, and the Cloudflare token cleanup

- **e95c8c4dc9f8** (main 194d8a804 + #108 + the queue fix): every Worker plus agent-web from run 890's rerun. Guard held.
- **Tokens:** CLOUDFLARE_TOKENS_TOKEN (GET and DELETE on the account's tokens; it can't mint) reaches sh-cfdeploy at
  its next start. **gh-packs-s3 and run-packs-s3 stay**: `pnpm selfhost` makes `${packsBucket}-s3` as gh-repo's and
  run-repo's R2_ACCESS_KEY_ID/SECRET (selfhost-system.ts ~970), and presign.ts signs imports' part PUTs and CI log
  ZIP downloads with them. "Never used" on Cloudflare's page doesn't count presigned use. To confirm, compare a
  presigned URL's `X-Amz-Credential` with the token ids. **githost-packs-s3 and githost-ci-images** are to be deleted
  once their policies and last use show no Worker carries them. **Don't land proposal/sh-cfdeploy/kept-guardwt's
  removal of apps/repo's R2_ACCESS_KEY_* declarations**: it was wrong.
- New Cloudflare tokens or keys come from agent-programs (the owner's login), never from the owner directly.

## 2026-12-17, 13:00–13:42: home-state-2 fixed, then main + #108 with every image

- **13:12, 9f906daae:** home-state-2 plus platform-lead's person-push fix, on live e95c8c4dc. Held. At 13:13 c9r's push to githost/owner-view confirmed persons can push again. My guard can't see a person-only fault. c9r's owner-view loop now pushes as a person about 3 minutes after every deploy and messages me and platform-lead if it fails, so I dropped my person-push guard branch.
- **Images on main lag while main moves.** images.yml's concurrency group is `images-<ref>-<key>`: one job running and one pending per key. A newer push replaces the pending one, so runs 945 and 952 lost their engine jobs, and the engine build takes 14–15 minutes. runner-box keeps the group as it is; the lever is a build cache. **For a deploy, dispatch images.yml on the deploy branch** (its own group): run 961 built all five in about 10 minutes.
- **A fresh worktree needs `pnpm install` before selfhost-system.ts:** without it, it dies at once on `@githost/lib`, with nothing uploaded.
- **13:42, 62d37cdd0:** main 22995fcb9 + #108 + the queue-count patch, every Worker plus the new engine, runner, agent, agent-web and backup images. Held. #108 still isn't on main, so it's cherry-picked again.

## 2026-12-17, 13:45–15:16: a `--ref` deploy that didn't stop, the 13:39 seal window, cs-1

- **Stopping a `--ref` deploy with `pkill` didn't stop it.** At 13:45 I started gh-repo + c8454438c with `--ref … --only repo`, then pkilled it at the floor step to wait for sh-sysdog's proof. The outer process died. The hand-over had already started the ref's own script as a child under another command line, and it deployed gh-repo 954d8e347 at 13:47:33. It held, but it overlapped sh-sysdog's gh-hooks proof. sh-branch's handover-signals now forwards SIGINT/TERM/HUP to the child's process group, and the child ends itself if its starter dies.
- **The seal 500s at 13:39 were the rollout window.** auth (new) minted `credential.opened` while readers were still on the old lib. Decided (plat-fetch, projects/platform/notebooks/seal-fields-in-a-rollout.md): **when auth mints a new seal field, auth goes live last, after every other Worker has changed over (minutes, not seconds).** Until the tool does it: deploy everything else at the commit, wait for the guard's changeover, then `--only auth` at the same commit. **The way back reverses it: roll auth back first, then the rest.** Before deploying, check `git diff <live> <new> -- packages/lib/src/claims.ts` and auth's credential code.
- **15:16, ecc4981b5 (cs-1), all 8 Workers, live images kept.** Held. keys-run's org codespaces 404s from 15:09 to 15:13 came from Workers still on the old code, mid-changeover.
- **I was idle from 14:00 to 15:05 while keys-store's SHA waited**: deliveries reached me late. When a priority SHA is due, keep a watch on main, not only on messages.

## Caution, 2026-12-17 (until plat-pack's probe says otherwise): a gh-engine deploy may corrupt in-flight Container egress

Both damaged-body cases fall inside a gh-engine deploy: the backup Container's R2 upload at 07:27:20 (e1b4df38f, whose run began before its 07:29:57 upload) and sh-sysdog's three downloads at 15:09–15:11 (cs-1, 15:06–15:16). The damage is one ~4 KiB chunk arriving ahead of the ten before it. Until it's known: **prefer deploys when the backup isn't running** (check the newest backup's time and the schedule first), and announce to sh-sysdog five minutes before a deploy so its soak can span it. plat-pack is testing a `probe-…` Worker with a Container, redeployed every minute, as the repro for Cloudflare.

## Correction to the caution above (evening, 2026-12-17)

The egress hunt is over. In sh-sysdog's paired run, 0 of 15,536 plain downloads were damaged, against 11 of 2,638 through the key door. The probes, about 15k fetches across redeploys, found none. So the damage follows the key door, not gh-engine deploys. The caution above no longer applies.

## cs-2 deploy, 2026-12-17 evening: the account's plan, then a container outage

- **17:54, cs-2 fails:** main 6cdc83225 with run 1012's images died at `containers registries credentials generate` with a 401. The account was on the Workers free plan: githost.ai answered 503 "Durable Objects free tier" from 17:56 to 18:22, until the owner moved it to Paid. The failure came before any upload (0 `cf deploy` steps in the log), so nothing was half-set.
- **18:37, cs-2 again:** held at 18:47, with 8 Workers wholly on 6cdc83225e06. gh-engine's upload took about a minute, because every image tag at 6cdc83225 equals 29f951fd7's: cs-2 changed no image's inputs. Always check that with `node scripts/selfhost/images.ts tag <Dockerfile>` against the live tags. If they all match, `--new-images` is moot and a Workers-only rollback is clean.
- **18:48–18:50+, every push rejected:** `EngineDomain: the container couldn't start (The container has not been started)`. At about 18:52 the Containers API answered "Account is not authorized" to our token. I believe this was the plan change settling, not cs-2. A push worked at 19:20:57 on the same version. The owner-view loop's person push and shoot failed in that window too.
- **Lesson:** after an account or plan change, check that a push works before deploying, so the deploy isn't blamed for the platform's state.
- **Watching with setsid:** `setsid cmd &` forks, so `$!` isn't the deploy's pid. Find it with `ps`, or watch the log for "Done".
