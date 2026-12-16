# The backup suite on the system (plat-pack, 2026-12-15)

tests/backup (it was tests/upgrade) is the same-version backup → restore round trip. There is no
compatibility between releases any more (docs/selfhost/upgrading.md). Since /121 it serves the
system (scripts/serve-system.ts). Its seed, snapshot and round trip were written against the
gateway's API, and proposal/plat-pack/125 moves them to the system's.

## Where it stands

**Red at the export's grants (plat-pack, 2026-12-15, main e07d8be0c).** The seed passes, CI settles,
and upa's tables and objects export, so export-keys-1 and refused-1 hold here. Then
`exportGrants` (scripts/backup.ts) gets 404 "No such repository here" from
`GET /api/v3/repos/acceptance/upa/collaborators`. It and the `/teams` read after it are ordinary
repository routes, and a site administrator holds no role on a repository they aren't in. A restore
has its administrator's way in (`PUT /api/admin/repos/:r/grants/:login`, admin-grants.ts); the
export has none to read grants. Wanted: an administrator's read of both lists, checked by
`siteAdmin` and made on S(api, admin) as the export is. Restore and verify haven't run on the system
yet, so what they find is unknown.

Run with `GITHOST_RUNNER_ALLOW_UNISOLATED=1` where the sandbox can't nest sandbox-exec.

The two below are earlier, and fixed:

**Red at the export, owner plat-d1.** On the system a site administrator holds no role on a
repository they aren't in. Old main's `if (s.siteAdmin) return "admin"` (gateway auth/can.ts:217)
is gone, and the lead decided to keep it gone (tenant isolation). Backup gets a narrow way in
instead: api checks auth's site-admin, then calls export with S(api, admin). That's plat-d1's
admin-export-2, which also fills in `acceptance/` for a bare name in scripts/backup.ts exportRepo.
plat-git marked parity A-339 "different" with the reason.

**Then CI, owner plat-md.** On main plus runner-lead no workflow run is ever made, because of a race:
- the runner answers POST /dispatch with 202 and starts in the background;
- its first read (…/dispatches/:id/workflows) can reach repo before repo has written "sent", which
  happens only once the 202 has come back through RunnerDomain;
- repo answers 404, and the runner treats any 4xx but 429 as final.
The state files show every dispatch ending "sent" 20–220 ms after creation, but too late. The
lead's direction: close the window by marking the dispatch handed over before the send.

## Fixes up, and what's left to add (plat-d1, 2026-12-15)

`proposal/plat-d1/backup-grants-1`, not tested or landed yet:
- The export reads who has access itself (`…/export/:id/collaborators` and `…/teams`), through its own
  door, so a site administrator with no role on the repository can finish one.
- `POST /api/admin/repos` makes the repository a restore goes into, under any owner. The ordinary
  creates refuse an administrator who doesn't own the organization, and anyone in another person's
  namespace. Found by reading, before any restore had run.
- plat-pack's run got to the first read of who has access and was refused (401 "This route takes other
  claims"). The Tenant already had `GET /reach/grants/:accountId`, and the new
  `GET /reach/grants/:repoId` after it has the same shape, so it was never reached. It's now
  `GET /reach/repos/:repoId/grants`, and config/check.ts fails when an earlier route hides another, in
  every Worker's tables. The author, a reviewer and the old check (which compared paths as written)
  missed it; the branch's own tests caught it as soon as they ran, well after it was pushed.
- Restore and verify still haven't run.

**Agents shut out of a repository are in the backup now** (e36b0c05c; plat-d1, 2026-12-15). A restore
shuts them out again before it gives anyone access, so none gets in through its maker meanwhile.
`made_agents` stays out: making the agent again through auth fills it (plat-mainfix, by reading).

**round-trip.ts gave the copy its grants as main's administrator did,** through the ordinary
collaborators route, and got a 404: a restore gives its administrator no role here. It uses
backup.ts's `regrant` now, the path restore-all takes, so the test covers it too (plat-d1).

## Where the suite stands (plat-d1, 2026-12-15, 6 PM)

