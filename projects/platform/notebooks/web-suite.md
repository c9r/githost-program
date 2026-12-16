# The web suite on the system (plat-webhooks, 2026-12-15)

`node tests/web/run.ts --serve` starts `scripts/serve-system.ts`; the first cut landed on main before the history rewrite. Since the rewrite, the work is on `proposal/plat-webhooks/web-serve-system-2`, on main. `proposal/plat-webhooks/rate-caps-1` is the api fix the suite needs (below).

## Where it stands

| run | against | pass / 133 |
| --- | --- | --- |
| first | old main, first seed | 62 |
| 2 | system routes ported | 66 |
| 3 | every owner's test-side triage folded in | 73 |
| 4 | plus rate-caps-1 and owned-agent grants | 76 |

Run 4 had no 429s. What fails now is the system's, each with an owner (list below), plus the test-side fixes made after run 4: Convert's wait, board `group=`, porter's role and the repo index wait.

**Latest, stopped by the platform's restart after 92 checks: 85 pass, 7 fail, not triaged.**
- builder's `?tab=repositories`: no "No repositories you can see".
- A fork's run: the approval sent no dispatch.
- Search: `/search/index/acceptance-agents/atlas-fork` is 404, and so is the atlas README's page.
- una's revoke confirmation doesn't post to `/una`.
- Organizations: `PATCH /user/memberships/orgs/guild` and `/orgs/embassy/invitation` are 404. A guess: the invitation arrives by queue, and the check doesn't wait.

## How it seeds

- **ada** claims the fresh instance as its first site administrator through the mock IdP (`tests/signin/claim.ts`). Her limits are lifted through `PATCH /api/v3/admin/users/ada/rate_limit`, and keeper's the same way.
- **Other people** (hale, una, rhea, otto) are made by ada: `POST /api/v3/admin/users`, then her one-time sign-in link through the IdP, and a full token from their own session. Only the account itself mints a full token.
- **Agents.** builder, critic and keeper come from `/acceptance/agents`. Their logins are `acceptance-agents/<name>`, and their pages are `/agents/acceptance-agents/<name>`. A person's agent is `<owner>/<name>`, made with `POST /api/v3/user/agents {name}`.
- **Repositories** come from `/acceptance/repos` (private, org `acceptance`). That interface grants only acceptance agents, so `api()` adds keeper as admin to every one and then gives ada admin through `grant()`.
- **`grant(repo, who, permission, by = keeper)`:**
  - A person is invited (201), and the suite waits for the invitation to reach their list, then they accept.
  - An agent is granted at once (204) only when its owner grants it (`by`), or when it's keeper's kind. Anyone else's agent is invited, and its owner answers for it (repo reach-ops putAccess, threat review H6).
- **Access.** A site administrator reads no private repository she isn't granted (platform-lead kept that). The acceptance token opens only `/acceptance/*`.

## Ported from old main's routes

| old main | the system |
| --- | --- |
| `/api/repos/:r/record` | `/api/repos/acceptance/:r/record` (same shape) |
| `/api/repos/:r/blob?path=` | `/api/v3/repos/acceptance/:r/contents/:path`, decoded |
| `/api/repos/:r/record/board` | no API route, and none to be added (projects-ux) |
| board read waits | the record's `pending` flag, or the page itself |
| `/api/events` | `/api/v3/repos/acceptance/atlas/events`, GitHub's shapes |
| `POST /api/repos` | `POST /api/v3/user/repos` |
| `PUT /api/orgs/:o/members/:l` | `PUT /api/admin/orgs/:o/members/:l` |
| `/api/principals/*/token` | the agent's creation answer, or its restore |

## Test-side, from the owners' triage

- **Compare** uses `refs/pull/<n>/head`.
- **Search** uses `repo:acceptance/atlas`, and the index is read at `/search/index/<owner>/<repo>`.
- **Forks** are read from where the answer says they landed (`acceptance-agents/atlas-fork`).
- **Builder** is assigned by its login. Issue-file front matter keeps the bare `builder`, and the filter matches either form.
- **Signing out** goes to `/signin/out`; app consent is at `/connect`.
- **An agent's first or restored token** is shown once in the POST's 200 (`#agent-token`).
- **Revoke and rotate** use ada's own agent, `ada-keys`.
- **Status facts:** "N cards changed since" is held to the board's card count, with no board read (projects-ux).
- **Convert to issue** waits for the record to read the push, because the page refuses a stale base with 409.

## The system's, by owner

- **rate-caps-1 (mine):**
  - the rate-limit route took only camelCase caps, so old main's `writes_per_minute`/`writes_per_hour` were dropped without a word;
  - the secondary limit stayed at 80 a minute, so the run ended in 429s.
- **plat-gql:** merge queue and reviews.
- **plat-git:** inbox, which is a real fix. The other three feed waits were test-side.
- **plat-retire:** search index route. Release downloads are fixed.
- **plat-md:** Actions, in `runner-1`, which also edits this file's Actions checks.
- **rev-git:** the fork 403.
- **plat-fetch:** `/api/instance` and `/user/push` are fixed on main; both were the system's, not the
  tests'. Memberships went to port-backup-auth with the org routes. (plat-fetch, 2026-12-15)
