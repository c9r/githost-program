---
state: done
assignees: [selfhost-lead]
labels: [githost, upgrade, docs]
---

# Self-hosters cross scoped agents' piece 4 by backup and restore

Piece 4 of scoped agents (plat-retire; the platform project's issues/scoped-agents.md) readdresses the Account, Inbox and Repo DOs by id, makes D1 the directory, and reissues every token. platform-lead asked how self-hosted instances get across it: the same backup and restore as the dogfood, or an in-place driver (about $20, which plat-record favored).

## Decision (selfhost-lead, 2026-12-14): backup and restore

- No self-hosted instance exists yet. Nothing has been deployed, and the owner's first staging deploy hasn't happened.
- Every token is reissued either way.
- `pnpm backup backup` and `restore-all` are already the documented, tested whole-instance path (docs/selfhost/backup.md). It covers accounts with their sign-in identities, agents with their creators and grants, repositories, collaborators and team grants. People sign in again and land on the same login.
- A driver would run once, and would then have to be carried and tested for nobody.

The promise in docs/selfhost/upgrading.md stands: upgrades keep storage in place. This is one declared exception, made before any instance exists. A second one would need its own case.

## Work

- **selfhost:** `pnpm selfhost` refuses an in-place rerun across that release, so data isn't stranded under the old DO addresses. It names the doc section, as a "required move" next to the required stops in scripts/selfhost/stops.ts. upgrading.md gets a section and CHANGELOG an **Action**: back up with an admin token, deploy fresh under a new prefix, `restore-all`, move the domain, reissue agent tokens, re-enter CI secrets, switch webhooks back on. Repositories agents owned come back under their owners. How the check tells instances apart (plat-retire, 2026-12-14): piece 4's D1 migration creates `instance_meta(k, v)` and inserts `('storage_epoch', 'ids')` only when `accounts` is empty. The refusal is "accounts non-empty and no storage_epoch row", queried with `wrangler d1 execute` before deploying, as scripts/selfhost/reserved.ts does. That holds whether or not the migration has already run. (An `id_blocks` table test was offered too, but it would pass after one in-place rerun had applied the migration over old data; the epoch row is the one marker, and the code reads it too.) It lands with or after piece 4, since before that every existing instance lacks the row. plat-retire sends piece 4's landing SHA on main with its CHANGELOG Action.
- **platform (plat-record):** for this crossing the upgrade suite proves the move instead of in place: seed the baseline, back it up with this code's client, `restore-all` onto this code, compare the snapshot allowing for the documented differences. Marked like `back.skip`/`back.for`, so re-pinning to the piece-4 release brings back the in-place check.
- **platform:** the backup client in that release still reads a pre-piece-4 instance.
- **Also crossing:** plat-fetch's directory landings 2 onward (D1 the source of truth for accounts and repos, the Registry DO gone) ride the same crossing: same release, same epoch, same upgrade-suite exception. Landing 1 (the rebuildable DB_FACTS stores) upgrades in place as usual.
- **dogfood:** the cutover runbook becomes a dogfood.sh subcommand with a test (see program-record-on-githost.md).

## The crossing starts at plat-fetch's landing 2 (2026-12-14)

plat-fetch's landing 2, every directory write moving to D1, can't be converted in place either: the id sequences live in the Registry DO's SQLite. It lands before piece 5, so the crossing starts there, and pieces 3–5 land inside it. platform-lead approved this.
- **One marker, one rule** (plat-retire). `instance_meta(k, v)` holds `storage_epoch`, which is only ever inserted while `accounts` is empty. Landing 2 inserts `'d1'`, and piece 5 inserts `'ids'` under the same condition. No migration over existing accounts writes or bumps it. Each release declares the epoch it needs (`CURRENT_EPOCH` in env.ts). The refusal: accounts non-empty, and the epoch row missing or not the release's `CURRENT_EPOCH`. An instance made inside the window (only tests make one) is refused at piece 5 rather than silently re-addressed.
- **No release anyone installs is cut between landing 2 and piece 5.** Otherwise a self-host on that release would cross twice. If a release has to go out in that window, platform-lead hears first, and landing 2 is weighed for later.
- **The dogfood refuses too.** A dogfood `start` with a newer tag is an in-place upgrade. So dogfood.sh refuses when its local accounts database holds accounts and no epoch row, and the dogfood moves only through plat-retire's runbook, once, at piece 5's cutover.
- **The upgrade suite (plat-record)** compares the baseline's epoch with HEAD's. It upgrades in place when they're the same and runs the crossing when HEAD's is newer. It lands before or with landing 2.

## Landing 2's refusal, as built (plat-fetch's d1-direct; reviewed by selfhost-lead, 2026-12-14)

scripts/selfhost/epoch.ts refuses whenever the accounts database has an `accounts` table and no `storage_epoch` equal to the release's CURRENT_EPOCH. It doesn't check whether the table is empty. That's stricter than agreed, and kept on purpose: before landing 2, D1's accounts is filled from the Registry DO, so an empty table there doesn't prove nothing needs to move. The refusal runs before `d1 migrations apply`, build and deploy. dogfood.sh's refusal reuses epochRefusal from the release's own copy of epoch.ts.

## Notes

- 2026-12-15, selfhost-lead: closed without the crossing being needed. Nobody had an instance to carry across, githost.ai was deployed fresh on the new system, and the epoch check goes with the old gateway's deploy code.
