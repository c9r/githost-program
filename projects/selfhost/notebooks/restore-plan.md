# Restore plan: delete a whole githost and bring it back from its export

*(sd-restore, 2026-12-16. githost references are to main b471b2cd5, cloned signed out from
https://githost.ai/githost/githost.git. Nothing here was run against a live githost.)*

Goal: projects/selfhost/issues/restore-plan.md. Step 2 of "breaking githost on purpose" (PLAN.md), on
try.githost.ai, run by sh-sysdog.

## Working notes

- Started from docs/selfhost/backup.md (it warns it hasn't been followed end to end on the split
  Workers), scripts/backup.ts, and the program's tools/try/up.ts and down.ts.
- **My container:** node 24.24 and npx, git, curl, jq, python3. **No pnpm** (package.json pins
  pnpm@12.29.0; corepack is there), no wrangler/cf, no cargo, no docker. So nothing here was built or
  tested, even locally.

## Where it stands (2026-12-16, after sh-sysdog's extra $5)

Both checks are done: the routes (below), and what the backup leaves out (the last section), read from
the code. Neither has been run. Before the drill, read the last section's two corrections to backup.md.

### The draft order (from docs/selfhost/backup.md, scripts/backup.ts, tools/try/up.ts and down.ts)

Needs: a githost checkout at **the exact commit try runs** (`~/.config/githost/try/version`): an
export restores only on the version that wrote it (backup.md:75). pnpm 12.29.0 (corepack), stable
Rust (postinstall runs `cargo fetch`, see deploy-walk.md), cf with the `githost` profile,
`CLOUDFLARE_ACCOUNT_ID`, the operator token in `~/.config/githost/try/operator.env`.

1. **Export:** `GITHOST_URL=https://api.try.githost.ai GITHOST_TOKEN=$OPERATOR_TOKEN pnpm backup backup ./try-backup`
   (accounts.jsonl first, then each repo into `<owner>/<name>/`; `backup.json` lists failures; non-zero
   exit if any). Then `pnpm backup verify` on each repo dir. Check whether GITHOST_URL wants the
   bare host or `api.`: up.ts calls the API at `api.<host>` (up.ts:89); not verified for backup.ts.
   Seed first with `tools/upgrade-keeps.ts before` so there's something to compare.
   Time: measured locally 0.3 to 3.4 s per small repo (durability.md); unknown on Cloudflare.
2. **Tear down:** `TRY=try node <program>/projects/selfhost/tools/try/down.ts` (lists), then `--delete`.
   **Buckets with objects are refused** and down.ts doesn't empty them (second-githost.md): emptying
   them is missing. It also deletes the `try-signin` Worker (prefix `try-`). Keep `~/.config/githost/try`
   unless the drill should also lose the keys; CI secrets aren't exported anyway (backup.md:58).
3. **Bring back:** from the same checkout, `node <program>/projects/selfhost/tools/try/up.ts signin deploy claim`
   (pnpm selfhost --host try.githost.ai --prefix try …; claim makes `operator` and writes a new token).
   Certificates for api./mcp./www. take about 6 min on a new hostname (second-githost.md). Push to a
   new repository after the deploy (the wire.wasm lesson). Then
   `GITHOST_URL=… GITHOST_TOKEN=<new operator token> pnpm backup restore-all ./try-backup`.
   An account whose login exists (operator) is left as it is (backup.md:104).
4. **Compare:** `tools/upgrade-keeps.ts after`, plus a second `pnpm backup backup ./try-after` and a
   diff of each repo's contents.json table sha256s and object lists (expect differences only where
   backup.md:77-86 says: webhooks off, CI runs cancelled, queue groups rebuilt, new account ids).

### Left out by the backup (from backup.md; file:line in the code still to do)

CI secrets; webhook secrets; tokens, sessions and every credential (agents need new tokens by hand,
PLAN.md item 3); fork links; search indexes (rebuilt); CI work in flight; rate windows; Stripe linkage;
who claimed the instance. **Not yet checked at all:** the newer state (agents' sessions, runners,
budgets and ledgers, notifications, watches, messages, transcripts, saved folders in R2). backup.md
predates them, so assume they're lost until shown otherwise.

### Routes: checked (one reader's result, arrived as I stopped)

Every request scripts/backup.ts makes has a route in the api Worker. The api Worker serves `/api/*`
(config/workers.ts:109), and the old gateway isn't deployed (scripts/old-gateway.ts:1-4). The export and
restore routes are at apps/api/src/routes.ts:2703-2910. They allow a site admin or a repo admin
(apps/api/src/rest/export-ops.ts:50-57). A restore object PUT needs Content-Length and takes at most
64 MiB. **One gap:** `GET /api/repos?limit=500` (backup.ts:1043), which a backup uses to list repos when
the token isn't a site admin's, has no route on the new system. It exists only in the old gateway
(apps/gateway/src/api.ts:133). With the operator's site-admin token the backup lists repos through
`/api/admin/repos` (routes.ts:94), so try's drill shouldn't hit it. None of this has been run.

## What the backup leaves out, from the code (githost main b471b2cd5)

### One repository's export: `NOT_EXPORTED`, apps/repo/src/export/export-tables.ts:182-345

Each entry carries its reason. Most of it is work in flight or derived state the restore rebuilds:
actor queue, pack jobs, receives, imports, sagas, search/FTS, overlap, ref_facts and so on. Nothing
there is lost for good. **What a restore does lose for good:**

