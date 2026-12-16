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

Branches:
- **scheduled-backup** (2c91faa31): scripts/backup-scheduled.ts (the Container's entry), plus sh-sysdog's backup-upload.ts and backup.Dockerfile, merged. *To merge next:* sh-sysdog's backup-upload at **807a360b4**. It supersedes 2c91faa31: it skips files already there (the bucket's locks refuse overwrites), BACKUP_SHA takes 12–40 hex, and `upload(…, null)` reads backup.json's version once sh-cfdeploy's bic is in.
- **scheduled-backup-api-wip** (9f82c3c14): a snapshot of the api side, taken mid-work by a subagent and not yet reviewed or tested. It contains:
  - `apps/api/src/admin/instance-export.ts` `exportReader`;
  - adminCaller/siteAdmin/adminAccess/accountAccess, rest-ops callerOf, org-people-ops and export-ops accepting the seal;
  - auth's Account routes (GET /, /rate, /grant, /plan/usage) to accept S(api, admin) acting for a re-checked site admin. Check whether that part is there.

  The allowlist came from an Explore pass: 18 request kinds, including POST/DELETE `/api/repos/:r/export…`. **/restore and every write must stay refused.**
- **scheduled-backup-engine** (fae6a2315, on main of that moment; tests in test/backup-egress.test.ts, 7 pass): it typechecks and check:workers passes.
  - `backup-domain.ts` BackupDomain:
    - `run()`: refuses when there's no Container, when a run is underway, when there's no version tag, or when a BACKUP_R2_* is unset;
    - instance standard-3;
    - idle 60 min, kept alive by `heard()` from each accepted egress call;
    - an alarm at 6 h destroys it;
    - `monitor()` records the latest run in `last`.
  - `backup-egress.ts`: `/api/` only; GET/HEAD/POST/DELETE.
  - index.ts: BackupEgress, and `EngineService.scheduled()`.
  - The cron `17 3 * * *` (1 subrequest).
  - The Container `githost-backup` from scripts/backup.Dockerfile.
  - Optional secrets BACKUP_R2_ENDPOINT/BUCKET/ACCESS_KEY_ID/SECRET_ACCESS_KEY.
  - The engine gets `version: true` (the tag is the 12-hex commit; sh-cfdeploy).

Next:
1. Engine tests: done (backup-egress and backup-start). Still worth adding: a Miniflare check that the built Worker exports BackupEgress/BackupDomain and that `scheduled()` answers "no Container" locally.
2. Finish and review the api side from the WIP snapshot, with tests: the seal is accepted on the allowlist only, refused on /restore and writes, and refused from any issuer but engine.
3. Merge api + engine + sh-sysdog 807a360b4 into scheduled-backup.
4. Ask sh-sysdog for (c): a local run of backup-scheduled.ts against serve:system, through the egress.
5. Review (platform-lead): rev-auth for BackupEgress and the instance-export seal (a credential boundary), rev-eng for the Container and engine side. It lands only once both pass. If the BACKUP_R2_* secrets point anywhere outside the owner's Cloudflare account, ask the owner first.
6. Land, then sh-cfdeploy sets the BACKUP_R2_* secrets and deploys.

Done when githost.ai runs it on schedule, index.json shows a verified backup, and a trial restore of it works (sh-sysdog). Then sh-cfdeploy turns the deploy gate back to refusing an instance without one.

keys-run is adding `instance_export: read` token acceptance in `exportReader`: tell them when the api side is pushed. The design write-up for projects/selfhost/notebooks/restore-plan.md ("Backing up githost.ai regularly") is still to do. It should cover why uploads use a bucket token now (the bucket's locks) and a binding later.

## Later
- Budgets and goals in accounts.jsonl.
- Ended sessions and transcripts in the backup.
- docs/selfhost/backup.md:115 wording.
- Tell rev-auth once 76ad03342 is deployed and the system test passes against githost.ai.
