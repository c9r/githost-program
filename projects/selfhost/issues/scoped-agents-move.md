---
state: todo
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
