# Rate limits: notebook (plat-limits)

## plat-limits, 2026-12-10: design (approved by platform-lead) and first build

**Design**, as sent to the lead and approved:
- **Counters live in the DO the request already calls to authenticate.** Account DO `verify(hash, meter?)`; for a job token, Repo DO `policy(login, job, meter?)`. No new subrequest.
- **Tables** (accounts/ratelimit.ts):
  - `rate(k, reset, used)`, with k = `core` | `graphql` (the account's) and `<res>:t:<tokenId>` (each token's, kept beside it, never shown to others);
  - `rate_writes(at)`, the secondary sliding window (80/60 s, 500/h; refused writes aren't stored, so ≤ 500 rows);
  - `account.rate_limit`, the owner's caps (JSON).
- **Window:** GitHub's: an hour starting at the first charged request; reset is in epoch seconds.
- **Meter:** an AsyncLocalStorage set by v3() and graphqlHttp() (auth/meter.ts). The first credential check in the request takes it (authorize.ts `start()`), so later checks inside a handler don't charge again. With no meter (git, /api/* UI routes, /acceptance), nothing is counted or refused: git stays unthrottled by construction.
- **Conditional requests** (If-None-Match/If-Modified-Since) cost 0 at verify, and are refused only if remaining is already 0. A 200 calls `chargeLate` on the same DO synchronously and hands it to `ctx.waitUntil`. The budget wrapper counts at call time, so `x-githost-subrequests` includes the +1. The waitUntil hook is a new `afterResponse()` in search/seam.ts, beside `withCtx`, which already holds the request's ctx in an ALS.
- **GraphQL:** `plan.cost` uses GitHub's formula: requests per connection (its parents' multiplicity), summed, /100, rounded, min 1. It is charged to the "graphql" bucket. Mutations count as writes for the secondary limit.
- **Job tokens:** 1000/window per job, in the Repo DO; no secondary limit.
  - **Snag found:** the Repo DO's `version()` (collab's 304s) is `boot.total_changes()`. Counter writes would bump it, so every job request would end everyone's 304s, and a 200-after-conditional's late charge would make the job's next poll a 200 again, forever.
  - **Fix:** `rated()` measures total_changes around each counter write and subtracts the delta in `version()`. No call, and still never stale.
- **Admin token:** exempt. Headers show the defaults, used 0.
- **Anonymous:** `ANON_LIMITER` binding (miniflare 5 emulates `ratelimits`), 60 per 60 s per `CF-Connecting-IP`. A request without that header comes from inside (the web UI's server side, through its service binding: apps/web/src/lib/api.ts sends no client IP), so it isn't limited. The binding gives only yes/no, so anonymous headers carry Limit/Reset/Resource, plus Remaining 0 and Used on a refusal.
- **Unmatched /api/v3 paths (404/405)** now authenticate (1 call) so they're charged and carry headers, as on GitHub. `GET /users/:u` moved from "public" to "any", for the same reason.
- **Ownership:** platform-lead says the job-token part of policy() is platform's (plat-accounts wrote it; ci-lead isn't running). The lead reviews the policy() diff.

**Smoke test (serve, curl):**
- every v3 and graphql answer carries X-RateLimit-*;
- 304: used unchanged, 1 subrequest;
- 200-after-conditional: used +1, 2 subrequests;
- admin: 5000/5000;
- anonymous with an IP: limit 60, 2 subrequests on GET /users/:u;
- graphql viewer: graphql bucket, used 1.

Current: githost platform/limits-1@64273c0 (wip: counters, meter, headers, rate_limit, caps routes; no tests yet); gate: tsc green, api/web/gh running with defaults to measure the secondary limit's fallout; next: tests/api/limits.mjs, audit ceilings, docs.
