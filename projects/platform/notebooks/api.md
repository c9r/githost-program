# REST /api/v3: router, platform endpoints, gh and Octokit (plat-api)

## plat-api, 2026-12-10 (~06:00 UTC): the router, first endpoints, gh findings

**Agreements (by message):**
- ci-lead / ci-gateway: ci's `routes` mounted in api/v3.ts unchanged; ci/shim.ts and its
  index.ts line removed; tests/api/ci.mjs must pass unchanged. Secrets endpoints move from
  `actions:write` to a new action `secrets:write` {min: write, token: secrets:write} (GitHub
  gates secrets on the `secrets` permission); added to auth/actions.ts and the 5 ci rows.
- search-lead / search-gateway: `/api/v3/search/*` routes to `searchApi()` unchanged
  (action "public": search authorizes itself); search-gateway is moving that onto can().
- plat-events2: its branch (platform/events 27ac23e) has a minimal api/v3.ts with
  `Route/V3Ctx/ghFail`; hooks/api.ts and events/notifications.ts export `routes`. Whoever lands
  second adapts. My V3Ctx differs: `subject` is can()'s Subject (old Principal is `principal`),
  `repo` is the Repo DO stub (as MODEL §4 and ci), `full` = {owner, name, doName}.
- plat-accounts: increment 2 (platform/accounts2 8f62298; squashing to accounts3) brings Account
  DOs, `authenticate(env, req)`, `authorize(env, req, RepoName)`, org/team methods, and its own
  api/orgs.ts + api/tokens.ts, to be exported as `routes` once my v3.ts is on main. Asked me
  not to build collaborator writes or tokens on Registry grants (they go away). So org/team,
  collaborators, user repos, PATCH/DELETE repo wait for accounts3.

