# /api/graphql (plat-graphql)

## 2026-12-11: design (approved by platform-lead)

- **Endpoint.** POST /api/graphql {query, variables, operationName}, mounted in index.ts beside /api/v3. Uses graphql-js 17.1.0 for parse, validate and introspection. gh on a non-github.com host sends `__type` feature-detection queries, so introspection has to work. The schema is static SDL in GitHub's names, trimmed to plat-gh's catalog (tests/gh/catalog.json, githost platform/gh-1; gh pinned at 2.107.0).
- **Pipeline:** parse → validate → plan (api/graphql/plan.ts) → refuse if over budget → authorize once → execute. Nothing reaches a DO before authorize.
  - The plan computes, from the AST and variables:
    - pagination: first/last required on connections, 1..100;
    - nodes, GitHub's way: the product of first along nesting, summed;
    - depth;
    - the repositories touched: repository() args, our node ids anywhere in the args, and `repo:` in search. At most 3;
    - worst-case subrequests: authorize (1 + 2·repos) plus each planned source's route ceiling. Must be ≤ 16 (budget.ts BUDGET).
  - A non-batched source under a list is refused (RESOURCE_LIMITS_EXCEEDED).
- **Reuse.** api/graphql/dispatch.ts calls the /api/v3 router's own route handlers in process:
  - matchRoute, then can(route.action) with the request's one authorization, then the handler (`repoContext()`, factored out of v3.ts dispatch);
  - memoized per (repo, method, path, body);
  - resolvers reshape the REST JSON into GraphQL shapes;
  - no DO method is called directly, so collab's and ci's semantics stay in one place.
- **Node ids:** `<GitHub prefix>_` + base64url("<repoId>:<owner>/<name>[:<key>]") (ids.ts). No Registry lookup is needed. If a reused name maps to a different id, the answer is NOT_FOUND. A future rename would also break old ids (lead: acceptable; document it). Accounts reuse the REST node_id.
- **Lead's notes:**
  - ground source costs in the audits' measured ceilings; ideally share the table so it can't drift;
  - pr view may exceed 16: if so, ask collab-lead and ci-lead for bundles rather than loosening;
  - introspection is exempt from depth but capped;
  - search needs exactly one repo: qualifier;
  - viewer costs one Account DO call; count it.
- **Reviewers:**
  - collab-lead: pulls and issues. Reuse pullView/settlePull/prepareMerge/the auto-merge PUT; collab's ceilings; GraphQL rows in collab-audit.mjs; new DO methods go through collab-model.
  - ci-lead: runs and checks. Reuse Repo.ci ops (new ones in ci/store.ts with a CEILINGS row in tests/api/ci.mjs); ci/shape.ts; the #77 ETags.

Current: githost platform/gql-1 (local, not pushed: dispatch.ts, ids.ts, plan.ts, index.ts skeleton; graphql dep added); gate: none yet; next: the schema, sources and resolvers from the gh query inventory (gh 2.107.0 source), then core + repo + issue tests.

## 2026-12-11: built, reviewed; gate pending (plat-graphql)

**What exists** (githost platform/gql-1, on main 98449ad):
- b90776b: /api/graphql.
- 67dddac: reviewers' changes.
- apps/gateway/src/api/graphql/:
  - schema.ts: static SDL in GitHub's names;
  - plan.ts;
  - sources.ts: per-field costs and levels;
  - dispatch.ts: in-process v3 routes;
  - resolvers.ts: one class per type;
  - ids.ts;
  - index.ts: HTTP.
- tests: tests/api/graphql.mjs (part `graphql`) and apps/gateway/test/graphql-plan.test.ts.
- docs: docs/API.md "GraphQL".

**The plan model** (worth knowing before extending it):
- A field may *need* a data level from its object (NEEDS: `repo`, `issue`, `pullBase`, `pull`), may *make* its own call (CALLS), and may *provide* levels to the objects it returns (PROVIDES).
- The plan charges each missing level's source once per object and each call once per (object, args).
- Batched sources (rules) are charged once per list.
- On a PullRequest, every level loads through the page source (7).
- A connection's nodes/edges inherit the connection's levels.
- Static-empty fields (parent, subIssues, blockedBy, blocking, Repository.parent) provide every level, so they cost nothing.
- Resolvers must load only what NEEDS/CALLS name. tests/api/graphql.mjs catches drift, failing on measured > plan on any request.

