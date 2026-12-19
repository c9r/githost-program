# API and git, as clients use them: parity with the old gateway

Area: REST (`/api/v3` and the legacy `/api/*`), GraphQL, git over HTTP, push hooks and branch protection
at push, webhooks and the events API, CI (workflows, runs, logs, checks, statuses) and runners as a
client uses them. MCP tools are in `mcp.md`; pages are other workers'.

**Baseline:** githost main `884a0e5a04`, run locally as the split system (`pnpm demo:system`, seeded), on
the audit's shared instance. Signed in as ines, the instance's first administrator, who has agents. I
exercised everything below over the wire with `gh`, `curl` and `git`, as an agent would. Mutations went
to my own repositories (`ines/parity-api-*`), never the seeded story.

**Old path:** the tree before the old gateway was removed (`f6fe9cd6ab^`), `apps/gateway/src`. I made the
inventory from its routing: every `{method, pattern}` route table that `api/v3.ts` mounts (341 routes),
the legacy `/api/*` dispatch in `api.ts` and the modules it calls (204 routes), the runner protocol,
`git.ts`, GraphQL's schema and resolvers, `hooks/`, `pushhooks/` and `events/`. Nothing in this area was
deleted earlier in the move: from 2026-12-10 to the removal, `git log --diff-filter=D` shows only
internal refactors (event sharding, the Index object), and the route tables lost no routes.

**Statuses:**
- **works**: exercised; it does what the old one did.
- **partial**: answers, but something named is missing or different.
- **missing**: the old one offered it, and nothing does now.
- **never landed**: built on a branch but never merged.
- **removed** (gone for a reason stated on the merits in removals.md or the row: what it was for, who used it, why githost is better without it, and what does the job now). Each such row says whether the old route still answers.
- **blocked**: couldn't be exercised; the row says why.
- **not exercised**: not reached in the time the instance was up; nothing suggests a gap.
- **works (moved)**: the old path answers 404, but a route elsewhere (usually its v3 equal) does the
  same work, and that route was exercised.

Each gap row is also tagged with a kind:
- **lost**: the old path had it.
- **new**: neither path had it; it's what a GitHub client expects.

Lost comes first.

How I told "no route" from "no such thing": the api answers an unknown path with a bare
`{"type":"not-found","message":"Not Found"}`, and so does a missing repository. A handler's own 404 names
what it couldn't find ("issue 99999 not found"). So a bare 404 on a path that also isn't in the current
route table (`apps/api/src/routes.ts`) counts as no route. A bare 404 on a path that is in the table, with
an id that doesn't exist, counts as present but not proven, and I list it as such.

## Summary

- **REST /api/v3:** about 300 of the 341 old routes answer at the same path.
  - The ones that don't: the conversations API (8 routes), board columns (2), page-data feeds (4),
    `GET notifications/threads/:id/subscription`, `users/:u/memberships/orgs` (4), `actions/events`,
    `forks/network`, and two of search index admin's three.
  - The old org-agent paths (`DELETE/restore /orgs/:org/agents/:login`) moved to `/api/v3/agents/:owner/:name/…`.
