# Subrequest bounds: notebook (plat-limits2)

Goal (platform-lead, 2026-12-15): every Worker's `limits.subrequests` is derived from its declared route
bounds, with none left on the platform default (check:workers enforces it); a test on the system serve
counts each route's actual subrequests and fails when one exceeds its bound; any route whose count
grows with data is reported to its owner.

## plat-limits2, 2026-12-15: step 1, the derivation (githost proposal/plat-limits2/1, on plat-md's no-router-4)

**What Cloudflare counts.** `limits.subrequests` is per Worker script and per invocation. A Durable
Object's fetch, alarm or WebSocket message is an invocation of the Worker that defines its class, and
so is a queue batch, a cron, and each call arriving through a service binding or entrypoint. The repo
Worker's limit therefore covers RepoService's routes, every Domain's object routes, every Domain's
alarm and every queue batch. DO SQL and storage aren't subrequests.

**The margin.** `subrequestLimit(bound) = bound + max(2, ceil(bound/4))`, in config/resources.ts, and
applied in one place, worker-config.ts. plat-md agreed. The margin is room for what a bound can't see
(a call the runtime starts counting), never for a route that outgrows its bound: the serve count holds
each route to its own bound.

**check:workers now:**
- `subrequests` is required in WorkerResources, so a Worker without it doesn't compile; NONE omits it.
  UNBOUNDED is gone.
- Each built `limits.subrequests` must equal subrequestLimit(declared), and declared must be a
  non-negative integer.
- Each cron, and each consumer's batch (maxBatchSize × subrequestsPerMessage), must be within the
  declared bound. `QueueConsumer.subrequestsPerMessage` is new and required. auth passes its route
  table's value.
- It lists, as diagnostics, every queue nothing consumes yet (QUEUES `unconsumed`, with the reason).

**Per Worker:**
- **git:** its table's 6 (limiter 1, verify 1, RepoService ≤ 3, stale re-verify 1).
- **web:** a new src/routes.ts:
  - the entry hands git's three paths to GitService (1 each); /healthz and the www redirect make no call;
  - every page, island read, form and the image proxy runs under the middleware's Budget, so
    BUDGET (16) bounds each.
  - web's lib/budget.ts joins CONFIG_SAFE.
- **repo:** max of its routes, consumers and alarms.
  - **Alarms were unbounded:** Repo, Tenant and RunnerQueue drained with `budgetLeft: () => Infinity`,
    up to DRAIN_MAX 50 messages × cost (merge's land is 9), so ~450 in one alarm.
  - Now each Domain's alarm has a budget in routes.ts ALARM_BUDGETS (Repo 12, Tenant 4, RunnerQueue 4,
    Inbox 10). lib's new `QueueOps.drainBudget` charges each message its declared cost, and the drain
    stops before one that no longer fits.
  - test/alarms.test.ts holds each budget ≥ its Domain's costliest message type (`QueueOps.maxCost`);
    otherwise that message would never run.
  - config-reach now allows the Domain tables that routes.ts gathers (`src/<aspect>/<x>-routes.ts`,
    `-table.ts`).
- **repo's consumers:** none of repo's 12 consumed queues has a queue() handler. In production, every
  batch would have failed into githost-dead.
  - plat-md agreed to drop the triggers until each port brings its handler and bound. The queues and
    their producers stay.
  - QUEUES marks them `unconsumed`, and check:workers lists them.
- **engine:** a new src/routes.ts with EngineService's packs routes, EngineDomain's actions and
  EngineEgress's R2 calls. MAX_CONCAT and HEALTH_TRIES live there now, and the code reads them.

**Found (step 3), reported to plat-pack:**
- Every EngineDomain call to the Container may first start it and ask /health up to 300 times, 100 ms
  apart (engine-domain.ts start).
- That's fixed, but it puts a forward at 2 × 304 and /code/archive at 2 × (FORWARD + 1) + 1 = 1219.
  In effect the count grows with the Container's start time.
- Concurrent callers share `this.starting`, so the polls are charged to whichever invocation started
  the Container.