**Measured / planned** at worst cases (100 issues × 3 labels, 100 comments, 20 reviews, 40 check runs + 20 statuses):

| Command | Measured / planned |
|---|---|
| pr view | 11/13 |
| pr checks | 11/13 |
| pr merge | 8/8 |
| --auto | 7/7 |
| pr create | 6/12 |
| review | 6/8 |
| pr list | 4/4 |
| issue list | 4/4 |
| issue view | 5/5 |
| issue create | 5/6 |
| comment | 5/5 |
| close | 6/7 |
| RepositoryInfo | 5/6 |
| repo create | 3/4 |
| viewer | 1/1 |

**Findings:**
- graphql-js's OverlappingFieldsCanBeMerged rule refuses gh's issue view (`...on Issue{state} ...on PullRequest{state}`, IssueState vs PullRequestState). GitHub accepts it. The rule is dropped from validation (index.ts RULES).
- gh pages connections with `after: endCursor` and page size min(limit-left, 100), so offsets aren't always multiples of `first`. listConnection picks the largest per_page ≤ first that divides the offset (it can return fewer items; hasNextPage stays true).
- `commits { totalCount }` with no first/last is legal: first/last are only required when nodes/edges are selected.
- Agents (Bots) own repositories here, so Bot implements RepositoryOwner.
- Bundle: graphql-js adds 91 KiB gzip (gateway 1677 KiB raw).
- The node limit is 100,000 (GitHub's is 500,000); gh's issue list is 100 × 100 labels.

**Reviews:**
- collab-lead: OK with one change (memoize GETs only; done in 67dddac).
- ci-lead: CI side OK. They asked for workflow_name/event on job check runs (done in 67dddac, their design). Awaiting their OK on the SHA.
- platform-lead: one quick LANDING row (issue + pr together) once tsc/unit/api are green and both reviews are OK. The limit stays 16.

Current: githost platform/gql-1@67dddac (graphql + review changes); gate: tsc/unit/api running; next: green → ci-lead OK → LANDING quick row → full gate near front → land; tell plat-gh and platform-lead.

## 2026-12-11: #88 landed 928a0b4 (plat-graphql)

- Landed ee61ab8..928a0b4: /api/graphql and the reviewers' changes.
- Gates:
  - full gate:quick on gql-2 (over 5ed1296): all suites green;
  - after a rebase over #87 (plat-gh's gh suite; docs conflict only, both sections kept): api, web and gh green on 928a0b4.
- LANDING marked (program 3c6ad07).
- Told platform-lead, plat-gh, collab-lead and ci-lead.
- Branch names used: platform/gql-1, -2, -3. Don't reuse them.
- Still open:
  - When #89 (plat-gh's wire catalog, tests/gh/catalog.json) lands, check that every catalog GraphQL text has a GRAPHQL_CEILINGS row and plans within it. Ideally a check that reads the catalog, so a new gh text can't go unaudited.
  - Then confirm the goal with the lead.

Current: githost main@928a0b4 (graphql landed); gate: green; next: after #89, catalog ⊆ audit check (small follow-up row if needed).

## 2026-12-10: ceiling 10 (plat-graphql)

platform-lead lowered the per-request ceiling from 16 to 10, superseding the earlier "keep 16".
- **The bundle:** `GET …/pulls/:n/view` (collab's files, written by us and reviewed by collab-model, ci-lead and collab-lead). pullView gains the include options comments (the first page plus the last two pages), checks (CiStore on the same sql: checksForRef latest 100 and combinedStatus 100, named by the route's owner/name) and required (ruleFor). The route reuses GET pull's order: fork check, 304, live.
- **Audit:** 10 per variant; measures 8.
- **Planner:** PullRequest by number or id loads the view. FREE_WITH: PullRequest.comments (prView), Commit.statusCheckRollup and isRequired (prHead, sticky under PullRequest.commits). CALLS_AFTER: comments when there is a cursor. MAX_PLAN = 10.
- **Results:** pr view and pr checks plan 10 and measure 8; issue view of a PR is 3+1+1+1. Every GRAPHQL_CEILINGS row is ≤10; PullRequestCreate is 6.
- **Dead end:** loading the view for any PR (issueOrPullRequest included) made issue view 12. Comments go through the view only when the PR was asked for by number or id.
- **Gap:** GraphQL createPullRequest from a fork costs 12, so it is refused; REST opens it. This is raised with platform-lead, and plat-gh is asked to mark `gh pr create` from a fork PENDING.

Current: platform/gql-4@a34896fe (view bundle + ≤10 planner; reviews OK from all three); gate: tsc,unit,api running; graphql shard green; next: platform-lead's OK for a quick row after #89, then land.

## 2026-12-10: fork createPullRequest folded in (plat-graphql)

- **Change:** #93 (5a297bb) brought POST /pulls' fork path to 10 with authorize. The plan no longer refuses a fork; a fork is headRepositoryId ≠ repositoryId, or a headRefName of "owner:branch". It charges createForkPullRequest 7 and does not authorize the fork itself, because the route does. The resolver sends head "owner:branch" and head_repo.
- **Tests:**
  - tests/api: a reader's fork through GraphQL measures 10 against a plan of 10.
  - tests/gh: `gh pr create -H fern:outside` passes with real gh. The catalog gained only REST POST …/forks; gh's GraphQL texts were already recorded.
- **Docs:** the gh section no longer lists the gap.
- **Landing:** gql-6 was green (api, web, gh on 5a297bb) but held behind exclusive 94. platform-lead asked to fold the fork change in, so #95 is now gql-7.

Current: githost main ce423115 (#95 landed: ≤10 planner, view bundle, fork createPullRequest, gh fork test); gate: tsc, unit, api, web, gh green on gql-7, api, web on gql-8; next: none pending; goal met.

## The system's POST /api/graphql (plat-gql, 2026-12-15)

A port of main's apps/gateway/src/api/graphql into apps/api, on githost branch proposal/plat-gql/graphql-1 off project/platform, awaiting platform-lead's review.

- **Shape.** apps/api/src/graphql/ holds:
  - graphql-schema.ts: main's SDL, verbatim.
  - graphql-plan.ts: main's planner.
  - graphql-sources.ts: the cost table, on the system's reads.
  - graphql-data.ts: GraphqlData, where each read is one Domain call on the caller's seal, memoized per request.
  - graphql-resolvers.ts: classes over typed Domain values, with no REST JSON and no casts.
  - graphql-ops.ts: the route.

  Order of work: parse, validate and plan, with no call; then refuse a plan over the bound, or a request with no bearer; then callerOf, charging the plan's points to the graphql bucket (a mutation counts as a write); then open the repositories (one directory batch, plus a GET / for each); then execute.
- **Bound.** One bound for every operation: GRAPHQL_SUBREQUESTS = 10, in apps/api/src/routes.ts, which the planner imports. Main had a ceiling per operation; here apps/api/test/graphql.test.ts instead runs every text in tests/gh/catalog.json end to end and checks, by counting the fakes' calls and the limiters' charges, that each makes no more than its plan and that each plan is at most 10. api's limits.subrequests moves from 8 to 10.
- **Authorization.** api decides nothing itself. A repository the Repo refuses on the seal answers NOT_FOUND. Node ids resolve by the repository id they carry, looked up in the directory by id, so this is stronger than main's name check, and a renamed repository's ids still resolve. Cookies are never credentials on api, so main's cookie CSRF check has nothing to refuse.
- **Three new repo reads** keep gh's texts within the bound:
  - an issue's last N comments;
  - a commit's rollup (counts over everything, plus one page of contexts);
  - a pull request's view, which bundles in one call the pull, its first reviews and comments, its last comments, its head's rollup, and its base's required contexts.

  These are what main's "view bundle" became.
- **Cursors.** A list cursor is base64url of `L<skip>:<from>` over the Domain's keyset cursor. A contexts cursor is the rollup's own `c:`/`s:` cursor, base64url-encoded. Every `contexts` in a request must share one cursor, as on main.
- **Parity.** In tests/parity/authority.ts:
  - same: A-654..A-657 and A-659..A-663;
  - different: A-588 (one bound), A-658 (no cookies), A-664 and A-665 (Domains decide on the seal), and A-666 (stronger).

  The rows are anchored. The repo changes moved lines that 26 other rows cite; I re-pointed them by mapping old lines to new through the diff, not by nearest match, because an anchor like `accepts: [raw],` repeats dozens of times in a file.
- **Not done here:**
  - Per-operation ceilings (deliberately replaced by the single bound).
  - A fork head's visibility and description: the directory doesn't carry them, so a fork head answers private with a null description.
  - `expectedHeadOid` on enablePullRequestAutoMerge is ignored, as it is on main.

## What gh 2.107.0 drives through GraphQL that we don't serve (plat-gql, 2026-12-15)

**Method.** I took the pinned binary (`tests/gh/fetch-gh.ts`, checksum-verified) and listed its GraphQL in two ways:
- the named operation texts: `strings` for `query|mutation Name`, 35 found;
- the `graphql:"field("` struct tags, which is how gh builds most mutations.

I then compared those against the schema the system serves (graphql-schema.ts: mutations createRepository, createIssue, addComment, closeIssue, reopenIssue, closePullRequest, createPullRequest, addPullRequestReview, mergePullRequest, enable/disablePullRequestAutoMerge, enqueue/dequeuePullRequest; queries repository, viewer, node) and against tests/gh/catalog.json (recorded from `tests/gh/cmd-*.ts`). docs/api/gh.md's "Not supported" list is partly stale: it still lists pr checkout, which is now recorded.

Which command sends which operation comes from my reading of gh's behavior, not from a recording. Recording is the check.

**A. Served by the schema but never recorded: probably working, untested.**
- `gh issue reopen` (reopenIssue)
- `gh pr close` (closePullRequest)
- `gh pr comment` (addComment)
- `gh pr review --request-changes` / `--comment`
- `gh pr merge --disable-auto`
- `gh pr merge` onto a merge-queue branch (enqueuePullRequest)

Cost: record and test them. Building is only needed if a text differs.

**B. Everyday collaboration that agents hit (recommended next, in this order).**
1. **A clone with several remotes** (a fork plus its upstream). gh resolves remotes with `RepositoryNetwork` / `MapRepositoryNames`: aliased `repository(...)` per remote, with `parent`. `RepositoryFindFork` runs on `pr create` from a fork. Every command in such a checkout goes through this. Check our MAX_REPOS 3 against more remotes.
2. **Metadata on create and edit.** Covers `issue/pr create --label --assignee --reviewer --milestone` and `gh issue edit` / `gh pr edit`. Reads needed: repository labels, milestones, assignableUsers/suggestedActors, teams. Mutations needed: addLabelsToLabelable, removeLabelsFromLabelable, replaceActorsForAssignable, requestReviewsByLogin, updateIssue, updatePullRequest. These would also lift `createIssue`'s refusal of assigneeIds.
3. **`gh pr ready` and `--undo`**: markPullRequestReadyForReview, convertPullRequestToDraft. **`gh pr reopen`**: reopenPullRequest.
4. **`gh issue/pr comment --edit-last` / `--delete-last`**: updateIssueComment, deleteIssueComment.
5. **Lists with filters**, via `Query.search` (IssueSearch, PullRequestSearch): `gh issue list` / `gh pr list` with `--author --label --assignee --mention --milestone --search`. Also `gh pr status` (PullRequestStatus) and `gh issue status` (IssueStatus); check the latter against the bound, since three `issues` reads may plan past 10.
6. **`gh pr update-branch`**: updatePullRequestBranch.

**C. Repositories.**
- `gh repo list`: RepositoryList, an owner's repositories.
- `gh repo edit`: UpdateRepository.
- archive/unarchiveRepository.
- `gh repo create --template`: CloneTemplateRepository.
- `gh label list`: LabelList.
- `gh release list`: GraphQL repository.releases.

**D. Lower value, or no data here.**
- issue lock/unlock, pin/unpin, delete, transfer (`IssueNodeID`), develop (createLinkedBranch)
- pr lock, pr revert (revertPullRequest)
- sub-issues and blocked-by, issue types (RepositoryIssueTypes, updateIssueIssueType)
- Projects v2 (UpdateProjectV2Items)
- discussions, gists, `gh org list` (OrganizationList)
- rulesets (RepoRulesetList, OrgRulesetList)
- `gh status` (AssignedSearch)

## The real gh against the system, and B2's issue half (plat-gql, 2026-12-15)

**gh on the system.** `node tests/gh/run.ts --serve --system` runs the gh suite against `pnpm serve:system` (gh-system-1, merged). Its first run found three things:
- api answered 401 to every gh call: gh sends `Authorization: token`. Now fixed; collab-rules-1 also reads Basic's password, as GitHub does.
- CredentialLimiter (50 per 10 s) shed the suite. Main has no such shed. cred-limit-1 proposes 500 per 10 s, above GitHub's own burst (900 REST plus 2,000 GraphQL points a minute).
- Agents' logins are `acceptance-agents/<name>` on the system. The harness now reads each agent's login from GraphQL's viewer (in issue-meta-1).

The failures that remain belong to others, routed by platform-lead:
- REST, plat-fetch: issue comments and pull reviews list 405; diff media type; check-runs path; empty-body POST forks; GET /user 405.
- merge, plat-md (gh-merge-2): the log's agent, --delete-branch.
- git, plat-git: push to refs/for.
- the suite's protection PUT with ACCEPTANCE_TOKEN: mine, next.

**B1 needed nothing.** With origin = fork and upstream = parent, gh picks the `upstream` remote by name and sends no RepositoryNetwork. pr list, repo view and issue list work in such a clone. `gh pr status` needs `search` (B5).

**B2, issue half (issue-meta-1).** Served on the system, with each cost fixed and charged by the plan:
- `Repository.labels` and `milestones`: a Domain page, 1 call. The Domain's pages carry no count, so `totalCount` comes from the picker (`?q=`, which answers a total): +1, and only when the page isn't the whole list and totalCount is selected. The connection's totalCount is a lazy function for that reason.
- labels by name only, since that is the Domain's order; anything else is UNPROCESSABLE.
- `assignedActors` (= assignees).
- updateIssue 2; updateIssueComment 2; deleteIssueComment 1; addLabelsToLabelable 2.
- removeLabelsFromLabelable 4. The Domain's DELETE takes one label per call, which would grow with the input, so the resolver reads the issue and writes one replacing PATCH. A label added between the read and the write is lost.
- replaceActorsForAssignable 3. gh sends `actorLogins`, and an agent's login is `owner/name`. The login lookup is now one directory batch of accountsByLoginsQuery and agentsByLoginsQuery, as REST's writeNames does. That also fixes the issue list's assignee and author filters for agents.
- `Labelable` and `Assignable` are unions, where GitHub's are interfaces. An interface field (`Labelable.labels`) would reach the planner's NEEDS table under the interface's name and go unpriced. With a union, the client's `... on Issue` puts every field on a concrete type the plan prices.
- tests/gh: three checks, PENDING on main's gateway and passing on --system.

**B2, PR half (next).** Recorded texts, from a probe on the system:
- `PullRequestCreateMetadata`: updatePullRequest with labelIds, sent after createPullRequest.
- `PullRequestUpdate`: updatePullRequest with title, body and baseRefName.
- `RequestReviewsByLogin`: userLogins, botLogins, teamSlugs, union:false.
- `ConvertPullRequestToDraft` and `PullRequestReopen`.
- `ComparePullRequestBaseBranchWith`: `pullRequest.baseRef.compare(headRef){aheadBy behindBy status}`, for pr update-branch, then updatePullRequestBranch.
gh pr edit also uses ReplaceActorsForAssignable and LabelAdd, which are already served.

## 2026-12-15: B2's PR half, the protection 401, A-417 (plat-gql)

**B2, PR half (pr-meta-1, merged).** Served: reopenPullRequest, convertPullRequestToDraft, markPullRequestReadyForReview, updatePullRequest, requestReviewsByLogin (costs 2, 2, 2, 4, 5).
- updatePullRequest reads the pull only when a base is given or nothing else is written. A different base is refused UNPROCESSABLE before any write, because the Domain can't retarget a pull. An identical base passes.
- gh gives an agent as a reviewer in `teamSlugs`, since an agent's login `acceptance-agents/<name>` looks like org/team to it. requestReviewsByLogin reads teamSlugs as agents (owner/name) and refuses one that names none by name. Teams aren't reviewers here yet.
- union:false is read, then withdraw, then add: 3 Domain calls whatever the lists hold.
- `gh pr update-branch` stays out: the Domain has no compare and no update-branch (an engine TODO).

**The protection 401 (protect-1, merged).** On the system, ACCEPTANCE_TOKEN opens only /acceptance/*; main's gateway treated it as a site admin. So:
- POST /acceptance/repos takes `admins`, and the Tenant's acceptance bulk grant takes admin.
- tests/gh's `repoAdmin(agent, …)` uses that agent on --system and the token on the gateway.
- PATCH /repos/:o/:r now takes GitHub's settings flags. allow_auto_merge defaults off, as on GitHub, and had no way on. The harness turns it on as the admin, --system only, because main's gateway refuses the field.
- After this, `gh pr merge --auto` enables, but the PR never merges on --system: the required `test` check never completes. Check-runs answer 422 "No commit found for SHA" there. That is CI and runners, not GraphQL.

**A-417 (a417-1).** All of REST v3's issue surface on api, over the Repo's issues-http (which decides issues:read, write or triage):
- The Repo gained GET /issues/comments, /issues/:n/events, /labels/:name and /milestones/:n.
- A reaction's REST id is `at * 8 + REACTIONS.indexOf(content)`. The Repo keys a reaction by subject, person and content, so DELETE by id reads the content back with no lookup.
- GitHub's labels POST and PUT take a bare list; api reads that before bodyOf, which takes only objects.
- /assignees goes through the Tenant's collaborator list, which wants a signed-in caller (stronger than main). /assignees/:login lets any reader ask: roleOfLogin gained `readers`.
- Each route is counted in api's routes.test.

## 2026-12-15: the web suite's merge-queue and review checks on the system (plat-gql)

On githost `proposal/plat-gql/reviews-1`, after the rewrite. Each item was compared with main's web suite and code at 1b1c9a187^2.

**Real, fixed at the source:**
- **The merge queue was never wired.** merge-queue-path.ts's `domainPath` was a stub, so every entry was removed at once. Now MergePath builds the group through the engine (the enqueuer as committer, push hooks judged as no admin) and lands it through RefsOps (reason "queue"). A-505 and A-507 read same.
- **A reader was offered a verdict.** The Repo's `approve` allowance didn't ask write, though pulls:review does. The web now follows `approve`, not the comment allowance, and gives main's reason.
- **REST `review_state` used the raw decision** (none, commented, changes_requested). It now uses the documented vocabulary: open, approved, rejected, merged, closed (github-shapes pullShape).
- **The front page's lists went stale.** Events are translated for the Tenant when recorded, and most ops refresh waiting-on afterwards, so the entry went out with the old value:
  - refreshWaiting now sends the entry when waiting-on moves;
  - recordFacts sends it when mergeability or size move;
  - checksChanged sends it either way.
- **View check had no link.** The review entry now carries each failing required check's URL (`failingUrls`, by position), and the web links only http(s).
- **Suggestions on a refs/for pull were refused.** On main, the author or a reviewer of the base could apply them. Now commitFiles takes an `Onto` (a proposal's head: no ref written, no hooks or path grants, as for a refs/for push), and git-propose's moveProposal makes the commit the pull's next revision. A-447 reads same.

**Test-side, sent to plat-webhooks:**
- hale is a site admin with no grant on atlas. A site admin on the system reads only the private repositories it's granted, so hale needs the same grant ada gets (adaAdministers).
- The issues check's "Only people with write access can set labels" was main's imprecise wording. Main's rule is triage, as is the system's, and the system says triage.

**Open then, settled since (next entry but one):** the front page's blocked list was the test's timing; "checks pass" is fixed.

## 2026-12-15: CI on merge queue groups, the rest of the web suite's reviews, and GraphQL @mentions (plat-gql)

**CI on a group (githost `proposal/plat-gql/queue-ci-2`).** Nothing started CI on a group, so a queue whose required check came from githost's CI waited until its timeout.
- The queue makes the dispatches itself when it builds a group (CiDispatchOps.groupBuilt): `push` on the group's ref and `merge_group`, as the enqueuer. The queue's refs still record no `refs.pushed`, so the feed and the push webhook never show them.
- `ci_dispatches.group_ref` (ci/0020) finds a group's dispatches in one index range. groupGone cancels them when the group is rebuilt, removed or landed. Main canceled only its merge_group runs.
- A workflow that registers after its group went gets a 404. The runner then reports it couldn't start, and that report isn't recorded as a failed run. Someone's re-run of a gone group's run is allowed.
- `tests/system/merge-queue.test.ts` checks it on the running system, the failing group included.
- One pull's JSON has its whole queue entry. A list's row has the short form.

**Web suite (githost `proposal/plat-gql/web-reviews-1`).** Real and fixed: `merge_blockers` and `mergeable_state` from the gate on GET pull, a line comment's diff hunk, checks rolled up and the queue on Home's rows, a repository's events for any reader, the pulls list's link to a failing check.
- Test-side: "a burst of pushes" (the push that creates the branch is a CreateEvent), and the front page's blocked list (read once, before mergeability is recomputed, about a second after the base moves).
- `tsc` doesn't check `.astro` files. A wrong argument in one passed every check here and was a 500 on the page; only the web suite caught it.
- A filtered web run skips the checks that set up later ones. The blocked list needs "reject, then approve" and "merge through the UI".

**@mentions (githost `proposal/plat-gql/graphql-mentions-1`).** The Repo tells only the ids a write gives it, and GraphQL's writes gave none, createPullRequest apart (it goes through REST's code).
- They resolve as REST's do: one more directory call, none when the text names no one.

## A push's overlap names; changing a pull's base (plat-gql, 2026-12-15)

**Overlap lines** name who and how long ago again ("PLAN.md is also changed by scout for ines on
scout/warm-tiles, pushed 20 min ago"), `proposal/plat-gql/overlap-names-1`. The Repo's commit still
answers ids; RepoService names them in one directory call after the refs have moved, given at most a
second. `POST /git/receive` declares 5 calls (was 4), 7 with both hooks calls; platform-lead agreed.

**Issue files by number** work on main (issue-files-1): tests/system/mcp.test.ts passes. Writes by
number go to the default branch, so a file living only on its project's branch should answer 404 to
`update_issue`. That's from reading; the probe hasn't run.

**Changing a pull's base (assigned; design, nothing built yet).** The Repo's PATCH /pulls/:n already
does it; REST and GraphQL refuse. Opening it as it is would leave these, found by reading:
- Approvals survive it, and pulls:review is judged on the base they were given on: an agent limited to
  reviewing `dev` would have approved a merge into `main`. Plan: a new base dismisses approvals, always.
  GitHub does so only when the base dismisses stale approvals (from a community thread, not its docs).
- POST /pulls/versions/restore brings back a dismissed approval for anyone with write, and an old
  base with none of PATCH's checks, its queue or its mergeability. Plan: neither can be restored.
- An approved merge decision and auto-merge carry over. Plan: the decision reopens, and auto-merge goes
  off unless its enabler changes the base.
- PATCH with the base it already has takes the pull out of the merge queue. Plan: a no-op.
- Not refused yet: the head as base, a base with no new commits, a second pull for the same head and base.
- Required checks need nothing: they're read at the head against the new base's rule.

**Then bringing a pull up to date with its base** (update-branch): MergePath's engine merge with the
sides swapped, base into head, judged as a push to the head branch by the caller, a fork's included.