- **GraphQL:** every old query and mutation, and every type and field of the old schema, is still there.
  The schema has grown by about 300 fields.
  - New on this path, and failing: `gh issue edit` sends its label and assignee changes together, and 5 of
    8 tries failed with "changed since you read it". The old schema had neither mutation, so `gh issue edit`
    for labels never worked there either.
  - Never on either path: `gh release list`, `gh label list`, `gh pr view --json files`, `gh pr status`,
    `gh repo list` and `gh search` qualifiers. (`gh pr view`'s default view works since.)
- **Git over HTTP:** works throughout. Protocol v0 and v2, clone, fetch, shallow, deepen, `--shallow-since`,
  `--shallow-exclude`, partial clone, tags, deletes, force, atomic, `refs/for/*` pull requests with push
  options, a 40 MB push, and the refusal over 100 MB. No LFS, dumb HTTP or SSH, on either path.
- **Push-time protection, path and ref grants, push hooks:** work, with the old messages.
  - One deliberate change: a non-admin writer may now change `.githost/register.ts` (docs: protect the
    branch to review it). The old path refused that.
- **Webhooks:** work end to end. Deliveries reach a test receiver with valid signatures.
  - **Gap:** `label`, `milestone`, `member` and `branch_protection_rule` events are never delivered. The old
    gateway emitted all four.
- **CI:** works end to end with the runner unisolated: steps, step summary, artifacts (upload, download,
  `gh run download`), cache, annotations, live and full logs, `gh run view`.
- **Runners:** registration and the whole runner protocol work. I registered a runner, took a start
  job for my agent's session, acked it, set the state, minted a session token, and wrote a transcript.
- **Legacy `/api/*`:** walked (190 routes; I left out admin and session writes). About 30 still
  answer, some only at their old paths: board columns, conversation create, record, projects, export,
  sign-in and admin reads.
  - The rest are gone. All but the agent activity feed (`/api/agents/:login/activity`) have a v3 route
    that does the same work.

## REST /api/v3, by resource

Old route tables in `apps/gateway/src`, mounted by `api/v3.ts`: `api/*.ts`, `issues/routes.ts`,
`pulls/routes.ts`, `conversations/routes.ts`, `code/*.ts`, `releases/routes.ts`, `forks/routes.ts`,
`ci/*.ts`, `hooks/api.ts`, `events/*.ts`, `runners/*-routes.ts`, `pulls/protection.ts`,
`provenance/routes.ts`. A walker sent every old method and path to the instance with real ids where the
seed has them: 340 requests, paced under the secondary limit, with writes aimed at `ines/parity-api-scratch`.

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Repositories: get, edit, delete, create (user, org), list (user, org, another user's) | api/v3-repos.ts, v3-accounts.ts, v3-orgs.ts | works | GET `/repos/geo/atlas` 200. `POST /user/repos` made two repositories (201), and `gh repo create` made a third. `GET /users/ines/repos` and `GET /orgs/geo/repos` 200. PATCH and DELETE reach their handlers (422 or 204 on scratch). | | platform |
| Contents, readme, files, blame, tarball, zipball | code/files.ts, code/v3.ts | works | `contents/README.md`, `readme`, `blame/README.md`, `tarball/main` and `zipball/main` 200. PUT and DELETE contents reach their handlers on scratch. `POST /files` (githost's multi-file commit) answers. | | code |
| Commits, compare, branches, tags, git refs, blobs, trees, matching-refs | code/v3.ts, code/branches.ts | works | `commits`, `commits/main`, `commits/v1.0.0`, `branches`, `branches/main`, `tags`, `git/ref/tags/v1.0.0`, `git/refs/heads/main`, `git/matching-refs/heads/ma`, `git/blobs/<blob>` and `git/trees/<tree>` all 200. `compare/main~1...main` 404 "No commit found": GitHub also takes no `~` in a basehead. `DELETE git/refs/…` reaches its handler. | | code |
| Issues, comments, labels, milestones, reactions, lock, assignees, timeline, events | issues/routes.ts | works | Reads 200 on atlas issue 21. Writes on scratch reach their handlers ("issue 99999 not found", 422s). `gh issue create/comment/close/reopen` and a `POST /issues` all landed. | GraphQL issues with `gh` are in the GraphQL section. | collab |
| Issue page feeds: `GET issues/:n/page`, `GET issues/:n/lists` | issues/routes.ts | removed | No route (bare 404, not in the table). They were the old issue page's data feed. | The page renders on the server now; GitHub's `issues/:n`, `timeline` and Projects cover what a client needs. | collab |
| Pull requests: list, get, edit, commits, files, comments and replies, reviews (create, submit, dismiss, delete), review comments, threads, suggestions, requested reviewers, merge, auto-merge, merge queue (`PUT/DELETE pulls/:n/queue`) | pulls/routes.ts | works | Reads 200 on atlas PR 21 (reviews/14, threads). Writes on scratch reach their handlers ("pull request 99999 not found"). `gh pr create`, `gh pr review` and `gh pr merge --squash` landed on scratch PR 6. `GET pulls/21/merge` 404 is GitHub's "not merged". | | collab |
| Pull request page feeds: `GET pulls/:n/page`, `GET pulls/:n/view` | pulls/routes.ts | removed | No route. They were the old PR page's data feeds. | The page renders on the server; `pulls/:n`, `reviews` and `threads` cover clients. | collab |
| Conversations: list, create, get, edit, entries (add, edit, delete), promote to an issue (8 routes) | conversations/routes.ts | removed | All 8 answer bare 404 under `/api/v3`. Under the legacy mount only create survives: `POST /api/repos/:o/:r/conversations` answers 422 "title cannot be blank". List, get, entries and promote are gone there too. | githost's file-backed discussion threads. Issues and their comments carry the same need in GitHub's shapes, and "promote" becomes opening an issue. Judgment: if the product wants discussions, GitHub Discussions is the shape to build, not these. | collab |
| Board columns: `POST board/columns`, `PATCH board/columns/:value` | api.ts (board), mounted in v3 | removed while the file board's own page carries columns | No route under `/api/v3`. Both still answer at the legacy `/api/repos/:o/:r/board/columns` (422s from the handler: "value must be at most 64 characters…", "send to, color, description or limit"). | The file-backed board's columns. A Projects single-select field's options cover them (`createProjectV2Field` / `updateProjectV2Field`, present in GraphQL). | collab |
| Branch protection (GET/PUT/DELETE), rules for a branch, rulesets | pulls/protection.ts | works | PUT on scratch `main` 200; GET on atlas `main` 200; DELETE 204. `rules/branches/main` 200; `rulesets` 200. Enforcement at push is in the git section. | | code |
| Collaborators, permission, repo invitations, repo teams | api/v3-repos.ts, v3-invitations.ts | works | Lists 200; `collaborators/ines/permission` 200; PUT and DELETE collaborator reach their handlers on scratch. | Not exercised with a second real person (accounts.md covers people). | platform |
| Forks: list, create | forks/routes.ts | works | `GET forks` 200; `POST forks` on scratch 202 and made `ines/parity-api-scratch-ines`. | | code |
| `GET forks/network` | forks/routes.ts | removed | No route. | githost's network listing. GitHub's `GET /repos/:o/:r/forks` (works) covers it. | code |
| Releases and assets: list, get, latest, by tag, create, edit, delete, asset upload (start, parts, complete), asset edit/delete | releases/routes.ts | works | Reads 200 (`releases`, `releases/3`, `releases/latest`, `releases/tags/v1.1.0-rc.1`, `releases/3/assets`). Writes on scratch reach their handlers ("Release not found", "Asset not found"). | A full multipart asset upload wasn't run. | code |
| Webhooks: CRUD, config, pings, deliveries, redeliver | hooks/api.ts | works | See "Webhooks". | | hooks |
| Notifications: list, mark all, count, delivery ack, thread get/mark/done, thread subscription PUT/DELETE, repo notifications | events/notifications.ts | works | `GET /notifications` and `count` 200. `PUT threads/7/subscription` 200. Writes with unknown ids 404. | | notify |
| `GET notifications/threads/:id/subscription` | events/notifications.ts | missing (lost) | 405 Method Not Allowed: PUT and DELETE are routed, GET isn't. **At 28788570e8:** still 405. | GitHub's read of a thread subscription. | notify |
| Watches, subscription, user watches, mutes, notices, marks | api/v3-watches.ts, v3-mutes.ts, notifications.ts | works | `watches` 200, `subscription` 404 = not subscribed (GitHub's answer), PUT/DELETE reach their handlers, `user/mutes`, `user/notices` and `user/marks/x` answer. | Watches are githost's path-watch mechanism; their verdict is collab.md's. | collab |
| Checks, statuses, CI REST | ci/*.ts | works | See "CI". | | ci |
| `GET actions/events` | ci/api.ts:1116 | removed | No route. | A list of CI events read from a cursor (`after=`), which nothing in githost's pages or tools called. Webhooks (`workflow_run`, `workflow_job`) and polling runs and jobs do what it did. | ci |
| Merge queue read, merge-upstream, archived refs (list, restore), overlaps, provenance, push-hooks run log, decisions | pulls/, api/v3-overlaps.ts, provenance/, api/v3-pushhooks.ts, api/decisions.ts | works | `merge-queue` and `merge-upstream` 422 "branch is required" (handler). `archived-refs` 200; `restore` 422 (handler). `overlaps` 422 "ref or path is required". `provenance/<sha>` 200. `push-hooks` 200. `decisions` 200; POST 422 "kind must be merge…". | `push-hooks`' shape grew: an object `{registration, registering, schedules, runs}`, where the old one was a list of runs. | collab, hooks |
| Decisions (`/repos/:o/:r/decisions`, `user/decisions`) | api/decisions.ts, user-decisions.ts | removed (a review request, an assigned issue or a mention carries the ask) | The routes still answer (200); decisions-out is taking them out. | A review request, or an issue comment addressed to the person, carries what a decision did. | collab |
| Orgs: get, edit, members, memberships, invitations, teams (CRUD, members, memberships, repos), plan | api/v3-orgs.ts | works | `orgs/geo`, `members`, `memberships/ines`, `invitations` and `teams` 200. `POST teams` 422 "name is required" (handler). `orgs/geo/plan` 404 "This instance has no plans" (plans are off here). **At 28788570e8:** in an organization I made: made a team (201), read it, joined it, listed its members, gave it push on a private repository (204) and saw that from the team's side and the repository's, then took it back, left, and deleted the team (404 after). | Two differences from GitHub, neither on the old path: `PATCH /orgs/:org/teams/:slug` is 405, so a team can't be renamed or described after it's made; and joining with role `maintainer` answers `member`. | platform |
| `DELETE /orgs/:org/agents/:login`, `POST /orgs/:org/agents/:login/restore` | api/agents.ts | works (moved) | DELETE 405; restore 404. | An org's agents are now `PATCH /orgs/:org/agents/:name` and `/agents/:owner/:name/{revoke,restore,token,grant}` (in the table). Agents' pages are accounts.md's. | platform |
| `GET/PATCH/DELETE /users/:u/memberships/orgs[/:org]` (an admin acting on another user's memberships) | api/v3-orgs.ts | missing (lost) | All 4 answer bare 404 and are absent from the table. `/user/memberships/orgs` (one's own) works. **At 28788570e8:** `GET` for another person, as the instance's administrator: still 404, with an organization and without. | An administrator can't read or change another account's org memberships through the API. | platform |
| Users and tokens: `/user` (GET, PATCH), `/users/:u`, `/user/tokens`, `/users/:login/tokens`, `/user/orgs`, `/user/repository_invitations` | api/v3-accounts.ts, tokens.ts | works | All 200 or handler answers. `DELETE /user/tokens/99999` "No such live token". | `GET /users/ines/repository_invitations` (admin view) 404 although it's in the table: unproven. | platform |
| Agents: `/user/agents` CRUD and restore, `/users/:agent/{sessions,budget,reach,retire,adopt}`, session renew/stop/wake/transcript/usage, `/users/:login/messages` | api/agents.ts, runners/*-routes.ts, events/messages.ts | works | `POST /user/agents` made `ines/parity-api` with its token. Sessions, budget and reach on `ines/auditor` 200. Writes reach their handlers. **At 28788570e8:** used the new addresses on agents I made. `PUT …/suspended` 202, and from then on the agent's own token could read and clone, while opening an issue, writing a file and making an agent were each 403 and its push was refused, all saying who stopped it, when, and where it can still save its work. `DELETE …/suspended` 204, and its push was taken again. `/stop` is 404. Retiring gives the same 202 the second time, a name nobody has is 404, and the issue it held says who handed it over (`handed_from`) in the timeline and the events. | retire and adopt take an `owner/name` login. My single-segment test login got 405, which is the agent-login form, not a gap. Ending a session (`POST …/sessions/:id/cancel`) isn't used yet on a live one, nor retiring a person. | platform |
| Push devices, plan, sessions usage | api/v3-push.ts, plan.ts | works | `user/push` and `user/push/devices` 200. `user/plan` 404 "no plans" (plans off on this instance). | | notify, platform |
| Search: code, commits, issues, repositories | search/api.ts | partial (lost) | Each answers 422 without `q` (GitHub's answer). `gh search issues diacritics --owner geo` was refused: "This search can't apply user:geo". **At 28788570e8:** `search/issues` with `repo:geo/atlas` 200; with `org:geo` or `user:geo` 422, "This search can't apply org:geo", and `gh search issues --owner geo` fails on it. `gh search repos --owner geo` works. | The `user:`/`org:` qualifier gh sends for `--owner` is refused for issues. The old search parsed `user:` and `org:` qualifiers into owners (search/query.ts), so this is a loss. | search |
| Search index admin: `GET search/index/:repo`, `GET search/index/:owner/:name`, `POST search/reindex` | v3.ts | partial (lost) | No route. **At 28788570e8:** `GET search/index/geo/atlas` answers again (200: the commit indexed, when, how many documents). `POST search/reindex` 404: there is no such route. | An administrator still can't rebuild a repository's search index through the API. | search |
| Admin: `admin/accounts/:login/plan`, `admin/users/:login/notification-stats`, `admin/users/:login/rate_limit` | api/plan.ts, v3-push.ts, ratelimit.ts | works | Answer: plans-off 404, 200, and 422 "rate_limit is required". | | platform |
| `GET /rate_limit` | api/ratelimit.ts | works | 200 with core/graphql/search resources; `X-RateLimit-*` headers on every answer. The secondary limit fires (429, GitHub's message) on bursts of writes. | | platform |

## Legacy /api/*

The old gateway also served 204 routes under `/api/*`: the web pages' data, sign-in and admin, and the
same issue and pull handlers mounted a second time under `/api/repos/:repo/`. I walked 190 of them against
the instance, paced, with writes aimed at scratch; the 14 admin and session writes I left out are listed
in the last row. About 30 still answer at the legacy path. The rest answer a bare 404. What matters is
whether the work they did is still possible, and the rows say where it moved.

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Issues, pulls, comments, reviews, labels, milestones and conversations under `/api/repos/:repo/…` (94 routes) | api.ts → issues/, pulls/, conversations/ route tables | works (moved) | The same handlers served `/api/v3/repos/:o/:r/…` (above), so the capability is there. | The legacy mount is gone. Conversations: see above. | collab |
| Code reads for pages: `refs`, `log`, `tree`, `tree/commits`, `blob`, `raw`, `highlight`, `blame`, `archive/:ref.(zip\|tar.gz)`, `readme`, `branches`, `commits`, `compare`, `tags` | api.ts, code/routes.ts | works (moved) | Walked: all answer bare 404 at the legacy path, and none is in the route table. | v3 does the same work and works (above): `contents`, `readme`, `git/trees`, `git/blobs`, `blame`, `tarball`/`zipball`, `branches`, `tags`, `commits`, `compare`, `git/matching-refs` for `refs`. `log` (the ref-update log) is covered by `GET /repos/:o/:r/events` (PushEvent, CreateEvent, DeleteEvent). `highlight` was page-only. | code |
| Record: `record`, `record/board`, `record/schema`, `record/counts`, `record/conversation`, `board`, `projects`, `issues/schema`, `issues/counts` | api.ts | partial (lost) | Walked. Still answering: `GET /api/repos/geo/atlas/record` 200, `issues/schema` 200, `issues/counts` 200, `projects` (GET 200, POST 422 from the handler), `board/columns` (POST and PATCH, 422 from the handler). Gone: `record/board`, `record/schema`, `record/counts`, `record/conversation`, `board?project=`, `decisions/:path`. | The file-backed record; record-projects.md owns the verdict on what of it should stay. | collab |
| Grants, protected patterns, repo teams: `PUT/DELETE grants/:login`, `PUT protected`, `PUT/DELETE teams/:slug` | api.ts | works (moved) | Walked: bare 404 at the legacy path. | v3 does each: `PUT collaborators/:login` with `refs` and `paths` limits (exercised in the git section), branch protection, and `PUT /orgs/:org/teams/:slug/repos/:o/:r`. | platform |
| `/api/agents`, `/api/agents/:login`, `/api/agents/:login/activity`, `/api/pulls`, `/api/repos` (GET, POST), `/api/repos/:repo` (GET, PATCH, DELETE), `/api/orgs/:org` (GET, PATCH), org member PUT/DELETE, team DELETE, team repos, `/api/me/orgs`, `/api/me/identities`, `/api/users`, `/api/admin/accounts` | api.ts, api/orgs.ts | partial (lost) | Walked: bare 404 at the legacy paths. | v3 covers all but one: `/user/agents`, `/users/:agent`, `/user/repos`, `/repos/:o/:r`, `/orgs/:org`, `/orgs/:org/memberships`, `/orgs/:org/teams`, `/user/orgs`, and search issues for `pulls`. **No v3 equal: the agent's activity feed** (`/api/agents/:login/activity`, what one agent did across repositories). Identities and admin listing are accounts.md's. | notify |
| Session, sign-in, admin, instance, mirror sync, PITR, export and import | api.ts, signin/api.ts | works (reads), (accounts.md) | Reads walked: `/api/signin`, `/api/instance`, `/api/me`, `/api/admin/signin`, `/api/admin/export/accounts`, `/api/admin/repos` and `/api/admin/accounts/:login` all 200. `POST /api/repos/:o/:r/export` 201. Restore and imports answer 400/422 from their handlers. I left the writes out of the walk on purpose: on a shared instance they could end ines's session or reset sign-in. | accounts.md has the writes. | platform |

## GraphQL

Old: `POST /api/graphql` (api/graphql/), queries `repository`, `viewer`, `node`, 13 mutations. A diff of
the two schemas' types and fields shows no type or field of the old schema missing now (450 old entries,
all present). The current one adds `user`, `organization`, `resource`, Projects v2, labels, assignees,
review requests, draft/ready, issue types and more (305 new entries).

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| `viewer`, `repository`, `node` queries | schema.ts:14–16 | works | `gh api graphql '{viewer{login}}'` → ines. `gh repo view --json name,defaultBranchRef,viewerPermission,isPrivate` → main, ADMIN. `gh issue list`, `gh pr list`, `gh pr checks` and `gh pr diff --name-only` give the seeded data. | | platform |
| Issues through gh: view | resolvers.ts | works | `gh issue view 6 --json assignees` on atlas: `GraphQL: Int cannot represent non 32-bit signed integer value: 1099511628801 (repository.issue.assignees.nodes.0.databaseId)`. Issues 7–10 and 15 (no agent assignee) work. **At 28788570e8:** `gh issue view 6` on atlas, which an agent is assigned to, works, plain and with `--json assignees`. An agent's id fits in GraphQL's `Int` now (1073743875, say). | | platform |
| `createRepository` | schema.ts:20 | works | `gh repo create ines/parity-api-gql --private` made it. | | platform |
| `createIssue`, `addComment`, `closeIssue`, `reopenIssue` | schema.ts:21–24 | works | `gh issue create/comment/close --reason "not planned"/reopen` on scratch issue 5, each one landed. | | collab |
| Label and assignee mutations together (`addLabelsToLabelable`, `removeLabelsFromLabelable`, `replaceActorsForAssignable`) | new on this path (the old schema had none of them) | partial (new) | `gh issue edit 5 --add-label X --remove-assignee ines`, and the reverse, eight tries: 5 failed with `GraphQL: changed since you read it: issues/gql-issue.md (replaceActorsForAssignable)` (or `addLabelsToLabelable`, `removeLabelsFromLabelable`). gh sends the mutations together. A single change alone succeeds. `gh issue edit --title/--body` on an issue file is refused with "change its title or text by committing to it". The old REST path refused the same, word for word. **At 28788570e8:** on an issue kept as a file, a label and an assignee added together or removed together, 11 tries: none failed. On an issue kept in the database, 8 of 8. | It didn't happen in those tries, but the change that puts such edits one after another is still on `platform/issue-edit-race`, so it can. Open until that lands and is used. | collab |
| `createPullRequest`, `addPullRequestReview`, `mergePullRequest` | schema.ts:26–28 | works | `gh pr create -H feat -B main` → PR 6; `gh pr review 6 --comment` landed; `gh pr merge` → MERGED. | | collab |
| `enablePullRequestAutoMerge`, `disablePullRequestAutoMerge`, `closePullRequest`, `enqueuePullRequest`, `dequeuePullRequest` | schema.ts:25, 29–32 | works | Scratch `main` set to require status `req`, with `allow_auto_merge`. `gh pr merge 8 --auto --merge` → autoMergeRequest MERGE; `--disable-auto` → null; enabled again, then status `req` success → MERGED. `gh pr close 9` and `gh pr reopen 9` worked. With a `merge_queue` on the branch rule and `req` green: `enqueuePullRequest` → position 1, QUEUED; `repository.mergeQueue` showed it (AWAITING_CHECKS); `dequeuePullRequest` → queue empty. Enqueueing before the check passed was refused, "not ready for the merge queue: waiting for required checks". | Auto-merge needs `allow_auto_merge` on the repository first (GitHub's rule too); the refusal says how. | collab |
| gh commands that never worked on either path: `gh release list`, `gh label list`, `gh pr view` (default view), `gh pr view --json files`, `gh pr status`, `gh repo list`, `gh search` | not on the old path | never on either path (new) | `Cannot query field "releases" on type "Repository"`; `Unknown argument "query" on field "Repository.labels"`; `Cannot query field "authors"/"messageHeadline"… on type "Commit"`; `Cannot query field "files" on type "PullRequest"`; `Cannot query field "baseRef"` and `search` on Query; `Unknown type "RepositoryPrivacy"`, no `repositoryOwner`. None of these were in the old schema either. **At 28788570e8:** `gh pr view` (default view) works. `gh release list`, `gh label list`, `gh repo list`, `gh pr status`, `gh pr view --json files,commits` and `gh search issues --owner` still fail, the same way. | Not a parity loss, but this is what an agent with gh meets: these everyday commands fail. Built on `gh-lists-and-releases` and `gh-pr-status-and-search`, not on main yet. | platform |

## Git over HTTP

Old: `git.ts`, `fetch/plan.ts`, `fetch/deepen-not.ts`, `crates/wire`. All against `geo/atlas` (19 commits,
2 tags) and `ines/parity-api-scratch`.

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Discovery and protocol v2 (`ls-refs`, `fetch=shallow filter`, `server-option`, `object-format`) | git.ts:118–127, wire | works | `git -c protocol.version=2 ls-remote` → HEAD. Packet trace: `ls-refs`, `fetch=shallow filter`, `server-option`, `object-format=sha1`, `agent=githost/0.1`. | | code |
| Protocol v0/v1 discovery and clone | git.ts:118, 166 | works | `-c protocol.version=0` ls-remote and clone; 19 commits. | | code |
| Full clone, incremental fetch, unshallow | git.ts:166–245, fetch/plan.ts | works | Clone 19 commits. `fetch --unshallow` from depth 1 → 19. | | code |
| Shallow: `--depth`, `--deepen`, `--shallow-since` | git.ts:56 | works | depth 1 → 1, `--deepen=2` → 3, depth 1 then `--deepen=5` → 6, `--shallow-since='3 days ago'` → 1. | | code |
| `--shallow-exclude` (deepen-not), refs resolved as git does | fetch/deepen-not.ts | works | `--shallow-exclude=agents/builder-7/reverse` → 7 commits. An unknown name → `deepen-not is not a ref: deepen-not nope` (git's ERR). `--depth` with `--shallow-exclude` → git's own refusal. | Excluding a tag at HEAD itself ends with "remote did not send all necessary objects" rather than git's "no commits selected". An edge case. | code |
| Partial clone (`--filter=blob:none`, `tree:0`) | git.ts:56 (filter → engine) | works | blob:none: 86 objects left out; tree:0: 99 left out, as asked. | | code |
| Anonymous read of a private repository; dumb HTTP; LFS; SSH | index.ts:227, 256 | works; LFS and SSH never on either path (new) | Anonymous `ls-remote` gets a 401 credential prompt. `GET info/refs` with no service → 403. LFS batch → 303 (no LFS); none on the old path either. No SSH on either. | | code |
| Push: new branch, tag, delete, force, 40 MB, gzip bodies | git.ts:405–965 | works | New branch, tag `t1`, delete `tmp`, force-push `feat`, and a 40 MB random file (16 s) all landed. git gzips the large request itself. Delete and force print where the replaced commits are kept and until when. | | code |
| Push size limit (100 MB) | git.ts:452, limits.ts:48 | works | A 110 MB push → `[remote rejected] (push over 100 MB)`. | The wording differs from the old 413 "push refused: this host doesn't accept a push request over 100 MB." A person reads either fine. | code |
| Ref checks: branch to a non-commit, atomic failure, funny refname | git.ts:717–783 | works | Tree to a branch → `branch must point to a commit`. `--atomic` with one refused ref → the other `atomic push failed`, and it doesn't exist after. Funny refnames: the git client refuses before sending, so not reachable. | | code |
| `refs/for/<branch>` pull requests, push options `title`, `topic`, `description`, the 20-ref cap, deleting `refs/for/*` | git.ts:765, 861–927, policy.ts:40 | works | `-o title=…` → "Opened pull request #1 (refs/for/main): <url>". `-o topic -o description` → #2. 21 refs/for refs → refs 19–21 refused, "at most 20 refs/for refs in one push" (as the old one counted). Delete → `nothing to delete: refs/for/* is not stored`. | | collab |
| Push option `session=` (provenance), `githost.hooks=` | git.ts:635, 790 | works | `-o session=notaurl` → `session: session URL is not an absolute URL`. `-o githost.hooks=nope` → `the only value is skip`. | | collab |
| Branch protection at push: require a PR, force pushes, linear history, deletion, atomic | policy.ts:54, pulls/push.ts | works | With protection set by REST on scratch `main`: push → `protected: merge a pull request instead (git push origin HEAD:refs/for/main)`. Force → `protected: force pushes are not allowed (allow_force_pushes)`. Merge commit → `protected: merge commits are not allowed (required_linear_history)`. Deleting `main` → refused (as the default branch). The old messages, word for word. | | code |
| Path grants and per-ref grants at push | git.ts:737, auth/paths.ts | works | My agent added to scratch with `{permission: push, refs: [refs/heads/agents/parity-api/**], paths: [docs/]}`. A push to `agents/parity-api/…` changing `docs/d.md` landed. A push to `other` → `not permitted: outside this agent's ref scope (push to refs/heads/agents/parity-api/**, or open a pull request …)`. A change outside `docs/` → `ines/parity-api's grant allows writing docs only; this changes docs/d.md (and 1 more)`. | Without a trailing slash, `docs` is a file, not a folder, as on the old path. A grant of `docs` refuses `docs/d.md` with a message that reads as a contradiction ("allows writing docs only; this changes docs/d.md"). The API's own refusal of `docs/**` says "name the folder instead", which steers people to the form that doesn't work. | platform |
| Storage-over-plan and plan admission at push | git.ts:494, 652 | blocked (lost if absent) | Plans are off on this instance (`PLANS` unset). | | platform |

## Push hooks

Old: `pushhooks/`. `.githost/register.ts` on the default branch, events `push` (inside receive-pack) and
`pushed` (after). Current docs (`docs/using/mods.md`) call them mods: `pre-receive`, any webhook event
name, and `schedule`, with `$.start`, `$.notify` and `$.comment`.

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Register from `.githost/register.ts` on the default branch | pushhooks/push.ts:254 | works | Pushed a register.ts with two hooks to scratch `main`. `GET push-hooks` shows both under `registration.hooks`, with `register_sha` and a daily registering limit (1/100). | | hooks |
| Refuse a push (old `push`, now `pre-receive`) by path | pushhooks/push.ts | works | A push touching `forbidden/x` → `[remote rejected] (refused by hook no-forbidden: nothing may go under forbidden/)`, with the message on a `remote:` line. | The event is renamed `pre-receive`, and the old `push` name now means after the push. A register.ts written for the old names would refuse nothing; there are no users, so nothing to carry over. | hooks |
| After-push hook with effects (old `pushed`, now `push`): `$.comment` | pushhooks/consumer.ts | works | A push to `notify-1` ran `tell-on-push`, and issue 1 got the comment `pushed refs/heads/notify-1`. Since `513d5d5fad` a mod's comment or notice opens by saying which mod wrote it, what set it off and who answers for it, with a link to the code that ran: used by hooks-lead on githost.ai at `838f2d859e`, on an issue and on a pull request; not yet used by the audit. | | hooks |
| Admin bypass `-o githost.hooks=skip` | git.ts:790 | works | Admin push with skip → `hooks skipped for refs/heads/fb2: -o githost.hooks=skip by an admin`, and it landed. | | hooks |
| Run log `GET /repos/:o/:r/push-hooks` | api/v3-pushhooks.ts | works | 200, with the runs (ref, before/after, hook, outcome). | Its shape is now an object (`registration`, `registering`, `schedules`, `runs`), not a bare list. | hooks |
| Partial-view refusal | push.ts | works | A `pre-receive` hook with `content: true` on `big/**`, and a push adding a 2.6 MB file there → `refused by hook reads-big: couldn't see all of this push: big/b.txt is over 64 KiB. Push in smaller pieces, or … set partial: true`. | | hooks |
| A non-admin changing `.githost/` | push.ts:353, 383 | removed (a mod acts as whoever landed it, so write access gains nothing) | My agent with plain write access pushed a change to `.githost/register.ts` straight to scratch `main`, and it landed. The old path refused: "only a repository admin, or a grant naming .githost/, can change the hooks". | `docs/using/mods.md` says this on purpose: "Anyone who may push to the default branch may change it. To have changes to it reviewed, protect the branch." Branch protection, which is live, does that. | hooks |
| keep-comments builtin | push.ts:46 | removed (a repository's push rules are its own hooks; the mods guide has one that does this) | Never exercised. Gone from main at `fd4f08bd00`. | | hooks |
| Hooks judging host-made commits (contents API, MCP commit_files) | write.ts | works | Out of time on the instance. **At 28788570e8:** registered a `pre-receive` hook that refuses `kept/**` on main, by committing `.githost/register.ts` over REST. `PUT contents/kept/a.txt` 422, MCP `commit_files` refused and a pull request's merge 422, each with the hook's own words; nothing landed. A file elsewhere went in over REST and over MCP, and `kept/` on a side branch, which the hook doesn't name, was taken. | | hooks |

## Webhooks and the events API

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Repository webhooks: create, list, get, edit, config get/edit, delete | hooks/api.ts:211–286 | works | On scratch: POST → id 1 with events `["*"]` and the secret masked. PATCH events → `["push","issues"]`. config `content_type` → form. GET and list 200. | | hooks |
| Target check: loopback and private addresses refused | hooks/target.ts | works | `http://127.0.0.1:8816/hook` → 422 `config.url is not a public address`. The old one refused the same, with no setting to allow it. | | hooks |
| Ping, deliveries, one delivery, redeliver | hooks/api.ts:296–343, deliver.ts | works | Ping 204. An issue opened and a push made deliveries `issues/opened`, `push` and `ping`, attempted against an unresolvable `.invalid` address and logged as "failed to connect". The recorded request has `X-GitHub-Event`, `X-GitHub-Delivery`, `X-GitHub-Hook-ID`, `X-GitHub-Hook-Installation-Target-Type/-ID`, `X-Hub-Signature-256`, `X-Hub-Signature` and `User-Agent: GitHub-Hookshot/githost`. The payload has `action, issue, repository, sender`, form-encoded after the config change. Redeliver 202 → a second attempt with `redelivery: true` and the same guid. | Not yet seen: receipt at a live receiver, and the retry schedule. They wait on the restart with test receivers. | hooks |
| Event coverage | emit sites across repo.ts, issues/, pulls/, ci/ | partial (lost) | With the test receivers on, hook 1 on scratch pointed at a loopback receiver (`r8816.receiver.test`), every delivery signed. `X-Hub-Signature-256` checked against the secret: all valid. Delivered: `ping`, `push`, `create`, `delete`, `repository` (edited), `issues` (opened, labeled), `issue_comment`, `pull_request` (edited), `pull_request_review` (submitted), `fork`, `release` (created, published, released), `status`, `check_run`, `check_suite`, `workflow_run`, `workflow_job`. **At 28788570e8:** with the test receivers on, a hook on every event heard `ping` and `issues.opened`, first and last, and nothing in between for a label made, a milestone made, a collaborator added and protection set and removed. | **Never delivered, although the old gateway emitted them:** `label`, `milestone`, `member` (a collaborator added) and `branch_protection_rule`. A receiver relying on any of these hears nothing. `platform/webhooks-1` has `label`, `milestone` and `branch_protection_rule`, not on main yet; its commits don't name `member`. | hooks |
| Repository events, GitHub-shaped: `GET /repos/:o/:r/events` | api/v3-repos.ts:968 | works | 200; a list of events with an actor (`ines/builder-7`, …). | | notify |
| Legacy feeds `/api/events`, `/api/repos/:repo/events`, `/api/agents/:login/activity` | api.ts:935, 1931, 1991 | partial (lost) | `/api/events` 200 (the home feed). `/api/repos/:o/:r/events` and `/api/agents/:login/activity`: bare 404, not in the table. **At 28788570e8:** `/api/events` and v3's repository events 200. | The repo feed is covered by v3 `GET /repos/:o/:r/events`. **The agent activity feed has no replacement.** | notify |
| `/users/:u/events`, `/orgs/:o/events`, `/networks/…`, `/feeds` | not on the old path | never on either path (new) | The old one only named these URLs in shapes. **At 28788570e8:** `/users/rhea/events`, `/orgs/geo/events` and `/feeds` 404. | | notify |

## CI and runners

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Push and `workflow_dispatch` start runs from `.github/workflows/*.yml` | ci/trigger.ts | works | Pushing `ci.yml` to scratch `main` → workflow 1 `ci` (active) and run 1 (event push). `POST actions/workflows/1/dispatches {ref: main}` 204 → run 2. | | ci |
| Jobs run on the runner: steps, checkout, step summary, artifacts, caches, annotations, `needs` | crates/runner, ci/internal.ts, artifacts.ts, cache.ts | works (unisolated) | Run under `GITHOST_RUNNER_ALLOW_UNISOLATED=1`; production isolates jobs, this run didn't. Run 7 on scratch, two jobs (`test`, then `after` needing it), both success. Every step succeeded: checkout, echo, `$GITHUB_STEP_SUMMARY`, `actions/upload-artifact@v4`, `actions/cache@v4` (with its post step), a `::warning` annotation, and `actions/download-artifact@v4` in the second job reading the file back. | | ci |
| Runs and jobs: list, get, jobs by attempt, run logs (zip), job logs, rerun, rerun failed, cancel | ci/api.ts:793–1100 | works | `runs`, `runs/1` and `attempts/1/jobs` 200. `runs/1/logs` 200, a zip of `0_test.txt`. `jobs/1/logs` gives the log text. rerun 201; rerun-failed-jobs 409 "the run is still going". cancel of a finished run 409 "nothing to cancel". | Live job logs (`jobs/:id/logs/live`) and the summary aren't seen: no job ran, and `jobs/1/summary` 404 is right for a job with no steps. | ci |
| A run's page (`/<owner>/<repo>/actions/runs/<id>`): it follows a queued or running run without a reload, and a large run names its failed job first | `actions/runs/[id]` page, which drew a run once and offered Reload | not exercised | Read on main at 58e6d549ac, not used. While a run is queued or running, the open page asks for itself every 5 seconds and writes in what changed; a tab in the background doesn't ask (40d52d80f3). A run with more jobs than one page holds names its failed jobs first and counts every job (ff2f84c78e). The served test covers the second, with 256 jobs and one failure among the last 20. | Open until someone watches a real run on it without reloading, at 390 and 1440, with a job that fails. | design |
| Workflows: list, get, runs by workflow | ci/api.ts | works | `actions/workflows` 200 (`can_start`, `unsupported_events`); `workflows/1/runs` 2 runs. | | ci |
| Check runs and suites: create, update, annotations, by commit; commit status: create, combined, list; rollup and commit-states | ci/api.ts, ci/annotations.ts | works | POST check-run with an annotation 201, PATCH to neutral 200, `annotations` gives it back with `blob_href`. `commits/<sha>/check-runs`, `check-suites` (2) and `status` (success) 200. POST statuses 201. | | ci |
| Secrets and variables | ci/sealed.ts, ci/api.ts | works | `secrets/public-key` 200. `gh secret set S2` (sealed box) then `gh secret list` shows S2. A raw PUT with a wrong `key_id` gets 422 naming the fix. Variables POST 201 and listed. | | ci |
| Caches, cache usage and policy, artifacts, retention, summaries, live logs | ci/cache.ts, ci/artifacts.ts | works | After run 7: `runs/7/artifacts` lists `out`; `artifacts/1/zip` holds `a.txt` ("artifact"); `gh run download 7` wrote `out/a.txt`. `caches` lists key `k1`, and `cache/usage` reports its size. `jobs/9/summary` → "## summary line". `check-runs/9/annotations` gives the warning on `a.txt:1`. `jobs/9/logs/live` → `{complete: true, text}`. `gh run view 7` shows both jobs and the annotation. | `gh run view --log` labels lines "UNKNOWN STEP": the log zip has one file per job, not per step, as on the old path. | ci |
| `gh run list` | ci/api.ts | works | Empty on atlas, whose seed has no runs. | | ci |
| Runner registration (`/user/runners`, `/orgs/:org/runners`: list, register, get, edit, remove) | runners/runners-routes.ts | works | `POST /user/runners {name, capacity: 1}` → id, kind `local`, and a `ghn_` credential shown once. List 200, PATCH capacity 200, DELETE 204. | Org runners weren't exercised (no org of mine). | runner |
| Runner protocol: `GET /api/runner`, `POST jobs/take` (long-poll), `jobs/:id/ack`, `sessions/:id/state`, `sessions/:id/token`, `report`, `PUT sessions/:id/transcript` | runners/runner-api.ts | works | With the runner's credential: `GET /api/runner` gave its record. `report` → `{stop: [], unknown: []}`. `take` while idle → `{job: null}`. I started a session for my agent on the runner (`POST /users/ines/parity-api/sessions {runner, goal: {text}}`); then `take` gave the `start` job with the agent, session and goal; `ack` → done; `state running` 200; `token` → a `gha_` session token; transcript `PUT ?offset=0` → 17 bytes; the same offset again → 409 "the transcript doesn't end there"; the owner's `GET …/sessions/:id/transcript` shows the text. Then I stopped the session (202) and removed the runner (204). | The protocol has grown (Claude key, logins, `ran`, `ended`, the CI job door under `/api/runner/ci/…`); the old seven are all there. | runner |