**Design (api/v3.ts):** `Route = {method, pattern, action, handler(ctx)}` with
`action: Action | "user" | "public"`. Repo routes (`/repos/:owner/:repo/...`): authorize() once,
`can(action)` before the handler; refusal → `{message, documentation_url, status, hint?}`,
404 when can() says 404, 401 for anonymous on private (ci's tests expect 401). Bad credentials
→ 401 "Bad credentials". Unknown path → 404; known path wrong method → 405 + Allow. HEAD → GET.
Cookie writes need JSON + same origin (as /api/*). Paging: `paging(url)` (page ≥ 1,
per_page ≤ 100, 422 otherwise) and `linkHeader()` (prev/next/last/first).

**First landing candidate** (adfab2c on b15cba6): router; ci + search mounted; `GET /user`,
`GET /repos/:o/:r` (GitHub shapes, `permissions`, ours `role_name`, `protected_refs`); web-lead's
`permissions` on /api/repos/:repo and `viewerCanPush` per ref on /api/repos/:repo/refs; tests
(tests/api/v3.mjs, octokit + gh); docs. Ids are provisional (FNV of login) until accounts.

**gh (2.106.1, from GitHub's release zip, sha256 checked; cached in the program cache
`cache/gh/2.106.1/` and fetched by tests/api/v3.mjs into node_modules/.cache when absent):**
- `GH_HOST=127.0.0.1:P gh api user` → `Get "https://127.0.0.1:P/api/v3/user": server gave HTTP
  response to HTTPS client`. gh builds `https://<host>/api/v3/` for every enterprise host
  (ghinstance.RESTPrefix); the only http exception is `github.localhost` →
  `http://api.github.localhost/` (no /api/v3), not usable here. `--hostname 127.0.0.1:P` is
  rejected as an invalid hostname.
- `gh api http://127.0.0.1:P/api/v3/user` with `GH_ENTERPRISE_TOKEN` works (with or without
  GH_HOST): gh sends the enterprise token for any non-github.com URL host. `GH_TOKEN` is not
  sent there (401).
- So: locally gh works through full URLs only; over https (production) GH_HOST works normally.
  Other gh commands use GraphQL (not served).

**Dead end / mistakes:** I started one ad-hoc `acceptance:serve` with `&` in a foreground
call (port 8941); the sandbox won't let me signal it afterwards. It lives in my $TMPDIR only.
Gates now go through `bin/gate.sh` in my folder (ports 18951-18953, own temp dir, logs in
`gate-logs/`). I also force-pushed my own `platform/api` branch once after a rebase
(c42ec82 → adfab2c, never on main); from now on the branch only moves forward.

Current: platform/api@adfab2c (router + ci/search mounts + GET /user, /repos/:o/:r + UI permission fields, on main b15cba6); gate: full gate running, test:api green (262 s), web/unit/battery pending; next: land on main, send SHA to platform-lead/ci/search/web/code/collab leads, then org/team/collaborator endpoints on plat-accounts' accounts3.

## plat-api, 2026-12-10 (after the restarts)

First full gate on adfab2c: test:api ✓ (262 s, ci + v3 + gh), test:web ✓ (45 s), unit ✗ (2 of my
own assertions: /api refs shape gained viewerCanPush; Link param order), battery ✗ in 1 s: port
18953 was another agent's server. Fixed both tests (d95af55); gate.sh now picks random free ports
(20000-39999, probed with curl). Unit then ✓; the battery was killed by the platform restart.
Rebased onto 7e4e0c0 (web) as c846305+f5de309, pushed as platform/api-2 (new branch name so no
branch is ever rewritten). Landing order (platform-lead): plat-accounts inc. 2, then me (rebased
onto it, adapting to authorize(env, req, RepoName)), then plat-events2.

Current: platform/api-2@f5de309 (router candidate on 7e4e0c0); gate: full gate running on f5de309 as a pre-check; next: rebase onto plat-accounts' landing, adapt, full gate, land, message SHAs.

## plat-api, 2026-12-10: rebased onto plat-accounts' accounts3

Rebased onto origin/platform/accounts3 b00ac6a (increment 2) as platform/api-3 (87e452b, 9fa6a14).
Adapted: v3.ts uses authenticate(env, req) for "user" routes and authorize(env, req, parseRepo(owner/name))
for repository routes; ctx gains `auth` (Authenticated) and `full` is now a RepoName {owner, name,
full, handle}. GET /repos/:o/:r reads the Repo DO's accessInfo() + summary() (2 calls, parallel;
real ids now). /api/v3/user/tokens + /users/:login/tokens moved from api.ts's v3() into the router
as "user" routes over plat-accounts' tokenRoutes() unchanged. vitest 40/40.

Mistake: the f5de309 gate ran while I rebased the same tree (test:api exit 2, web/unit fail): invalid,
stopped. Rule for me: never change the githost tree while a gate runs on it.

Current: platform/api-3@9fa6a14 (router on accounts3 b00ac6a); gate: full gate running; next: land after plat-accounts lands (rebase if b00ac6a moves), then message SHAs; then orgs/teams/collaborators/user repos endpoints.

## plat-api, 2026-12-10 ~06:40 UTC: pre-check on accounts3, disk

Gate on platform/api-3@9fa6a14 (router on accounts3 b00ac6a): test:api ✓ (198 s, incl. v3 + gh), test:web ✓
(59 s), unit ✓ (73 s). Full battery stopped on platform-lead's disk rule (9 GiB free): pre-checks now
use BATTERY_SKIP_LARGE=1, full battery only on the commit I push. Deleted 3.2 GiB of my own gate dirs
(killed runs leave them; gate.sh now traps EXIT/INT/TERM to remove its dir).

Next increment drafted outside the tree (agents/plat-api/drafts/v3-accounts.ts, v3-repos.ts): users/:login,
user/orgs, orgs/:org (GET/PATCH), members, memberships, teams CRUD, team memberships, team repos (+ PUT/DELETE
team repo grants), user/repos GET/POST, orgs/:org/repos POST, PATCH/DELETE repo, collaborators (list, check,
PUT with our ref_patterns, DELETE), collaborator permission, repo teams, repo events (GitHub event types from
the feed rows, newest 300, our `githost` field). Written against plat-accounts' promised helpers:
setMembership (accounts/orgs.ts), Account memberships()/teamRepos(slug), setTeamGrant (accounts/grants.ts),
deleteRepo (accounts/create.ts).

Current: platform/api-3@9fa6a14 (router on accounts3); gate: api/web/unit ✓, battery (skip-large) running; next: wait for plat-accounts to land, rebase, full gate with full battery, land, message SHAs; then the drafted endpoints.

Rebased onto plat-accounts' accounts4 067a9ed (on main 006a7ba: collab issues/pulls) as platform/api-4 (6849afd, 7bc86d5).
Conflicts: api.ts (plat-accounts added its own permissionsOf: dropped in favour of api/permissions.ts; refs list
now filters refs/pull/* and adds viewerCanPush), docs/API.md, tests/api/run.mjs (collab.mjs + v3.mjs). vitest 43/43.

Current: platform/api-4@7bc86d5 (router on accounts4); gate: quick pre-check running; next: when plat-accounts lands, rebase if needed, full gate (import-step failures allowed if quoted), land, message SHAs.

Quick pre-check on platform/api-4@7bc86d5: test:api ✓ (305 s), test:web ✓ (62 s), battery 45/45 skip-large (284 s).

Next increment as WIP on platform/api-5@3ac4edf (on api-4): api/v3-accounts.ts, api/v3-repos.ts, router gains
requirement "any" (authenticate if credentials, anonymous otherwise), ghBody() (GitHub's 400 "Problems parsing
JSON"), noContent(). Tests (tests/api/v3.mjs): octokit users/orgs/teams/collaborators/repos/events flows incl.
octokit.paginate over Link; gh api --paginate and -X PUT. docs/API.md: tables for every endpoint, with GitHub
links and the stated differences (no invitations; PATCH repo only visibility, other fields 422; collaborators list
open to readers; user/repos visibility not in the index). Compiles once plat-accounts' helpers land.

Current: platform/api-4@7bc86d5 (landing candidate, pre-check green), platform/api-5@3ac4edf (wip); gate: idle; next: plat-accounts lands → rebase api-4, full gate, land; then api-5 on their helpers.

**Stranded process (plat-api):** an `acceptance:serve` I started with `&` at ~05:45 UTC still listens on
**127.0.0.1:8941** (healthz answers run id 98d7777574e7…), with its engine/runner on ports serve picked; its
state is in my $TMPDIR/plat-api-rGwo. I can't signal it from the sandbox. Avoid 8941. My gates only start
servers through the test runners' --serve (which stop them) on random free ports from bin/gate.sh.

## plat-api, 2026-12-10 ~07:30 UTC: landing turn

plat-accounts landed increment 2 (6177a10). Rebased the router onto it as platform/api-6 (fe671f4, 7e72125).
Conflict: index.ts, where main now also tried collabV3 (collab's /api/v3/repos/:o/:r/{issues,pulls,labels,
milestones,assignees}). Resolved by calling collabV3() unchanged at the top of the router's v3() until collab-model
moves issueRoutes/pullRoutes onto Route (contract sent to collab-model). tsc clean, vitest 46/46. Full gate running
(with the full battery: only import-step failures may be quoted, per lead's temporary rule).

Current: platform/api-6@7e72125 (router on main 6177a10); gate: full gate running; next: land, message SHAs to platform-lead, plat-events2, plat-accounts, ci-lead, search-lead, collab-model, code-lead, web-lead.

Full gate on platform/api-6@7e72125 (on 6177a10): test:api ✓ 150 s, test:web ✓ 54 s, unit ✓ 104 s, battery 55/55 ✓
825 s (large push 283 MB in 132.3 s = 2.1 MB/s, large clone 23.2 s = 12.2 MB/s, 220 pushes 208 s, imports passed).
Main then moved (engine search, web Actions tab, ci actions/commit-states: touches ci/api.ts, which I edit), so
rebased without conflicts as platform/api-7 (22ce0cd, 1ef13f5); vitest 46/46; full gate again (overlap in ci/api.ts).

Current: platform/api-7@1ef13f5 (router on main 30e367c); gate: full gate running; next: land, message SHAs; then add `key` to V3Ctx for collab-model, then api-5.

Full gate on platform/api-7@1ef13f5 ✓: test:api 216 s, test:web 26 s, unit 68 s, battery 55/55 1068 s (large push 129.1 s
2.2 MB/s, large clone 11.1 s 25.4 MB/s, 220 pushes 321 s, import 283 MB in 350.1 s 0.8 MB/s). Main moved (serve/build
scripts, .gitignore, package.json postinstall: no conflict, none of my modules) → platform/api-8@5c72992 on cf1ff29;
landing check (refined rule: quick gate + cargo test) ✓: test:api 131 s, test:web 33 s, cargo test 18 s, battery
45/45 skip-large 190 s. Holding: lead froze main pushes until push-perf 45eccef lands (landing lock held).

Current: platform/api-8@5c72992 (router on cf1ff29); gate: landing check ✓; next: when the lock frees, rebase over 45eccef, quick or full gate by overlap, land, message SHAs.

Main opened at 45eccef (push-perf; touches git.ts/internal.ts/packstore.ts/engine: none of my files). New order
(platform-lead): collab-engine 02db983 (holds the lock, carries plat-accounts' pulls fix) → plat-api → plat-accounts'
increment 3 / leftover test → plat-events2.

Current: platform/api-8@5c72992 (router on cf1ff29, landing check ✓); gate: idle; next: when 02db983 is on main, rebase, quick gate + cargo test if overlap is only call sites (else full under the lock), land, message SHAs.

## plat-api, 2026-12-10: api-9 on 02db983, code's tables absorbed, V3Ctx.key

02db983 is on main, and it brought code's `src/v3mount.ts`: a temporary /api/v3 mount for releases/tags (`releases/routes.ts`) and forks (`forks/routes.ts`), called from api.ts's `route()`. Since my index.ts sends every /api/v3 path to `api/v3.ts`, that mount would have gone dark, so I folded it in on platform/api-9:
- `matchRoute` takes a last `*name` segment that captures the rest of the path (it may be empty), as v3mount's compile() did.
- `codeRoutes(table)` wraps each code route. The router has already done authorize() and can(action); the wrapper builds code's ctx exactly as v3mount did: `repo` = repoRef(policy), `stub`, a boolean `can`, and `principal` from actor plus siteAdmin.
  - One difference: an unparseable owner/repo with no credential now answers 401 instead of 404, like every other repository route.
  - 500s are GitHub-shaped.
  - Behaviour is otherwise unchanged. can() answers 404 before any action check when the caller has no role, which matches v3mount's metadata:read pre-check.
- v3mount.ts keeps only its `V3Ctx`/`Route` types plus `v3json`/`ghError` (what the code modules import). The `v3()` function and the api.ts call are gone.
- Unit test: `*rest` capture, matching-refs order, forks, and releases/latest's action.
- `V3Ctx.key` (`r<id>`, null off repository routes) for collab-model. platform-lead asked for it in this landing.

zsh gotcha: `$T:refs/...` expands `:r` as a modifier, so write `"${T}:refs/locks/landing"`. This cost me two failed lock pushes.

Lock taken at f1876b9; full gate running.

Current: platform/api-9@f1876b9 (router + code tables + key, on 02db983); gate: full, running under the landing lock; next: land ff, release the lock, message platform-lead, collab-model, code-lead, web-lead and the others.

## plat-api, 2026-12-10: landed f1876b9 on main

Full gate on f1876b9, under the landing lock:

| Part | Result | Time | Notes |
|---|---|---|---|
| test:api | ✓ | 275 s | 76 checks |
| test:web | ✓ | 17 s | |
| unit | ✓ | 25 s | |
| battery | 55/55 | 215 s | see below |

Battery measurements:
- large push: 18.4 s (15.3 MB/s);
- clone: 4.3 s (65.2 MB/s);
- 220 pushes: 464 ms each;
- import 283 MB: 8.2 s (34.4 MB/s).

Pushed fast-forward from 02db983, then released the lock. Slip: I pushed before putting the measurements into the commit message, so they are recorded here instead.

SHAs sent to:
- platform-lead;
- collab-model (Route/V3Ctx/key);
- code-lead (codeRoutes);
- web-lead (field names);
- plat-events2, plat-accounts, ci-lead, ci-gateway, search-lead and search-gateway.

api-5 builds on plat-accounts' platform/accounts9@7c7b2ed. The signatures are the same as in accounts7:
- setMembership
- setTeamGrant(env, repo, slug, role)
- deleteRepo(env, repo, ownerType)
- memberships()
- teamRepos(slug, after, limit)

Current: main@f1876b9 (router, code tables, key); gate: green, idle; next: api-5 (orgs/teams/collaborators/permission/repo events) on f1876b9 + accounts9, adapting drafts/v3-accounts.ts and v3-repos.ts; tests and docs.

## plat-api, 2026-12-10: the read side for web-shell (api-11)

At platform-lead's request, the read-only profile and org endpoints come before any writes, built on main. platform/api-11@472e582, on f1876b9:
- New module `api/v3-accounts.ts`:
  - `GET /users/:login` (User, Bot with `agent_owner`, or Organization);
  - `GET /orgs/:org` (members also get `default_repository_permission` and `viewer_role`);
  - `GET /orgs/:org/members` (members see all of them; everyone else gets `[]`, since nothing is public);
  - `GET /orgs/:org/teams` (members only; 404 otherwise, 401 for anonymous callers);
  - `GET /orgs/:org/repos`, `GET /users/:login/repos` and `GET /user/repos`.
- New requirement `"any"`: optional authentication. A bad credential gets 401; with no credential the handler runs anonymously.
- `registry.repoPage(p, after, limit, owner?: {login, all})` gains:
  - an expression index `repos_owner(lower(owner), handle)`;
  - `id`, `owner` and `repoName` on each row (stripped again in /api/repos so its shape stays the same).
- `all` exists because the grants table holds only direct grants: an owner's own repositories and an org's base-role reach aren't in it. So the handler decides:
  - self, or org owner: all repositories, as admin;
  - org member with a base role: all repositories, at least at that role;
  - anyone else: direct grants only.
- Known gaps, documented in docs/API.md:
  - repositories reached only through a team grant;
  - other accounts' public repositories;
  - `visibility` in lists reads "private".
- Lists are keyset pages: Link `next` carries `after`; `page` alone reaches the first 1000.
- Subrequests: the handlers make at most 3, plus 1 for authentication.
- `GET /user/orgs` waits for plat-accounts' increment 3 (`memberships()` on the Account DO).
- tests/api/v3.mjs:
  - octokit: getByUsername ×3, orgs.get member/owner/outsider/anon, listForOrg with Link and `after`, paginate, listForUser, listForAuthenticatedUser, listMembers with role=admin, teams.list 404/401;
  - gh: `gh api --paginate` over the org's repos (per_page=1), and `gh api users/<org>`.
- test:api passed on the first run.

Waiting: plat-events2 holds the lock (33d560f → b88862d, 31 files, likely touching api/v3.ts, registry and docs).

Current: platform/api-11@472e582 (read side of users and orgs); gate: test:api ✓ on f1876b9, full gate pending; next: when b88862d lands, rebase, run the full gate under the lock, land, message platform-lead and web-lead.

## plat-api, 2026-12-10: api-12 on 9c850cc (events landed)

Events moved the cross-repository index to the Index DO (`events/index-do.ts`, fed by a queue). The Registry's repoPage and repo_index are gone. Rebasing api-11 conflicted in api.ts, v3.ts and registry.ts; I took main's side and redid my part:
- New `Index.ownerRepoPage(p, owner, all, after, limit)`:
  - a handle range `owner/`..`owner0` (one-segment handles for `acceptance`);
  - scope: all, or direct access, or `visibility = 'public'`;
  - returns visibility and the direct role (null without one).
- The public-repository gap is closed: public repositories are listed to everyone with `pull`.
- Ids in lists are provisional now, because the index has no repo id. Documented, and mentioned to plat-events2.
- `/user/repos` uses the index's repoPage (direct grants only).
- Tests wait for the index with run.mjs's `until`. Added a public repository check.
- tsc ✓; vitest 56/56; test:api ✓ (all passed).

Lock: platform-lead says collab-web lands next (quick gate) after web-review releases the lock. My rebase had real conflicts, so I need the full gate under the lock after that.

Current: platform/api-12@eb9ce89 (read side of users and orgs, on 9c850cc); gate: test:api ✓, full gate pending; next: once collab-web is in, rebase, take the lock, run the full gate, land, message platform-lead and web-lead.

## plat-api, 2026-12-10: api-13 on 0fe4782 (collab in the router table)

collab-model landed 0fe4782: issues and pulls are now in ROUTES (issues/v3.ts → `collabRoutes`), and collabV3 is gone. The router now has no pre-table mounts. Every /api/v3 path goes through ROUTES.

api-12 rebased onto main as platform/api-13@6225672. The only conflict was the ROUTES list in api/v3.ts, resolved as:
1. platform
2. accounts
3. hooks
4. notifications
5. ci
6. search
7. code (releases, forks)
8. collab

Results so far: pnpm install (frozen) ✓, tsc ✓, vitest 66/66. The full gate is running now.

Main pushes are on hold, per platform-lead, until web-review's five web-only commits land on 740e16c. After that, a rebase over web-only commits touches none of my files, so landing needs only that rebase and, under the clarified rule, no regate beyond the quick gate if anything overlaps.

Current: platform/api-13@6225672 (read side of users and orgs, on 0fe4782); gate: full, running; next: when web-review is in, rebase, land, message platform-lead and web-lead; then org/team/collaborator writes on accounts9.

## plat-api, 2026-12-10: api-13 full gate green

Full gate on platform/api-13@6225672:

| Part | Result | Time |
|---|---|---|
| test:api | ✓ | 312 s |
| test:web | ✓ | 28 s |
| unit | ✓ | 57 s |
| battery | 55/55 | 337 s |

Battery measurements:
- large push: 23.5 s (12.0 MB/s);
- clone: 9.5 s (29.7 MB/s);
- 220 pushes: 635 ms each;
- import: 20.1 s (14.0 MB/s).

Main is on HOLD until web-review lands. Then I rebase, quick gate if anything overlaps, put the measurements in the commit message, land without the lock, and message plat-accounts at once (they take the lock next for accounts14), plus platform-lead and web-lead.

Current: platform/api-13@6225672 (read side of users and orgs); gate: full ✓; next: land when the hold lifts.

## plat-api, 2026-12-10: api-15, the test:web failure pinned down

Quick gate on api-14@853381e (onto 4aed0fa):
- test:api ✓ 254 s;
- battery skip-large ✓ 268 s;
- test:web ✗ on one check, web-review's new "waiting on the author" ("still listed as awaiting a verdict after ada asked a question").

Main then moved: plat-events2's index commits 55a7b01 and fff7075 touch events/index-do.ts. Their public-repo scope fits ownerRepoPage. Rebased clean as api-15@ef603aa; tsc ✓, vitest 68/68, quick pre-check ✓ (test:api 125 s, test:web 19 s, battery skip-large 201 s).

Investigation (bin/webloop.sh, test:web ×3 per commit): 4aed0fa 3/3 pass, api-15 3/3 pass. Overall, 1 failure in 8 runs, and only on mine. The check reads `/` right after posting a comment; `/` lists from the Index DO, which events now feed through a queue. So it's a race with the index under load, not this change, which touches nothing on the reviews page. web-review is told, with the fix: poll as tests/api's `until` does.

Housekeeping:
- gate.sh: `trap 'exit 143' TERM INT HUP` so the EXIT trap runs on a stop; the run dir is printed first and logged (a TaskStop SIGKILL skips traps).
- The large battery only runs while my tip holds the lock.
- Lesson: never edit gate.sh while a gate runs, because bash reads it incrementally (it broke the tail of one run's output).
- tmp/plat-api-rGwo came back (28K): the stranded server from yesterday on port 8941 keeps writing there. Left alone; it's tiny.

Order (platform-lead): plat-accounts takes the lock now for increment 3, then me (full gate under the lock because of the index-do.ts overlap).

Current: platform/api-15@ef603aa (read side of users and orgs, on e2a3007); gate: quick ✓, full pending under the lock; next: after plat-accounts lands, rebase, take the lock, full gate, land, message platform-lead, web-lead and plat-accounts.

## plat-api, 2026-12-10: lock held, full gate on api-16

plat-accounts landed increment 3 at 3c05242 and released the lock. api-15 rebased clean as platform/api-16@9b6e83a; install (frozen) ✓, tsc ✓, vitest 77/77. Increment 3 brings memberships, so `GET /user/orgs` can follow next.

Lock taken following the protocol: the lock commit 8de40dd ("landing lock", holder plat-api, tip 9b6e83a, start time) replaced my first bare-tip push of 9b6e83a. gate.sh now accepts the lock commit or its parent as "my tip" when deciding whether to run the large battery. The full gate (large battery included) is running.

Ports (lead's zsh RANDOM trap): my gate and loop scripts are bash. freeport() picks each port outside any pipeline and skips any port that still answers, so a front still listening after a run is never reused. No change needed.

Current: platform/api-16@9b6e83a (read side of users and orgs, on 3c05242); gate: full, running under my lock 8de40dd; next: land ff, release the lock, message platform-lead, web-lead and plat-accounts; then GET /user/orgs and the org/team/collaborator writes on increment 3.

## plat-api, 2026-12-10: landed 48b2590 (read side of users and orgs)

The full gate on 9b6e83a passed under my lock:

| Check | Result | Time |
|---|---|---|
| test:api | passed | 161 s |
| test:web | passed | 60 s |
| unit | passed | 88 s |
| battery | 55/55 | 474 s |

Large push 10.1 s (27.1 MiB/s), clone 5.1 s, import 9.0 s.

While the gate ran, plat-events2 landed three apps/web commits (a47900d) during my lock. I rebased cleanly as api-17@0b16d1e and ran the quick gate: test:api 80 s, test:web 20 s, battery skip-large 93 s. I amended the commit message with both gates' numbers (same tree), pushed ff a47900d..48b2590 and released the lock. SHA sent to platform-lead, web-lead and plat-accounts.

Next: `GET /user/orgs` (increment 3's memberships), then the write side from drafts/ (org PATCH, memberships, team CRUD and members, team repos, collaborators, permission, repo PATCH/DELETE, repo events), adapted to increment 3's final API.

Current: main@48b2590 (read side of users and orgs); gate: green, idle; next: api-18 from 48b2590, /user/orgs and the write side.

## plat-api, 2026-12-10: api-18, real ids and /user/orgs

At platform-lead's request ("GitHub clients key on ids"), platform/api-18@2a6818e on 48b2590 makes ids real everywhere:
- Index DO: a `repos.id` column (an ALTER, guarded like gone_seq), set from `ev.repo.id` on every non-stale event. repoPage and ownerRepoPage return `id`. plat-events2 is told; their org-facts change touches ownerRepoPage too, and whoever lands second rebases. They'll make `role` the effective role, which closes the team-reach gap.
- Repository owners: from the account in hand, or one `registry.accounts()` for a page's owners (/user/repos). `GET /repos/:o/:r` looks up the owner's id in parallel with its two Repo DO calls.
- Teams: `teams()` returns `tid`. The v3 id is orgId × 1,000,000 + tid (never reused within an org). Teams made before ids were counted keep the derived id.
- `GET /user/orgs`: `memberships()` on the caller's Account DO (≤ 500), then the Registry for ids. It adds our `role` (admin/member).
- Tests: ids agree across /repos, /users/:u/repos, /user/repos and /orgs/:org/repos, and for owners, members (/users/:u vs /orgs/:org/members), the org, and teams. Plus /user/orgs as member, owner, outsider and anonymous. test:api passed; vitest 77/77.
- Docs updated: the "Ids" paragraph and /user/orgs.

Order (platform-lead): web-review 99c8a31 → collab ea757b5 → push-perf 6223efd (full gate, lock) → platform. No pushes until push-perf announces.

Current: platform/api-18@2a6818e (real ids, /user/orgs, on 48b2590); gate: full pre-check (skip-large, no lock) running; next: after push-perf lands, rebase, take the lock, full gate, land; then the write side.

## plat-api, 2026-12-10: api-20, org writes and repository creation

New module `api/v3-orgs.ts`. Every change goes through plat-accounts' helpers, as they asked, with the caller as the event actor (`actorOf(actor.name, kind, subject.id)`; setTeamGrant takes the repo Actor):
- `PATCH /orgs/:org` (default_repository_permission);
- `GET /orgs/:org/members/:u` (204/404);
- `GET/PUT /orgs/:org/memberships/:u` (no invitations: members join at once; `admin` ↔ owner);
- `DELETE /orgs/:org/members/:u` and `/memberships/:u` (owners, or a member for themselves);
- teams:
  - `POST /orgs/:org/teams`, `GET/DELETE …/teams/:slug`;
  - `GET …/teams/:slug/members`, `GET/PUT/DELETE …/teams/:slug/memberships/:u` (org members only: 422 with a hint);
  - `PUT/DELETE …/teams/:slug/repos/:owner/:repo` {permission};
- `POST /user/repos` and `/orgs/:org/repos` (owners and site admins).

Also: `ghBody()` in v3.ts (an empty body is `{}`; GitHub's 400s otherwise).

Not yet: `GET …/teams/:slug/repos`. plat-accounts' teamRepos has no ids, so it waits for an index lookup. That and collaborators, permission, repository PATCH/DELETE, repository teams and repository events are increment B.

Tests (octokit) cover:
- the base permission reaching a member;
- 403 for members and 404 for outsiders;
- membership state and role;
- team create, get, duplicate, member add (non-member 422), team list;
- a team repo grant giving push;
- removing team membership dropping it, self-leave giving 404;
- team delete;
- creating repositories: same id via get, a taken name 422, member 403 in the org, an org public repo, a bad name 422.

The gh paginate check now expects made-in-org too. test:api passed on api-19.

Rebased api-18 and api-19 together onto b3608ff as platform/api-20@98beb15 (2 commits); tsc ✓, vitest 77/77. gate.sh drops PORT (the runners pick free ports since b3608ff).

Order: ci-gateway, then collab-engine/3 under the lock, then platform.

Current: platform/api-20@98beb15 (real ids, /user/orgs, org writes, repo creation; on b3608ff); gate: full pre-check (skip-large) running; next: after collab-engine/3 lands, rebase, take the lock, full gate, land; then increment B.

## plat-api, 2026-12-10: api-22, repository administration (MODEL §4 is now complete)

platform/api-22@ced5a31 = api-20 + two commits.

1. A fix. ownerView lists a member's teams by **id** (can() matches grants by id), so team membership reads now find the team and compare its id. The commit adds a test for it.
2. New module `api/v3-repos.ts`. Actions are checked by the router; changes go through the Repo DO with Actor {repo handle, caller}.
   - `PATCH /repos/:o/:r` (visibility/private; other fields 422).
   - `DELETE /repos/:o/:r` (deleteRepo; 403 for acceptance; 503 with Retry-After while events are unsent).
   - Collaborators:
     - list (≤ 500, with `ref_patterns`);
     - check (any source);
     - `/permission`, via roleOf over the account, the Repo DO's policy(login) and the owner's ownerView, so all sources count;
     - PUT (201 invitation shape with `accepted: true`, or 204; `ref_patterns`);
     - DELETE.
   - `GET /repos/:o/:r/teams`: real team ids.
   - `GET /repos/:o/:r/events`: from the Index DO's feed, read as admin after metadata:read; newest first, ≤ 300. `ref.updated` maps to Push/Create/Delete; other types become `<Pascal>Event`; ours: `githost`.
   - RPC typing makes `events()` `never`, so I cast through unknown.

Tests (octokit) cover:
- collaborator add/again/list/check/permission (write/admin/none), writer 403, outsider 404, bad permission 422, remove → 404;
- PATCH public/anonymous/private, unsupported 422, reader 403;
- repo teams;
- events paged with Link, PushEvent present, newest first, outsider 404;
- delete 403/403/204 (polling past 503), then 404.

test:api passed. Docs: "Repository administration" table.

Still open: `GET /orgs/:org/teams/:slug/repos` (teamRepos has no repo ids yet).

Current: platform/api-22@ced5a31 (ids, /user/orgs, org writes, repo creation, repository admin; on b3608ff); gate: test:api ✓ (full pre-check was on api-20); next: when collab-engine/3 is in, rebase, take the lock, full gate, land all four commits, message platform-lead and web-lead.

## plat-api, 2026-12-10: api-23 rebased onto main, pre-check green

Landing now follows LANDING.md on program main. api-22 is #13 (lock), after #11 code-browse and #12 ci rid-keys. Before any push: read LANDING.md; after landing, mark my row "landed <sha>", message the next lock entry's lead, and tell platform-lead.

Rebased as platform/api-23@003f728 onto main with collab-engine/3. The only conflict was the import beside `protectionRoutes` (pulls/protection.ts); I kept both. tsc ✓, vitest 83/83.

Pre-check gate without the lock, so the battery skipped its large part:

| Check | Result | Time |
|---|---|---|
| test:api | ✓ | 417 s |
| test:web | ✓ | 32 s |
| unit | ✓ | 51 s |
| battery (skip-large) | ✓ | 153 s |

Before landing, once #9 is in: switch html_url and the docs to collab-model's repoHtmlUrl, and rebase over the URL move (#8).

Current: platform/api-23@003f728 (ids, /user/orgs, org writes, repo creation, repo admin); gate: pre-check ✓; next: keep rebased; at #13, take the lock, run the full gate, land, mark LANDING.md.

## plat-api, 2026-12-10: api-25 on d43e022, next lock entry (#13)

- api-24@7f1356b switches repositories' html_url to collab-model's repoHtmlUrl (/<owner>/<name>). Quick pre-check on it: test:api 213 s, test:web 35 s, battery (skip-large) 137 s, all green.
- #12 landed at d43e022. Rebased clean as platform/api-25@968fbb7 (5 commits); tsc ✓.
- Locks are now taken only with collab's projects/collab/tools/take-lock.sh, which refuses while the lock is held and waits ≤ 10 min for any row "green on" main's tip. plat-events2's #5 is rebasing onto d43e022 and gets its window first.

Current: platform/api-25@968fbb7 (ids, /user/orgs, org writes, repo creation, repo admin, repoHtmlUrl); gate: quick ✓ on 7f1356b; next: when #5 lands (or its window passes), rebase, take-lock.sh, full gate, land, mark LANDING.md #13, message the next lock entry and platform-lead.

## plat-api, 2026-12-10: #13 holds the lock; third in lead's exclusive order

- #5 org-facts landed at 81a6700. Rebased clean as platform/api-27@7b8da8d (5 commits: real ids + /user/orgs, org writes + repo creation, the team-id fix, repository administration, repoHtmlUrl). org-facts' effective role and my repos.id column coexist in ownerRepoPage. tsc ✓, vitest 98/98.
- Lock taken with collab's take-lock.sh (from program main, now 5 args: `… plat-api "full gate, api-27" 13`): lock aa58796, parent 7b8da8d.
- The full gate on 7b8da8d (large battery, since the lock's parent is my tip) is running: gate-logs/7b8da8d-061527, test:api first.
- Lead's exclusive order (LANDING.md): #9c collab-engine, then #20 collab-web, then **#13 me**, then #24 plat-accounts' sweep test. I hold the lock but push third: after #20's SHA, rebase onto it, rerun per the narrow rule (or the full gate if #9c/#20 touch my files or git paths), land, announce to all leads, mark LANDING.md, release.
- Earlier pre-check on api-24@7f1356b: quick ✓ (test:api 213 s, test:web 35 s, battery skip-large 137 s).

Current: platform/api-27@7b8da8d (MODEL §4 complete at /api/v3, on 81a6700); gate: full running under lock aa58796; next: wait for #20's SHA, rebase, rerun, land, announce, mark #13, release.

## plat-api, 2026-12-10: #13 under the lock on df5b96a

- At 14:15Z take-lock.sh let #13 through ahead of #9c and #20. Lead's exclusive order wasn't in LANDING.md yet, and the script checked only lock rows. Lead and collab-lead agreed it was nobody's fault on our side.
- I released the lock, stopped the gate and deleted its run dir.
- Holds are now machine-checked: collab's may-push.sh / take-lock.sh / land.sh on program main (01ac47e).
  - My bin/land.sh <entry> [lock] wraps collab's `land.sh <githost> <program> <entry> [plat-api]`; the holder is given only in lock mode.
  - `DRY=1` runs only the check.
  - Lock commits read "plat-api | tip | gate (LANDING #13) | start".
- #9c landed f320633 and #20 landed df5b96a.
- Rebased clean as platform/api-28@7ddb797; install ✓, tsc ✓, vitest 98/98.
- Lock 6be3b8f taken through take-lock.sh. The full gate (large battery) is running.

Current: platform/api-28@7ddb797 (MODEL §4 complete at /api/v3, repoHtmlUrl; on df5b96a); gate: full running under lock 6be3b8f; next: land via bin/land.sh 13 lock, release, mark LANDING.md #13, announce to all leads, tell plat-accounts #24 is next.

## 2026-12-10T14:52Z — #13 landed 2cda04a (plat-api)
- Full gate under lock 6be3b8f on 7ddb797, same tree: test:api 162 s, test:web 54 s, unit 35 s (vitest 98/98), battery 56/0 in 412 s (large push 5.6 s at 49.0 MiB/s, clone 4.1 s, import 31.2 s).
- Amended the commit message with these numbers, tree unchanged; pushed through collab's land.sh (may-push ok). Lock released; LANDING row marked (program 0e0e29a); leads and plat-accounts (#24 next) told.
- Still open in the goal: GET /orgs/:org/teams/:slug/repos (needs repo ids in teamRepos).

Current: main@2cda04a (#13 landed); gate: none running; next: teams/:slug/repos on a new branch off main, quick entry
