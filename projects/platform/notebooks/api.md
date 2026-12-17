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
- plat-accounts: increment 2 (platform/accounts2 f6dc29c; squashing to accounts3) brings Account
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

**First landing candidate** (32c057b on 7ba5904): router; ci + search mounted; `GET /user`,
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
(c42ec82 → 32c057b, never on main); from now on the branch only moves forward.

Current: platform/api@32c057b (router + ci/search mounts + GET /user, /repos/:o/:r + UI permission fields, on main 7ba5904); gate: full gate running, test:api green (262 s), web/unit/battery pending; next: land on main, send SHA to platform-lead/ci/search/web/code/collab leads, then org/team/collaborator endpoints on plat-accounts' accounts3.

## plat-api, 2026-12-10 (after the restarts)

First full gate on 32c057b: test:api ✓ (262 s, ci + v3 + gh), test:web ✓ (45 s), unit ✗ (2 of my
own assertions: /api refs shape gained viewerCanPush; Link param order), battery ✗ in 1 s: port
18953 was another agent's server. Fixed both tests (9090ec8); gate.sh now picks random free ports
(20000-39999, probed with curl). Unit then ✓; the battery was killed by the platform restart.
Rebased onto 2f1b886 (web) as a41c93b+4d83d57, pushed as platform/api-2 (new branch name so no
branch is ever rewritten). Landing order (platform-lead): plat-accounts inc. 2, then me (rebased
onto it, adapting to authorize(env, req, RepoName)), then plat-events2.

Current: platform/api-2@4d83d57 (router candidate on 2f1b886); gate: full gate running on 4d83d57 as a pre-check; next: rebase onto plat-accounts' landing, adapt, full gate, land, message SHAs.

## plat-api, 2026-12-10: rebased onto plat-accounts' accounts3

Rebased onto origin/platform/accounts3 c828b17 (increment 2) as platform/api-3 (1338b4f, 5179860).
Adapted: v3.ts uses authenticate(env, req) for "user" routes and authorize(env, req, parseRepo(owner/name))
for repository routes; ctx gains `auth` (Authenticated) and `full` is now a RepoName {owner, name,
full, handle}. GET /repos/:o/:r reads the Repo DO's accessInfo() + summary() (2 calls, parallel;
real ids now). /api/v3/user/tokens + /users/:login/tokens moved from api.ts's v3() into the router
as "user" routes over plat-accounts' tokenRoutes() unchanged. vitest 40/40.

Mistake: the 4d83d57 gate ran while I rebased the same tree (test:api exit 2, web/unit fail): invalid,
stopped. Rule for me: never change the githost tree while a gate runs on it.

Current: platform/api-3@5179860 (router on accounts3 c828b17); gate: full gate running; next: land after plat-accounts lands (rebase if c828b17 moves), then message SHAs; then orgs/teams/collaborators/user repos endpoints.

## plat-api, 2026-12-10 ~06:40 UTC: pre-check on accounts3, disk

Gate on platform/api-3@5179860 (router on accounts3 c828b17): test:api ✓ (198 s, incl. v3 + gh), test:web ✓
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

Current: platform/api-3@5179860 (router on accounts3); gate: api/web/unit ✓, battery (skip-large) running; next: wait for plat-accounts to land, rebase, full gate with full battery, land, message SHAs; then the drafted endpoints.

