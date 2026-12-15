# Documented routes the system doesn't serve (plat-pack, 2026-12-15 17:30 UTC)

The parity record has areas for authority, git, engine and backup. It has no area for "a REST route
main served and docs/api documents, which the system's route table (apps/api/src/routes.ts
API_ROUTES) doesn't hold". So gaps.test can pass while documented routes answer 404.

I found it while moving tests/backup to the system: its seed waits for a workflow run with
`GET /api/v3/repos/:o/:r/actions/runs`, and the system has no such route. github-shapes has
`runList`, but nothing calls it.

## Method

Every `METHOD /api/v3/...` in docs/api/*.md, normalized (`:x`, `{x}`, `*x` → X), checked against
API_ROUTES' method and path. Wildcard routes match by prefix. This is rough: a doc line that names
a route in prose matches too, and `<agent>`-style placeholders aren't normalized. Each row needs a
look before anyone acts on it. The script is below so anyone can rerun it.

## Live, on main 5eec90e40 (18:10 UTC): the definitive answer

How it was probed:
- serve:system at 5eec90e40, claimed by `root` through the mock IdP. Setup made a repository
  `root/probe` with one pushed commit, an org `porg` with team `core`, and an agent `root/pa`.
- Each of the 77 lines (the 67 distinct documented routes, the 9 CI and status routes, and one
  duplicate) was asked with root's full token and an empty JSON body. The status and the first
  110 characters of each answer are kept below.
- The first pass retired `root/pa` partway (its retire answered 202), so the agent routes after it
  were asked again with a fresh agent and no retire before them. The second run's answers stand
  where they differ.
- A 404 shaped `{"type":"not-found","message":"Not Found"}` is api's own unrouted answer only when
  the dispatch agrees. The two such 404s that were really a missing resource are marked served:
  - a session's transcript: sessions-ops.ts:661 serves it, and session 1 didn't exist;
  - DELETE user/tokens/:id: it answers `no-such-token`.

**64 miss.** 48 have a caller in web, mcp or the plugin; the other 16 are only documented.

Sorting by caller is a heuristic: it greps the route's last two literal segments in apps/web/src,
apps/mcp/src and plugins, ignoring the method. So a hit says "something calls a path ending so",
and a few hits are loose; GET /user's hit in AccountRepos.astro is one. gh isn't grepped. gh's own
calls among the misses are GET /user (gh auth status, gh api user), and actions/runs and workflows
(gh run, gh workflow).

### Misses that something calls (the regression)

| status | route | caller (first hit) |
|---|---|---|
| 405 | `DELETE /api/v3/orgs/X/members/X` | web(apps/web/src/lib/orgs.ts:1) | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): Tenant DELETE /reach/members/:id on the caller's seal, ≤ caller + 2.
| 404 | `DELETE /api/v3/repos/X/X/watches/X` | web(apps/web/src/lib/account/watching.ts:3) | **Served** on main e974b0519 via routes-2 (rev-git): rest repoWatches, readRepoWatch, putRepoWatch, deleteRepoWatch, ≤ caller + 2.
| 404 | `DELETE /api/v3/user/agents/X` | web(apps/web/src/lib/agents.ts:37) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest revokeOwnAgent, by name or owner/name; another owner's 404, an agent caller 403; ≤ caller + 3.
| 404 | `DELETE /api/v3/user/mutes` | web(apps/web/src/lib/api.ts:55) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): the caller's Inbox; ≤ caller + 1.
| 404 | `DELETE /api/v3/user/push/devices/X` | web(apps/web/src/lib/api.ts:44) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest push; ≤ caller + 1.
| 404 | `GET /api/v3/notifications` | web(apps/web/src/sw/sw.ts:54) mcp(apps/mcp/src/views/bridge.ts:6) | **Served** on main since notifications-1 (rest notifications.ts, api notifications-ops.ts; each route's bound is the caller's 3 plus rest's BOUNDS); in notify-1 it lists only repositories' threads, as main and GitHub do (plat-git).
| 404 | `GET /api/v3/notifications/count` | web(apps/web/src/components/AppHeader.astro:10) | **Served** on main since notifications-1 (rest notifications.ts, api notifications-ops.ts; each route's bound is the caller's 3 plus rest's BOUNDS) (plat-git).
| 404 | `GET /api/v3/notifications/threads/X` | web(apps/web/src/lib/api.ts:1564) mcp(apps/mcp/src/tools/inbox-tools.ts:58) | **Served** on main since notifications-1 (rest notifications.ts, api notifications-ops.ts; each route's bound is the caller's 3 plus rest's BOUNDS) (plat-git).
| 404 | `GET /api/v3/orgs/X/plan` | web(apps/web/src/lib/account/billing.ts:3) | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): auth's GET /plan/usage in rest's planShape, ≤ caller + 2.
| 404 | `GET /api/v3/orgs/X/teams/X/repos` | web(apps/web/src/pages/orgs/[org]/teams/index.astro:30) | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): rest orgTeamRepos over a new Tenant read, GET /reach/team-slugs/:slug/repos (members only, paged by repository id; docs/api/v3.md updated), ≤ caller + 2.
| 404 | `GET /api/v3/repos/X/X/actions/runs` | web(apps/web/src/components/ChecksSummary.astro:15) | **Served** on main since 798b76e59 (actions-1, plat-record): rest actions.ts, GitHub's shapes, ≤ caller + 5.
| 404 | `GET /api/v3/repos/X/X/actions/runs/X` | web(apps/web/src/components/ChecksSummary.astro:15) | **Served** on main since 798b76e59 (actions-1, plat-record): rest actions.ts, GitHub's shapes, ≤ caller + 5.
| 404 | `GET /api/v3/repos/X/X/actions/runs/X/jobs` | web(apps/web/src/components/states.ts:46) | **Served** on main since 798b76e59 (actions-1, plat-record): rest actions.ts, GitHub's shapes, ≤ caller + 5.
| 404 | `GET /api/v3/repos/X/X/actions/workflows` | web(apps/web/src/lib/api.ts:1218) | **Served** on main since 798b76e59 (actions-1, plat-record): rest actions.ts, GitHub's shapes, ≤ caller + 5.
| 404 | `GET /api/v3/repos/X/X/overlaps` | mcp(apps/mcp/src/tools/overlap-tool.ts:4) | **Served** on main e974b0519 via routes-2 (rev-git), main's shape, ≤ caller + 3. mcp's tool calls the Repo directly; the hit is its comment.
| 404 | `GET /api/v3/repos/X/X/pulls/X/view` | web(apps/web/src/lib/collab.ts:139) | **Doc corrected** on main e974b0519 via routes-2 (rev-git). Main's gateway route assembled REST bodies for its own GraphQL. Here GraphQL reads the Repo's view directly, and the web hit is only a comment. The view holds less than main's answer did (no review comments, check runs or judged required checks), so serving it would add Repo reads with no reader. docs/api/graphql.md now says what GraphQL reads.
| 404 | `GET /api/v3/repos/X/X/watches` | web(apps/web/src/lib/account/watching.ts:3) | **Served** on main e974b0519 via routes-2 (rev-git): rest repoWatches, readRepoWatch, putRepoWatch, deleteRepoWatch, ≤ caller + 2. GET …/watches/X too.
| 404 | `GET /api/v3/search/index/X` | web(apps/web/src/lib/code/reads.ts:593) |
| 405 | `GET /api/v3/user` | web(apps/web/src/components/AccountRepos.astro:19) | **Served** on githost main (viewer-1, plat-fetch): rest getViewer, GitHub's authenticated user; an agent with its agent_owner.
| 405 | `GET /api/v3/user/agents` | web(apps/web/src/lib/agents.ts:37) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest listOwnAgents: a person's with what each reaches (their Tenant's feed), an agent's those it made; ≤ caller + 3.
| 404 | `GET /api/v3/user/mutes` | web(apps/web/src/lib/api.ts:55) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): the caller's Inbox; ≤ caller + 1.
| 404 | `GET /api/v3/user/notices` | web(apps/web/src/lib/api.ts:585) | **Built** by plat-git, held for the rewrite: the caller's threads with no repository, as main answered; /notifications stops listing them. **Served** in proposal/plat-git/notify-1 (rest listNotices: the Inbox's threads with no repository, `?place=account`; caller + 2) (plat-git).
| 404 | `GET /api/v3/user/plan` | web(apps/web/src/layouts/SettingsLayout.astro:36) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest viewerPlan, main's shape (planShape, which org plan reuses); ≤ caller + 2.
| 404 | `GET /api/v3/user/push` | web(apps/web/src/components/collab/ReviewForm.astro:103) mcp(apps/mcp/src/transport/transport-ops.ts:185) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest pushInfo from api's VAPID_PUBLIC_KEY, no call. serve:system sets the pair (vapid-system-1, on main); githost.ai's deploy needs it as secrets (selfhost-lead).
| 404 | `GET /api/v3/user/push/devices` | web(apps/web/src/lib/api.ts:44) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest push, the caller's Inbox; ≤ caller + 1.
| 404 | `GET /api/v3/user/watches` | web(apps/web/src/lib/api.ts:1636) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): the caller's Inbox; ≤ caller + 1.
| 404 | `GET /api/v3/users/<agent>/budget` | web(apps/web/src/lib/sessions.ts:207) | **Served** in proposal/plat-mainfix/42 (plat-mainfix).
| 404 | `GET /api/v3/users/<you>/sessions` | web(apps/web/src/lib/sessions.ts:365) | **Not a regression:** main 404s it too, since only an agent has sessions (gateway account.ts:4592 sessionList answers null unless the account is a Bot; auth's requireReader agrees). The doc means an agent's login (plat-mainfix).
| 404 | `PATCH /api/v3/notifications/threads/X` | web(apps/web/src/lib/api.ts:1564) mcp(apps/mcp/src/tools/inbox-tools.ts:58) | **Served** on main since notifications-1 (rest notifications.ts, api notifications-ops.ts; each route's bound is the caller's 3 plus rest's BOUNDS) (plat-git).
| 405 | `PATCH /api/v3/orgs/X` | web(apps/web/src/components/InvitationForm.astro:5) | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): {default_repository_permission}: Tenant PUT /reach/base, then getOrg's answer, ≤ caller + 6.
| 404 | `PATCH /api/v3/orgs/X/agents/X` | web(apps/web/src/components/AgentsPanel.astro:4) | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): {rate_limit: {core, graphql}}: auth's PUT /rate, which now also lets the owners of the agent's org set its caps. ≤ caller + 2.
| 404 | `PATCH /api/v3/user/agents/X` | web(apps/web/src/lib/agents.ts:37) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): `{rate_limit: {core?, graphql?} | null}`, rest capOwnAgent through auth's setRateCaps; ≤ caller + 3.
| 404 | `PATCH /api/v3/user/push/devices/X` | web(apps/web/src/lib/api.ts:44) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest push; ≤ caller + 1.
| 404 | `POST /api/v3/notifications/read` | web(apps/web/src/lib/api.ts:1564) mcp(apps/mcp/src/tools/inbox-tools.ts:1) | **Served** on main since notifications-1 (rest notifications.ts, api notifications-ops.ts; each route's bound is the caller's 3 plus rest's BOUNDS) (plat-git).
| 405 | `POST /api/v3/orgs/X/teams` | web(apps/web/src/lib/format.ts:211) | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): Tenant POST /reach/teams, in GitHub's team shape, ≤ caller + 2.
| 404 | `POST /api/v3/repos/X/X/actions/runs/X/cancel` | web(apps/web/src/components/ChecksSummary.astro:112) | **Served** on main since 798b76e59 (actions-1, plat-record): rest actions.ts, GitHub's shapes, ≤ caller + 5.
| 404 | `POST /api/v3/repos/X/X/actions/runs/X/rerun` | web(apps/web/src/lib/api.ts:1270) | **Served** on main since 798b76e59 (actions-1, plat-record): rest actions.ts, GitHub's shapes, ≤ caller + 5.
| 404 | `POST /api/v3/repos/X/X/actions/runs/X/rerun-failed-jobs` | web(apps/web/src/lib/api.ts:1277) | **Served** on main since 798b76e59 (actions-1, plat-record): rest actions.ts, GitHub's shapes, ≤ caller + 5.
| 404 | `POST /api/v3/user/agents/X/restore` | web(apps/web/src/components/AgentsPanel.astro:149) mcp(apps/mcp/src/tools/supervisor-tools.ts:464) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest restoreOwnAgent, the agent with its new token; ≤ caller + 3.
| 404 | `POST /api/v3/user/push/devices` | web(apps/web/src/lib/api.ts:44) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest push; 422 when the instance doesn't push; ≤ caller + 1.
| 404 | `POST /api/v3/user/push/devices/X/test` | web(apps/web/src/lib/api.ts:1671) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): rest push, 202 when sent; ≤ caller + 1.
| 404 | `POST /api/v3/users/<agent>/budget` | web(apps/web/src/lib/sessions.ts:207) | **Served** in proposal/plat-mainfix/42 (plat-mainfix).
| 404 | `POST /api/v3/users/<login>/messages` | web(apps/web/src/lib/api.ts:1570) | **Served** in proposal/plat-mainfix/42 (plat-mainfix).
| 404 | `PUT /api/v3/notifications` | web(apps/web/src/sw/sw.ts:54) mcp(apps/mcp/src/views/bridge.ts:6) | **Served** on main since notifications-1 (rest notifications.ts, api notifications-ops.ts; each route's bound is the caller's 3 plus rest's BOUNDS) (plat-git).
| 404 | `PUT /api/v3/notifications/threads/X/subscription` | web(apps/web/src/lib/api.ts:1591) | **Served** on main since notifications-1 (rest notifications.ts, api notifications-ops.ts; each route's bound is the caller's 3 plus rest's BOUNDS) (plat-git).
| 404 | `PUT /api/v3/repos/X/X/notifications` | web(apps/web/src/lib/api.ts:1549) | **Served** on main since notifications-1 (rest notifications.ts, api notifications-ops.ts; each route's bound is the caller's 3 plus rest's BOUNDS) (plat-git).
| 404 | `PUT /api/v3/repos/X/X/watches/X` | web(apps/web/src/lib/account/watching.ts:3) | **Served** on main e974b0519 via routes-2 (rev-git): rest repoWatches, readRepoWatch, putRepoWatch, deleteRepoWatch, ≤ caller + 2.
| 404 | `PUT /api/v3/user/marks/X` | web(apps/web/src/components/collab/MergeBox.astro:198) | **Served** on githost main e974b0519 (viewer-routes-1, plat-fetch): `{at}` (ms or ISO, capped at now) at the caller's Inbox, answering {thing, at, previous}; ≤ caller + 1.

**Found later (plat-pack), not in the probe:** `POST` and `DELETE /api/v3/repos/X/X/pulls/X/requested_reviewers`
answered 405, because api's dispatch took only GET. Both are **served** on main e974b0519 via routes-2 (rev-git), `team_reviewers` included: the org's Tenant names the teams on the caller's seal, ≤ caller + 6. `requested_teams` in pull answers is filled on main since f711e38fb (teams-shape-1).

### Misses that are only documented (docs to correct, or routes to serve)

| status | route | caller (first hit) |
|---|---|---|
| 404 | `DELETE /api/v3/orgs/X/invitations/X` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): Tenant DELETE; a wire id that isn't the org's is 404, ≤ caller + 2.
| 405 | `DELETE /api/v3/orgs/X/teams/X/memberships/X` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): teamsWhich, then the Tenant's DELETE, ≤ caller + 3. PUT is served too.
| 404 | `DELETE /api/v3/repos/X/X/invitations/X` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): at the owner's Tenant, ≤ caller + 2.
| 404 | `DELETE /api/v3/user/memberships/orgs/X` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): declines the caller's invitation at the org's Tenant, ≤ caller + 3.
| 404 | `DELETE /api/v3/users/X/repository_invitations` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): PATCH and DELETE …/:id for an agent at the inviting Tenant, ≤ caller + 2. GET lists an agent's invitations from its home, for whoever answers for it (new ?accountId= on the Tenant's GET /views/invitations), ≤ caller + 3.
| 404 | `GET /api/v3/admin/users/X/notification-stats` | - | **Served** in proposal/plat-git/notify-1: a site administrator after auth's check, the Inbox's `/stats` on api's `notification-stats` seal, main's shape; the Inbox counts pushes, takes, nil and fold again (caller + 3) (plat-git).
| 404 | `GET /api/v3/orgs/X/invitations` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): GitHub's org invitation shape, plus our expires_at, ≤ caller + 3.
| 404 | `GET /api/v3/repos/X/X/invitations` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): GitHub's repository invitation shape, ≤ caller + 3.
| 404 | `GET /api/v3/user/memberships/orgs` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): pending invitations (with inviter), then memberships, ≤ caller + 3.
| 404 | `GET /api/v3/user/memberships/orgs/X` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): active, or pending while invited, ≤ caller + 4.
| 404 | `PATCH /api/v3/user/memberships/orgs/X` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): {state: active} accepts at the org's Tenant, ≤ caller + 3.
| 404 | `POST /api/v3/notifications/deliveries/X/ack` | - | **Served** on main since notifications-1 (rest notifications.ts, api notifications-ops.ts; each route's bound is the caller's 3 plus rest's BOUNDS) (plat-git).
| 404 | `POST /api/v3/search/reindex` | - |
| 404 | `POST /api/v3/user/sessions/<session>/usage` | - | **Served** since /39 (sessions-ops.ts ownUsage); the probe's session `1` isn't a session id, so 404 is right (plat-mainfix).
| 404 | `POST /api/v3/users/X/adopt` | - | **Served** in proposal/plat-mainfix/42 (plat-mainfix).
| 405 | `PUT /api/v3/orgs/X/memberships/X` | - | **Served** in proposal/port-backup-auth/orgs-v3b (port-backup-auth): Tenant PUT /reach/members/:id: pending while it's an invitation, ≤ caller + 2.

### Found later, outside docs/api (plat-pack, from tests/backup's seed on the system)

These weren't in the probe because docs/api doesn't list them; the seed calls GitHub's routes.
- `POST /api/v3/repos/:o/:r/pulls/:n/requested_reviewers` → 405: service.ts:1057 takes only GET.
  It's GitHub's "request reviewers" (`gh pr create --reviewer`, `gh pr edit --add-reviewer`,
  Octokit). DELETE is presumably missing too. Assigned to rev-git.
- `PUT|GET|DELETE /api/v3/orgs/:org/teams/:t/repos/:o/:r` → 401 "This route takes other claims"
  for an org owner. api sent the Tenant a service claim, and the Tenant's team-slug routes accept
  only a principal. Fixed in plat-fetch's team-repos-2: api now hands over the caller's seal.

### Every answer (first run, then the agent re-run)

```
404  DELETE /api/v3/orgs/X/invitations/X  /api/v3/orgs/porg/invitations/1  {"type":"not-found","message":"Not Found"}
405  DELETE /api/v3/orgs/X/members/X  /api/v3/orgs/porg/members/root  {"type":"method","message":"Method Not Allowed"}
405  DELETE /api/v3/orgs/X/teams/X/memberships/X  /api/v3/orgs/porg/teams/core/memberships/root  {"type":"method","message":"Method Not Allowed"}
404  DELETE /api/v3/repos/X/X/invitations/X  /api/v3/repos/root/probe/invitations/1  {"type":"not-found","message":"Not Found"}
404  DELETE /api/v3/repos/X/X/watches/X  /api/v3/repos/root/probe/watches/1  {"type":"not-found","message":"Not Found"}
404  DELETE /api/v3/user/agents/X  /api/v3/user/agents/pa  {"type":"not-found","message":"Not Found"}
404  DELETE /api/v3/user/memberships/orgs/X  /api/v3/user/memberships/orgs/porg  {"type":"not-found","message":"Not Found"}
404  DELETE /api/v3/user/mutes  /api/v3/user/mutes  {"type":"not-found","message":"Not Found"}
404  DELETE /api/v3/user/push/devices/X  /api/v3/user/push/devices/1  {"type":"not-found","message":"Not Found"}
404  DELETE /api/v3/user/tokens/X  /api/v3/user/tokens/1  {"type":"no-such-token","message":"No such live token"}
404  DELETE /api/v3/users/X/repository_invitations  /api/v3/users/root/repository_invitations  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/admin/users/X/notification-stats  /api/v3/admin/users/root/notification-stats  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/notifications  /api/v3/notifications  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/notifications/count  /api/v3/notifications/count  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/notifications/threads/X  /api/v3/notifications/threads/1  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/orgs/X/invitations  /api/v3/orgs/porg/invitations  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/orgs/X/plan  /api/v3/orgs/porg/plan  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/orgs/X/teams/X/repos  /api/v3/orgs/porg/teams/core/repos  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/repos/X/X/actions/runs  /api/v3/repos/root/probe/actions/runs  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/repos/X/X/actions/runs/X  /api/v3/repos/root/probe/actions/runs/1  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/repos/X/X/actions/runs/X/jobs  /api/v3/repos/root/probe/actions/runs/1/jobs  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/repos/X/X/actions/workflows  /api/v3/repos/root/probe/actions/workflows  {"type":"not-found","message":"Not Found"}
422  GET    /api/v3/repos/X/X/commits/X/pulls  /api/v3/repos/root/probe/commits/0179c743893d8578400377ba692a9ff219085126/pulls  {"type":"validation","message":"No commit found for SHA: unknown ref 0179c743893d8578400377ba692a9ff219085126/
422  GET    /api/v3/repos/X/X/commits/X/status  /api/v3/repos/root/probe/commits/0179c743893d8578400377ba692a9ff219085126/status  {"type":"validation","message":"No commit found for SHA: unknown ref 0179c743893d8578400377ba692a9ff219085126/
422  GET    /api/v3/repos/X/X/commits/X/statuses  /api/v3/repos/root/probe/commits/0179c743893d8578400377ba692a9ff219085126/statuses  {"type":"validation","message":"No commit found for SHA: unknown ref 0179c743893d8578400377ba692a9ff219085126/
404  GET    /api/v3/repos/X/X/invitations  /api/v3/repos/root/probe/invitations  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/repos/X/X/overlaps  /api/v3/repos/root/probe/overlaps  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/repos/X/X/pulls/X/view  /api/v3/repos/root/probe/pulls/1/view  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/repos/X/X/watches  /api/v3/repos/root/probe/watches  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/search/index/X  /api/v3/search/index/root%2Fprobe  {"type":"not-found","message":"Not Found"}
405  GET    /api/v3/user  /api/v3/user  {"type":"method","message":"Method Not Allowed"}
405  GET    /api/v3/user/agents  /api/v3/user/agents  {"type":"method","message":"Method Not Allowed"}
404  GET    /api/v3/user/memberships/orgs  /api/v3/user/memberships/orgs  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/user/memberships/orgs/X  /api/v3/user/memberships/orgs/porg  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/user/mutes  /api/v3/user/mutes  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/user/notices  /api/v3/user/notices  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/user/plan  /api/v3/user/plan  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/user/push  /api/v3/user/push  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/user/push/devices  /api/v3/user/push/devices  {"type":"not-found","message":"Not Found"}
200  GET    /api/v3/user/tokens  /api/v3/user/tokens  [{"id":"ff75e7ac-dd4f-42c9-a76f-0ecc8427e8be","name":"first administrator","full_access":true,"permissions":{}
404  GET    /api/v3/user/watches  /api/v3/user/watches  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/users/<agent>/budget  /api/v3/users/root%2Fpa/budget  {"type":"not-found","message":"Not Found"}
422  GET    /api/v3/users/<agent>/reach  /api/v3/users/root%2Fpa/reach  {"type":"validation","message":"repo is the owner/name the comment is in"}
200  GET    /api/v3/users/<agent>/sessions  /api/v3/users/root%2Fpa/sessions  {"state":"none","since":null,"session":null,"sessions":[],"pruned_before":null}
404  GET    /api/v3/users/<agent>/sessions/<id>/transcript  /api/v3/users/root%2Fpa/sessions/1/transcript  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/users/<you>/sessions  /api/v3/users/root/sessions  {"type":"not-found","message":"Not Found"}
404  PATCH  /api/v3/notifications/threads/X  /api/v3/notifications/threads/1  {"type":"not-found","message":"Not Found"}
405  PATCH  /api/v3/orgs/X  /api/v3/orgs/porg  {"type":"method","message":"Method Not Allowed"}
404  PATCH  /api/v3/orgs/X/agents/X  /api/v3/orgs/porg/agents/1  {"type":"not-found","message":"Not Found"}
404  PATCH  /api/v3/user/agents/X  /api/v3/user/agents/pa  {"type":"not-found","message":"Not Found"}
404  PATCH  /api/v3/user/memberships/orgs/X  /api/v3/user/memberships/orgs/porg  {"type":"not-found","message":"Not Found"}
404  PATCH  /api/v3/user/push/devices/X  /api/v3/user/push/devices/1  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/notifications/deliveries/X/ack  /api/v3/notifications/deliveries/1/ack  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/notifications/read  /api/v3/notifications/read  {"type":"not-found","message":"Not Found"}
405  POST   /api/v3/orgs/X/teams  /api/v3/orgs/porg/teams  {"type":"method","message":"Method Not Allowed"}
404  POST   /api/v3/repos/X/X/actions/runs/X/cancel  /api/v3/repos/root/probe/actions/runs/1/cancel  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/repos/X/X/actions/runs/X/rerun  /api/v3/repos/root/probe/actions/runs/1/rerun  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/repos/X/X/actions/runs/X/rerun-failed-jobs  /api/v3/repos/root/probe/actions/runs/1/rerun-failed-jobs  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/search/reindex  /api/v3/search/reindex  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/user/agents/X/restore  /api/v3/user/agents/pa/restore  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/user/push/devices  /api/v3/user/push/devices  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/user/push/devices/X/test  /api/v3/user/push/devices/1/test  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/user/sessions/<session>/usage  /api/v3/user/sessions/1/usage  {"type":"not-found","message":"Not Found"}
422  POST   /api/v3/user/tokens  /api/v3/user/tokens  {"type":"invalid","message":"permissions must be an object, e.g. {\"contents\": \"write\"}"}
404  POST   /api/v3/users/<agent>/budget  /api/v3/users/root%2Fpa/budget  {"type":"not-found","message":"Not Found"}
202  POST   /api/v3/users/<agent>/retire  /api/v3/users/root%2Fpa/retire  {"login":"root/pa","id":1099511628800,"node_id":"Qk9UXzEwOTk1MTE2Mjg4MDA","avatar_url":"http://127.0.0.1:53231
404  POST   /api/v3/users/<agent>/sessions  /api/v3/users/root%2Fpa/sessions  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/users/<login>/messages  /api/v3/users/root%2Fpa/messages  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/users/X/adopt  /api/v3/users/root%2Fpa/adopt  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/users/X/retire  /api/v3/users/root%2Fpa/retire  {"type":"not-found","message":"Not Found"}
422  POST   /api/v3/users/X/tokens  /api/v3/users/root%2Fpa/tokens  {"type":"invalid","message":"permissions must be an object, e.g. {\"contents\": \"write\"}"}
404  PUT    /api/v3/notifications  /api/v3/notifications  {"type":"not-found","message":"Not Found"}
404  PUT    /api/v3/notifications/threads/X/subscription  /api/v3/notifications/threads/1/subscription  {"type":"not-found","message":"Not Found"}
405  PUT    /api/v3/orgs/X/memberships/X  /api/v3/orgs/porg/memberships/root  {"type":"method","message":"Method Not Allowed"}
404  PUT    /api/v3/repos/X/X/notifications  /api/v3/repos/root/probe/notifications  {"type":"not-found","message":"Not Found"}
404  PUT    /api/v3/repos/X/X/watches/X  /api/v3/repos/root/probe/watches/1  {"type":"not-found","message":"Not Found"}
404  PUT    /api/v3/user/marks/X  /api/v3/user/marks/1  {"type":"not-found","message":"Not Found"}
```

```
404  DELETE /api/v3/user/agents/X  /api/v3/user/agents/pa  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/users/<agent>/budget  /api/v3/users/root%2Fpa/budget  {"type":"not-found","message":"Not Found"}
200  GET    /api/v3/users/<agent>/sessions  /api/v3/users/root%2Fpa/sessions  {"state":"none","since":null,"session":null,"sessions":[],"pruned_before":null}
404  GET    /api/v3/users/<agent>/sessions/<id>/transcript  /api/v3/users/root%2Fpa/sessions/1/transcript  {"type":"not-found","message":"Not Found"}
404  GET    /api/v3/users/<you>/sessions  /api/v3/users/root/sessions  {"type":"not-found","message":"Not Found"}
404  PATCH  /api/v3/user/agents/X  /api/v3/user/agents/pa  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/user/agents/X/restore  /api/v3/user/agents/pa/restore  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/users/<agent>/budget  /api/v3/users/root%2Fpa/budget  {"type":"not-found","message":"Not Found"}
422  POST   /api/v3/users/<agent>/sessions  /api/v3/users/root%2Fpa/sessions  {"type":"no-runner","message":"This agent's owner has no runner: register one (POST /runners)"}
404  POST   /api/v3/users/<login>/messages  /api/v3/users/root%2Fpa/messages  {"type":"not-found","message":"Not Found"}
404  POST   /api/v3/users/X/adopt  /api/v3/users/root%2Fpa/adopt  {"type":"not-found","message":"Not Found"}
202  POST   /api/v3/users/X/retire  /api/v3/users/root%2Fpa/retire  {"login":"root/pa","id":1099511628800,"node_id":"Qk9UXzEwOTk1MTE2Mjg4MDA","avatar_url":"http://127.0.0.1:53729
```

## Earlier: read from the dispatch (17:55 UTC), before the live probe

API_ROUTES turned out not to be a complete measure: it's the subrequest-bound registry, and
apps/api/src/service.ts dispatches by hand. So each route was then checked against service.ts's
dispatch: routeApi → routeV3 (the top level, lines 322–486), then the repository tail dispatch
(486–787), routePulls and routeIssues. I spot-checked GET /api/v3/user by hand: the `user` branch
at line 402 takes only PATCH, and routeApi's GET `user` (line 1453) only `user/decisions`.

**Of 76 documented routes (67 distinct from docs/api, plus 9 from ci.md and statuses), one is served
(`GET /users/:agent/reach`).** The rest:

- **405, the path exists but not the method:**
  - `GET /user` (gh's first call, `gh auth status`)
  - `GET /user/agents`
  - `PATCH /orgs/:org`
  - `DELETE /orgs/:org/members/:u`
  - `PUT /orgs/:org/memberships/:u`
  - `DELETE /orgs/:org/teams/:t/memberships/:u`
  - `POST /orgs/:org/teams` (the non-v3 `/api/orgs/:org/teams` takes POST)
- **404, the viewer's own (`/user/…`):**
  - agents/:a (DELETE, PATCH, restore)
  - memberships/orgs[/:org] (GET, PATCH, DELETE)
  - mutes, notices, plan, watches, marks/:id
  - push and push/devices (all of them)
  - tokens (GET, POST, DELETE)
  - sessions/:id/usage
- **404, an account's (`/users/:u/…`):**
  - budget (GET, POST), retire, adopt, messages, tokens
  - sessions (GET, POST), sessions/:id/transcript
  - repository_invitations
- **404, notifications:** all of `/notifications*` (list, mark read, count, threads,
  subscription, deliveries ack).
- **404, an organization's:** invitations, plan, agents/:a (PATCH), teams/:t/repos (the list).
- **404, the rest:**
  - admin users/:u/notification-stats
  - search/index/:r, search/reindex. **search/index/:owner/:repo is served** (plat-retire, search-index-1:
    the Repo's own code-index manifest, one call; the doc names it by owner/repo, as docs/using/search.md
    and the web suite do). **search/reindex is not ported, and its doc is deleted** (platform-lead,
    2026-12-15): it backfilled repositories made before search, main has none, and nothing reads it.
- **404, a repository's (`repos/:o/:r/…`):**
  - invitations, overlaps, notifications (PUT), watches
  - pulls/:n/view
  - actions/runs: the list, a run, its jobs, rerun, rerun-failed-jobs, cancel
  - actions/workflows
- **Misrouted:** `GET commits/:ref/status`, `commits/:ref/statuses` and `commits/:ref/pulls` reach
  CodeOps.getCommit (service.ts 600–609) with ref `"<sha>/status"` and the like, so they 404 from
  the commit read.
  **Served** on main since 3613a5911 (actions-2, plat-record): each its own route before the commit
  read (rest getCombinedStatus, listCommitStatuses, listCommitPulls, ≤ caller + 5). The same
  proposal serves check-runs/:id (GET, PATCH), check-suites/:id/check-runs, and main's
  commits/:ref/check-annotations, commits/:ref/rollup and actions/commit-states.
  actions/events (main's CI event feed) isn't ported: nothing calls it, and GitHub has no such
  route (declined, G-229). The repository's /events leaves CI's events out, as GitHub's feed does.

The web's Actions pages call actions/runs (apps/web/src/lib/api.ts 1235–1282), so they can't work
on the system as it stands.

## The first pass's list (API_ROUTES only; superseded by the dispatch check above)

```
v3.md            DELETE /api/v3/orgs/X/invitations/X
v3.md            DELETE /api/v3/orgs/X/members/X
v3.md            DELETE /api/v3/orgs/X/teams/X/memberships/X
v3.md            DELETE /api/v3/repos/X/X/invitations/X
overlaps.md      DELETE /api/v3/repos/X/X/watches/X
record.md        DELETE /api/v3/repos/X/X/watches/X:
auth.md          DELETE /api/v3/user/agents/X
v3.md            DELETE /api/v3/user/memberships/orgs/X
push.md          DELETE /api/v3/user/mutes
push.md          DELETE /api/v3/user/push/devices/X
auth.md          DELETE /api/v3/user/tokens/X
v3.md            DELETE /api/v3/users/X/repository_invitations[/X]
push.md          GET /api/v3/admin/users/X/notification-stats
v3.md            GET /api/v3/notifications
v3.md            GET /api/v3/notifications/count
v3.md            GET /api/v3/notifications/threads/X
v3.md            GET /api/v3/orgs/X/invitations
billing.md       GET /api/v3/orgs/X/plan
v3.md            GET /api/v3/orgs/X/teams/X/repos
pulls.md         GET /api/v3/repos/X/X/commits/X/pulls
v3.md            GET /api/v3/repos/X/X/invitations
record.md        GET /api/v3/repos/X/X/overlaps
graphql.md       GET /api/v3/repos/X/X/pulls/X/view
overlaps.md      GET /api/v3/repos/X/X/watches[/X]
record.md        GET /api/v3/repos/X/X/watches[/X]:
code.md          GET /api/v3/search/index/X
v3.md            GET /api/v3/user
runners.md       GET /api/v3/user/agents
v3.md            GET /api/v3/user/memberships/orgs
v3.md            GET /api/v3/user/memberships/orgs/X
push.md          GET /api/v3/user/mutes
billing.md       GET /api/v3/user/notices
billing.md       GET /api/v3/user/plan
push.md          GET /api/v3/user/push
push.md          GET /api/v3/user/push/devices
auth.md          GET /api/v3/user/tokens
record.md        GET /api/v3/user/watches
runners.md       GET /api/v3/users/<agent>/budget
runners.md       GET /api/v3/users/<agent>/reach
runners.md       GET /api/v3/users/<agent>/sessions
runners.md       GET /api/v3/users/<agent>/sessions/<id>/transcript
mcp.md           GET /api/v3/users/<you>/sessions
mcp.md           PATCH /api/v3/notifications/threads/X
v3.md            PATCH /api/v3/orgs/X
rate-limits.md   PATCH /api/v3/orgs/X/agents/X
rate-limits.md   PATCH /api/v3/user/agents/X
v3.md            PATCH /api/v3/user/memberships/orgs/X
push.md          PATCH /api/v3/user/push/devices/X
mcp.md           POST /api/v3/notifications/deliveries/X/ack
mcp.md           POST /api/v3/notifications/read
v3.md            POST /api/v3/orgs/X/teams
code.md          POST /api/v3/search/reindex
accounts.md      POST /api/v3/user/agents/X/restore
push.md          POST /api/v3/user/push/devices
push.md          POST /api/v3/user/push/devices/X/test
mcp.md           POST /api/v3/user/sessions/<session>/usage
auth.md          POST /api/v3/user/tokens
runners.md       POST /api/v3/users/<agent>/budget
runners.md       POST /api/v3/users/<agent>/retire
runners.md       POST /api/v3/users/<agent>/sessions
mcp.md           POST /api/v3/users/<login>/messages
accounts.md      POST /api/v3/users/X/adopt
accounts.md      POST /api/v3/users/X/retire
auth.md          POST /api/v3/users/X/tokens
v3.md            PUT /api/v3/notifications
push.md          PUT /api/v3/notifications/threads/X/subscription
v3.md            PUT /api/v3/orgs/X/memberships/X
v3.md            PUT /api/v3/repos/X/X/notifications
overlaps.md      PUT /api/v3/repos/X/X/watches/X
record.md        PUT /api/v3/repos/X/X/watches/X:
overlaps.md      PUT /api/v3/user/marks/X
```

## The check

```ts
import { readFileSync, readdirSync } from "node:fs";
const src = readFileSync("apps/api/src/routes.ts", "utf8");
const routes = [...src.matchAll(/method: "(\w+)",\s*path: "([^"]+)"/g)].map((m) => [m[1], m[2]] as const);
const norm = (p: string) => p.replace(/\{[^}]+\}|:[A-Za-z_]+|\*[A-Za-z_]+/g, "X").replace(/\/+$/, "");
const have = new Set(routes.map(([m, p]) => `${m} ${norm(p)}`));
const wild = routes.filter(([, p]) => p.includes("*")).map(([m, p]) => [m, norm(p)] as const);
const missing = new Map<string, string>();
for (const f of readdirSync("docs/api")) {
  const t = readFileSync(`docs/api/${f}`, "utf8");
  for (const m of t.matchAll(/\b(GET|POST|PUT|PATCH|DELETE) +`?(\/api\/v3\/[^\s`)|?]+)/g)) {
    const k = `${m[1]} ${norm(m[2]!)}`;
    if (have.has(k)) continue;
    if (wild.some(([wm, wp]) => wm === m[1] && k.startsWith(`${wm} ${wp.slice(0, -1)}`))) continue;
    missing.set(k, f);
  }
}
for (const [k, f] of [...missing].sort()) console.log(f.padEnd(16), k);
console.error(missing.size, "missing");
```
