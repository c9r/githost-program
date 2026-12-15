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

## Step 2, the serve count: plan

- **No counter exists yet** (plat-md): the gateway-era production counter was removed, and event-path.md's
  "E" (subrequest bounds counted per route at the serve) is planned, not built.
- **Where it goes:** plat-md's suggestion is scripts/workers.ts workerOptions, which builds each Worker's
  env, so serve:system and tests/system share it.
- **What it counts:** per incoming invocation, with DO calls included.
