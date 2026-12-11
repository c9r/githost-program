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
