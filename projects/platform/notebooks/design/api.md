# The api Worker: port plan (plat-fetch, 2026-12-14)

*system-design.md wins over this page. Goal (platform-lead): apps/api on githost's
`project/platform`, with REST v3, GraphQL, githost's own `/api/*` and `/acceptance/*` mapped onto
repo's and auth's typed clients. GitHub's shapes, pagination and headers live only in api (and in
`@githost/github-shapes`). The directory and facts are read through the read-only module, and the
acceptance interface doesn't change.*

## What api is

- **Stateless:** it defines no DO, and it binds auth, repo, D1 `directory` and `facts` (read
  module only), and the rate limiter. Its secrets are its own service-claim key and
  `ACCEPTANCE_TOKEN`.
- **A request:**
  1. **Shed:** the rate limiter.
  2. **Credential to seal:** auth's verify client, one call, which gives a principal seal.
  3. **Resolve names to ids:** `directory/read`, one D1 query.
  4. **Call the Domains:** repo's or auth's typed client, with the seal, and the Domain checks the
     claims itself.
  5. **Shape:** `@githost/github-shapes` maps the Domain's named types to v3 JSON, and api adds
     Link, ETag/304 from the type's version, and the X-RateLimit-* headers.
- **The shed (platform-lead, 2026-12-14):** a request whose credential hasn't been verified yet
  counts against the per-IP AnonLimiter. Only a credential that verifies earns its own bucket, and a
  refused one is charged to the IP. So random passwords can't buy fresh buckets, or an auth
  /verify each. The shed tests include the random-credential case.
- **`grant-stale` (architect, system-design.md 9394abf9):** a Domain answering `grant-stale` makes
  api re-verify once with auth and retry once. A second `grant-stale`, or auth's refusal, is the
  answer, so a stopped agent is refused rather than looping. Tested.
- **Errors:** a Domain's `HttpError` `type` maps to GitHub's error body and status in one table in
  api. A Domain never builds GitHub JSON.
- **GraphQL** stays in api. Its dispatcher calls api's own REST handlers in-process, as today, so it
  inherits their clients and bounds.
- **`/acceptance/*`:** the three endpoints, unchanged on the wire.
  - agents: auth's create, then its token.
  - repos: repo's create, with writers and readers granted.
  - log: repo's log.
  `ACCEPTANCE_TOKEN` is api's secret.

## `@githost/github-shapes` (packages/github-shapes; plat-fetch, agreed with plat-actors)

- **What it is:** pure, with no bindings and no I/O. It maps Repo's named types (from
  `apps/repo/src/<aspect>/<aspect>.ts`, with fixtures in `apps/repo/test/fixtures/<aspect>/`) to
  v3 JSON.
- **It holds:**
  - `*_url`, `node_id` (the ids module moves here from api/graphql/ids.ts), users, repositories,
    permissions;
  - v3 paging and the Link header, and ETag helpers (api/etag.ts);
  - webhook payloads and X-GitHub-* headers, with signatures over a secret that's passed in.
- **Importers:** api, and repo's webhook delivery consumer.
- **Ported from today:**
  - api/shapes.ts, api/permissions.ts and api/etag.ts;
  - issues/shape.ts, pulls/shape.ts, ci/shape.ts, releases/shape.ts (releaseJson),
    conversations/shape.ts, provenance/shape.ts and pulls/people.ts (the shaping part);
  - hooks/store.ts's deliveryBody and repositoryObject;
  - Repo.prepareDelivery's ping body;
  - the v3 JSON that ci/store.ts builds inside the DO today, re-expressed over Repo's ci types.

## Not api's, by system-design.md (to confirm with their owners)