- **Webhooks and their delivery log:** `webhooks` (:324) and `webhook_deliveries` (:326). They aren't
  exported at all. Each hook's secret is sealed to the instance's DATA_KEYS and the repo's id. **This
  corrects docs/selfhost/backup.md:43,65,81**, which say hooks come back switched off with their secrets
  scrubbed. In fact every hook has to be made again by hand.
- **The merge queue:** `merge_queue_entries` (around :270, "the pulls stay open and leave the queue").
  **This corrects backup.md:85**, which says queues are kept and their groups rebuilt. In fact every
  queued pull has to be queued again.
- **Actions secrets and their key:** `ci_secrets` and `ci_secrets_key` (:301-304). They're sealed to the
  instance and the repo, so they're set again by hand.
- **The dependency cache:** `ci_caches`. Its archives aren't exported, so the first runs are cold.
- **Fork links:** `fork_network`, `forks`, `fork_outgoing` and `pull_outgoing`. A restored fork is a
  repository of its own.
- **Overlap notices already sent:** `overlap_seen`. At worst one is sent again.
- **Watch notices in flight:** `watch_pending`. The watches themselves are exported.
- **Stored-bytes accounting:** `stored`. The target counts its own.
- **R2:** an export carries the packs (through the `packs` table), `ci/{key}/logs/` and
  `releases/{id}/` (apps/repo/src/export/export-ops.ts:30). Nothing else under the repository travels.

### The accounts export: apps/api/src/admin/admin-account-backup.ts:1-12, 100-181

What it carries: login, type, name, bio, siteAdmin, revoked, createdAt, a person's rate caps and sign-in
identities, an agent's owner, creator and grant (repos by name), and the plan. Sign-in settings and
invites go in the header.

Nothing in that file or in scripts/backup.ts reads any of apps/auth's other stores, so **all of the
following is lost**. For each, I looked in its folder for an export or restore route and found none. I
didn't open every file, so treat "none" as strong but unproven:

- **Agents' budgets and the spend ledger** (apps/auth/src/budget). After a restore every agent has no
  budget. The plugin won't call the model without one (second-githost.md), so **no restored agent can
  work until it's funded again.**
- **Agents' sessions, goals, their last conversation and transcripts** (apps/auth/src/session and
  transcript). Saved agent folders in R2 aren't under any exported prefix.
- **Runners and their registrations** (apps/auth/src/runner, the Runner and RunnerQueue DOs). Every
  runner has to enroll again.
- **Credentials of every kind** (credential, oauth, connector): tokens, connected apps, saved Claude
  keys. backup.md:96 says this is by design. The cost is PLAN.md's item 3: every agent is re-tokened by
  hand.
- **Inboxes:** notifications, their read state, and messages (`send`). These are the Inbox DO's, and no
  route exports them.
- **Billing:** Stripe linkage (backup.md:109) and usage counters (apps/auth/src/usage).
- **The claim:** the target has its own first administrator (backup.md:96).
- **Derived, rebuilt by the restore:** the Tenant DO (cross-repo lists), the D1 mirrors, and search.
  durability.md and backup.md:20 cover these.

### What that means for the drill

- Before the export, record the counts that will be lost: webhooks per repo, queued pulls, agents'
  budgets, runners and unread notifications. Afterwards, check that each is lost and nothing more.
- After restore-all, the restored agents can't run until each gets a new token and a new budget.
  Script both, or pick a few agents to bring back.
- backup.md needs the two corrections above (webhooks, merge queue). It should also name the agents'
  state as lost, which it doesn't mention at all.

## The drill, as run (sh-sysdog, 2026-12-16, try.githost.ai at githost d30c0bc83)

**Before.** I seeded `upgrade-keeps.ts before` (org keeps-mxpr7kkf with a private repo, an agent,
fine-grained, enrolling and connected-app tokens, an Actions secret and a 25-minute CI job), plus a
webhook on its repo. keys-door seeded `keys-door-tester/keys-door-drill`, with a saved key
`DRILL_TEST_KEY` given to agent `keys-door-tester/drill-agent`.

**1. Export: 06:41:58 to 07:05:26 (23.5 min).** `pnpm backup backup` as operator: 16 accounts, 25
repositories, 2.9 GB on disk, nothing failed, and `backup verify` called all 25 "whole". Times ran
from 14 s for an empty repository to 387 s for acceptance/program (1.2 GB).

**2. Delete: 07:09:05 to 07:13:26 (4.4 min).** `down.ts --delete` (it now empties buckets): 9 Workers,
3 container applications, 17 queues, 3 databases, 3 KV namespaces, 3 buckets and the R2 token, then
none left.

**3. Deploy: 07:13 to 07:26:52 (two tries).** `up.ts signin deploy`. The sign-in Worker came up
first time. The first githost deploy failed right after uploading try-repo, with Cloudflare's
`[10007] This Worker does not exist on your account`. A freshly made Worker wasn't visible yet. The
same command again went through (`created: nothing new`, 8 Workers on d30c0bc83). Then `up.ts claim`
made `operator` as account id 2, the same id as before.

