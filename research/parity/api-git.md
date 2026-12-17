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
- **blocked**: couldn't be exercised; the row says why.

How I told "no route" from "no such thing": the api answers an unknown path with a bare
`{"type":"not-found","message":"Not Found"}`, and so does a missing repository. A handler's own 404 names
what it couldn't find ("issue 99999 not found"). So a bare 404 on a path that also isn't in the current
route table (`apps/api/src/routes.ts`) counts as no route. A bare 404 on a path that is in the table, with
an id that doesn't exist, counts as present but not proven, and I list it as such.

## Summary

- **REST /api/v3:** about 300 of the 341 old routes answer at the same path.
  - The ones that don't: the githost-only conversations API (8 routes), board columns (2), page-data feeds (4),
    `GET notifications/threads/:id/subscription`, `users/:u/memberships/orgs` (4), `actions/events`,
    `forks/network`, and search index admin (3).
  - The old org-agent paths (`DELETE/restore /orgs/:org/agents/:login`) moved to `/api/v3/agents/:owner/:name/…`.
- **GraphQL:** every old query and mutation, and every type and field of the old schema, is still there.
  The schema has grown by about 300 fields.
  - **Regression:** `gh issue view` fails on any issue an agent is assigned to. An agent's `databaseId`
    (2^40 + n) overflows GraphQL `Int`.
  - **Regression:** `gh issue edit` with a label change plus any other change fails with "changed since you read it".
  - Never on either path: `gh release list`, `gh label list`, `gh pr view --json files`, `gh pr status`,
    `gh repo list`, `gh pr view` (default view) and `gh search` qualifiers.
- **Git over HTTP:** works throughout. Protocol v0 and v2, clone, fetch, shallow, deepen, `--shallow-since`,
  `--shallow-exclude`, partial clone, tags, deletes, force, atomic, `refs/for/*` pull requests with push
  options, a 40 MB push, and the refusal over 100 MB. No LFS, dumb HTTP or SSH, on either path.
- **Push-time protection and push hooks:** work, with the old messages.
- **Webhooks:** work. CRUD, ping, deliveries with GitHub's headers and signatures, and redelivery.
  Receipt at a live receiver is still to be seen.
- **CI:** the REST layer works. Running a job is **blocked**: the local runner can't nest its sandbox
  inside the agents' sandbox.