| Door today | Goes to | Why |
|---|---|---|
| `/api/runner*` (runners/runner-api.ts) | api | A runner reports through the public api with its job token (system-design.md), and the job claims are repo's |
| `/api/billing/*` and the Stripe webhook | api routes calling auth's billing client | Stripe's secret is auth's. api verifies nothing itself, and the webhook body goes to auth whole. *To settle with plat-retire.* |
| `/api/dev/clock`, `/api/dev/r2` | serve-only config (plat-md) | A test switch, so it doesn't ship |
| `/api/admin/mirror/sync` | dropped | wrangler applies D1's migrations (directory.md) |
| `UiApi` (web's binding into `/api/v3` and `/api/graphql`) | web, through repo's clients | The DAG has no web → api edge |
| `/mcp` calling `/api/repos` in-process | mcp, through repo's clients | mcp's port (plat-record) |
| git.ts importing `commitSubjects` from api.ts | git or repo | It moves with its user |

## What's mixed today, and how the port separates it

- **Route and Domain in one file:** ci/artifacts.ts, ci/cache.ts and pulls/protection.ts. Their
  route tables come to api; their ops (`artifactOp`, `cacheOp`, `putRule`, and so on) stay in repo
  (plat-actors).
- **GitHub JSON built in the Repo DO:** ci/store.ts (runs, jobs, check runs and suites, statuses,
  total_count, ETag `$notModified`/`$version`); hooks/conversation.ts; releaseJson in repo.ts. Repo
  returns its own types and a version, and github-shapes does the rest.
- **Tenant's pages:** they return today's `/api` row shapes. They become Tenant's types (plat-git),
  and api shapes them.
- **auth/can.ts, authorize.ts and actions.ts (2,700 lines):** access moves to the Domains, which check
  claims themselves (carrier.md). What api keeps is choosing GitHub's answer, 404 or 403, from the
  Domain's error type. **Settled with plat-actors (2026-12-14):** every Repo route answers 404 `not-found` for an
  unreadable repository, exactly as for a missing one, so api never decides visibility. A reader who
  can't write gets 403 `forbidden` with `need`. The other types are `validation` 422 (`errors:
  [{field, code}]`), `conflict` 409, `over-limit` 403 from a Tenant reservation, and `contract` 400.
  The union is in apps/repo/src/repo/repo.ts. api's one table maps these to GitHub's bodies, and
  rate limits are api's own, at the front.

## Order

1. **The skeleton:** apps/api's config per worker-config.md, Env, the router, the error table, and
   `/acceptance/*` against fakes of auth's and repo's clients (lib.md first).
2. **github-shapes,** against plat-actors' Repo types and fixtures, as they land
   (proposal/plat-actors/repo-contracts).
3. **The REST tables, by area:**
   - accounts, users and tokens (auth);
   - repositories, collaborators and orgs (repo and Tenant);
   - issues and pulls;
   - code: rest's v3 code area imports the engine's answer types (CodeActions, CodeCommit,
     CodeDiffFile, CodeProvenance, CodeTreeEntry) from apps/engine/src/engine.ts, as plat-web
     typed them (proposal/plat-web/6), rather than retyping them. Web owns the UI's composition;
     rest owns code/v3.ts's GitHub shapes (agreed with plat-web);
   - ci;
   - releases, forks, hooks;
   - notifications and watches (Inbox);
   - runners and sessions;
   - search.
   Each area replays its clients' fixtures.
4. **GraphQL.**
5. **Then:** the old `/api/*`, the battery, and assembly on the one-Miniflare serve.

## Inventory of today's gateway (Explore survey, 2026-12-14)

The API layer is about 33,000 lines:
- core: 9.3k;
- GraphQL: 4.4k;
- stream route files: 13.7k;
- mixed files: 2.8k;
- shapes: 1.7k;
- other doors: 0.8k;
- plus auth/* at 2.7k.

The Domain code it calls is about 55,000 lines. Entry points: index.ts `route()` (357), with v3
at api/v3.ts (`ROUTES` at 293, `dispatch` at 660), GraphQL at api/graphql/index.ts, and the old
`/api` at api.ts (`route` at 1072).

The integration suites that pin api's behavior: tests/api (55 files), tests/gh, tests/battery
and tests/api/acceptance.ts.

## github-shapes: where it stands (2026-12-14)

On githost `proposal/plat-fetch/github-shapes`, 1522e229. It covers ids, etag, paging, permissions,
time, users, repos, people, issues, pulls, ci, releases and webhooks, with 61 node:test tests. The
shapers read Repo's values structurally (one `*Facts` interface per value, with Repo's field names,
from plat-actors' repo-contracts at c02c4bc20) and take a `Shaping`: the origin, the repository's
names, and `people(id)` from the front's one bulk directory read.

**Changes from the gateway's wire output:**
- times drop milliseconds, as GitHub writes them;
- actors are full simple users;
- the repository's fork, homepage, has_* and archived, and a label's default, come from the values;
- a delivery's repository_id is the real id.
The gh suite will tell whether any of these matters.

**Gaps that need Repo's types** (sent to plat-actors and collab):
- **Events:**
  - Review comments and issue comments share the subject kind `comment`, so the webhook event can't
    be told apart.
  - No `suite` kind, so no `check_suite` webhook.
  - No global event id: the delivery GUID takes `<repoId>:<seq>`.
  - Event `type` values aren't defined, so the mapping goes by subject kind.
- **CI:**
  - A job's `key` and `needs`, and its log's parts and expiry, are missing.
  - It's unclear whether `annotations` counts only stored ones.
- **Pulls:**
  - The head names only a repoId, so the front resolves the fork's names (`PullShaping.forks`).
  - rebaseable, additions, deletions and changed_files are missing.
  - `author_association` exists only on pulls (issues, comments and reviews say COLLABORATOR).
  - The issue part carries no `merged_at`, so the front passes it.
  - Issue events' data keys are unsettled, so they're not shaped yet.
  - Reactions are counts only.
- **Releases:** the node_id keeps the gateway's `RE_`/`RA_` scheme. An uploading asset shows as
  `starter`, as the gateway had it.

## `@githost/rest`: one composition for api and web (platform-lead, 2026-12-14)

- **What it is:** each area's composition as plain functions with injected deps: repo's and auth's
  clients carrying the caller's seal, `directory/read`, and the origin. No HTTP and no Env, in
  packages/rest.
- **What each function does:** resolves names, calls the clients, resolves people in one bulk
  read, and shapes through github-shapes. github-shapes stays pure, while rest does its I/O
  through its deps.
- **Each function declares its subrequest bound** beside it, so api's route bounds and web's
  per-page budgets are sums of declared numbers, checked by the counting env in both suites.
- **What api adds around it:** query parsing, Link (from `{next, total?}`), ETag/304 from
  `version`, X-RateLimit-* and the error table. Errors pass through as the Domain's typed
  HttpError.
- **web's loaders** call the same functions. Pages that need one read per Domain use repo's page
  reads instead.
- **Order:** the areas web's port needs first (web-port.md). plat-web hears each SHA.

## Where the api Worker stands (plat-fetch, 2026-12-14)

- **On project/platform:** the Worker's skeleton, caller authentication (auth's verify, the seal
  cache, the shed limiters, mirrored from mcp), service claims as its only signer, the three
  `/acceptance/*` endpoints and the admin sign-in links. Each route's bound is in
  `apps/api/src/routes.ts`; config value-imports only that table (plat-md's rule), so constants a
  bound needs (`LOG_PAGES`) live there.
- **`/acceptance/repos`:**
  - one directory read for the names (`agentsByLogins`, owner 1);
  - repo's create;
  - the Tenant's `bulkAccess`, tried once more if it fails. A second failure is a 502 naming the
    repository, never a 2xx for a repository its writers can't push to.
  - The bound is 4.
- **`/acceptance/repos/<name>/log`:** streams repo's `GET /log?format=acceptance` through, in 2
  calls at any length. repo names each update's agent, the holder's `acceptance-agents/<name>`
  bare. Acceptance repositories are ordinary `acceptance/<name>`, at `/acceptance/<name>.git`;
  git no longer takes a flat path.
- **serve:system** applies every D1's migrations before "ready", and gives each Worker
  `PUBLIC_ORIGIN` = the port served.
- **REST v3 (rest-v3-1):** `/api/v3/users/:u` (and `/repos`), `/user/repos`, `/user/orgs`,
  `/orgs/:org` (and `/repos`, `/members`, `/teams`), `/repos/:owner/:repo`, and
  `POST /repos/:owner/:repo/pulls`.
  - Each is one `@githost/rest` function on the caller's seal; anonymous callers are charged to their
    address.
  - api adds only `?cursor=&per_page=`, with `page` past 1 refused because every list is keyset.
    It also adds `Link rel="next"`, ETag and 304 from Repo.View's version, 301 for an old name,
    and X-GitHub-Media-Type.
  - Each bound is the caller's 3 plus rest's BOUNDS, and routes.test.ts checks the two agree.
  - Deps gained `collab`: the Repo objects for issues and pulls.
- **Decided:** the gateway's legacy `/api/*` (legacyRole) is not ported, since web calls the typed
  clients (architect, 2026-12-14).
- **Merged after:** `/repositories/:id`, and principals-1 (admin users/orgs; our agents routes).
- **Not yet:** X-RateLimit headers, a fork's head on POST pulls, @mentions on writes, the rest of
  v3 (reviews, contents, git data), and GraphQL.

## demo:seed onto REST v3 (plat-fetch, 2026-12-14)

port-review needs the seed to render side-by-sides, so platform-lead put this ahead of X-RateLimit.
`scripts/seed-demo.ts` makes about 90 calls to about 40 legacy `/api/*` endpoints. The port goes area
by area, each with rest and api tests, and the seed switches over as each area lands: issues,
pulls, CI and protection, repos, grants and invitations, then the rest.

- **Issues (proposal/plat-fetch/demo-seed-1):** `@githost/rest/issues` and the eight routes under
  `/api/v3/repos/:o/:r/{issues,labels,milestones}`. GET's ETag is `updated_at` plus the comment
  count, so a new comment counts as a change.
- **Pulls (same branch):** list, read, edit, merge, reviews with line comments, line comments
  and replies, and the merge queue. The queue routes (`PUT …/pulls/:n/queue`,
  `GET …/merge-queue?branch=`) are ours, because GitHub's merge queue is GraphQL-only. The merge
  answer is GitHub's `{sha, merged, message}`. A new base in PATCH is refused until rest reads
  the base's tip.
  - A reply now takes its parent's line in Repo itself, since GitHub's `/replies` takes only a
    body. collab-port was told.
  - The seed keyed pull rows by `topic` (from `refs/for` pushes), which GitHub's shape doesn't
    carry. The seed will key on `head.ref` instead.
- **Public repositories signed out (checked for platform-lead):** gateway main serves REST reads
  of a public repository to a stranger (tests/api/v3.ts, run.ts). GraphQL stays
  authenticated-only, as GitHub's is (platform-lead agreed). githost.ai has no public
  repository yet to check against.
- **People:** the seed acts as its people with GitHub Enterprise's impersonation token,
  `POST /api/v3/admin/users/:u/authorizations`. It's auth's own Account `POST /tokens` on the
  administrator's seal (plat-retire), so it needed no new auth route. The token is full, because
  classic scopes have no equivalent here.
- **Decided (platform-lead):** there will be no `/api/dev/clock`. Test switches don't ship. The
  seed dates its history through git commit dates and whatever the API accepts as given; where a
  page's look depends on age, port-review is told it differs by date. `/api/repos/orbit/record`
  maps onto collab-port's `/record` reads.

## Reads web asked for, and whose they are (plat-web's list, 2026-12-14)

| Read | Owner | State |
|---|---|---|
| repos: defaultBranch, updatedAt, lastPush, refs count | plat-git (facts / Tenant lists) | after B (repo/facts) |
| repo: permissions, role, protected patterns, `empty` | plat-actors (Repo.View), rest getRepo | in |
| repo: grants, openReviews | Tenant reach, Repo.View | to compose in rest |
| repo: `.githost/` record present | plat-pack (engine tree) | to ask |
| repo: plan_warnings | Tenant usage | to compose in rest |
| RepoPort client file | plat-d1 (`repo-service-client`) | in (log-stream-1) |
| searchRepos: sort, total_count, pages | plat-git (`/reads/search`) | decided: `updated` first; total capped at 1,000 with `incomplete_results`; pages within the first 1,000 |
| searchRepos: public repositories beyond the reader's sources | plat-fetch (`searchFactsQuery` in directory/read) | to build; reads merges it as one more source |
| searchIssues, searchCommits | collab, engine | to assign |

## What every request passes through, on the way in and out (plat-fetch, 2026-12-15)

These are the central rules in api, each ported from main's parity rows (tests/parity/authority.ts and git.ts). Each applies once, for every route, so a new route can't forget it.

- **Rate charge (A-21, A-47, A-48, A-573, A-574):**
  - A seal-cache hit calls auth's `POST /rate/charge` with the credential's sha256 (hex). auth refuses 401 a credential that no longer stands, so a revoked token stops on its next request, not when the seal cache expires. CALLER_CALLS stays 3: a hit charges, and a miss verifies.
  - `rate-http.ts` stamps GitHub's `X-RateLimit-*` headers. Refusals follow GitHub: 403 for primary, 429 for secondary, and an anonymous caller is "for your IP address", limited to 60.
  - `GET /api/v3/rate_limit` is free. A path or method no route answers is charged too (A-624).
- **The shed fails closed (A-53):** a limiter binding the deploy left out refuses everything (`@githost/lib/shed`), while a limiter that errors lets the request through.
- **Fine-grained tokens (A-627):** `rest-ops.ts refuseFineGrainedWrite`, in callerOf, refuses a fine-grained token's write outside `/repos` and `/repositories` with 403. There are two exceptions:
  - creating a repository, which needs every repository and `administration: write`;
  - the caller's own notifications.
  A new account or org route is therefore closed to those tokens by default.
- **Strangers (A-111, A-620):** `rest/strangers.ts`, in handleApiRequest. A 2xx JSON answer under `/api/` to a request with no bearer:
  - drops `agent_owner`, `on_behalf_of`, `delegated_by`, and a user's `creator` and `chain`;
  - nulls a repository's `grants` and `teams` (null meaning "hidden", not "none").
- **Caching (A-584):** an answer with an ETag carries `Cache-Control: private` and `Vary: Accept, Authorization, Cookie`.
- **Bodies (G-325, G-181):** `bodyOf` reads a REST JSON body as it streams and answers 413 past 1 MiB (`rest-http.ts boundedText`). Asset uploads and job logs stream separately, under their own bounds. GraphQL's `bodyText` still reads its body whole before checking its size; that's plat-gql's to switch to `boundedText` if they want it.

Declined as GitHub's contract:
- **G-367:** PUT on an existing collaborator changes the role at once.
- **G-159:** an asset is one request of up to 2 GiB; the zone's Maximum Upload Size is the production ceiling.

## The caller's own routes, and who they say they are (plat-fetch, 2026-12-15)

- **Two reads of the caller, on purpose.** `GET /api/v3/user` is GitHub's shape, for gh and Octokit.
  `GET /api/me` is githost's: ids for an agent's owner, creator and chain, its current session, and
  `git`, the commit identity docs/start/agent.md has agents set first. Nothing githost-only goes
  into `/user`.
- **One rule for a commit identity:** github-shapes' `gitIdentity`, under PUBLIC_ORIGIN's host. api
  uses it, and mcp does from mcp-git-identity-1 (proposed). auth's session-ops still builds a
  runner job's identity with its own copy.
- **Where they live:** rest `me.ts`, `push.ts`, `agents.ts` and `plans.ts`, each with its BOUNDS,
  which apps/api/test/routes.test.ts holds the route table to. Web's push is a wrapper over
  rest's.
- **Left out of `/api/me`:** main's `plans` and `billing` flags. No reader in the port asks for them.
- **Push is on only with both halves:** repo signs with VAPID_KEYS, while api and web hand out
  VAPID_PUBLIC_KEY. Unset is "", and push then reads as off with no error, so a deploy that forgets
  one shows only as `enabled: false`.