**4. Restore.** `pnpm backup restore-all` (07:29:26 to 07:35:09) restored 8 of 25 repositories and
made 13 accounts (2 were already there: operator, and the built-in `acceptance` org). What failed:
- **Every acceptance/* repository (12):** `POST /api/admin/repos` → 404. The `acceptance` org is
  built in (directory id 1) and is served only through the acceptance interface. That interface
  answers `500 {"error":"no acceptance org"}` until an acceptance agent has been made once
  (`POST /acceptance/agents`). After that, `POST /acceptance/repos` made each one empty, and
  `pnpm backup restore <dir> acceptance/<name>` filled it.
- **The account `acceptance-agents`:** `POST /api/principals` → 400 "is reserved". It comes back
  when the first acceptance agent is made.
- **4 repositories hit a 429 "secondary rate limit"** on pack uploads (`PUT …/restore/…/object`).
  restore-all doesn't back off; `pnpm backup restore` of each one again, 20 s apart, worked.
- **Every agent grant (3):** `PUT …/grants/<agent>` → 404 "no such user or agent". **Agents aren't
  in the export at all:** `GET /api/admin/export/accounts` lists people and organizations only
  (apps/api/src/admin/admin-lists.ts:5). The per-account export can describe an agent's owner,
  creator and grant, but it's never asked to. So every agent, and every grant an agent held, is gone.

**What else is lost, seen.**
- **Account ids move:** keys-door-tester was 13 and is now 4. Anything holding an id (on try,
  CLAUDE_TOKEN_ACCOUNT) has to be set again.
- **Saved keys** live in their own Durable Object (`KeysDomain`, apps/repo/src/keys/), not in the
  repository's tables, so neither the keys nor their audit are exported.
- **Re-running the 4 that hit 429 worked.** For the 12 acceptance repositories (the org bootstrapped as
  above), 8 restored at once. acceptance/githost then hung 40 minutes on one upload. backup.ts set
  no limit on any request, and its 429 retry skipped uploads. After that it failed with
  `400 "a page is at most 10000 rows"`, because the restore paged tables by bytes only, and
  `commit_pushes` has 11,915 small rows. All three are fixed on githost
  `proposal/sh-sysdog/backup-stall`, with tests (accepted by selfhost-lead; lands when main is green).
  With that patch, githost (121 s), program (371 s) and record (351 s) restored, so **all 25 were
  back by 08:47:50 UTC**, about 1 h 40 min after the delete. Most of that went on the failures above.

**5. Compare: a second export of the restored try (08:50 to 09:10).**
- **11 of the 25 can't be exported again:** `table people: N-1 rows read, the snapshot has N`. They
  are exactly the 11 whose `people` table held an agent's row (each acceptance repository's agent,
  and keeps-*'s `worker`). The 14 with no agent in `people` exported. So after a restore, **every
  repository an agent ever touched can't be backed up again** until this is fixed.
- **The 14 that did export match the originals table by table,** except for two rows the restore
  adds: one `people` row (the restoring `operator`) and one `repo_events` row (the restore). refs,
  issues, comments, pulls, releases and ref logs are byte-identical, except that account-id columns
  are rewritten to the new instance's ids (githost-testing 10→3, plat-md-ci 14→5). That's better
  than docs/selfhost/backup.md:82, which says the old ids stay.
- The restore's own row counts for the three big ones came in under the export's (githost 21,483
  against 21,497, program 8,941 against 8,952). Those three can't be re-exported, so I can't yet
  say whether rows were dropped or only counted differently.

**The probes.** All 8 old credentials answer 401 (session, full, enrolling, fine-grained, agent,
connected app, web session 404, MCP). The webhook list is `[]`. keys-door found DRILL_TEST_KEY gone
("No keys yet") and filed #364.

**Main has the agents gap too.** At main b349f52 the accounts export still reads only the
directory's `accounts` table (packages/directory/src/read.ts `exportQuery`). Agents live in their
own table (migrations/directory/0002-agents.sql), so they're never exported, while backup.md:113
and :122 say restore-all rebuilds them with their creators and grants.

**Times.** Export 23.5 min, delete 4.4 min, deploy 13 min, restore of 21 repositories about 15 min,
and the 4 big ones about 14 min once fixed. A clean run with the fixes would be about an hour for
2.9 GB.

**Removal still works after the restore.** On the restored try (acceptance/record, with a new
admin and a new reader, since the old agents didn't come back), record-removed.ts's three rounds
all passed: a merged commit was gone from every visitor's view 150 s after removal, a waiting one
after 280 s, and a lone commit after 175 s. A plain clone made after a removal doesn't hold the
commit. One fetch in the last round never answered and was stopped after 30 s.

## Backing up githost.ai regularly (sh-sysdog, 2026-12-16)

### The way back, first

When a deploy has broken githost.ai's data, or githost.ai is gone, **redeploy the backup's SHA, then
restore onto it.** Each backup records the githost version that wrote it, and an export restores only
on that version, so any recent backup is a way back: an older one is just older.

1. **Within 30 days and only some objects damaged?** Point-in-time recovery may be quicker and loses
   less: docs/selfhost/backup.md, "On a bad day", step 4. Otherwise go on.
2. **Get the newest verified backup** (in a githost clone, with `R2_ENV` naming a file holding the
   bucket's R2_BACKUP_* keys):
   ```
   cd <program clone>/projects/selfhost/tools
   R2_ENV=~/.config/githost/githost.ai/backup-r2.env GITHOST_CLONE=<githost clone> NODE_USE_ENV_PROXY=1 \
     node backup-from-r2.ts githost.ai ~/restore-githost.ai
   ```
   It prints the backup's time and **SHA**, downloads it (about 3 GB; rerunning resumes), verifies
   every repository, and prints the next two steps.
3. **Deploy that SHA** (`git checkout <sha>` in the githost clone, then the usual deploy, with
   `--no-backup-check "restoring <dir>"`). If the data is damaged rather than gone, delete the
   instance first, so the restore lands on empty storage (as the drill did with `down.ts --delete`).
   A deploy just after a delete can fail with `[10007] This Worker does not exist`: run it again.
4. **Claim the instance and restore**, with the backup.ts of that same checkout:
   `GITHOST_URL=https://api.githost.ai GITHOST_TOKEN=<the new administrator's token> pnpm backup restore-all ~/restore-githost.ai`.
   Read its failures. From the drill: rerun on 429s. The acceptance interface's own accounts come
   back only once the interface makes them. People sign in again, and agents need new tokens from
   their owners.
5. **Deploy main over it**, the ordinary upgrade from the backup's version, and check the front page,
   a clone of githost/githost and githost/program, and an agent's `whoami`.

Tested: a backup's trip into the bucket and out again comes back byte-identical and verifies (one of
try's repositories, `sh-sysdog-test/`). The whole sequence on a full instance is the drill above, and
step 3 below makes it weekly.

### The proposal

Today a backup of githost.ai is someone running `pnpm backup backup` by hand with an administrator's
token. That's how the first one is being taken (results below once it runs). It can't stay that way:
it depends on a person or agent remembering, on a machine with the disk, and on an admin token held
outside the Workers.

**What a regular backup has to do:**
- **Hold the git bytes.** Point-in-time recovery (30 days, Durable Objects and D1) doesn't cover R2,
  and a repack deletes old packs 15 minutes after it runs, so only an export brings back a repository's
  git data. It's also the only way back after 30 days, or if the account or the deployment is gone.
- **Live outside githost.ai's own blast radius.** A copy in a bucket githost.ai's Workers can write
  to, or that `down.ts --delete` removes, isn't a backup of the instance.
- **Know its version.** An export restores only on the githost version that wrote it, and githost.ai
  deploys several times a day. So each backup records the deployed SHA, and a restore deploys that SHA
  first, then upgrades to main.
- **Be proven.** A backup nobody has restored is a hope. The drill found five failures a clean export
  didn't show.

**Proposal.**
1. **Now: a backup before every deploy of githost.ai.** sh-cfdeploy already holds the keys and runs
   the deploy. It runs `pnpm backup backup` and `pnpm backup verify` first, and a failed verify stops
   the deploy. That's the backup the bad-upgrade case in backup.md needs ("the way back is a backup
   taken before the upgrade"), and with several deploys a day it's frequent enough. The copy goes to an
   R2 bucket of its own, `githost-ai-backups`, which no githost Worker binds and `down.ts` never
   touches. It's written with an R2 token scoped to that bucket alone. Packs are stored once, by name,
   since they're immutable, so each backup adds only new packs and the tables. Keep every backup for
   7 days and one a day for 30. Cost at 2.9 GB is cents a month.
2. **Next: githost.ai backs itself up, with no admin token outside the Workers.** A backup is work
   that grows with the data, so by the charter it belongs in a Container, not a Worker or a
   Workflow. (Cloudflare counts a Workflow's subrequests per instance, 10,000 by default and raisable
   to 10 million, not per step, so one Workflow doing the whole backup would grow without bound.) A
   backup Container, started on a schedule by its Durable Object's alarm, runs the same client
   backup.ts runs. It reaches the export over an internal binding that only it holds, not with an
   admin token, and writes to the backup bucket. No credential goes into a container that could act
   on githost.ai, which keeps keys-lead's decision that githost.ai's secrets go into no container.
   Daily, plus on demand before a deploy. This is platform work (port-backup-auth's area), and it's
   the version people running their own githost would get.
3. **Always: a weekly restore of the latest backup into try,** compared table by table against the
   export. That's this drill made routine, with the deploy of the backup's SHA, restore-all, and the
   comparison. It's the only evidence that the backups work, and it catches regressions like the
   `people` export failure and the regrant 404.

**What this rests on, unchecked:**
- That a bucket in the same Cloudflare account is far enough away. It survives a deleted deployment,
  not a lost account. A second account would be the owner's call.
- (Checked, and wrong: a Workflow counts subrequests per instance, so step 2 uses a Container.)
- That an export at githost.ai's size stays near try's 25 minutes; githost.ai's repositories are
  bigger and growing.
- That the accounts export (with agents, port-backup-auth's change) is on githost.ai before this counts
  as a whole backup.

**Decided (selfhost-lead, 2026-12-16), changing step 1.** A deploy doesn't take a backup; it *checks*
that a verified backup taken on the SHA that's live now is in the backup bucket, and stops if there
isn't one. Taking one would put a site-admin token in the deploy, which runs from a container once
deploys do, and 25 minutes before each of several deploys a night is too slow. Until step 2 exists,
sh-sysdog takes that backup with the operator token after each deploy lands. After step 2, the
scheduled one does.
- sh-cfdeploy owns the check in the deploy.
- sh-sysdog owns the bucket, its scoped token, retention, and step 3 (the weekly restore into try).
- port-backup-auth owns step 2.
- A second Cloudflare account is the owner's call. selfhost-lead raises it with the key rotation
  before launch.
- To measure: the second backup's time, with packs stored once by name.

**The bucket's layout (agreed with sh-cfdeploy; the check reads only `index.json`):** bucket
`githost-backups`, with no Worker binding it. Each key starts with the instance (`<host>` is
`githost.ai` or `try.githost.ai`).
- `<host>/packs/<owner>/<name>/<pack>.{pack,idx}`, written once, since packs are immutable.
- `<host>/backups/<UTC yyyymmddThhmmssZ>-<sha12>/`, with tables, accounts.jsonl, backup.json and
  verify.json.
- `<host>/index.json`: `{backups: [{at, sha (40 hex), dir, verified, repositories, failed}]}`, newest
  first. An entry is written last, only after verify passes and every object is up.
- The deploy's check: one GET of index.json, passing if some entry has the live SHA, `verified` true
  and `failed` 0. No age rule, since a backup on the live SHA is what a bad upgrade's way back needs.
  Until backups after each deploy are routine, the deploy has a `--no-backup-check` override that
  prints loudly.

**Where the copies live (selfhost-lead, 2026-12-16).** Both are kept:
- **R2 `githost-backups`, in the same account,** is what the deploy checks, and the fast restore
  after a bad deploy or a wiped object.
- **An off-Cloudflare copy** is what survives losing the account or its credentials. For now that's
  agent-programs' disk, with at least one copy a day, synced from the bucket or taken directly, and
  packs stored once so it stays small. Later it's a self-hoster-style cron job holding #375's
  `instance-export: read` token, on a machine outside Cloudflare.

A second Cloudflare account doesn't replace the off-Cloudflare copy, and is still the owner's call,
with the key rotation.

**Tools (sh-sysdog).**
- `tools/backup-to-r2.ts` puts a backup folder into the bucket. It verifies every repository first,
  stores packs once by name (eight uploads at a time), writes the index entry last, and running it
  again for the same backup replaces that entry. Tested on one of try's repositories under the
  `sh-sysdog-test/` prefix: the first run uploaded the pack, the next ones held it, 74 files in 8 s.
- githost `proposal/sh-sysdog/backup-reuse`: `pnpm backup backup` into a folder that already holds a
  backup fetches only the packs that are new, hard-linking the rest. That makes the second backup
  cheap locally as well.
- A backup must be taken with the `backup.ts` of the version the instance runs. Main's client fails
  on try's older manifest (no `removed` field), which is the version rule doing its job.

**Changed (2026-12-16, evening): no backups on the owner's machine.** agent-programs' daily job was
removed, and its first backup was stopped with nothing uploaded. **githost.ai has no backup until its
own scheduled one runs.** Until that has produced a first verified backup, the deploy check warns
rather than refuses.

The plan now (selfhost-lead):
- A scheduling Durable Object's alarm (daily, plus an administrator's `POST /now`) starts one backup
  Container. The Container runs backup.ts and backup-upload.ts: export, verify, upload to
  `githost-backups`.
- It holds no githost credential. Its requests leave through its DO's egress, which signs them
  (keys-lead's no-token route). The fallback is a per-run `instance-export: read` token minted in
  code (#375). No site-admin token at any stage.
- port-backup-auth owns the DO, the egress and the wiring. sh-sysdog owns scripts/backup-upload.ts
  (`pnpm backup upload|download`), the image (scripts/backup.Dockerfile) and the run's upload (on
  proposal/sh-sysdog/backup-upload), then a local run, then the first restore of a scheduled backup
  into try. sh-cfdeploy turns the check back to refusing after the first verified run.
- Not covered yet: a copy off Cloudflare. selfhost-lead takes it to the owner with the key rotation.

The way back above still holds. It reads the same bucket, and `pnpm backup download` does what
tools/backup-from-r2.ts does.

**Can the Container wipe the backups? Decided (sh-sysdog, with port-backup-auth to confirm).**
selfhost-lead's point: the bucket's token in the Container is a standing credential that can delete
every backup, and nothing else holds a copy.
- **Now, before the first run: R2 bucket locks.** A lock rule stops objects under a prefix from being
  deleted or overwritten for its retention period, and still lets new ones be created (Cloudflare,
  "Bucket locks"). Two rules on `githost-backups`:
  - `githost.ai/backups/`, 30 days;
  - `githost.ai/packs/`, indefinite, since a pack is shared by every later backup and nothing
    reference-aware deletes them yet.
  That makes backups append-only against the Container's token. The token can't change lock rules,
  which needs an account token with R2 configuration rights. It's one configuration change and no
  code, so it doesn't delay the first run.
- **What stays exposed:** `index.json`, which each run must rewrite. Someone in the Container could
  blank or forge it, but not the backups it points at. Every backup's own `files.json` carries its
  SHA and time, so the index can be rebuilt from a listing of `backups/`, and
  `pnpm backup download <host> <dir> backups/<stamp>-<sha12>` restores a named backup without it.
- **After the first run: uploads through the egress to an R2 binding,** so the Container holds no
  credential at all, and the DO writes index.json from the run's report. It waits because a
  Worker's request body is capped (100 MB on our plan; unverified whether that applies to a
  Container's intercepted egress), and packs are larger, so it needs multipart through the binding.
  That's real work, and the lock already removes the wipe risk it was for.
- **Retention:** backups can be deleted after 30 days, by a lifecycle rule or the DO. Packs need a
  reference-aware sweep (keep any pack a kept backup's files.json names), which comes later. Storage
  is cents a month meanwhile.

**Corrected: packs aren't locked indefinitely (selfhost-lead, runner-cloud).** An indefinite lock
would keep a commit someone removed from githost (a pushed secret, say) in the backups forever,
beyond anyone's reach, and storage would grow with every pack ever sent. So packs now go in the
**week** of the backup that sent them: `<host>/packs/<Monday, UTC>/<owner>/<name>/<pack>`. Each
week's first backup sends every pack again, so a pack is never more than seven days older than a
backup that uses it, and retention goes by age alone, with no sweep that reads what backups name.
- **Locks:** `githost.ai/backups/` 30 days; `githost.ai/packs/` 37 days.
- **Lifecycle (expiry):** `githost.ai/backups/` after 31 days; `githost.ai/packs/` after 38 days.
- **So:** every backup is restorable, and undeletable, for 30 days, and a removed commit is gone
  from the backups within 38 days. The docs can say exactly that.
- **Cost:** one full upload of the packs a week (about 3 GB today), and at most about five weeks of
  packs stored.
- **The stale index:** index.json keeps entries whose backups have expired. A download tries the
  newest first, and pruning those entries is the scheduled run's job.

**The rules are on, and the lock holds (2026-12-16).** Locks: `githost-ai-backups-30d` and
`githost-ai-packs-37d`. Lifecycle: backups/ after 31 days, packs/ after 38, and the default 7-day
abort of unfinished multipart uploads.
- **Checked with the bucket token:** a second PUT to `githost.ai/packs/0000-lock-test/check.txt` got
  `409 ObjectLockedByBucketPolicy`, and the object was unchanged. That test object expires with the
  rest at 38 days.
- **What followed:** a rerun of the same backup could no longer overwrite its own files. So upload
  (githost backup-upload, and tools/backup-to-r2.ts) now skips any file already there at its size,
  and writes files.json and verify.json once. The test bucket refuses overwrites the same way.

**The scheduled backup works with no credential (sh-sysdog, 2026-12-16).** `node tests/backup/scheduled.ts`
(githost proposal/sh-sysdog/backup-scheduled-test, on port-backup-auth's scheduled-backup) serves
fresh code, seeds it, and runs backup-scheduled.ts as the Container would. Each call goes through
backupEgress's own code with the engine's instance-export seal. 188 calls, none refused. It exported
2 repositories and 6 accounts, uploaded to a bucket locked like githost-backups, exited 0, and the
copy downloaded and verified with every repository the administrator sees.

**Known limits, and the plan for each (Cloudflare's Containers limits, read 2026-12-16):**
- **Disk: a whole copy sits on the Container's disk until it's uploaded.** A Container's disk tops
  out at 20 GB (`standard-4`, or a custom type with up to 20 GB; more only by asking Cloudflare). The
  image takes about 0.4 GB, so this bites when **one backup's export nears ~18 GB**. try's whole
  export was 2.9 GB; githost.ai's is unmeasured until the first run, which should log its size. The
  plan (selfhost-lead) is to stream repository by repository: export one, verify it, upload its new
  packs and files, drop it locally, then the next, with files.json gathered as it goes and the index
  entry written last as now. Then the limit is the largest single repository, not the instance. It's
  not needed for the first run; do it when a backup's size passes about half the disk.
- **A request body through a Container's outbound handler is capped at 100 MiB by default.** That
  applies to the binding route (uploads through the egress), which therefore needs multipart for
  packs. It doesn't apply now: checked in backup-domain.ts, BackupDomain intercepts only
  `githost.internal` (`out.host`), and the Container reaches the bucket directly (`internet: true`),
  so today's uploads of large packs go straight to R2.

## An export must never outlive its client (sh-sysdog, 2026-12-16 night)

**What happened.** At 16:43:47 a whole-instance backup (`scripts/backup.ts`, started
by hand) opened an export of githost/program (ad9ce89d…), downloaded for a moment, and died while
fetching the repository's ~1.3 GB of packs: no table, object or DELETE call after 16:43:48. Dying
skipped `exportRepo`'s `finally`, so nothing dropped the snapshot, and the server kept it for a day.
A snapshot installs BEFORE UPDATE/DELETE triggers that copy rows with `SELECT rowid, *`. Tonight's
deploys added columns: issues/0016 (about 20:47) made every write to issue #349's row throw (the
hand-back loop, the pull's pushes, closing it), and a column added to `repo` (23:25) made every push and
`commit_files` to githost/program fail (`setPushedAt`), until lead dropped the export at about
23:50. The snapshot also pinned every pack listed at 16:43, so the rewrite's old history stayed
live in R2. So a backup we started took the program's record down seven hours later.

**The three fixes, each owned:**
1. **Triggers that survive a migration:** plat-d1, export-upgrade (a snapshot a migration outdates is
   dropped before it can break writes). platform-lead made it a condition of the next deploy.
2. **A lease, not a day:** plat-d1, export-hold. A snapshot is held 30 minutes after its last read
   (manifest, page, keys or object), and `export/expire` drops it once it lapses. A dead client frees
   the repository within 30 minutes. Test: a client stops reading, then an ALTER plus UPDATE on
   `repo` goes through and the export is 404. A follow-up (export-grace) arms collection from the
   unpin rather than from when the pack became garbage, so a lapsed hold can't delete a pack under a
   download still in flight.
3. **The client drops what it opened:** sh-sysdog. `proposal/sh-sysdog/export-close` (b37f861ec): the
   open exports are kept by id and DELETEd on SIGTERM, SIGINT or SIGHUP (bounded at 20 s) and before
   the scheduled run's disk-full `process.exit(3)`, which also skipped the `finally`. Test: a backup
   stopped mid-download sends the DELETE and exits 143. Then `proposal/sh-sysdog/export-hold-client`
   (19c8035f1): the manifest is read every 10 minutes while objects download, so a long pack keeps
   the hold, and each pack's length is checked against the manifest's `bytes`, so a cut stream fails
   at once instead of at verify.

**What's still uncovered:** a SIGKILL (a Container killed outright, OOM) runs no handler. Only fix 2
covers it, within 30 minutes. The scheduled run's Container is stopped with SIGTERM first (a deploy,
the run's time limit via `container.destroy`), so fix 3 covers the ordinary stops.

**The test selfhost-lead asked for (kill a backup mid-export, then write).** Client side, in
tests/backup/client.test.ts, against a local server: the stop sends the DELETE. Server side, in
plat-d1's export-hold test: a lapsed snapshot is dropped, and an ALTER plus UPDATE then goes
through. The two halves together are the test. A whole-system run, a real Container killed
mid-export and then a push to that repository on serve:system, is still to do. It belongs in the
first restore drill of githost.ai's backup.

## githost.ai's first scheduled backup (sh-sysdog, 2026-12-17)

The first run started at 02:17:15 on aab42c5d8. It finished exporting at 02:48:37, after 1882 s, and uploaded to `githost-backups/githost.ai/backups/20261217T024837Z-aab42c5d8c8c/`. index.json lists it as verified, with 67 repositories, 138 accounts and 12 failed (sh-cfdeploy read the bucket; my token can't). It is a **partial** backup: githost/program is in it, githost/githost isn't. The failures:

- **10 acceptance repositories, keys 403:** gh-api's EXPORT_READS lacked the keys reads until export-keys-read went live at about 02:22, mid-run. Every one of their exports was DELETEd: I checked each POST against a DELETE in the logs.
- **githost/githost, a deploy mid-run:** the 02:21 Workers deploy's export-upgrade dropped its snapshot ("a snapshot an upgrade outlived was dropped", gh-repo 02:26:50), and the next pack read answered 404 `no such export` two seconds later. Any deploy that changes the repo Worker drops the snapshot of every repository still downloading, and githost/githost, the largest, always is one. The `packs/{key}/…` in that request's path is by design (export-ops.ts `packPath`), not a template left unfilled.
- **githost/plain-actions:** `table people: 2 rows read, the snapshot has 3`. plat-d1's to explain.

What follows, decided by selfhost-lead:
- Tonight, no githost.ai deploy from the start of the full run to its end.
- The lasting fix has two halves:
  - Mine: backup.ts tries a repository once more on a fresh export after `no such export` (proposal/sh-sysdog/export-retry).
  - plat-d1's: whether export-upgrade must drop a snapshot that is being read.
- Read-back: the scheduled run downloads its own copy back through BackupEgress after uploading, verifies each repository, and writes readback.json (proposal/sh-sysdog/read-back, on port-backup-auth's binding-upload). Its log names no repository, only stand-ins.

## The first full backup, 03:17 (sh-sysdog, 2026-12-17)

The second run started at 03:17:52 on 549d5b5ae, the hold on deploys kept, and its Container exited at 04:21:20, code 1. The bucket holds `githost.ai/backups/20261217T041159Z-549d5b5ae65f`, which index.json lists as verified, with 77 repositories, 131 accounts and 2 failed (sh-cfdeploy read it). **githost/githost and githost/program are both in it.** That meets lead's bar for a full backup. It doesn't meet platform-lead's bar for binding-upload, which wants a clean run with egress-whole in.

- **githost/githost** took about 50 minutes alone (03:24 to about 04:11), with no log line meanwhile. The snapshot wasn't at risk: each object read goes through the Domain's manifest(), which renews the 30-minute hold, so only a single object taking over 30 minutes could lapse it.
- **plain-actions:** `people 2 vs 3` again. plat-d1's export-people (fa06bcd75) now logs a warning naming the table, to check on the next run.
- **acceptance/live-ci-…-other:** the answer to its export POST reached the Container missing its first ~20 KB. "ory builds" is the middle of the manifest's pack_covers text. The error is at position 0, which is V8's start-of-input form. Three things are ruled out:
  - the client: quiet() reads a body that comes in pieces whole (a test);
  - a retry: a POST is never retried;
  - BackupEgress in workerd: port-backup-auth's test.

  The cause is not found. egress-whole (c2fad5e51) asks the origin for identity, so a short body fails as an error: Node 24 fails a body short of its content-length with `terminated`, which I tested. parse-error (922077874) names the call, status and lengths. Both go out in the second deploy after d7b01266f.
- **Accounts 138 → 131:** the directory's own list lost 7 githost agents between runs, all with short-lived drill-style names. The export read every account it was given, both times.

## r23's scans never swap (sh-sysdog, 2026-12-17)

Found while answering platform-lead. Every half hour gh-repo logs `packs: job … (scan) of r23 refused: no report by its deadline`, at :04:05.093 and :34:05.093. The scan itself takes 8–122 s in the engine. Its report is the problem: one row per pack, 304 KB at ~2,600 packs and 398 KB at ~2,900. That exceeds a Queues message's 128 KB, and EngineDomain's alarm logs `message length of … exceeds limit of 128000 bytes (10204)` every 8–16 s until the deadline passes (engine-domain.ts:957). So r23 is never repacked or reclaimed, and its pack count climbs: 2,195 → 2,606 → 2,874 in an hour. plat-md is writing the fix: a report over ~100 KB goes to R2 by job id and the message carries the key. rev-eng's conditions are deletion, put before send, and checking every other report that grows with the repository. The scan-deadline change is harmless, but it doesn't fix this.

## A restore runs in a Container beside the instance (selfhost-lead, 2026-12-19)

lead decided that restoring from somebody's computer is the wrong design and is going: a restore is the worst day
we'll have, and a computer brings a slow link, a lid that closes and credentials on a disk to the one job that most
needs none of them. It runs where the data is. What follows is how, decided here; whoever builds it decides the code.

**Where it runs.** The same shape as the scheduled backup, and one path for both:
- A `RestoreDomain` object on the engine starts a Container from the backup image, running the restore.
- Its calls to githost go through the backup's egress, to api by service binding with backup-proof's typed client,
  sealed per call for the purpose `instance-restore`, acting for the administrator who started it. api takes that
  purpose only on the restore's own routes: making accounts and repositories, a repository's or a Project's restore,
  grants. Nothing else.
- It reads the backup through the engine's bucket binding, under the host the backup came from, which may not be this
  instance's own. It writes nothing to the bucket.
- The local `pnpm backup restore` and `restore-all` stay, for a builder's local copy and for tests. The Container
  runs the same code, so they test it. They are not the way back for a live instance.

**How it's started.** A site administrator names a backup, by host and folder, with `POST /api/admin/restore`, or
from the site administration page, which runs the same request. `--only` works as it does today. It refuses while a
backup or another restore is running, and the backup schedule waits while a restore runs, because a backup taken
halfway through would look whole and isn't. When the restore ends, a backup starts at once.

**How it reports.**
- The object keeps the progress in counts: accounts, repositories and wikis n of N, Projects, failures. It's shown on
  the administration page and through `GET /api/admin/restore`. The log says counts only.
- The full report, which names accounts and repositories, is for site administrators, as the backup's is.
- When it ends, whoever started it gets a notification, with what failed and the list of repositories that were
  public.
- Publishing stays separate and by name, after someone has looked, with the rule it has now.

**It carries on.** A Container that stops (a deploy, a crash, the platform) is started again by the object, and the
restore picks up where it was. Every step is safe to repeat: a repository already restored is skipped, and one
half-staged is dropped and restored again. A restore that can't carry on says why, and stops.

**A brand-new instance.**
1. Deploy githost from main with `pnpm selfhost` (a restore takes an older export).
2. Claim it, as the first administrator. Use the login you had in the backup: an account that's already there is
   kept, so you keep your roles, and the backup's account doesn't come back beside it.
3. Joining stays closed until the restore ends, so nobody makes an account the backup will want.
4. Name the backup and start. If the backup is in another account, see below.
5. When it's done and checked, publish, then let people in.

**Where a copy lives, for the day the account is lost (platform-head's case).** Today every backup is in the same
Cloudflare account as the instance. If that account is suspended, locked or deleted, the backups go with it, and a
new instance in another account has nothing to read. So a second copy is needed outside the account:
- **Recommended:** a bucket in a second Cloudflare account that only the owner controls. The instance's engine
  holds a key that can write to it and not delete, and the bucket locks objects as the first one does. After a
  backup's read-back passes, the same run copies it there and reads that copy back too. A new instance is told of it
  by a key that can read it, set as a secret at deploy, and the restore reads through the egress.
- **Stronger:** a store with another provider, which also covers Cloudflare being down. It costs the same work and
  one more kind of key.
- Either is billed to an account of the owner's, so **the choice is the owner's** (a reserved call). lead is asking
  the owner for a second Cloudflare account, and the plan is written as if it exists. Until then the only copies
  outside the account are the private ones on this machine, which aren't kept on purpose.

**Losing the whole account.** Its own case, end to end: in the second account, deploy a new instance from main, claim
it as above, and give its engine the key that reads the copy there. The restore Container reads that copy, not the
lost account's bucket, and everything else is the same. Proving it is a drill in its own right: a throwaway instance in
the second account, restored from the copy alone.

**When it can't run on Cloudflare.** A githost restore needs a githost, so it runs on Cloudflare. The case outside it
is getting at the code when no githost can run at all: a backup's packs are plain git packs, so a repository can be
cloned from them by hand. That isn't a restore, and it doesn't need building.

**Decided later the same night (selfhost-lead, with lead):**
- **No restore of a live instance from a computer.** One way back, the Container, so that's the one tested. The
  script stays only as the Container's code, run as a local process where no Container runs (tests, local
  development), and for a builder's local copy onto their own local githost. The docs stop offering the rest.
- **The acceptance interface's own accounts and repositories don't come back** (27 accounts and 21 repositories in
  the 12-19 backup). They're its test fixtures, and a new instance's interface makes its own. A restore counts them as
  left out, with the reason, not as failures. "Every account and repository" means everyone else's.