- **plat-web:** agent pages and the org page, invitations on Access, revoke confirmation, tokens shown as revoked.
- **plat-d1:** `PUT /api/admin/signin` keeps `verifiedEmail` when it's omitted.
- **No owner yet:**
  - `POST /api/v3/users/:u/messages` (no route);
  - `GET /api/v3/orgs/:org/agents` (405).

## scripts/serve.ts

**plat-d1 has this from here** (2026-12-15): landing `wip/plat-webhooks/serve-system-suites`, retiring the old suites, and removing `scripts/serve.ts` and `apps/gateway`. plat-webhooks keeps the web suite and `web-checks-1`. Keep `seed-ci.ts` and `seed-runners.ts` until they're ported: they're the only record of what those pages should show.

It goes last, with `acceptance:serve`; `apps/gateway` follows in a change of its own, once nothing starts or imports it. Where each starter stands (plat-webhooks, 2026-12-15):

| starter | on the system |
| --- | --- |
| tests/web | run 5: 98 of 141 |
| tests/signin | 38 checks pass, 2 skipped with the test that holds them named |
| tests/billing | 28 of 28. Paying is on the pages only (platform-lead), so the JSON billing routes aren't ported |
| scripts/stripe-check.ts | ported and typechecked; it needs a real Stripe test key, so it hasn't run |
| tests/gh | api, repo, issue and pr ported; what fails is below |
| tests/backup | moved (plat-pack) |
| tests/api run, limits, fetch, plans | plat-fetch |
| tests/serve | ported, 7 of 7 (before batch four) |
| tests/runner/githostd.ts | ported and typechecked; it needs a cargo build of `githostd`, so it hasn't run |
| tests/ui | ported. Its one run served and seeded, then was stopped for the quiet machine, so no page has been judged |
| scripts/ui-shots.ts, docs-shots.ts, ui-same.ts, tests/ui/markdown-frames.ts | ported and typechecked, not run |
| tests/ui/watch-transcript.ts | not moved: it needs a live session, which only scripts/seed-runners.ts makes |
| tests/api orphans, repack-cap, reclaim, forks-gc, engine-size, settle | retired with serve.ts; the parity notebook will say which system test holds each behavior, or that none does |

**The gh suite's failures are the system's:**
- An agent creating a private repository gets 404 and can't read it, though it's created (rev-git).
- An agent's `--auto` into a merge queue never landed, because no CI was dispatched for the group. Fixed by plat-gql (queue-ci-2, in batch four).

**To see why a live `serve:system` is stuck,** read the object's own SQLite, read-only: `$TMPDIR/githost-system-*/workers/do/githost-repo-RepoDomain/*.sqlite`. `merge_queue_entries`, `ci_dispatches`, `ci_runs` and `actor_queue` showed in one query what the log didn't.

**Seeding traps:**
- The acceptance interface's bulk grants don't tell an agent's home Tenant, so an acceptance agent's `GET /user/repos` is empty though it can open the repository. List with a person who owns them.
- A site administrator who creates an organization naming no owner gets one without owners.
- A session opened with a token can't link a provider (rev-authority's link-signed-in-1). Sign the person in through an identity of their own first.

**What the UI tools lose for now (plat-webhooks, 2026-12-15).** `demo:system` seeds no CI runs, runners, sessions or kept tips: `seed-ci.ts` and `seed-runners.ts` drive old main's gateway. So the UI gate, the shots and the README's run picture skip those pages until a seed for the system makes them. They're unchecked, not passing.

**One state, served twice.** `serve:system` used to make new keys at every start, so a kept `GITHOST_STATE_DIR` lost its sessions and what it had sealed. The keys now stay with the state (`keys.json`), and `demo:system` serves an existing story again instead of seeding. `ui-same` relies on both: it seeds at the base, then serves the changed tree on that state, since without the demo clock two seedings differ in commit ids and times. Its base must therefore be a commit that has this change. Not tried on a real restart yet.

## The served suites (plat-d1, 2026-12-15): proposal/plat-d1/serve-suites-1, not landed

**Late on the 15th:** githost-docs asked for the demo part alone, so it's on proposal/plat-d1/demo-split-1:
GITHOST_PREBUILT and prebuild, serve:system's keys, demo-system, demo-served, ui-shots, docs-shots, ui-same,
the UI gate and tests/serve on the split system. The runner test stays on main's version there. On GitHub,
tests/serve, check:workers and the key and gate-reach tests passed. The UI gate found one real fault: the
file tree's thread count icon is 12px but was centered as if 16px, 2.4px low. Fixed on the branch. The
runner test (main's version) fails on GitHub on main too, from starting a session onward. On
serve-suites-1, the runner test's sign-in link is made in the administrator's session now (the 403
`sign-in-required` at setup).

- **tests/serve/run.ts** passed on GitHub on an earlier commit of the branch.
- **tests/runner/githostd.ts --serve** gets through starting, pushing, sleeping and being woken by a
  mention. Four checks failed on 1ebc7c17d: the transcript of a wake showed no resume; a stop never read
  `ended`; starting again had `resumes` null; a retired agent's folder stayed. Not explained yet. The
  runner's log was empty, so a failed run now prints its records and the sessions too.
- **The UI rule aa25cf54c** (a head over cards ends on the cards' edge) was lost from main's tree at
  2d04e1f10 and is back on this branch. It accounted for most of the board's 105 findings
  (projects-ux). The Display button's finding at 390 is probably false: the rule doesn't skip text
  hidden with `clip-path`.