- The engine's declared bound is the truthful 1219 until plat-pack shrinks the poll, for example with
  backoff and a small cap, or a readiness signal. I didn't raise anything to hide it.

## plat-limits2, 2026-12-15: step 2, the serve count (same branch)

**The count is workerd's own, not ours.**
- Miniflare 5's `unsafeObservability` attaches a streaming tail to every Worker. Its collector keeps
  each invocation (an onset with `faas.trigger`) and each call the invocation makes (a spanOpen whose
  parent is the invocation's span) in SQLite. The local explorer (`unsafeLocalExplorer`) answers SQL
  over it at `/cdn-cgi/local/explorer/api/local/observability/query`.
- An experiment showed one span per call, under the invocation that made it: service-binding fetch,
  `durable_object_subrequest`, r2_get/r2_head, kv_get, d1_all, queue_send, cache_match, an outbound
  fetch, and the rate limiter (as a `fetch`).
- A Durable Object's own calls hang under its own invocation span, as Cloudflare counts them.
- DO storage shows as `durable_object_storage_*` spans, which aren't subrequests and are excluded.
- No Worker code changes, and nothing can forget to count: it's the runtime's view.

**What I built:**
- `startWorkers({ count })` turns observability on. serve:system does so with
  `GITHOST_COUNT_SUBREQUESTS=1`.
- tests/system/subrequests.ts `countSubrequests(base)` reads every invocation and matches a fetch to
  its Worker's table by method and path. Exact routes win over a `*` catch-all, so web's git hand-off
  is held to 1, not a page's 16.
- A DO invocation doesn't name its class in the trace, so a path several classes serve takes the
  largest of their bounds.
- An alarm is held to its Domain's budget. A cron, a queue batch, an RPC, or a Worker without a table
  (hooks) is held to its Worker's declared bound.
- A fetch that no route matches is reported as "in no route table", since the table is missing a
  route. It also lists the routes no invocation reached (coverage).
- tests/system/git.test.ts and mcp.test.ts run counted and end with "kept every invocation within its
  route's subrequest bound". The battery can run against a counting serve the same way.

**Not covered yet:**
- Routes that no system test reaches. The unreached list says which.
- Coverage grows as the system suites and the battery grow; sys-battery can run the battery against
  a counting serve.

## plat-limits2, 2026-12-15, later: rebased on project/platform, first real counts

**Rebased onto project/platform's tip.** It now has no-router-4 and -5 and RepoService's export fix.
Three things the tip brought:
- **repo has its first queue() handler** (githost-pack-jobs, plat-pack). Its resources now build
  consumers from src/routes.ts CONSUMERS, as auth's do (batch 10 × 1), and QUEUES no longer marks
  pack-jobs unconsumed.
- **packs/jobs.ts** (the claim its table names) joins CONFIG_SAFE.
- **plat-pack's fix** for the health poll, cherry-picked: 10 tries with doubling waits, about the same
  32 s. A Container call goes from 304 to 14, and the engine's worst route (archive) from 1219 to 59.

**The derived limits** (bound → production `limits.subrequests`): web 16 → 20, api 8 → 10, mcp 12 → 15,
git 6 → 8, auth 12 → 15, repo 12 → 15, hooks 1 → 3, engine 59 → 74.

**The count's first real run** (tests/system/git.test.ts, counted):
- It follows the whole push and clone path: web's entry (1), git (2–3), RepoService and RepoDomain
  (`/git/receive` 4, `/git/refs` 2), EngineDomain (`/receive-pack` 1 with the native stand-in),
  EngineEgress's R2 put (1), and Repo's alarm (2 of 12).
- Every invocation was within its bound.
- **It found one table gap:** the egress key has slashes of its own (`r1/<id>.pack`), so
  `/internal/:space/:key` never matched. The egress table is now one `/internal/*` route per method,
  bound 1, since each request makes one R2 call whatever its path.
- 346 routes weren't reached in the git test, and 360 in the mcp test. Coverage grows as the system
  suites and the battery run counted.

**Not mine, seen on the way:**
- tests/system/mcp.test.ts expects agent `acceptance/w1`, but auth now makes acceptance agents under
  the holder `acceptance-agents`. Its count check passes.