- **Runners:** **blocked** by the shared instance going down (the machine's disk is full).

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
| Issue page feeds: `GET issues/:n/page`, `GET issues/:n/lists` | issues/routes.ts | remove | No route (bare 404, not in the table). They were the old issue page's data feed. | The page renders on the server now; GitHub's `issues/:n`, `timeline` and Projects cover what a client needs. | collab |
| Pull requests: list, get, edit, commits, files, comments and replies, reviews (create, submit, dismiss, delete), review comments, threads, suggestions, requested reviewers, merge, auto-merge, merge queue (`PUT/DELETE pulls/:n/queue`) | pulls/routes.ts | works | Reads 200 on atlas PR 21 (reviews/14, threads). Writes on scratch reach their handlers ("pull request 99999 not found"). `gh pr create`, `gh pr review` and `gh pr merge --squash` landed on scratch PR 6. `GET pulls/21/merge` 404 is GitHub's "not merged". | | collab |
| Pull request page feeds: `GET pulls/:n/page`, `GET pulls/:n/view` | pulls/routes.ts | remove | No route. They were the old PR page's data feeds. | The page renders on the server; `pulls/:n`, `reviews` and `threads` cover clients. | collab |
| Conversations: list, create, get, edit, entries (add, edit, delete), promote to an issue (8 routes) | conversations/routes.ts | remove | All 8 answer bare 404 and are absent from the route table. | githost's file-backed discussion threads. Issues and their comments carry the same need in GitHub's shapes, and "promote" becomes opening an issue. Judgment: if the product wants discussions, GitHub Discussions is the shape to build, not these. | collab |
| Board columns: `POST board/columns`, `PATCH board/columns/:value` | api.ts (board), mounted in v3 | remove | No route. | The file-backed board's columns. A Projects single-select field's options cover them (`createProjectV2Field` / `updateProjectV2Field`, present in GraphQL). | collab |
| Branch protection (GET/PUT/DELETE), rules for a branch, rulesets | pulls/protection.ts | works | PUT on scratch `main` 200; GET on atlas `main` 200; DELETE 204. `rules/branches/main` 200; `rulesets` 200. Enforcement at push is in the git section. | | code |
| Collaborators, permission, repo invitations, repo teams | api/v3-repos.ts, v3-invitations.ts | works | Lists 200; `collaborators/ines/permission` 200; PUT and DELETE collaborator reach their handlers on scratch. | Not exercised with a second real person (accounts.md covers people). | platform |
| Forks: list, create | forks/routes.ts | works | `GET forks` 200; `POST forks` on scratch 202 and made `ines/parity-api-scratch-ines`. | | code |
| `GET forks/network` | forks/routes.ts | remove | No route. | githost's network listing. GitHub's `GET /repos/:o/:r/forks` (works) covers it. | code |
| Releases and assets: list, get, latest, by tag, create, edit, delete, asset upload (start, parts, complete), asset edit/delete | releases/routes.ts | works | Reads 200 (`releases`, `releases/3`, `releases/latest`, `releases/tags/v1.1.0-rc.1`, `releases/3/assets`). Writes on scratch reach their handlers ("Release not found", "Asset not found"). | A full multipart asset upload wasn't run. | code |
| Webhooks: CRUD, config, pings, deliveries, redeliver | hooks/api.ts | works | See "Webhooks". | | hooks |
| Notifications: list, mark all, count, delivery ack, thread get/mark/done, thread subscription PUT/DELETE, repo notifications | events/notifications.ts | works | `GET /notifications` and `count` 200. `PUT threads/7/subscription` 200. Writes with unknown ids 404. | | notify |
| `GET notifications/threads/:id/subscription` | events/notifications.ts | missing | 405 Method Not Allowed: PUT and DELETE are routed, GET isn't. | GitHub's read of a thread subscription. | notify |
| Watches, subscription, user watches, mutes, notices, marks | api/v3-watches.ts, v3-mutes.ts, notifications.ts | works | `watches` 200, `subscription` 404 = not subscribed (GitHub's answer), PUT/DELETE reach their handlers, `user/mutes`, `user/notices` and `user/marks/x` answer. | Watches are githost's path-watch mechanism; their verdict is collab.md's. | collab |
| Checks, statuses, CI REST | ci/*.ts | works | See "CI". | | ci |
| `GET actions/events` | ci/api.ts:1116 | missing | No route. | The old live CI event feed (`after=` cursor) a run page polled. Whether run pages still update live is the pages worker's to check; as an API, nothing replaces it. | ci |
| Merge queue read, merge-upstream, archived refs (list, restore), overlaps, provenance, push-hooks run log, decisions | pulls/, api/v3-overlaps.ts, provenance/, api/v3-pushhooks.ts, api/decisions.ts | works | `merge-queue` and `merge-upstream` 422 "branch is required" (handler). `archived-refs` 200; `restore` 422 (handler). `overlaps` 422 "ref or path is required". `provenance/<sha>` 200. `push-hooks` 200. `decisions` 200; POST 422 "kind must be merge…". | `push-hooks`' shape grew: an object `{registration, registering, schedules, runs}`, where the old one was a list of runs. | collab, hooks |
| Decisions (`/repos/:o/:r/decisions`, `user/decisions`) | api/decisions.ts, user-decisions.ts | remove | The routes still answer (200). | Lead's example: a review request, or an issue comment addressed to the person, carries a decision in GitHub's shapes. | collab |
| Orgs: get, edit, members, memberships, invitations, teams (CRUD, members, memberships, repos), plan | api/v3-orgs.ts | partial | `orgs/geo`, `members`, `memberships/ines`, `invitations` and `teams` 200. `POST teams` 422 "name is required" (handler). `orgs/geo/plan` 404 "This instance has no plans" (plans are off here). | Team CRUD isn't exercised past routing: the seed has no teams, and the instance went down before I made my own org. The routes are in the table. | platform |
| `DELETE /orgs/:org/agents/:login`, `POST /orgs/:org/agents/:login/restore` | api/agents.ts | works (moved) | DELETE 405; restore 404. | An org's agents are now `PATCH /orgs/:org/agents/:name` and `/agents/:owner/:name/{revoke,restore,token,grant}` (in the table). Agents' pages are accounts.md's. | platform |
| `GET/PATCH/DELETE /users/:u/memberships/orgs[/:org]` (an admin acting on another user's memberships) | api/v3-orgs.ts | missing | All 4 answer bare 404 and are absent from the table. `/user/memberships/orgs` (one's own) works. | An administrator can't read or change another account's org memberships through the API. | platform |
| Users and tokens: `/user` (GET, PATCH), `/users/:u`, `/user/tokens`, `/users/:login/tokens`, `/user/orgs`, `/user/repository_invitations` | api/v3-accounts.ts, tokens.ts | works | All 200 or handler answers. `DELETE /user/tokens/99999` "No such live token". | `GET /users/ines/repository_invitations` (admin view) 404 although it's in the table: unproven. | platform |
| Agents: `/user/agents` CRUD and restore, `/users/:agent/{sessions,budget,reach,retire,adopt}`, session renew/stop/wake/transcript/usage, `/users/:login/messages` | api/agents.ts, runners/*-routes.ts, events/messages.ts | works | `POST /user/agents` made `ines/parity-api` with its token. Sessions, budget and reach on `ines/auditor` 200. Writes reach their handlers. | retire and adopt take an `owner/name` login. My single-segment test login got 405, which is the agent-login form, not a gap. | platform |
| Push devices, plan, sessions usage | api/v3-push.ts, plan.ts | works | `user/push` and `user/push/devices` 200. `user/plan` 404 "no plans" (plans off on this instance). | | notify, platform |
| Search: code, commits, issues, repositories | search/api.ts | partial | Each answers 422 without `q` (GitHub's answer). `gh search issues diacritics --owner geo` was refused: "This search can't apply user:geo". | The `user:`/`org:` qualifier gh sends for `--owner` is refused. Not checked against the old one. | search |
| Search index admin: `GET search/index/:repo`, `GET search/index/:owner/:name`, `POST search/reindex` | v3.ts | missing | No route. | An administrator can't inspect or rebuild a repository's search index through the API. | search |
| Admin: `admin/accounts/:login/plan`, `admin/users/:login/notification-stats`, `admin/users/:login/rate_limit` | api/plan.ts, v3-push.ts, ratelimit.ts | works | Answer: plans-off 404, 200, and 422 "rate_limit is required". | | platform |
| `GET /rate_limit` | api/ratelimit.ts | works | 200 with core/graphql/search resources; `X-RateLimit-*` headers on every answer. The secondary limit fires (429, GitHub's message) on bursts of writes. | | platform |

## Legacy /api/*

The old gateway also served 204 routes under `/api/*`: the web pages' data, sign-in and admin, and the
same issue and pull handlers mounted a second time under `/api/repos/:repo/`. Of these, 45 are still in
the current route table at the same path. They cover sign-in and admin, `/api/me`, `/api/events`,
`/api/instance`, export and import, restore, `/api/orgs` creation and teams, and `user/decisions`.

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Issues, pulls, comments, reviews, labels, milestones and conversations under `/api/repos/:repo/…` (94 routes) | api.ts → issues/, pulls/, conversations/ route tables | works (moved) | The same handlers served `/api/v3/repos/:o/:r/…` (above), so the capability is there. | The legacy mount is gone. Conversations: see above. | collab |
| Code reads for pages: `refs`, `log`, `tree`, `tree/commits`, `blob`, `raw`, `highlight`, `blame`, `archive/:ref.(zip\|tar.gz)`, `readme`, `branches`, `commits`, `compare` | api.ts, code/routes.ts | blocked | Not walked: the instance went down first. Static: not in the current table, which serves pages from web. | v3 has `contents`, `commits`, `git/trees`, `blame`, `tarball`/`zipball`. What the pages lose is repo.md's to say. | code |
| Record: `record`, `record/board`, `record/schema`, `record/counts`, `record/conversation`, `board`, `projects` | api.ts | blocked | Not walked. Static: not in the table except `POST /api/repos/:o/:r/projects` and `board/columns`. | The file-backed record; record-projects.md owns the verdict. | collab |
| Grants, protected patterns, repo teams: `PUT/DELETE grants/:login`, `PUT protected`, `PUT/DELETE teams/:slug` | api.ts | blocked | Not walked. | v3 has collaborators, branch protection and team repos. | platform |
| `/api/agents`, `/api/agents/:login`, `/api/agents/:login/activity`, `/api/pulls`, `/api/repos` (GET, POST), `/api/repos/:repo` | api.ts | blocked | Not walked. | v3 has `/user/agents` and `/user/repos`. The agent activity feed has no v3 equal I know of: check when the instance is back. | platform |
| Session, sign-in, admin, instance, mirror sync, PITR, export and import | api.ts, signin/api.ts | (accounts.md) | I left these writes out of the walk on purpose: on a shared instance they could end ines's session or reset sign-in. 45 of them are in the current table at the same path. | accounts.md has them. | platform |

## GraphQL

Old: `POST /api/graphql` (api/graphql/), queries `repository`, `viewer`, `node`, 13 mutations. A diff of
the two schemas' types and fields shows no type or field of the old schema missing now (450 old entries,
all present). The current one adds `user`, `organization`, `resource`, Projects v2, labels, assignees,
review requests, draft/ready, issue types and more (305 new entries).

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| `viewer`, `repository`, `node` queries | schema.ts:14–16 | works | `gh api graphql '{viewer{login}}'` → ines. `gh repo view --json name,defaultBranchRef,viewerPermission,isPrivate` → main, ADMIN. `gh issue list`, `gh pr list`, `gh pr checks` and `gh pr diff --name-only` give the seeded data. | | platform |
| Issues through gh: view | resolvers.ts | partial (regression) | `gh issue view 6 --json assignees` on atlas: `GraphQL: Int cannot represent non 32-bit signed integer value: 1099511628801 (repository.issue.assignees.nodes.0.databaseId)`. Issues 7–10 and 15 (no agent assignee) work. | An agent's id is 2^40 + n now, which GraphQL `Int` can't hold. Old account ids were small. So any gh query that asks for an agent's `databaseId` (an assignee, an author, a reviewer) fails, and `gh issue view` asks for it by default. | platform |
| `createRepository` | schema.ts:20 | works | `gh repo create ines/parity-api-gql --private` made it. | | platform |
| `createIssue`, `addComment`, `closeIssue`, `reopenIssue` | schema.ts:21–24 | works | `gh issue create/comment/close --reason "not planned"/reopen` on scratch issue 5, each one landed. | | collab |
| Label and assignee mutations together (`addLabelsToLabelable` with `replaceActorsForAssignable` or `updateIssue`) | new on this path | partial | `gh issue edit 5 --add-label bug --add-assignee ines` → `GraphQL: changed since you read it: issues/gql-issue.md (addLabelsToLabelable)`. `--remove-label` alone worked. A retest was cut off by the restart. | gh sends its edit mutations together, and the issue file's compare-and-set refuses the second one. To retest when the instance is back. | collab |
| `createPullRequest`, `addPullRequestReview`, `mergePullRequest` | schema.ts:26–28 | works | `gh pr create -H feat -B main` → PR 6; `gh pr review 6 --comment` landed; `gh pr merge` → MERGED. | | collab |
| `enablePullRequestAutoMerge`, `disablePullRequestAutoMerge`, `closePullRequest`, `enqueuePullRequest`, `dequeuePullRequest` | schema.ts:25, 29–32 | blocked | `gh pr merge --auto` merged PR 6 at once: it was clean, which is GitHub's behavior too, so auto-merge was never set. close and reopen then met a merged PR. Queue mutations not reached. | Needs a PR held by a required check; to run when the instance is back. | collab |
| gh commands that never worked on either path: `gh release list`, `gh label list`, `gh pr view` (default view), `gh pr view --json files`, `gh pr status`, `gh repo list`, `gh search` | not on the old path | never on either path | `Cannot query field "releases" on type "Repository"`; `Unknown argument "query" on field "Repository.labels"`; `Cannot query field "authors"/"messageHeadline"… on type "Commit"`; `Cannot query field "files" on type "PullRequest"`; `Cannot query field "baseRef"` and `search` on Query; `Unknown type "RepositoryPrivacy"`, no `repositoryOwner`. None of these were in the old schema either. | Not a parity loss, but this is what an agent with gh meets: these everyday commands fail. | platform |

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
| Anonymous read of a private repository; dumb HTTP; LFS; SSH | index.ts:227, 256 | works / never on either path | Anonymous `ls-remote` gets a 401 credential prompt. `GET info/refs` with no service → 403. LFS batch → 303 (no LFS); none on the old path either. No SSH on either. | | code |
| Push: new branch, tag, delete, force, 40 MB, gzip bodies | git.ts:405–965 | works | New branch, tag `t1`, delete `tmp`, force-push `feat`, and a 40 MB random file (16 s) all landed. git gzips the large request itself. Delete and force print where the replaced commits are kept and until when. | | code |
| Push size limit (100 MB) | git.ts:452, limits.ts:48 | works | A 110 MB push → `[remote rejected] (push over 100 MB)`. | The wording differs from the old 413 "push refused: this host doesn't accept a push request over 100 MB." A person reads either fine. | code |
| Ref checks: branch to a non-commit, atomic failure, funny refname | git.ts:717–783 | works | Tree to a branch → `branch must point to a commit`. `--atomic` with one refused ref → the other `atomic push failed`, and it doesn't exist after. Funny refnames: the git client refuses before sending, so not reachable. | | code |
| `refs/for/<branch>` pull requests, push options `title`, `topic`, `description`, the 20-ref cap, deleting `refs/for/*` | git.ts:765, 861–927, policy.ts:40 | works | `-o title=…` → "Opened pull request #1 (refs/for/main): <url>". `-o topic -o description` → #2. 21 refs/for refs → refs 19–21 refused, "at most 20 refs/for refs in one push" (as the old one counted). Delete → `nothing to delete: refs/for/* is not stored`. | | collab |
| Push option `session=` (provenance), `githost.hooks=` | git.ts:635, 790 | works | `-o session=notaurl` → `session: session URL is not an absolute URL`. `-o githost.hooks=nope` → `the only value is skip`. | | collab |
| Branch protection at push: require a PR, force pushes, linear history, deletion, atomic | policy.ts:54, pulls/push.ts | works | With protection set by REST on scratch `main`: push → `protected: merge a pull request instead (git push origin HEAD:refs/for/main)`. Force → `protected: force pushes are not allowed (allow_force_pushes)`. Merge commit → `protected: merge commits are not allowed (required_linear_history)`. Deleting `main` → refused (as the default branch). The old messages, word for word. | | code |
| Path grants and per-ref grants at push | git.ts:737, auth/paths.ts | blocked | Needs a second principal with a path grant; the instance went down first. | | platform |
| Storage-over-plan and plan admission at push | git.ts:494, 652 | blocked | Plans are off on this instance (`PLANS` unset). | | platform |

## Push hooks

Old: `pushhooks/`. `.githost/register.ts` on the default branch, events `push` (inside receive-pack) and
`pushed` (after). Current docs (`docs/using/mods.md`) call them mods: `pre-receive`, any webhook event
name, and `schedule`, with `$.start`, `$.notify` and `$.comment`.

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Register from `.githost/register.ts` on the default branch | pushhooks/push.ts:254 | works | Pushed a register.ts with two hooks to scratch `main`. `GET push-hooks` shows both under `registration.hooks`, with `register_sha` and a daily registering limit (1/100). | | hooks |
| Refuse a push (old `push`, now `pre-receive`) by path | pushhooks/push.ts | works | A push touching `forbidden/x` → `[remote rejected] (refused by hook no-forbidden: nothing may go under forbidden/)`, with the message on a `remote:` line. | The event is renamed `pre-receive`, and the old `push` name now means after the push. A register.ts written for the old names would refuse nothing; there are no users, so nothing to carry over. | hooks |
| After-push hook with effects (old `pushed`, now `push`): `$.comment` | pushhooks/consumer.ts | works | A push to `notify-1` ran `tell-on-push`, and issue 1 got the comment `pushed refs/heads/notify-1`. | | hooks |
| Admin bypass `-o githost.hooks=skip` | git.ts:790 | works | Admin push with skip → `hooks skipped for refs/heads/fb2: -o githost.hooks=skip by an admin`, and it landed. | | hooks |
| Run log `GET /repos/:o/:r/push-hooks` | api/v3-pushhooks.ts | works | 200, with the runs (ref, before/after, hook, outcome). | Its shape is now an object (`registration`, `registering`, `schedules`, `runs`), not a bare list. | hooks |
| Partial-view refusal, a non-admin changing `.githost/`, the keep-comments builtin, hooks judging host-made commits | push.ts:46, 353, write.ts | blocked | Need a non-admin principal on the repository, or a large push; not reached before the instance went down. | | hooks |

## Webhooks and the events API

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Repository webhooks: create, list, get, edit, config get/edit, delete | hooks/api.ts:211–286 | works | On scratch: POST → id 1 with events `["*"]` and the secret masked. PATCH events → `["push","issues"]`. config `content_type` → form. GET and list 200. | | hooks |
| Target check: loopback and private addresses refused | hooks/target.ts | works | `http://127.0.0.1:8816/hook` → 422 `config.url is not a public address`. The old one refused the same, with no setting to allow it. | | hooks |
| Ping, deliveries, one delivery, redeliver | hooks/api.ts:296–343, deliver.ts | works | Ping 204. An issue opened and a push made deliveries `issues/opened`, `push` and `ping`, attempted against an unresolvable `.invalid` address and logged as "failed to connect". The recorded request has `X-GitHub-Event`, `X-GitHub-Delivery`, `X-GitHub-Hook-ID`, `X-GitHub-Hook-Installation-Target-Type/-ID`, `X-Hub-Signature-256`, `X-Hub-Signature` and `User-Agent: GitHub-Hookshot/githost`. The payload has `action, issue, repository, sender`, form-encoded after the config change. Redeliver 202 → a second attempt with `redelivery: true` and the same guid. | Not yet seen: receipt at a live receiver, and the retry schedule. They wait on the restart with test receivers. | hooks |
| Event coverage (`create`, `delete`, `release`, `pull_request*`, `check_*`, `workflow_*`, `status`, `member`, `label`, `milestone`, …) | emit sites across repo.ts, issues/, pulls/, ci/ | blocked | Seen so far: `issues`, `push`, `ping`. | The rest needs the receiver run. | hooks |
| Repository events, GitHub-shaped: `GET /repos/:o/:r/events` | api/v3-repos.ts:968 | works | 200; a list of events with an actor (`ines/builder-7`, …). | | notify |
| Legacy feeds `/api/events`, `/api/repos/:repo/events`, `/api/agents/:login/activity` | api.ts:935, 1931, 1991 | partial | `/api/events` is in the current table. The other two aren't. Not walked (instance down). | The agent activity feed is the likely loss; to confirm when the instance is back. | notify |
| `/users/:u/events`, `/orgs/:o/events`, `/networks/…`, `/feeds` | not on the old path | never on either path | The old one only named these URLs in shapes. | | notify |

## CI and runners

| capability | old path | status | evidence | what's missing / differs | owner |
|---|---|---|---|---|---|
| Push and `workflow_dispatch` start runs from `.github/workflows/*.yml` | ci/trigger.ts | works | Pushing `ci.yml` to scratch `main` → workflow 1 `ci` (active) and run 1 (event push). `POST actions/workflows/1/dispatches {ref: main}` 204 → run 2. | | ci |
| Jobs run on the runner: steps, checkout, step summary, artifacts, caches | crates/runner, ci/internal.ts, artifacts.ts, cache.ts | blocked | Run 1's job failed before any step: "This runner has no working sandbox (sandbox-exec refused…), so it runs no jobs". That's the agents' own sandbox refusing a nested one, not githost. The restart with `GITHOST_RUNNER_ALLOW_UNISOLATED=1` is pending on disk space. | | ci |
| Runs and jobs: list, get, jobs by attempt, run logs (zip), job logs, rerun, rerun failed, cancel | ci/api.ts:793–1100 | works | `runs`, `runs/1` and `attempts/1/jobs` 200. `runs/1/logs` 200, a zip of `0_test.txt`. `jobs/1/logs` gives the log text. rerun 201; rerun-failed-jobs 409 "the run is still going". cancel of a finished run 409 "nothing to cancel". | Live job logs (`jobs/:id/logs/live`) and the summary aren't seen: no job ran, and `jobs/1/summary` 404 is right for a job with no steps. | ci |
| Workflows: list, get, runs by workflow | ci/api.ts | works | `actions/workflows` 200 (`can_start`, `unsupported_events`); `workflows/1/runs` 2 runs. | | ci |
| Check runs and suites: create, update, annotations, by commit; commit status: create, combined, list; rollup and commit-states | ci/api.ts, ci/annotations.ts | works | POST check-run with an annotation 201, PATCH to neutral 200, `annotations` gives it back with `blob_href`. `commits/<sha>/check-runs`, `check-suites` (2) and `status` (success) 200. POST statuses 201. | | ci |
| Secrets and variables | ci/sealed.ts, ci/api.ts | works | `secrets/public-key` 200. `gh secret set S2` (sealed box) then `gh secret list` shows S2. A raw PUT with a wrong `key_id` gets 422 naming the fix. Variables POST 201 and listed. | | ci |
| Caches, cache usage and policy, artifacts, retention | ci/cache.ts, ci/artifacts.ts | partial | Lists 200 and empty; usage, policy and retention answer. | Nothing to list until a job runs (blocked above). | ci |
| `gh run list` | ci/api.ts | works | Empty on atlas, whose seed has no runs. | | ci |
| Runner registration (`/user/runners`, `/orgs/:org/runners`: list, register, get, edit, remove) | runners/runners-routes.ts | blocked | `GET /user/runners` gave a seeded runner id in the first walk; register and the protocol below weren't reached before the instance went down. | | runner |
| Runner protocol: `GET /api/runner`, `POST jobs/take` (long-poll), `jobs/:id/ack`, `sessions/:id/state`, `sessions/:id/token`, `report`, `PUT sessions/:id/transcript` | runners/runner-api.ts | blocked | The current table has `/api/runner` with 8 routes. Not exercised. | | runner |
