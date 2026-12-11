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

**What exists** (githost platform/gql-1, on main 3d128c2):
- bff3f5a: /api/graphql.
- 179a221: reviewers' changes.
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
- collab-lead: OK with one change (memoize GETs only; done in 179a221).
- ci-lead: CI side OK. They asked for workflow_name/event on job check runs (done in 179a221, their design). Awaiting their OK on the SHA.
- platform-lead: one quick LANDING row (issue + pr together) once tsc/unit/api are green and both reviews are OK. The limit stays 16.

Current: githost platform/gql-1@179a221 (graphql + review changes); gate: tsc/unit/api running; next: green → ci-lead OK → LANDING quick row → full gate near front → land; tell plat-gh and platform-lead.

## 2026-12-11: #88 landed f665178 (plat-graphql)

- Landed 424c6e4..f665178: /api/graphql and the reviewers' changes.
- Gates:
  - full gate:quick on gql-2 (over df41e62): all suites green;
  - after a rebase over #87 (plat-gh's gh suite; docs conflict only, both sections kept): api, web and gh green on f665178.
- LANDING marked (program f42b11d).
- Told platform-lead, plat-gh, collab-lead and ci-lead.
- Branch names used: platform/gql-1, -2, -3. Don't reuse them.
- Still open:
  - When #89 (plat-gh's wire catalog, tests/gh/catalog.json) lands, check that every catalog GraphQL text has a GRAPHQL_CEILINGS row and plans within it. Ideally a check that reads the catalog, so a new gh text can't go unaudited.
  - Then confirm the goal with the lead.

Current: githost main@f665178 (graphql landed); gate: green; next: after #89, catalog ⊆ audit check (small follow-up row if needed).

## 2026-12-10: ceiling 10 (plat-graphql)

platform-lead lowered the per-request ceiling from 16 to 10, superseding the earlier "keep 16".
- **The bundle:** `GET …/pulls/:n/view` (collab's files, written by us and reviewed by collab-model, ci-lead and collab-lead). pullView gains the include options comments (the first page plus the last two pages), checks (CiStore on the same sql: checksForRef latest 100 and combinedStatus 100, named by the route's owner/name) and required (ruleFor). The route reuses GET pull's order: fork check, 304, live.
- **Audit:** 10 per variant; measures 8.
- **Planner:** PullRequest by number or id loads the view. FREE_WITH: PullRequest.comments (prView), Commit.statusCheckRollup and isRequired (prHead, sticky under PullRequest.commits). CALLS_AFTER: comments when there is a cursor. MAX_PLAN = 10.
- **Results:** pr view and pr checks plan 10 and measure 8; issue view of a PR is 3+1+1+1. Every GRAPHQL_CEILINGS row is ≤10; PullRequestCreate is 6.
- **Dead end:** loading the view for any PR (issueOrPullRequest included) made issue view 12. Comments go through the view only when the PR was asked for by number or id.
- **Gap:** GraphQL createPullRequest from a fork costs 12, so it is refused; REST opens it. This is raised with platform-lead, and plat-gh is asked to mark `gh pr create` from a fork PENDING.

Current: platform/gql-4@6ee5f188 (view bundle + ≤10 planner; reviews OK from all three); gate: tsc,unit,api running; graphql shard green; next: platform-lead's OK for a quick row after #89, then land.

## 2026-12-10: fork createPullRequest folded in (plat-graphql)

- **Change:** #93 (ee0fc02) brought POST /pulls' fork path to 10 with authorize. The plan no longer refuses a fork; a fork is headRepositoryId ≠ repositoryId, or a headRefName of "owner:branch". It charges createForkPullRequest 7 and does not authorize the fork itself, because the route does. The resolver sends head "owner:branch" and head_repo.
- **Tests:**
  - tests/api: a reader's fork through GraphQL measures 10 against a plan of 10.
  - tests/gh: `gh pr create -H fern:outside` passes with real gh. The catalog gained only REST POST …/forks; gh's GraphQL texts were already recorded.
- **Docs:** the gh section no longer lists the gap.
- **Landing:** gql-6 was green (api, web, gh on ee0fc02) but held behind exclusive 94. platform-lead asked to fold the fork change in, so #95 is now gql-7.

Current: githost main 4d807afd (#95 landed: ≤10 planner, view bundle, fork createPullRequest, gh fork test); gate: tsc, unit, api, web, gh green on gql-7, api, web on gql-8; next: none pending; goal met.