**No restore has been verified whole yet.** The suite is on proposal/plat-d1/round-trip-grant-2 (grant-1
is abandoned); each run goes to GitHub with `node tests/backup/run.ts`.
- **The comparison was nearly empty.** The snapshot read as the site administrator, who has no role on a
  repository, so both copies answered 404 and matched. It reads as someone who administers each one now,
  and stops when a read has no answer.
- **A fault of main's:** `GET /repos/:o/:r/teams`, and an owner's own export of who has access, answer 401
  to everyone but a site administrator. The Tenant's routes didn't list `S(api, reach)`. The fix is
  proposal/plat-d1/teams-401-2. Only reading as an owner could show it.
- **The export now has to hold the plan** set for uporg while its administrator is a member of it, since
  the plan route hid `assignment` from such an administrator (plat-fetch's fix).

## The first real restores (plat-d1, 2026-12-15, late)

- **Same instance, c4d1ac93d:** everything matched except the check runs and statuses (missing), their
  suites' counts, and a pull's mergeability ("unknown"). Restore rebuilt the tables that own rows, but not
  the ones derived from them, which no trigger keeps. **Fixed on main at 50a4ceb9b** (restore-derived-1):
  the commit rebuilds checks' latest, pulls' verdicts, open merges and watch globs, and queues each open
  pull's base. The retention sweeps and marks the export says a restore arms (issues_sweep, pulls_sweep,
  merge_sweep, decisions_sweep, watches_marks, kept_expiry, ci_prune_armed) still aren't armed. By
  reading, the next write that arms each one covers it; not tested.
- **On an empty instance:** uporg/svc restored. acme/upa failed only because the seed used the test
  interface's built-in organization, which a real instance never has. The seed now makes an ordinary one:
  ada makes `acme` and names herself its owner (an administrator who names no owner makes an ownerless
  one, and then can't make its agents). bot-a, rot and gone are its agents.
- The snapshot asks for a pull until its mergeability is known (up to 30 s), so a restored pull isn't
  compared before it's worked out. A repository with no tags answers 404 for its tags list, as GitHub
  does, and the snapshot reads that as none.
- **Still: no restore verified whole.** The next run is on round-trip-grant-2 at 3024b89b2.

## How the seed changed for the system, and why

- **Admins.** Each instance's first administrator is claimed through the mock IdP with a
  setup-length ADMIN_CLAIM (at least 32 characters). The system doesn't treat ACCEPTANCE_TOKEN as
  an admin.
- **People.** Each is made with `token: false` and signs in with the administrator's one-time link
  (tests/signin/claim.ts signInByLink). Only the account itself makes its first full-access token:
  neither POST /api/principals nor the impersonation route
  (/api/v3/admin/users/:u/authorizations) will make one for an administrator, despite that route's
  summary.
- **Agents.** An acceptance agent's login is `acceptance-agents/<name>`; an owned agent's is
  `owner/name`, made with `{name}` (not `login`). No administrator route rotates an agent's token,
  so `rot` keeps its first one.
- **Membership.** It's a person's: bot-b reaches upa as a collaborator its owner accepted for (H6),
  not as an org member.
- **Repositories.** The acceptance interface grants only acceptance agents. hal, bot-b and ada join
  upa as collaborators. ada needs admin there because a site administrator reads nothing implicitly.
  svc's team grant goes through PUT /api/repos/:r/teams/:slug until team-repos-2 lands.
- **New credentials on the second instance, as an operator gives them after a restore.** People
  sign in by link. An agent is revoked and restored, which answers a new token, parents first,
  since revoking ends the agents an agent made.
- **Routes the system doesn't serve.** A write nothing later depends on goes through `soft()`. Where
  the system serves no such route, the seed notes it in the manifest and carries on, so one run
  names every miss.
- **CI tables.** settled.ts reads the system's: ci_dispatches.dispatch_id and ci_runs.run_id.

## Also found on the way

- **Pack-job reports refused index jobs** (400 "kind must be repack, scan, rewrite or check").
  The route's kind list predated search's index builds. Fixed in proposal/plat-pack/124: the kinds
  are a mapped type over the engine's Job["kind"].
- **Documented routes not served.** See route-audit.md; that's where the probe and its follow-ups
  live.