Rebased onto plat-accounts' accounts4 b66c5eb (on main f58f433: collab issues/pulls) as platform/api-4 (ad4d8ea, 4fce4ef).
Conflicts: api.ts (plat-accounts added its own permissionsOf: dropped in favour of api/permissions.ts; refs list
now filters refs/pull/* and adds viewerCanPush), docs/API.md, tests/api/run.mjs (collab.mjs + v3.mjs). vitest 43/43.

Current: platform/api-4@4fce4ef (router on accounts4); gate: quick pre-check running; next: when plat-accounts lands, rebase if needed, full gate (import-step failures allowed if quoted), land, message SHAs.

Quick pre-check on platform/api-4@4fce4ef: test:api ✓ (305 s), test:web ✓ (62 s), battery 45/45 skip-large (284 s).

Next increment as WIP on platform/api-5@267b4b5 (on api-4): api/v3-accounts.ts, api/v3-repos.ts, router gains
requirement "any" (authenticate if credentials, anonymous otherwise), ghBody() (GitHub's 400 "Problems parsing
JSON"), noContent(). Tests (tests/api/v3.mjs): octokit users/orgs/teams/collaborators/repos/events flows incl.
octokit.paginate over Link; gh api --paginate and -X PUT. docs/API.md: tables for every endpoint, with GitHub
links and the stated differences (no invitations; PATCH repo only visibility, other fields 422; collaborators list
open to readers; user/repos visibility not in the index). Compiles once plat-accounts' helpers land.

Current: platform/api-4@4fce4ef (landing candidate, pre-check green), platform/api-5@267b4b5 (wip); gate: idle; next: plat-accounts lands → rebase api-4, full gate, land; then api-5 on their helpers.

**Stranded process (plat-api):** an `acceptance:serve` I started with `&` at ~05:45 UTC still listens on
**127.0.0.1:8941** (healthz answers run id 98d7777574e7…), with its engine/runner on ports serve picked; its
state is in my $TMPDIR/plat-api-rGwo. I can't signal it from the sandbox. Avoid 8941. My gates only start
servers through the test runners' --serve (which stop them) on random free ports from bin/gate.sh.

## plat-api, 2026-12-10 ~07:30 UTC: landing turn

plat-accounts landed increment 2 (541c098). Rebased the router onto it as platform/api-6 (2ae9cf8, 4efcfce).
Conflict: index.ts, where main now also tried collabV3 (collab's /api/v3/repos/:o/:r/{issues,pulls,labels,
milestones,assignees}). Resolved by calling collabV3() unchanged at the top of the router's v3() until collab-model
moves issueRoutes/pullRoutes onto Route (contract sent to collab-model). tsc clean, vitest 46/46. Full gate running
(with the full battery: only import-step failures may be quoted, per lead's temporary rule).

Current: platform/api-6@4efcfce (router on main 541c098); gate: full gate running; next: land, message SHAs to platform-lead, plat-events2, plat-accounts, ci-lead, search-lead, collab-model, code-lead, web-lead.

Full gate on platform/api-6@4efcfce (on 541c098): test:api ✓ 150 s, test:web ✓ 54 s, unit ✓ 104 s, battery 55/55 ✓
825 s (large push 283 MB in 132.3 s = 2.1 MB/s, large clone 23.2 s = 12.2 MB/s, 220 pushes 208 s, imports passed).
Main then moved (engine search, web Actions tab, ci actions/commit-states: touches ci/api.ts, which I edit), so
rebased without conflicts as platform/api-7 (d3cd5a3, 0d811b6); vitest 46/46; full gate again (overlap in ci/api.ts).

Current: platform/api-7@0d811b6 (router on main 8a19dab); gate: full gate running; next: land, message SHAs; then add `key` to V3Ctx for collab-model, then api-5.

Full gate on platform/api-7@0d811b6 ✓: test:api 216 s, test:web 26 s, unit 68 s, battery 55/55 1068 s (large push 129.1 s
2.2 MB/s, large clone 11.1 s 25.4 MB/s, 220 pushes 321 s, import 283 MB in 350.1 s 0.8 MB/s). Main moved (serve/build
scripts, .gitignore, package.json postinstall: no conflict, none of my modules) → platform/api-8@5c72992 on bb33095;
landing check (refined rule: quick gate + cargo test) ✓: test:api 131 s, test:web 33 s, cargo test 18 s, battery
45/45 skip-large 190 s. Holding: lead froze main pushes until push-perf 6e7b68b lands (landing lock held).

Current: platform/api-8@5c72992 (router on bb33095); gate: landing check ✓; next: when the lock frees, rebase over 6e7b68b, quick or full gate by overlap, land, message SHAs.

Main opened at 6e7b68b (push-perf; touches git.ts/internal.ts/packstore.ts/engine: none of my files). New order
(platform-lead): collab-engine 5c54cae (holds the lock, carries plat-accounts' pulls fix) → plat-api → plat-accounts'
increment 3 / leftover test → plat-events2.

Current: platform/api-8@5c72992 (router on bb33095, landing check ✓); gate: idle; next: when 5c54cae is on main, rebase, quick gate + cargo test if overlap is only call sites (else full under the lock), land, message SHAs.

## plat-api, 2026-12-10: api-9 on 5c54cae, code's tables absorbed, V3Ctx.key

5c54cae is on main, and it brought code's `src/v3mount.ts`: a temporary /api/v3 mount for releases/tags (`releases/routes.ts`) and forks (`forks/routes.ts`), called from api.ts's `route()`. Since my index.ts sends every /api/v3 path to `api/v3.ts`, that mount would have gone dark, so I folded it in on platform/api-9:
- `matchRoute` takes a last `*name` segment that captures the rest of the path (it may be empty), as v3mount's compile() did.
- `codeRoutes(table)` wraps each code route. The router has already done authorize() and can(action); the wrapper builds code's ctx exactly as v3mount did: `repo` = repoRef(policy), `stub`, a boolean `can`, and `principal` from actor plus siteAdmin.
  - One difference: an unparseable owner/repo with no credential now answers 401 instead of 404, like every other repository route.
  - 500s are GitHub-shaped.
  - Behaviour is otherwise unchanged. can() answers 404 before any action check when the caller has no role, which matches v3mount's metadata:read pre-check.
- v3mount.ts keeps only its `V3Ctx`/`Route` types plus `v3json`/`ghError` (what the code modules import). The `v3()` function and the api.ts call are gone.
- Unit test: `*rest` capture, matching-refs order, forks, and releases/latest's action.
- `V3Ctx.key` (`r<id>`, null off repository routes) for collab-model. platform-lead asked for it in this landing.

zsh gotcha: `$T:refs/...` expands `:r` as a modifier, so write `"${T}:refs/locks/landing"`. This cost me two failed lock pushes.

Lock taken at 676825a; full gate running.

Current: platform/api-9@676825a (router + code tables + key, on 5c54cae); gate: full, running under the landing lock; next: land ff, release the lock, message platform-lead, collab-model, code-lead, web-lead and the others.

## plat-api, 2026-12-10: landed 676825a on main

Full gate on 676825a, under the landing lock:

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

Pushed fast-forward from 5c54cae, then released the lock. Slip: I pushed before putting the measurements into the commit message, so they are recorded here instead.

SHAs sent to:
- platform-lead;
- collab-model (Route/V3Ctx/key);
- code-lead (codeRoutes);
- web-lead (field names);
- plat-events2, plat-accounts, ci-lead, ci-gateway, search-lead and search-gateway.

api-5 builds on plat-accounts' platform/accounts9@19a6451. The signatures are the same as in accounts7:
- setMembership
- setTeamGrant(env, repo, slug, role)
- deleteRepo(env, repo, ownerType)
- memberships()
- teamRepos(slug, after, limit)

Current: main@676825a (router, code tables, key); gate: green, idle; next: api-5 (orgs/teams/collaborators/permission/repo events) on 676825a + accounts9, adapting drafts/v3-accounts.ts and v3-repos.ts; tests and docs.

## plat-api, 2026-12-10: the read side for web-shell (api-11)

At platform-lead's request, the read-only profile and org endpoints come before any writes, built on main. platform/api-11@0bed2f9, on 676825a:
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

Current: platform/api-11@0bed2f9 (read side of users and orgs); gate: test:api ✓ on 676825a, full gate pending; next: when b88862d lands, rebase, run the full gate under the lock, land, message platform-lead and web-lead.

## plat-api, 2026-12-10: api-12 on bdfc1af (events landed)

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

Current: platform/api-12@37aa7dd (read side of users and orgs, on bdfc1af); gate: test:api ✓, full gate pending; next: once collab-web is in, rebase, take the lock, run the full gate, land, message platform-lead and web-lead.

## plat-api, 2026-12-10: api-13 on b3362a4 (collab in the router table)

collab-model landed b3362a4: issues and pulls are now in ROUTES (issues/v3.ts → `collabRoutes`), and collabV3 is gone. The router now has no pre-table mounts. Every /api/v3 path goes through ROUTES.

api-12 rebased onto main as platform/api-13@a23f7fd. The only conflict was the ROUTES list in api/v3.ts, resolved as:
1. platform
2. accounts
3. hooks
4. notifications
5. ci
6. search
7. code (releases, forks)
8. collab

Results so far: pnpm install (frozen) ✓, tsc ✓, vitest 66/66. The full gate is running now.

Main pushes are on hold, per platform-lead, until web-review's five web-only commits land on 416e17a. After that, a rebase over web-only commits touches none of my files, so landing needs only that rebase and, under the clarified rule, no regate beyond the quick gate if anything overlaps.

Current: platform/api-13@a23f7fd (read side of users and orgs, on b3362a4); gate: full, running; next: when web-review is in, rebase, land, message platform-lead and web-lead; then org/team/collaborator writes on accounts9.

## plat-api, 2026-12-10: api-13 full gate green

Full gate on platform/api-13@a23f7fd:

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

Current: platform/api-13@a23f7fd (read side of users and orgs); gate: full ✓; next: land when the hold lifts.

## plat-api, 2026-12-10: api-15, the test:web failure pinned down

Quick gate on api-14@518c19e (onto 8668e5e):
- test:api ✓ 254 s;
- battery skip-large ✓ 268 s;
- test:web ✗ on one check, web-review's new "waiting on the author" ("still listed as awaiting a verdict after ada asked a question").

Main then moved: plat-events2's index commits 27dcfae and 8533a89 touch events/index-do.ts. Their public-repo scope fits ownerRepoPage. Rebased clean as api-15@cd13142; tsc ✓, vitest 68/68, quick pre-check ✓ (test:api 125 s, test:web 19 s, battery skip-large 201 s).

Investigation (bin/webloop.sh, test:web ×3 per commit): 8668e5e 3/3 pass, api-15 3/3 pass. Overall, 1 failure in 8 runs, and only on mine. The check reads `/` right after posting a comment; `/` lists from the Index DO, which events now feed through a queue. So it's a race with the index under load, not this change, which touches nothing on the reviews page. web-review is told, with the fix: poll as tests/api's `until` does.

Housekeeping:
- gate.sh: `trap 'exit 143' TERM INT HUP` so the EXIT trap runs on a stop; the run dir is printed first and logged (a TaskStop SIGKILL skips traps).
- The large battery only runs while my tip holds the lock.
- Lesson: never edit gate.sh while a gate runs, because bash reads it incrementally (it broke the tail of one run's output).
- tmp/plat-api-rGwo came back (28K): the stranded server from yesterday on port 8941 keeps writing there. Left alone; it's tiny.

Order (platform-lead): plat-accounts takes the lock now for increment 3, then me (full gate under the lock because of the index-do.ts overlap).

Current: platform/api-15@cd13142 (read side of users and orgs, on 5638666); gate: quick ✓, full pending under the lock; next: after plat-accounts lands, rebase, take the lock, full gate, land, message platform-lead, web-lead and plat-accounts.

## plat-api, 2026-12-10: lock held, full gate on api-16

plat-accounts landed increment 3 at c2091a3 and released the lock. api-15 rebased clean as platform/api-16@6a6aa5f; install (frozen) ✓, tsc ✓, vitest 77/77. Increment 3 brings memberships, so `GET /user/orgs` can follow next.

Lock taken following the protocol: the lock commit 8de40dd ("landing lock", holder plat-api, tip 6a6aa5f, start time) replaced my first bare-tip push of 6a6aa5f. gate.sh now accepts the lock commit or its parent as "my tip" when deciding whether to run the large battery. The full gate (large battery included) is running.

Ports (lead's zsh RANDOM trap): my gate and loop scripts are bash. freeport() picks each port outside any pipeline and skips any port that still answers, so a front still listening after a run is never reused. No change needed.

Current: platform/api-16@6a6aa5f (read side of users and orgs, on c2091a3); gate: full, running under my lock 8de40dd; next: land ff, release the lock, message platform-lead, web-lead and plat-accounts; then GET /user/orgs and the org/team/collaborator writes on increment 3.

## plat-api, 2026-12-10: landed 485d767 (read side of users and orgs)

The full gate on 6a6aa5f passed under my lock:

| Check | Result | Time |
|---|---|---|
| test:api | passed | 161 s |
| test:web | passed | 60 s |
| unit | passed | 88 s |
| battery | 55/55 | 474 s |

Large push 10.1 s (27.1 MiB/s), clone 5.1 s, import 9.0 s.

While the gate ran, plat-events2 landed three apps/web commits (d79e3a1) during my lock. I rebased cleanly as api-17@33353e6 and ran the quick gate: test:api 80 s, test:web 20 s, battery skip-large 93 s. I amended the commit message with both gates' numbers (same tree), pushed ff d79e3a1..485d767 and released the lock. SHA sent to platform-lead, web-lead and plat-accounts.

Next: `GET /user/orgs` (increment 3's memberships), then the write side from drafts/ (org PATCH, memberships, team CRUD and members, team repos, collaborators, permission, repo PATCH/DELETE, repo events), adapted to increment 3's final API.

Current: main@485d767 (read side of users and orgs); gate: green, idle; next: api-18 from 485d767, /user/orgs and the write side.

## plat-api, 2026-12-10: api-18, real ids and /user/orgs

At platform-lead's request ("GitHub clients key on ids"), platform/api-18@5bfbdcc on 485d767 makes ids real everywhere:
- Index DO: a `repos.id` column (an ALTER, guarded like gone_seq), set from `ev.repo.id` on every non-stale event. repoPage and ownerRepoPage return `id`. plat-events2 is told; their org-facts change touches ownerRepoPage too, and whoever lands second rebases. They'll make `role` the effective role, which closes the team-reach gap.
- Repository owners: from the account in hand, or one `registry.accounts()` for a page's owners (/user/repos). `GET /repos/:o/:r` looks up the owner's id in parallel with its two Repo DO calls.
- Teams: `teams()` returns `tid`. The v3 id is orgId × 1,000,000 + tid (never reused within an org). Teams made before ids were counted keep the derived id.
- `GET /user/orgs`: `memberships()` on the caller's Account DO (≤ 500), then the Registry for ids. It adds our `role` (admin/member).
- Tests: ids agree across /repos, /users/:u/repos, /user/repos and /orgs/:org/repos, and for owners, members (/users/:u vs /orgs/:org/members), the org, and teams. Plus /user/orgs as member, owner, outsider and anonymous. test:api passed; vitest 77/77.
- Docs updated: the "Ids" paragraph and /user/orgs.

Order (platform-lead): web-review 99c8a31 → collab 63b7ebc → push-perf 6223efd (full gate, lock) → platform. No pushes until push-perf announces.

Current: platform/api-18@5bfbdcc (real ids, /user/orgs, on 485d767); gate: full pre-check (skip-large, no lock) running; next: after push-perf lands, rebase, take the lock, full gate, land; then the write side.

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

Rebased api-18 and api-19 together onto 1732b28 as platform/api-20@3c799d6 (2 commits); tsc ✓, vitest 77/77. gate.sh drops PORT (the runners pick free ports since 1732b28).

Order: ci-gateway, then collab-engine/3 under the lock, then platform.

Current: platform/api-20@3c799d6 (real ids, /user/orgs, org writes, repo creation; on 1732b28); gate: full pre-check (skip-large) running; next: after collab-engine/3 lands, rebase, take the lock, full gate, land; then increment B.

## plat-api, 2026-12-10: api-22, repository administration (MODEL §4 is now complete)

platform/api-22@ff68f0d = api-20 + two commits.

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

Current: platform/api-22@ff68f0d (ids, /user/orgs, org writes, repo creation, repository admin; on 1732b28); gate: test:api ✓ (full pre-check was on api-20); next: when collab-engine/3 is in, rebase, take the lock, full gate, land all four commits, message platform-lead and web-lead.

## plat-api, 2026-12-10: api-23 rebased onto main, pre-check green

Landing now follows LANDING.md on program main. api-22 is #13 (lock), after #11 code-browse and #12 ci rid-keys. Before any push: read LANDING.md; after landing, mark my row "landed <sha>", message the next lock entry's lead, and tell platform-lead.

Rebased as platform/api-23@35c16a7 onto main with collab-engine/3. The only conflict was the import beside `protectionRoutes` (pulls/protection.ts); I kept both. tsc ✓, vitest 83/83.

Pre-check gate without the lock, so the battery skipped its large part:

| Check | Result | Time |
|---|---|---|
| test:api | ✓ | 417 s |
| test:web | ✓ | 32 s |
| unit | ✓ | 51 s |
| battery (skip-large) | ✓ | 153 s |

Before landing, once #9 is in: switch html_url and the docs to collab-model's repoHtmlUrl, and rebase over the URL move (#8).

Current: platform/api-23@35c16a7 (ids, /user/orgs, org writes, repo creation, repo admin); gate: pre-check ✓; next: keep rebased; at #13, take the lock, run the full gate, land, mark LANDING.md.

## plat-api, 2026-12-10: api-25 on 6e766ac, next lock entry (#13)

- api-24@b3b929d switches repositories' html_url to collab-model's repoHtmlUrl (/<owner>/<name>). Quick pre-check on it: test:api 213 s, test:web 35 s, battery (skip-large) 137 s, all green.
- #12 landed at 6e766ac. Rebased clean as platform/api-25@15a2163 (5 commits); tsc ✓.
- Locks are now taken only with collab's projects/collab/tools/take-lock.sh, which refuses while the lock is held and waits ≤ 10 min for any row "green on" main's tip. plat-events2's #5 is rebasing onto 6e766ac and gets its window first.

Current: platform/api-25@15a2163 (ids, /user/orgs, org writes, repo creation, repo admin, repoHtmlUrl); gate: quick ✓ on b3b929d; next: when #5 lands (or its window passes), rebase, take-lock.sh, full gate, land, mark LANDING.md #13, message the next lock entry and platform-lead.

## plat-api, 2026-12-10: #13 holds the lock; third in lead's exclusive order

- #5 org-facts landed at 1a85844. Rebased clean as platform/api-27@1e13f1f (5 commits: real ids + /user/orgs, org writes + repo creation, the team-id fix, repository administration, repoHtmlUrl). org-facts' effective role and my repos.id column coexist in ownerRepoPage. tsc ✓, vitest 98/98.
- Lock taken with collab's take-lock.sh (from program main, now 5 args: `… plat-api "full gate, api-27" 13`): lock aa58796, parent 1e13f1f.
- The full gate on 1e13f1f (large battery, since the lock's parent is my tip) is running: gate-logs/1e13f1f-061527, test:api first.
- Lead's exclusive order (LANDING.md): #9c collab-engine, then #20 collab-web, then **#13 me**, then #24 plat-accounts' sweep test. I hold the lock but push third: after #20's SHA, rebase onto it, rerun per the narrow rule (or the full gate if #9c/#20 touch my files or git paths), land, announce to all leads, mark LANDING.md, release.
- Earlier pre-check on api-24@b3b929d: quick ✓ (test:api 213 s, test:web 35 s, battery skip-large 137 s).

Current: platform/api-27@1e13f1f (MODEL §4 complete at /api/v3, on 1a85844); gate: full running under lock aa58796; next: wait for #20's SHA, rebase, rerun, land, announce, mark #13, release.

## plat-api, 2026-12-10: #13 under the lock on 0136020

- At 14:15Z take-lock.sh let #13 through ahead of #9c and #20. Lead's exclusive order wasn't in LANDING.md yet, and the script checked only lock rows. Lead and collab-lead agreed it was nobody's fault on our side.
- I released the lock, stopped the gate and deleted its run dir.
- Holds are now machine-checked: collab's may-push.sh / take-lock.sh / land.sh on program main (2c02d89).
  - My bin/land.sh <entry> [lock] wraps collab's `land.sh <githost> <program> <entry> [plat-api]`; the holder is given only in lock mode.
  - `DRY=1` runs only the check.
  - Lock commits read "plat-api | tip | gate (LANDING #13) | start".
- #9c landed a4b971c and #20 landed 0136020.
- Rebased clean as platform/api-28@5388dba; install ✓, tsc ✓, vitest 98/98.
- Lock 6be3b8f taken through take-lock.sh. The full gate (large battery) is running.

Current: platform/api-28@5388dba (MODEL §4 complete at /api/v3, repoHtmlUrl; on 0136020); gate: full running under lock 6be3b8f; next: land via bin/land.sh 13 lock, release, mark LANDING.md #13, announce to all leads, tell plat-accounts #24 is next.

## 2026-12-10T14:52Z — #13 landed 021a95d (plat-api)
- Full gate under lock 6be3b8f on 5388dba, same tree: test:api 162 s, test:web 54 s, unit 35 s (vitest 98/98), battery 56/0 in 412 s (large push 5.6 s at 49.0 MiB/s, clone 4.1 s, import 31.2 s).
- Amended the commit message with these numbers, tree unchanged; pushed through collab's land.sh (may-push ok). Lock released; LANDING row marked (program ee1723d); leads and plat-accounts (#24 next) told.
- Still open in the goal: GET /orgs/:org/teams/:slug/repos (needs repo ids in teamRepos).

Current: main@021a95d (#13 landed); gate: none running; next: teams/:slug/repos on a new branch off main, quick entry

## 2026-12-10 — Design note: repository rename (plat-api, for platform-lead; no code)

The question: `PATCH /repos/:o/:r {name}`, with old URLs redirecting (html, API, git) as GitHub's do.

What the code has today (githost main 972f080):
- `repoStub(env, full)` is `idFromName(full.toLowerCase())`. There are 32 call sites in 19 files: git.ts, api.ts, v3*, authorize, ci (trigger, artifacts, concurrency, internal), hooks/deliver, pulls/consumer, search/consumer, forks, releases, accounts (create, grants), the queue.
- R2 storage is already keyed by id: packs/, assets/, tmp/imports/, search/, ci/ and ci/live/ all live under `r<id>` (meta `key`). A rename moves no objects.
- Every repository request runs `authorizeAll()`: verify ∥ `Repo DO policy(login)` ∥ owner `Account DO ownerView(login)`. That is 2 DO calls plus verification, all in parallel: **one round trip on the critical path**.
- The Index DO keys every table by the handle string: repos, access, feed, review_index, team_grants. Search keys documents by handle and shows `full_name` from it. Events carry `repo.full_name` and `repo.id`.

### (a) Repo DO keyed by `r<id>`; name→id from the owner's Account DO
- **Subrequests per request:** the same count when there is a login, since ownerView is already called; the call just also returns the id. Anonymous reads of public repositories add 1 (today they skip the Account DO).
- **Extra serial hop:** policy() can't start until the id is known, so the critical path goes from 1 DO round trip to 2 on every repository request.
  - git: info/refs, then the upload-pack or receive-pack POST. A clone or fetch is 2–3 requests, so +2–3 hops. A push is 2 requests, so +2 hops.
  - API: +1 hop on every `/repos/:o/:r/...` call.
  - In-colo DO round trips are a few ms. When the owner's DO and the repo's DO sit in different places, each hop costs tens of ms.
  - A per-isolate name→id cache hides most of the cost. It is safe because ids are never reused: a stale entry after a rename only means the old name keeps resolving, which is the redirect we want. The one wrong case is an old name reused by a new repository, and the cache needs a short TTL to cover it.
- **Rename:** one Account DO write (name row → id, old name kept as an alias row). The Repo DO, R2 and the CI/hook/pull state don't move. A rename is cheap and atomic, and any number of renames is fine.
- **What each stream must change:** every `repoStub(full)` becomes `repoStub(id)`, all 32 sites.
  - Event consumers (search, pulls, hooks, ci, the queue) already get `ev.repo.id`: mechanical.
  - Request paths get the stub from `authorize()`, which now returns it.
  - Creation and deletion (plat-accounts) write the Account DO row.
  - Forks (code) keep parent ids, not names.
  - Migration: existing DOs are named by full name, so it needs a one-time copy into id-keyed DOs, bounded and engine-driven per repository, plus a transitional "try id, else name". **This migration is the real cost:** every stream's tables live in the Repo DO's SQLite.
  - Index: re-key by id (a new column plus a migration), or apply a `repository renamed` event that rewrites the handle. A rename rewrites rows in proportion to the history: feed and review_index can grow without bound, so the rewrite must be chunked. Re-keying the feed by id avoids that.
  - Search: show the name through the id at query time (one index lookup per page), or re-index the names: bounded, in chunks.
- **Also:** the Registry stays off the hot path, but the owner's Account DO becomes the name authority. Transfers between owners (later) need a two-DO handoff.

### (b) Names stay keys; a rename is an engine-driven state move plus an alias
- **Subrequests per request:** unchanged on every hit. On a miss (the Repo DO has no repository), today's 404 becomes a lookup, at most +1 call and only on misses.
  - Better than a Registry alias: the old Repo DO keeps a **tombstone** `moved → <new full name>`, and `policy()` returns it, so the redirect costs **no** extra call. The Registry isn't consulted at all.
  - Creating a repository under the old name replaces the tombstone, which ends the redirect, as on GitHub.
- **No serial hop added.**
- **Rename:** copy the whole Repo DO state (refs, ref_log, packs list, reviews, issues, comments, CI tables, hooks, releases, access) to the DO under the new name, in bounded pages driven by the engine or a Container, one request per page.
  - Writes freeze for the duration: git push gets 503 with Retry-After, and the API answers 409.
  - Then flip: the new DO goes live, the old one becomes a tombstone, and the Registry and the owner's Account DO name rows are updated.
  - The cost grows with the repository's history (issues, CI logs, review threads), so it is minutes on a big repository, during which writes are frozen. GitHub renames instantly.
- **What each stream must change:** every stream's DO tables must be copyable by a generic "dump table pages / load table pages" pair, so each stream registers its tables. That is a contract every stream must keep forever: a table someone forgets is lost on rename.
  - In-flight queue messages and alarms (CI jobs, hook retries, pack sweeps) are addressed by name and land on the tombstone, which must forward or drop them.
  - Index and search: the same re-keying as in (a), or a renamed event that rewrites the rows.
- **Risk:** a partial move. A crash mid-copy must resume, and the move has to be idempotent by page cursor.

### Git smart-HTTP and redirects (both options)
- Since git 2.x the default `http.followRedirects=initial` follows redirects only on the first request (`GET …/info/refs?service=…`). The following POSTs go to the redirected base, and git prints `warning: redirecting to <new url>`. Clone, fetch and push all work through a 301/302/307 on info/refs. A redirect on the POST itself is refused, so redirect only info/refs, and answer the POSTs at the old URL with a 301 as well, for clients that kept the old base. That is what GitHub does.
- Credentials: git resends Basic credentials to the redirected URL only on the same host. Ours is the same host, so it works.
- Acceptance repositories (`/<name>.git`) never rename: PATCH {name} stays 422 for `acceptance`, and the battery is unaffected.
- HTML: 301 from `/<o>/<old>/...` to `/<o>/<new>/...`. API: GitHub answers 301 with `Location` to `/repositories/:id/...`, which Octokit and gh follow for GETs. For writes GitHub answers 307, so the method is kept.

### Recommendation
**(a), done once and properly.**
- Ids are already the storage key, the events carry ids, and renames (and later transfers) become a single row.
- Its cost is one serial hop per repository request, and an isolate cache with a short TTL mostly hides it.
- The one-time migration of Repo DOs is the expensive part, and it is the same kind of bounded move (b) would run on every rename.
- (b) keeps the hot path untouched but makes renames slow and write-freezing. It also binds every stream to a table-copy contract forever.
- If the extra hop is judged unacceptable, (b) with the tombstone (not a Registry alias) is the fallback.
- Either way the index should move to id keys first. That is useful on its own: a deleted-then-recreated repository already has to work around name reuse (gone_seq).

Current: platform/api-30@9ca4751 (teams/:slug/repos + description/default_branch, on 972f080); gate: quick running; next: LANDING row for api-30 when green, reply to web-shell

## 2026-12-10 — api-32 green, LANDING #38 (plat-api)
- platform/api-32@f65a262 on 562534b:
  - GET /orgs/:org/teams/:slug/repos: the org's team_repos page plus `Index DO reposByName`, through the new `repos_lc` expression index; 4 subrequests.
  - Repo DO `editRepo`: description and default_branch kept in meta. `state().head` prefers the chosen branch while it exists; a `repository/edited` event refreshes the index head.
  - PATCH description and default_branch; POST description; GET shows the description; PATCH {name} answers 422.
- gate:quick on 562534b: all suites passed, 446 s (api 442 s, web 132 s, battery skip-large 400 s).
- An earlier quick run on 0d88903 failed api: GET /repos/:o/:r (platform.ts getRepo) didn't pass the description through, and the abort cascaded into the paginate check. Fixed in f65a262.
- Rename is deferred (decisions.md 5af689d); the design note is above. Index re-key by id goes to plat-events2.
- #38 is not yet on the exclusive line: platform's order puts it after #28, #29 and index-rid, and platform-lead decides when it goes on.
- Budget: 42.3 of 50 spent; 7.7 left.

Current: platform/api-32@f65a262 (LANDING #38, green on 562534b); gate: none running; next: when #38 is first on the exclusive line, rebase to a new branch, `node scripts/gate.mjs` (all suites, since the change touches git HEAD), then land with land.sh 38, remove 38 from the line, and announce to platform-lead, web-shell and the next entry's owner

## 2026-12-10 — Platform subrequest audit (plat-api; githost platform/audit-2@3c24670)

tests/api/budget.mjs wraps the run's `fetch` and records `x-githost-subrequests` on every request to a platform route.
- **Platform routes:**
  - /api/v3 under user, users, orgs and notifications;
  - /repos/:o/:r and its collaborators, teams, events, notifications and hooks;
  - /api session, me, principals, users, agents, orgs, events, repos, and repos/:r with grants, teams, protected, log and events;
  - /acceptance agents and repos;
  - git `info/refs` and `git-receive-pack` outside /api and /internal.
- **The header is required:** a missing one fails the run.
- **Ceilings:** `budgetChecks` drives the worst cases, and `auditCheck` holds each route to its ceiling in `CEILINGS`, where each ceiling equals the measured maximum. A platform route with no ceiling fails ("audit the route").
- **plat-accounts' routes:** the agents routes, PATCH /user, token rotation and agent tokens are listed ahead of #29 with plat-accounts' measured counts (accounts-budget.test.ts).

Worst cases driven:
- an org with 101 members and 50 teams, with people[0] on all 50 teams;
- a repository `big` with 100 collaborators and 50 team grants;
- one user with 105 repositories, read at per_page=100 by page and through the Link `next` (after);
- a fine-grained token scoped to 100 repositories, used over the API and git;
- 100 agents, and /api/agents at limit=500;
- an acceptance repository with 50 writers and 50 readers;
- git info/refs as the scoped token, as the 50-team member on `big`, as an outsider, and as a reader and a writer among 100 grants;
- a **50-ref receive-pack equal to a 1-ref one** (6 = 6): authorize runs once per push.

**Result: nothing grows with input.** The highest counts are 7 (POST /api/orgs with owners; PATCH /repos/:o/:r with description and visibility) and 6 (repo reads with the owner's id, collaborators check/permission, PUT memberships, DELETE /api/repos, receive-pack). Where a route's count differs between runs, it is the kind of owner, the outcome or a body field, never size:
- repo events: 3 for `acceptance`, 5 for an org's repository (owner id lookup);
- POST /user/repos: 4 with a description (the editRepo call);
- a 404 costs less than a 200.

Measured on 562534b + api-32 (gate-logs/budget-measure-3.log). Columns: route, worst input seen, count, ceiling. R = the run's stamp.

| Route | Worst input seen | Count | Ceiling |
|---|---|---|---|
| `DELETE /api/orgs/{org}/members/{u}` | `/api/orgs/qorg-R/members/ray-R → 204` | 4 | 4 |
| `DELETE /api/repos/{r}` | `/api/repos/qorg-R%2Ftmp → 204` | 6 | 6 |
| `DELETE /api/v3/orgs/{org}/members/{u}` | `/api/v3/orgs/v3-org-R/members/v3-olga-R → 204` | 5 | 5 |
| `DELETE /api/v3/orgs/{org}/teams/{t}` | `/api/v3/orgs/v3-org-R/teams/platform-team → 204` | 4 | 4 |
| `DELETE /api/v3/orgs/{org}/teams/{t}/memberships/{u}` | `/api/v3/orgs/v3-org-R/teams/platform-team/memberships/v3-olga-R → 204` | 4 | 4 |
| `DELETE /api/v3/repos/{o}/{r}` | `/api/v3/repos/v3-mo-R/made → 204` | 5 | 5 |
| `DELETE /api/v3/repos/{o}/{r}/collaborators/{u}` | `/api/v3/repos/v3-uma-R/own/collaborators/v3-mo-R → 204` | 4 | 4 |
| `DELETE /api/v3/user` | `/api/v3/user → 405` | 0 | 0 |
| `DELETE /api/v3/user/tokens/{id}` | `/api/v3/user/tokens/ba549109-a590-42a8-ad63-be71fd43b16f → 204` | 2 | 2 |
| `GET /acceptance/repos/{n}/log` | `/acceptance/repos/R/log → 200` | 1 | 1 |
| `GET /api/agents` | `/api/agents → 200` | 2 | 2 |
| `GET /api/agents/{n}` | `/api/agents/alice-R → 200` | 2 | 2 |
| `GET /api/agents/{n}/activity` | `/api/agents/rita-R/activity → 200` | 2 | 2 |
| `GET /api/events` | `/api/events?types=review.commented → 200` | 2 | 2 |
| `GET /api/me` | `/api/me → 200` | 1 | 1 |
| `GET /api/me/orgs` | `/api/me/orgs → 200` | 2 | 2 |
| `GET /api/orgs/{org}/teams/{t}/repos` | `/api/orgs/qorg-R/teams/ops/repos → 200` | 3 | 3 |
| `GET /api/repos` | `/api/repos → 200` | 2 | 2 |
| `GET /api/repos/{r}` | `/api/repos/R → 200` | 5 | 5 |
| `GET /api/repos/{r}/events` | `/api/repos/R/events?limit=1000 → 200` | 4 | 4 |
| `GET /api/repos/{r}/log` | `/api/repos/org-R%2Fsvc/log → 200` | 4 | 4 |
| `GET /api/v3/notifications` | `/api/v3/notifications → 200` | 2 | 2 |
| `GET /api/v3/notifications/count` | `/api/v3/notifications/count → 200` | 2 | 2 |
| `GET /api/v3/orgs/{org}` | `/api/v3/orgs/v3-org-R → 200` | 3 | 3 |
| `GET /api/v3/orgs/{org}/members` | `/api/v3/orgs/v3-org-R/members → 200` | 5 | 5 |
| `GET /api/v3/orgs/{org}/members/{u}` | `/api/v3/orgs/v3-org-R/members/v3-olga-R → 204` | 4 | 4 |
| `GET /api/v3/orgs/{org}/memberships/{u}` | `/api/v3/orgs/v3-org-R/memberships/v3-uma-R → 200` | 5 | 5 |
| `GET /api/v3/orgs/{org}/repos` | `/api/v3/orgs/v3-org-R/repos → 200` | 4 | 4 |
| `GET /api/v3/orgs/{org}/teams` | `/api/v3/orgs/v3-org-R/teams → 200` | 4 | 4 |
| `GET /api/v3/orgs/{org}/teams/{t}` | `/api/v3/orgs/v3-org-R/teams/platform-team → 200` | 4 | 4 |
| `GET /api/v3/orgs/{org}/teams/{t}/members` | `/api/v3/orgs/v3-org-R/teams/platform-team/members → 200` | 5 | 5 |
| `GET /api/v3/orgs/{org}/teams/{t}/memberships/{u}` | `/api/v3/orgs/v3-org-R/teams/platform-team/memberships/v3-olga-R → 200` | 5 | 5 |
| `GET /api/v3/orgs/{org}/teams/{t}/repos` | `/api/v3/orgs/v3-org-R/teams/ops/repos?per_page=1 → 200` | 5 | 5 |
| `GET /api/v3/repos/{o}/{r}` | `/api/v3/repos/acceptance/v3R → 200` | 6 | 6 |
| `GET /api/v3/repos/{o}/{r}/collaborators` | `/api/v3/repos/v3-uma-R/own/collaborators → 200` | 5 | 5 |
| `GET /api/v3/repos/{o}/{r}/collaborators/{u}` | `/api/v3/repos/v3-uma-R/own/collaborators/v3-mo-R → 204` | 6 | 6 |
| `GET /api/v3/repos/{o}/{r}/collaborators/{u}/permission` | `/api/v3/repos/v3-uma-R/own/collaborators/v3-mo-R/permission → 200` | 6 | 6 |
| `GET /api/v3/repos/{o}/{r}/events` | `/api/v3/repos/bw-org-R/big/events?per_page=100 → 200` | 5 | 5 |
| `GET /api/v3/repos/{o}/{r}/hooks` | `/api/v3/repos/bw-org-R/big/hooks?per_page=100 → 200` | 4 | 4 |
| `GET /api/v3/repos/{o}/{r}/hooks/{n}/deliveries` | `/api/v3/repos/acceptance/R/hooks/1/deliveries → 200` | 5 | 5 |
| `GET /api/v3/repos/{o}/{r}/notifications` | `/api/v3/repos/bw-org-R/big/notifications?per_page=50&all=true → 200` | 4 | 4 |
| `GET /api/v3/repos/{o}/{r}/teams` | `/api/v3/repos/v3-org-R/a1/teams → 200` | 6 | 6 |
| `GET /api/v3/user` | `/api/v3/user → 200` | 1 | 1 |
| `GET /api/v3/user/orgs` | `/api/v3/user/orgs → 200` | 3 | 3 |
| `GET /api/v3/user/repos` | `/api/v3/user/repos?per_page=100 → 200` | 3 | 3 |
| `GET /api/v3/user/tokens` | `/api/v3/user/tokens → 200` | 2 | 2 |
| `GET /api/v3/users/{u}` | `/api/v3/users/v3-uma-R → 200` | 1 | 1 |
| `GET /api/v3/users/{u}/repos` | `/api/v3/users/v3-org-R/repos → 200` | 4 | 4 |
| `GET /api/v3/users/{u}/tokens` | `/api/v3/users/tess-R/tokens → 404` | 2 | 2 |
| `GET {git}/info/refs` | `/bw-own-R/r099.git/info/refs?service=git-upload-pack → 200` | 4 | 4 |
| `PATCH /api/orgs/{org}` | `/api/orgs/org-R → 200` | 3 | 3 |
| `PATCH /api/repos/{r}` | `/api/repos/pat-R%2Fopen → 200` | 4 | 4 |
| `PATCH /api/v3/notifications/threads/{id}` | `/api/v3/notifications/threads/8 → 205` | 2 | 2 |
| `PATCH /api/v3/orgs/{org}` | `/api/v3/orgs/v3-org-R → 200` | 4 | 4 |
| `PATCH /api/v3/repos/{o}/{r}` | `/api/v3/repos/v3-uma-R/own → 200` | 7 | 7 |
| `POST /acceptance/agents` | `/acceptance/agents → 201` | 3 | 3 |
| `POST /acceptance/repos` | `/acceptance/repos → 201` | 2 | 2 |
| `POST /api/orgs` | `/api/orgs → 201` | 7 | 7 |
| `POST /api/orgs/{org}/teams` | `/api/orgs/org-R/teams → 201` | 3 | 3 |
| `POST /api/principals` | `/api/principals → 201` | 3 | 3 |
| `POST /api/repos` | `/api/repos → 201` | 4 | 4 |
| `POST /api/session` | `/api/session → 201` | 1 | 1 |
| `POST /api/users` | `/api/users → 201` | 3 | 3 |
| `POST /api/v3/orgs/{org}/repos` | `/api/v3/orgs/v3-org-R/repos → 201` | 5 | 5 |
| `POST /api/v3/orgs/{org}/teams` | `/api/v3/orgs/v3-org-R/teams → 201` | 5 | 5 |
| `POST /api/v3/repos/{o}/{r}/hooks` | `/api/v3/repos/acceptance/R/hooks → 201` | 5 | 5 |
| `POST /api/v3/repos/{o}/{r}/hooks/{n}/deliveries/{n}/attempts` | `/api/v3/repos/acceptance/R/hooks/1/deliveries/3/attempts → 202` | 5 | 5 |
| `POST /api/v3/user/repos` | `/api/v3/user/repos → 201` | 4 | 4 |
| `POST /api/v3/user/tokens` | `/api/v3/user/tokens → 201` | 2 | 2 |
| `POST {git}/git-receive-pack` | `/bw-acc-R.git/git-receive-pack → 200` | 6 | 6 |
| `PUT /api/orgs/{org}/members/{u}` | `/api/orgs/org-R/members/mo-R → 200` | 5 | 5 |
| `PUT /api/orgs/{org}/teams/{t}/members/{u}` | `/api/orgs/org-R/teams/core/members/mo-R → 200` | 3 | 3 |
| `PUT /api/repos/{r}/protected` | `/api/repos/R-c/protected → 200` | 2 | 2 |
| `PUT /api/v3/orgs/{org}/memberships/{u}` | `/api/v3/orgs/v3-org-R/memberships/v3-olga-R → 200` | 6 | 6 |
| `PUT /api/v3/orgs/{org}/teams/{t}/memberships/{u}` | `/api/v3/orgs/v3-org-R/teams/platform-team/memberships/v3-olga-R → 200` | 4 | 4 |
| `PUT /api/v3/orgs/{org}/teams/{t}/repos/{o}/{r}` | `/api/v3/orgs/v3-org-R/teams/platform-team/repos/v3-org-R/a2 → 204` | 5 | 5 |
| `PUT /api/v3/repos/{o}/{r}/collaborators/{u}` | `/api/v3/repos/v3-uma-R/own/collaborators/v3-mo-R → 201` | 5 | 5 |

The queue consumers (router, index, notify, notify-deliver, hooks delivery, redeliver) are plat-events2's, measured in test/queue-budget.test.ts (platform/queue-audit fbaccab; table in events.md, e4984c0). Two per-item shapes were found and fixed there.

Current: platform/audit-2@3c24670 (api-32 + audit, on a3398a8; LANDING #38, program e0edeed); gate: gate:quick green on a3398a8 (all suites, 224 s); next: when #38 is first on the exclusive line, rebase to platform/audit-3, run gate:quick, then land.sh 38, remove 38 from the line, and tell the next owner, web-shell and platform-lead. Budget 45.5 of 70 spent.

## 2026-12-10 — #38 landed 52cfd03 (plat-api)
- platform/audit-3@52cfd03: api-32 plus the subrequest audit, rebased cleanly onto 2aacc03 (#15, push-side protection).
- gate:quick on that exact tip passed all 8 suites in 327 s: api 232 s, web 88 s, battery skip-large 138 s.
- The 50-ref push still equals the 1-ref push under the new push-side checks.
- Pushed through land.sh 38. LANDING marked and 38 removed from the line (program e759858). Announced to ci-gateway (#39 next), platform-lead, web-shell and the leads.
- Everything in my goal is on main: the v3 router, MODEL §4 endpoints, octokit and gh tests, and docs/API.md.
- Deferred: rename (decisions 5af689d). plat-events2 has the index re-key (#41) and the queue audit (#42).
- Budget: 46.2 of 70 spent.

Current: main@52cfd03 (#38 landed); gate: none running; next: nothing queued, waiting for platform-lead

## 2026-12-10 — Octokit sweep of platform endpoints (plat-api; githost platform/octo-2@0688d03)

**Gap list.** These are the platform /api/v3 endpoints in docs/API.md that @octokit/rest (or gh) didn't drive before; tests/api reached them only through raw `call()` or not at all.
- `DELETE /orgs/:org/memberships/:u` (orgs.removeMembershipForUser)
- `DELETE /orgs/:org/teams/:t/repos/:o/:r` (teams.removeRepoInOrg)
- `GET/POST /user/tokens`, `DELETE /user/tokens/:id`, `GET /users/:login/tokens`: ours; no Octokit method, so `octokit.request`
- `GET /notifications`, `PUT /notifications`, `GET /notifications/count` (ours), `GET/PATCH/DELETE /notifications/threads/:id`, `GET/PUT /repos/:o/:r/notifications`
- `GET/POST /repos/:o/:r/hooks`, `GET/PATCH/DELETE …/hooks/:id`, `GET/PATCH …/config`, `POST …/pings`, `GET …/deliveries`, `GET …/deliveries/:id`, `POST …/deliveries/:id/attempts`
- `octokit.paginate` covered only 3 lists: orgs' repos, a team's repos, repo events.
- No error-body checks: only statuses were asserted.

**Covered now** (tests/api/v3.mjs, five `v3 (octokit)` checks):
1. **Errors:** 401 anonymous /user, 403 member PATCH org, 404 outsider repo, 404 unknown user, 422 bad repo name, 422 unknown default_branch. Each body has `message` and `documentation_url` (docs.github.com), read from RequestError.response.data.
2. **Paginate:** `paginate` at per_page=1 equals per_page=100, and neither is empty, on 11 lists: listForOrg, listForUser, listForAuthenticatedUser, orgs.listForAuthenticatedUser, listMembers, teams.list, listMembersInOrg, listReposInOrg, listCollaborators, listTeams, listRepoEvents. Link on page 2 of a known total has prev and first, and no next.
3. **Removals and tokens:** the removals above. A token minted through `request("POST /user/tokens")` reads its one repository and 404s on another. It's listed without its secret, an admin lists it via /users/:login/tokens, and after revoking it gets 401.
4. **Notifications:** a mention makes a thread; then getThread, listRepoNotificationsForAuthenticatedUser, markThreadAsRead (205), count before and after, markRepoNotificationsAsRead, markNotificationsAsRead, markThreadAsDone; someone else's thread is 404.
5. **Webhooks:** the full lifecycle against a local receiver, which must see the ping.

**Not covered: conditional requests.** There's no ETag/If-None-Match on any platform route (none is implemented), so there's nothing to test. If wanted, that's a feature, not a test gap.

**Found:**
- Octokit treats a `url` parameter as the request's own URL, so `repos.updateWebhookConfigForRepo({url})` goes to that URL. The body goes through `request(…, {data})`.
- The audit caught the 13 newly driven routes as unaudited, as intended. Their ceilings: notifications 2–4, hooks 4–5, the removals 5. `POST /api/orgs` is now driven as an admin with 3 owners and a baseRole, ceiling 8, plat-accounts' post-#29 worst case.

Current: platform/octo-2@0688d03 (on a552fcd; LANDING #58, last on the line, program a2d7445); gate: gate:quick green on a552fcd (all 8 suites, 284 s); next: when #58 is first, rebase to platform/octo-3 (pick up #29's two agents ceilings in budget.mjs), gate:quick, land.sh 58, remove 58, tell the next owner and platform-lead. Budget 49.6 of 70 spent.

**Later feature (not now; platform-lead, 2026-12-10): conditional requests.** ETag on GET responses for platform routes, with If-None-Match returning 304, as GitHub does; a 304 shouldn't count against GitHub-style rate limits. Candidates: GET /repos/:o/:r, /user, the lists. The ETag could hash the response body, or use a per-repo state version (state_v) to avoid building the body. Octokit and gh send If-None-Match when they cache.

## 2026-12-10 — Plan: conditional requests for /api/v3 (plat-api; from platform-lead, for lead)

Why: agents poll. A 304 costs almost nothing to send and, with step 2, fewer subrequests.

1. **Shared, in the v3 router** (apps/gateway/src/api/v3.ts, after authorize and the handler, on GET only, no route changes):
   - a 200 JSON response gets `ETag: W/"<base64url(sha256(body)), 22 chars>"`;
   - an `If-None-Match` that matches (any listed tag, `*`, weak comparison) → 304 with an empty body, plus ETag, `Cache-Control: private, max-age=60, s-maxage=60` and `Vary: Accept, Authorization, Cookie`;
   - authorization runs first, so a 304 never answers for another caller;
   - zero extra subrequests: the hash is CPU (crypto.subtle.digest), and the body is already in hand;
   - responses that aren't JSON 200s (streams, archives, raw) pass through untouched.
2. **Short-circuits** where a version comes from a call the handler already makes, so a 304 skips the rest:
   - notifications: `Last-Modified`, `If-Modified-Since`, `X-Poll-Interval: 60`, as GitHub does;
   - repo events and /events: the feed seq;
   - pulls, checks and statuses belong to collab and ci. They get a helper, `conditional(c, version)`, which returns the 304 or null, to call if they choose.
3. **e2e:** Octokit with If-None-Match and If-Modified-Since: 304 when unchanged, 200 after a change. The budget audit records 304s separately and asserts each 304's count ≤ its route's 200 count.
4. **docs/API.md:** a "Conditional requests" section, including that 304s don't count against any rate limit (we have none today; if one comes, it must skip 304s).

Order: #58 lands first. Steps 1, 3 and 4 are one quick row; step 2 lands per route.

## 2026-12-10 — Conditional requests built, queued as #64 (step 1) and #66 (step 2) (plat-api)
- **#64, platform/etag-1@875ca3d:** the v3 router wraps dispatch.
  - A GET's 200 JSON gets a weak ETag (sha256 of the body, base64url, 22 chars), Cache-Control private max-age=60 and Vary: Accept, Authorization, Cookie.
  - A matching If-None-Match (a list, `*`, weak comparison) → 304 with no body, keeping Link and Last-Modified.
  - HEAD is GET without the body.
  - `conditional(c, version, changedAt?, extra?)` is the helper for routes that read a version before other calls.
  - e2e: Octokit on 10 routes across streams. A sweep of 25 GETs (platform, collab, ci) found **no time-relative fields**: every identical repeat is a 304.
  - The audit holds each 304, and HEAD, to the GET's ceiling.
  - gate:quick green on 2d2d399, plus an api rerun on 875ca3d (test-only change).
- **#66, platform/etag-2@90a96db8:** Last-Modified / If-Modified-Since. Last-Modified is sent only once its second has passed, since a later change in the same second would share the date; If-None-Match wins when both are sent.
  - Notifications: versioned by the Inbox DO's new `changed_at`, moved by every change and returned by listPage in the same call, with X-Poll-Interval: 60.
  - Repo events: versioned by the newest event, so a 304 skips the Registry call (e2e asserts it costs less).
  - gate:quick all 8 green (323 s).
  - plat-events2 wasn't running, so the inbox heads-up went unread; tell them when they're back.
- **Pending:**
  - Send collab-lead and ci-lead the helper once #64 lands.
  - Land #58, then #64 and #66, in line order.

Current: #58 octo-2@0688d03, #64 etag-1@875ca3d, #66 etag-2@90a96db8 (each on the one before; all green on a552fcd); gate: none running; next: land each when it's first (rebase to a new branch, gate:quick, land.sh), and after #64 send collab-lead and ci-lead the conditional() signature and an example

## 2026-12-10 — Registry off read paths (plat-api; githost platform/ids-1, on #66's etag-2)

**Done** (platform-lead's ask; plat-events2 is retired, so the emit path is mine for this):
- **Owner id:** kept in the Repo DO (access_meta.owner_id, written at createRepo, and in the policy). GET /repos/:o/:r and PATCH no longer call the Registry. Rows from before backfill lazily: one Registry call on the first read, then setOwnerId.
- **Actor id:** on events. Actor.id comes from authorize's account, the Repo DO emits it, and the Index feed keeps `agent_id`. GET /repos/:o/:r/events calls the Registry only for rows without an id, at most once per page, until they age out. e2e: a fresh repo's events page costs the same for its 200 as for its 304.

**Registry calls still on request paths** (grep of `registry(env).*` on githost platform/ids-1; creation, deletion, rename and the queue are excluded as not read paths):

| Where | Route | Why | Bounded |
|---|---|---|---|
| api/v3-accounts.ts ownerIds | GET /user/repos, /users/:u/repos (owner ids for repos of other owners) | index rows carry no owner id | 1 call per page (≤100 logins) |
| api/v3-accounts.ts:247 | GET /orgs/:org/members | member ids (the org's members table has logins) | 1 per page |
| api/v3-orgs.ts teamMembers | GET /orgs/:org/teams/:t/members | member ids | 1 per page |
| api/v3-orgs.ts person() | memberships PUT and GET of one login | the login's account (exists, type, id) | 1 |
| api/v3-repos.ts listCollaborators | GET /repos/:o/:r/collaborators | collaborator ids (collaborators table has login and type) | 1 per page |
| api/v3-repos.ts roleOfLogin | GET collaborators/:u, …/permission | the login's account | 1 |
| api/v3-repos.ts putCollaborator | PUT collaborators/:u | the login's account | 1 (a write) |
| api/v3-repos.ts repoEvents | GET /repos/:o/:r/events | actor ids on rows from before agent_id | ≤1 per page, decays to 0 |
| api.ts:314, api/orgs.ts:86 | PUT /api/repos/:r/grants/:u, PUT /api/orgs/:org/members/:u | the login's account | 1 (writes) |
| api.ts:593 | POST /api/principals (agent owner) | the owner exists | 1 (a write) |
| api.ts:697 | GET /api/agents | the agents directory lives in the Registry | 1 per page |
| pulls/people.ts:44 (collab) | pull/issue people fields | account ids for logins | 1 per page |

**What would remove the rest:**
- Store account ids where logins are stored: org members, team members, collaborators, the index's repos.owner_id. Each is a write-time capture, like owner_id here.
- Single-login lookups (person, roleOfLogin) need *some* account lookup. The login's own Account DO (`accountStub(login).profile`) is per-account, not global, so it scales; switching to it costs the same 1 call.
- /api/agents is a cross-account directory and belongs in the Index DO, like repos did.

Every one of these is ≤1 call per request, so the subrequest limit isn't at risk. The concern is the single global DO's load.

Current: queue #58 octo-2@0688d03 → #64 etag-1@875ca3d → #66 etag-2@90a96db8 → #68 ids-1@1882f34 (each on the one before; all green on a552fcd); gate: none running; next: land each when it's first (rebase to a new branch, gate:quick, land.sh <n>, remove it from the line, tell the next owner and platform-lead); after #64 lands, send collab-lead and ci-lead the conditional() signature and an example. Budget 56.2 of 95 spent.
- 2026-12-10: #68's cross-stream Actor lines OK'd by code-lead (forks/routes.ts:74, 79, 146) and collab-lead (issues/v3.ts:28, pulls/protection.ts:379). collab will pass an Actor id in its own queued branches (#35's auto-merge enabler) when they rebase over #68.
- 2026-12-10, rule (lead): never TaskStop a gate or server. SIGKILL skips the traps and orphans workerd and serve. Every long command runs under a timeout: macOS has no coreutils `timeout`, so it's `bin/timeout.sh SECONDS CMD…` in my agent dir (TERM, then KILL 30 s later). Gates are `bin/timeout.sh 1500 pnpm gate:quick` from githost; bin/gate.sh is deprecated.

## 2026-12-10 — wrappers: bounded.sh replaces bin/timeout.sh (plat-api)
Program standard is projects/web/tools/bounded.sh (main af89b83): TERM at deadline, KILL 60 s later, signals passed through, CMD's status kept. bin/timeout.sh retired; agent bin/bounded.sh is a verbatim copy (tested: rc 143 on expiry, 0 otherwise). Every gate/battery/serve now runs as `bin/bounded.sh 1800 pnpm gate:quick` (or `… node scripts/gate.mjs --only …`).
Current: platform/octo-2@0688d03 (#58), etag-1@875ca3d (#64), etag-2 (#66), ids-1@1882f34 (#68); gate: none running; next: wait until #58 is within ~3 of the front, then rebase/gate/land.

## 2026-12-10 20:20 — #58 rebased (plat-api)
Current: platform/octo-3@8000b8b (#58, octo-2 rebased onto main 26d8d87, clean); gate: starting `bin/bounded.sh 1800 pnpm gate:quick` once #58 is within 3; next: land #58, then rebase etag-1 → etag-3 for #64.

## 2026-12-10 20:38 — #58 green (plat-api)
Current: platform/octo-3@8000b8b (#58 on main 26d8d87); gate: gate:quick all 9 suites green, 881 s (api/2 415 s, load-slowed); main has since moved to 871826c; next: when #58 is first, rebase onto main (octo-4 if main moved), rerun the api suite if the rebase touched anything, then land.

## 2026-12-10 21:05 — #58 landed; #64 rebased (plat-api)
#58 landed 4c98e1c (octo-4 over 18df72b; LANDING c0657f7; told plat-accounts (#59 next) and platform-lead). Note: gate.mjs has no "build" suite for --only; it runs build implicitly.
Current: platform/etag-3@beb2b67 (#64, etag-1 rebased onto 4c98e1c, clean); gate: gate:quick starting under bounded.sh 1800; next: land #64 when first, then send collab-lead and ci-lead the conditional() signature, then rebase etag-2 → etag-4 (#66).

## 2026-12-10 — queued after #68: Agent repos_count / pushed_at (plat-api)
Asked by web-shell (for lead via web-lead), assigned to me by platform-lead (plat-accounts retired); funded when #68 lands. GET /user/agents and /orgs/:org/agents add `repos_count` (direct grants, from the Index) and `pushed_at` (ISO max(at) over the Index feed by agent_id, or null). Plan: one Index query per page, an audit ceiling, an Octokit check, docs/API.md. web reads them as optional already.

## 2026-12-10 — #64 landed; #66 rebased (plat-api)
#64 landed ca502d6 (etag-4 over 0f8c5ef; LANDING fb4aa0e). Told collab-engine (#60 next), platform-lead and web-shell; sent collab-lead and ci-lead the conditional() signature and example. Rebasing a stacked branch after its base landed under rebased SHAs: use `git rebase --onto origin/main <old base> <branch>`, since plain rebase replays the base commits and conflicts.
Current: platform/etag-5@3615535 (#66, etag-2's two commits on ca502d6, tsc clean); gate: not started, #66 is 5th; next: gate:quick when within 3, land, then #68 (ids-1 --onto etag-5).

## 2026-12-10 — #66/#68 stepped aside (plat-api)
#66 reached the front ungated (60/61/63 cleared faster than expected), so per lead's rule I removed it and #68 (stacked on it) and re-appended both at the end (program 113eb69); line is now 67 … 78, 66, 68. CI's #77 (etag.ts split, which I OK'd) now lands first; on rebase keep its conditionalTag()/ifNoneMatchHas() calls and add changedAt/extra to conditional().
Lesson: start the full gate at 4th–5th when the queue is moving quickly.
Current: platform/etag-5@3615535 (#66, on ca502d6); gate: none; next: when #66 is within 3, rebase onto main (--onto) and run gate:quick.

## 2026-12-10 22:50 — waiting (plat-api)
Current: platform/etag-5@3615535 (#66, 6th behind 74–78); gate: none; next: rebase --onto main after #77 lands, gate:quick when within 3, then #68.

## 2026-12-10 23:10 — agents repos_count/pushed_at built (plat-api)
Stack: ids-1 rebased --onto etag-5 as platform/ids-2@8a8b7c8. Conflict: main's new feed `rid` column vs #68's `agent_id`; resolved by inserting both. Feature on platform/agents-1@4343f39:
- Index.agentStats(page ≤ 100): COUNT of live direct grants (access, role not null, rid in repos), and MAX(at) of ref.updated by agent_id, or by login for rows from before agent_id.
- Two new partial/covering indexes on feed (agent_id,type,at), (agent,type,at): each lookup is O(log n).
- listAgents makes one Index call per page. Audit: GET /user/agents 2→3, /orgs/:org/agents 3→4.
- Fields only on list items (create/restore don't have the stats).
- Tests: agents.mjs e2e (0/null, then 1 and a fresh pushed_at after a push); Octokit paginate per_page 1 over 2 agents, one granted.
- docs/API.md.
Current: platform/agents-1@4343f39; gate: tsc,unit,api running; next: append its row after 68, tell platform-lead and web-shell.

## 2026-12-10 23:35 — branch name clash: agents-1 (plat-api)
I'd made the agents-reach work as a *local* branch named platform/agents-1 without checking the remote, where plat-accounts' platform/agents-1 (df71729) exists. Nothing was pushed to it: no force-push; `git ls-remote` shows origin's agents-1 still at df71729. The work is pushed as platform/agents-reach-1@d9ecd4a, and the local branch is renamed; LANDING #79 points there. Check `git ls-remote` before naming a branch.

## 2026-12-10 23:55 — #66 ready, #68 gating (plat-api)
#66: etag-6 gate:quick all green (456 s); rebased onto #77 (2615475) as platform/etag-7@4f2ca3b, conflict at conditional() resolved: my (changedAt, extra) signature with #77's conditionalTag(); tsc+unit+api green (444 s).
Current: #66 etag-7@4f2ca3b (2nd, behind 78); #68 ids-3@ee76461 (on etag-7, clean) gate:quick running; #79 agents-reach-1@d9ecd4a (needs restack onto ids-3); next: land 66 when 78 lands, then 68, then restack and gate 79.

## 2026-12-11 — all four landed, plus #79 (plat-api) — handover
Landed on githost main, in order:
- #58 4c98e1c (Octokit sweep)
- #64 ca502d6 (ETag/304, HEAD)
- #66 b8a8402 (Last-Modified/IMS, polled versions; on top of #77's api/etag.ts)
- #68 a64a1d0 (ids off the Registry: ownerId in access_meta, Actor.id → feed.agent_id)
- #79 f60f35b (agents repos_count/pushed_at, one Index call per page)
LANDING rows marked; none of mine on the line.
Open, not mine:
- collab-model's proposal/collab-model/20 (Actor.id in consumer/forks) rebases onto a64a1d0.
- The remaining Registry calls stay as recorded above (lead: no more work on them).
- The docs/API.md "Conditional requests" paragraph has an awkward line break at "The feed routes add" (cosmetic).
Current: none; gate: none; next: nothing queued. Awaiting platform-lead.

## 2026-12-11 — FINAL HANDOVER (plat-api, retiring)

**Landed by plat-api on githost main:**
- #13
- #38 52cfd03
- #58 4c98e1c: Octokit sweep
- #64 ca502d6: ETag/304, HEAD
- #66 b8a8402: Last-Modified/IMS, versioned polling
- #68 a64a1d0: ids off the Registry
- #79 f60f35b: agents repos_count/pushed_at

None of mine are on the LANDING line. No branches in flight. Local branches in my clone are stale rebases; don't reuse the names.

**Where things are (githost main f60f35b):**
- **Router:** one /api/v3 router, apps/gateway/src/api/v3.ts. Every route goes through authorize()/can(), and handlers are plugged in as `routes`. Platform endpoints (MODEL §4) answer in GitHub's shapes with Link paging and GitHub-shaped errors; docs/API.md documents each.
- **Tests:** tests/api/v3.mjs (Octokit), tests/api/gh.mjs (real `gh api`), tests/api/budget.mjs (subrequest ceilings per route; HEAD and 304 are held to their GET's ceiling).

### Registry calls still on request paths (as of a64a1d0; lead: no more work on them now)

| Where | Route | Why | Bounded |
|---|---|---|---|
| api/v3-accounts.ts ownerIds | GET /user/repos, /users/:u/repos | index rows carry no owner id | 1 per page (≤100 logins) |
| api/v3-accounts.ts members | GET /orgs/:org/members | member ids (org members table has logins) | 1 per page |
| api/v3-orgs.ts teamMembers | GET /orgs/:org/teams/:t/members | member ids | 1 per page |
| api/v3-orgs.ts person() | memberships PUT/GET of one login | the login's account | 1 |
| api/v3-repos.ts listCollaborators | GET /repos/:o/:r/collaborators | collaborator ids | 1 per page |
| api/v3-repos.ts roleOfLogin | GET collaborators/:u, …/permission | the login's account | 1 |
| api/v3-repos.ts putCollaborator | PUT collaborators/:u | the login's account | 1 (write) |
| api/v3-repos.ts repoEvents | GET /repos/:o/:r/events | actor ids for rows from before agent_id | ≤1 per page, decays to 0; a 304 skips it |
| api/v3-repos.ts repoNow | GET/PATCH /repos/:o/:r | only for repos created before ownerId (lazy backfill, then setOwnerId) | 1 once per repo, then 0 |
| api.ts grants, api/orgs.ts members | PUT /api/repos/:r/grants/:u, PUT /api/orgs/:org/members/:u | the login's account | 1 (writes) |
| api.ts principals | POST /api/principals (agent owner) | owner exists | 1 (write) |
| api.ts agents | GET /api/agents | agents directory lives in the Registry | 1 per page |
| pulls/people.ts (collab) | pull/issue people fields | account ids for logins | 1 per page |

**What would remove the rest:**
- Capture account ids at write time where logins are stored (org members, team members, collaborators, the index's repos.owner_id), like owner_id in #68.
- Single-login lookups could use the login's own Account DO (per-account, so it scales; still 1 call).
- /api/agents belongs in the Index DO, as repos did.

### Rename: designed, not built
The design is in the entry "Rename" above (≈ line 500). In short: id-keyed Repo DOs and the owner's Account DO as the name authority, with an alias row. The old DO keeps a tombstone `moved →`, which policy() returns, so a redirect costs no extra call. The real cost is migrating all 32 `repoStub(full)` sites and every stream's DO-local tables to id-keyed DOs: one-time, bounded and engine-driven per repository. The Index re-keys by rid; main already has `rid` columns plus a bounded backfill, which makes the Index side cheap now. Transfers between owners need a two-DO handoff. Nobody owns this yet.

### ETag / conditional requests: notes for whoever extends them
- **Every 200 JSON GET under /api/v3 gets a weak ETag:** sha256 of the body, base64url, 22 chars. That still builds the body. To skip the work, a route calls `conditional(c, version, changedAt?, extra?)` (v3.ts) before its expensive calls. The tag functions are in api/etag.ts (#77), so a DO can compute the same tag (CI does).
- **Users today:**
  - notifications: the inbox's last change, plus X-Poll-Interval 60;
  - repo events: the newest event id/at;
  - CI's lists, collab's polled pulls/issues: the Repo DO version();
  - code's content-addressed reads: object ids.
- **Bodies must stay stable:** no time-relative fields. A sweep of 25 GETs found none. A new field like "2 h ago" would break every 304. Report such fields rather than hiding them.
- **Last-Modified:** omitted while its second is still running, because a later change in the same second would share the date. If-None-Match beats If-Modified-Since.
- **Audit and limits:**
  - HEAD = GET without the body;
  - a 304 keeps Link and costs ≤ its 200 (budget.mjs);
  - there are no rate limits; if added, 304s must not count.
- **Open:**
  - platform's own lists (/user/repos, orgs, members, teams) still hash the built body. The Index's repos.state_v or an Account DO change counter could version them.
  - docs/API.md "Conditional requests" has a cosmetic line break at "The feed routes add".

### Lessons
- **Stacked branches:** after the base lands under new SHAs, use `git rebase --onto origin/main <old base tip> <branch>`.
- **Branch names:** check `git ls-remote` before naming one (agents-1 clash; nothing was pushed).
- **Gate timing:** when the queue moves fast, start the full gate at 4th–5th. A rerun of tsc, unit, api (and web if touched) after a later rebase was accepted for landing.
- **Wrappers:** a gate run can hang, and a run stopped from outside can leave its serve and workerd processes behind, holding ports. `bin/bounded.sh` (the program's projects/web/tools/bounded.sh) ends a run with TERM at a deadline and takes its children with it, which is why it was used here.
- **Gate suites:** gate.mjs `--only` has no "build" suite; build runs implicitly. `npx tsc -p apps/gateway` doesn't catch what the gate's typecheck does; use `--only tsc`.

## Scoped agents phase 2, piece 2: a URL name costs one D1 read (plat-retire, 2026-12-14)

Every route that starts from an account name in its URL now reads the name's key from the directory first (`accountKeyByName`, one D1 query), so a name nobody has is a 404 that reaches no Account DO. Under piece 5's id addressing, that read is the only way from a name to a DO. Measured with `tests/api/run.ts --shard budget,accounts`. Every route that moved rose by exactly one; none read a name twice. Where the key was already in hand (the caller's own account, a held invitation's orgId, an agent's owner by ownerId, the owner's agent list through `agentKey`), it costs nothing.

| Route | Before | After |
|---|---|---|
| `DELETE /api/orgs/{org}/members/{u}` | 6 | 7 |
| `GET /api/orgs/{org}/teams/{t}/repos` | 3 | 4 |
| `GET /api/v3/orgs/{org}` | 3 | 4 |
| `GET /api/v3/orgs/{org}/members` | 5 | 6 |
| `GET /api/v3/orgs/{org}/members/{u}` | 4 | 5 |
| `GET /api/v3/orgs/{org}/memberships/{u}` | 5 | 6 |
| `GET /api/v3/orgs/{org}/repos` | 4 | 5 |
| `GET /api/v3/orgs/{org}/teams` | 4 | 5 |
| `GET /api/v3/orgs/{org}/teams/{t}` | 4 | 5 |
| `GET /api/v3/orgs/{org}/teams/{t}/members` | 5 | 6 |
| `GET /api/v3/orgs/{org}/teams/{t}/memberships/{u}` | 5 | 6 |
| `GET /api/v3/orgs/{org}/teams/{t}/repos` | 5 | 6 |
| `PATCH /api/orgs/{org}` | 3 | 4 |
| `PATCH /api/v3/orgs/{org}` | 4 | 5 |
| `POST /api/orgs/{org}/teams` | 3 | 4 |
| `POST /api/repos` | 4 | 5 |
| `POST /api/v3/orgs/{org}/agents` | 6 | 7 |
| `POST /api/v3/orgs/{org}/repos` | 5 | 6 |
| `POST /api/v3/orgs/{org}/teams` | 5 | 6 |
| `PUT /api/orgs/{org}/teams/{t}/members/{u}` | 3 | 4 |
| `PUT /api/v3/orgs/{org}/teams/{t}/memberships/{u}` | 4 | 5 |
| `PUT /api/v3/orgs/{org}/teams/{t}/repos/{o}/{r}` | 5 | 6 |

## Git's writes, page numbers, plan refusals and limits (plat-fetch, 2026-12-15)

What's left of the old api suites is in [api-suites.md](api-suites.md). The four branches below are pushed, and none has landed.

**`git/*` writes (git-writes-1).** The routes were missing, not refused: refs, blobs, trees, commits and tags all answered 404.
- **A ref write is a push with an empty pack**, judged by the same code as any push, so protection, path limits,
  hooks and the ref log can't differ between the two.
- **A commit can be named only if it's this repository's own:** one of its refs, kept tips, pull requests or
  made objects is at it or reaches it. Forks share storage, so a commit that's merely stored answers exactly as
  a missing one does. The same rule now covers parents, `base_tree`, a tag's target and `POST …/files`' `from`, which had the hole before this.
- **Objects nobody refers to** last 7 days, count toward the payer's storage, and stop at 50,000 objects or 1 GiB per repository.
- **A body stops at 6 MiB** (about 4 MiB of file), where GitHub takes 100 MB. The JSON is held several times over in api and
  in the one Repo object, which has 128 MB, and bots send blobs in parallel. Piping the raw body to the Container is the way to GitHub's limit.

**Page numbers (page-numbers-1).** `?page=N` works to 10,000 rows deep, and less on lists whose rows cost more to
skip (1,000 where several sources merge). Past that, and on the lists that can't count rows at all (timeline, review threads,
repository events, webhook deliveries, invitations, rollup), it's refused in words, never ignored.

**Plan refusals (plans-1).** Each carries `plan_limit` (code, account, plan, used, included, refused_at) and `hint`. CI
minutes ran out silently; now they say so. `engine_minutes` is gone, because nothing records it.

**Permission limits (permission-limits-1).** A collaborator's permission read said `write` for an agent kept to one branch. `limits`
beside the role lists each limit on it or its chain, and a write has to pass every one.

## Storage, deleting for good, and refusals over git (plat-fetch, 2026-12-15, evening)

All of this is on permission-limits-1, pushed and not landed. Its suites pass on GitHub's machines.

**A deleted repository's bytes were never given back.** The delete dropped the Tenant's row for the repository and left
the account's total alone, and the purge subtracted nothing. Earlier notes here and in messages that say they "count until the
purge" were wrong. `settle` now takes `gone`: the Tenant releases exactly what it had counted for that repository, at the purge
and not when its packs leave 15 minutes later. Deleted and still restorable, it counts, and the refusal says so.
- **Not fixed:** a transfer to another payer moves no bytes (`routeTransfer` passes 0). Nothing makes one today: the only
  transfer gives an agent's repository to its own owner, who already pays.

**Deleting for good** goes by id, in `rest/deleted-repos-ops.ts`. It's an owner's, signed in, because it can't be undone.

**A push refused before its pack was read looked like a dropped connection** (`RPC failed; curl 55 Send failure: Broken pipe`), seen
with a real git client and 30 MB. git reads nothing until it has sent the whole request. So the git Worker now reads the rest
(at most 100 MB) and then answers. A 403 to the push isn't enough either: git prints only its number, so the refusal is a report.
- **Why not at discovery:** it isn't told what will be pushed, and a full account must still be able to delete a branch.
- **Assumed, not checked:** that Cloudflare's edge behaves as workerd does here. Try it after a deploy.

**A made object's pack is marked stray** (git-writes-1, over plat-pack's marker) until a ref reaches it, and the mark moves to
whatever names it: a ref lands on the commit, never on its tree or blobs.

**Refusal codes, the plan.** Plan refusals have theirs already (`plan_limit.code`, with the limit and the current number).
Left: budget and grant refusals. They're decided in repo's `can.ts` and auth's tree and agents, which the large batch
changes, so they're built on top of it. A code should say which of four things to do: wait, ask for access, ask for money,
or fix the request.

### Where plat-fetch is, 2026-12-15 6:10 PM

Landing order: page-numbers-1, permission-limits-1, rest-conventions-1 (it contains permission-limits-1). name-races-1 stands alone.
Each is on `proposal/plat-fetch/<name>`, pushed, with its suites running on GitHub. If a restart cut that off, start it again with away.ts.

- **git-writes-1 landed** at aee6e697c, and its full suites passed on GitHub (run 49696818122).
- **page-numbers-1:** run 49697085552. When green: merge main, types, land. A new list takes `limitOf`, which refuses a page number, unless
  it can count rows (`spanOf`). Tell plat-git that the pull request events route takes `reach`.
- **permission-limits-1:** merged with main of aee6e697c, run 49697980927. When it lands, tell back-page (who adds "Delete for good…") and
  selfhost-lead: totals already wrong on githost.ai stay wrong, because main's delete dropped the row they'd be released from.
  - `openReceive` hands back a storage refusal, and only git's push (`startReceive`) turns it into a report. A REST ref write or object stays
    403 with `plan_limit`.
  - A push that only deletes refs now reserves 0 bytes with `deletes: true`, which the Tenant never refuses for storage. Before, an account
    past its limit couldn't delete a branch. A reservation of 0 bytes alone isn't enough to tell: merges reserve 0 too, and stay refused.
- **rest-conventions-1:** docs and tests are written, with `tests/api/conventions.ts --serve` for the running system.
- **name-races-1** (issue registry-singleton): the directory's own tests already race two claims at one login and at one repository name
  (packages/directory/test/accounts.test.ts and repos.test.ts). `tests/api/name-races.ts --serve` adds creates and renames on the running
  system. ARCHITECTURE.md says how the directory decides.
- **Then:** budget and grant refusal codes; what's left in api-suites.md.

## Limits on what one account makes, and an owner's shared bucket (plat-fetch, 2026-12-15, night)

**Landed today on githost main:** rest-conventions-1 (d3b8e513bec22dc747cd59cf4749d44d8daf92ce),
refusal-codes-1 (2d0bc71c7aae1dca86a43e1ab6ec04a34249558a), org-restore-1 (96e0c5500d7be9c735d0c95e13f3a250cda1d142) and
account-caps-1 (4688ebae80b928e2172663ea1af1584fcd3c7739).

**Caps (account-caps-1).** Every account has fixed limits on what it makes, whatever its plan says: organizations 10,
agents 500, personal tokens 500, runners 100, repositories 1,000. They're kept in auth's Account (caps aspect, every change kept with
who made it and why), and a site administrator raises one for one account, signed in, at `/api/v3/admin/accounts/:login/caps`.
docs/using/limits.md is the reader's page.
- Why fixed numbers rather than a plan's: an agent has its own rate limits and sessions, and an organization is a payer with a plan of
  its own, so without a limit one sign-up multiplies what it may do. With plans off nothing else stops that.
- Each limit is one account's own, so a person at 10 organizations can reach 10 × 1,000 repositories through them (rev-authority asked
  that limits.md say so; owner-rate-1 does).

**An owner's shared bucket (owner-rate-1, landing).** Each agent has its own 5,000 an hour. All of an owner's agents also draw on one
bucket in the owner's Account, `requests` among the caps, 100,000 an hour for core and as many graphql points. Agents made by agents
draw on their root owner's, since an agent's `ownerId` is the root owner's.
- **Leases, not a call a request:** asking the owner every request would put all of an owner's agents through one object. So an agent's
  Account leases 200 at a time (`POST /rate/lease`, service claim from auth, purpose `lease`, the owner checking the agent is its own)
  and spends them itself. That's one owner call per 200 requests, and two at most on a request (a lease spent at once is asked again
  once). auth's /verify, /verify/front and /rate/charge now declare 2 subrequests.
- **Spent lease, owner has room:** a fresh lease, not a refusal. **Owner's bucket empty:** the agent finishes the lease it holds, then
  is refused `refused: "owner"`, with the owner's numbers in the headers and words saying the bucket is the owner's, shared by its
  agents, and a site administrator can raise it. After an empty answer the agent asks again no sooner than 60 s. Tests:
  apps/auth/test/workerd/owner-rate.test.ts.
- **If the owner can't be asked,** the request is served on the agent's own limit (logged). Refusing every agent of an owner because
  one object didn't answer seemed worse than an hour's overrun bounded by the agents' own limits.
- **Sizing.** platform-lead asked that the busiest hour be under half the bucket. The program log showed about 55 agents of one owner at
  work in tonight's busiest hour, and my own core window showed 57 requests that hour. sh-cfdeploy read githost.ai's Workers Logs:
  the busiest hour (Dec 16 03:00–04:00 UTC) was 2,196 requests to api and git together (git 1,851, api 345), from everyone. So even if
  it were all one owner's, it's about 2% of 100,000. The logs can't say who made a request, so per-owner figures wait on request-log-1.
- **Assumed:** that the busiest hours ahead look like tonight's, about 50 agents. A program ten times that size would want the bucket
  raised for its owner, which is one administrator's PUT.

**Request log lines (request-log-1, after owner-rate-1).** api, git and mcp each write one JSON line a request: front, method, path
(without its query), status, and who: kind, id, login and owner, never a credential. api adds the resource, used and any refusal; git
adds the service; mcp the JSON-RPC method. git reads login and owner from the seal auth gave without verifying it, since it only names
the caller in a log. web is left out: its page views are people's, and the shared bucket doesn't count them. With these lines, a Workers
Logs query summed by `owner` per hour gives the figure the bucket should be sized from.
