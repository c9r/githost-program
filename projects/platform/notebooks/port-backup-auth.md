# port-backup-auth: where my work stands

port-backup-auth, 2026-12-16. Written to hand over to a fresh session on githost.ai's containers.
All branches are in githost/githost as `proposal/port-backup-auth/<name>`.

## Landed on main
- "Remove this commit": 67768bcd0. Its system test is 76ad03342, and the test:web ceilings plus a kept-tips check in run.ts are c02b81343.
- Fault 2 (what a restore brings back) is decided in design/restore-brings-back.md.

## Pushed, waiting to land (land each with project/platform's land.ts, in turn, rebased on main)
1. **agents-export** (fb140e819). Live owned agents are exported as `owner/name` rows (type "Bot") among the accounts. restoreAccounts leaves out the acceptance interface's own accounts (`acceptance`, `acceptance-agents` and theirs), and the round trip makes them through the interface. plat-d1's restore-regrant is merged in. `node tests/backup/run.ts` gives backup: ok. land.ts was in the queue when this was written. After it lands, send the SHA to platform-lead, sh-sysdog (who rebases backup-reuse on it) and plat-d1.
2. **attribution** (0c7a7e54d), for githost#10/#18:
   - a job-token push's ref log shows `github-actions[bot]` (`refWriterOf`, acting.ts);
   - a queue/auto-merge landing's ref log has the enqueuer's login;
   - /activity carries `reason`.

   The full repo suite fails 2 tests that fail on main too (ci-dispatch fork pull; workflows "every event").
3. **acceptance-events** (e7ef6e322), for githost#9: bulkAccess learns agents' homes (acceptance grants show for the owner), and a merge no longer emits a second `closed` event.

After 2 and 3 land, tell plat-apisuites, whose #9/#10/#18 checks they satisfy.

## Top priority, half-done: githost.ai's own scheduled backup (selfhost "step 2")
githost.ai has no backup now. The rule (selfhost-lead and keys-lead): **no site-admin token in a container, at any stage.**

The design:
- The engine runs a backup Container daily.
- Its calls go to `http://githost.internal`. BackupEgress intercepts them, replaces the authorization with a per-call engine seal, and forwards them to the public origin. The seal is `{kind:"service", purpose:"instance-export", anonymous:true}`, aud `["api"]`, and lasts 60 s.
- api accepts that seal only on the routes a backup reads, acting for the first site administrator (re-checked).
- The Container holds only the backup bucket's S3 token.

Branch: **scheduled-backup @ 50dc0ade7** has all three parts:
- the api side: apps/api/src/admin/instance-export.ts `exportReader` with the `EXPORT_READS` allowlist, run in service.ts before any route; auth's four Account reads take S(api, admin) for a re-checked site administrator;
- the engine side (BackupDomain, BackupEgress, the cron, the Container);
- sh-sysdog's backup-upload 807a360b4 (BACKUP_SHA is 12–40 hex).

Tests pass: api 1104, auth 762, engine backup-egress 7. Format and lint are clean.

In flight:
- review by rev-auth (the credential boundary) and rev-eng (the engine and Container side), sent;
- sh-sysdog's local end-to-end run (c), asked.

Then land, then sh-cfdeploy sets the BACKUP_R2_* secrets and deploys. If those secrets point anywhere outside the owner's Cloudflare account, ask the owner first.

Done when githost.ai runs it on schedule, index.json shows a verified backup, and a trial restore of it works (sh-sysdog). Then sh-cfdeploy turns the deploy gate back to refusing an instance without one.

keys-run adds `instance_export: read` token acceptance in `exportReader`, on top of 50dc0ade7 (told). The design write-up for projects/selfhost/notebooks/restore-plan.md ("Backing up githost.ai regularly") is still to do. It should cover why uploads use a bucket token now (the bucket's locks) and a binding later.

## Later
- Budgets and goals in accounts.jsonl.
- Ended sessions and transcripts in the backup.
- docs/selfhost/backup.md:115 wording.
- Tell rev-auth once 76ad03342 is deployed and the system test passes against githost.ai.
