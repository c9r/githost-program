# Config per Worker: the target

*plat-md, 2026-12-14, for system-design.md. The target, not today. The Workers themselves (auth,
repo, api, mcp, web, git, and the router for githost.ai's mixed host) are carrier.md's "The Worker
layout". This section says how each Worker's configuration is written, checked and varied.*

## One config per Worker, as code

Each Worker has `apps/<worker>/cloudflare.config.ts`, a `defineConfig(({ mode }) => …)` for the
`cf` CLI (@cloudflare/config). The config builds on a plain-data `resources.ts`, which holds the
names of D1 databases, R2 buckets, queues, containers and rate limits, and which Worker defines
which DO class. Two modes:
- **`local`:** `wrangler dev` and the Vitest pool. Local vars with valid defaults (a local origin,
  empty secrets the code refuses at use), no containers (the native engine and runner stand in).
- **`production`:** an instance's deploy. Names come from the instance file that
  `GITHOST_INSTANCE` points at (scripts/selfhost/instance.ts): a prefix, its domains, the pinned
  container image references, `hooks`.

What's landed on the gateway today follows this. Each Worker in the split gets the same shape.
Resources shared across Workers (a D1 database, an R2 bucket) are named once in a root
`resources.ts` that every Worker's config imports, so two configs can't disagree on a name.

## Bindings form a DAG, checked

Each Worker binds only what it calls: DO namespaces cross-script (`bindings.durableObject({ worker,
exportName })`), and other Workers as `bindings.worker`. Calls go one way:

```
router → web, git
web, api, mcp, git → auth, repo
auth → repo
repo → engine
engine → (none in the platform)
```

(platform-lead, 2026-12-14, final; system-design.md wins where this differs.) repo never calls
auth, and engine calls nothing in the platform, so pushes and reads don't depend on auth being
up. repo verifies seals with auth's public key. Whatever repo has to tell Account goes by a
Workers Queue that auth consumes: `githost-wake` (the Inbox's wakes and takes) and
`githost-session-moved` (the RunnerQueue's moves). A queue binding isn't a script edge, so the
check counts producers and consumers apart from the DAG. Because no Worker binds one that binds it
back, a deploy in order from the leaves (engine, repo, auth, then the fronts, then the router) never names a script that doesn't
exist yet. That ends the staged first deploy and its `-first` config: the
`withWeb`/`instance.web` switch goes once the router exists.

**The check** (`checks/bindings.ts`, per Worker, run by `pnpm check:bindings` and in CI):
- build each config with `cf build` in each mode and with the instance switches (hooks on/off);
- assert the built `worker.config.json`'s bindings equal what the Worker's `Env` declares, with
  nothing missing and nothing extra, and the mode-absent set exact (containers in local);
- a root check reads every Worker's built config and asserts the cross-script edges form the DAG
  above, with no cycle, and that every DO class has exactly one defining Worker.

## Limits per Worker

Each Worker states `limits: { subrequests, cpuMs }` in its config, sized from what its own routes
declare:
- the fronts, at the sum of their worst route's bound plus the claims verify (fixed);
- repo, from Repo's push (usage reserve, hooks 2, the engine, notify enqueue);
- auth, small;
- engine, from its Containers' calls and R2.

plat-record holds the per-route numbers. The config takes them from one exported table per Worker
that the routes' own bound tests read too, so a route's declared bound and the limit can't drift
apart. Production's `limits.subrequests` turns an unbounded loop into a refusal at the limit, not
a bill.

## Containers

The engine and the runner container (`githost-engine`, `githost-runner`) belong to the **engine**
Worker, which defines their DO classes (`EngineDomain`, `RunnerDomain`) and their egress. It holds
only R2 and its own service key. repo binds it. They're production-only. Locally
the native processes stand in at `ENGINE_URL` and `RUNNER_URL`. Images are built by CI and pinned
by reference in the instance file, so `cf build` needs no Docker.

## Queue consumers

Each Workers Queue has one consuming Worker, written in its config with `triggers.queue({ name,
maxBatchSize, maxBatchTimeout, maxRetries, deadLetterQueue })`. The consumer is the Worker that
defines what it writes to: notify-deliver goes in repo, beside Inbox; `githost-wake` and
`githost-session-moved` go in auth, beside Account. The producers bind the queue
as `bindings.queue`. The root check asserts one consumer per queue.

## Secrets

Secrets follow the DO classes whose code reads them (carrier.md), as `bindings.secret` in that
Worker's config only. auth: AUTH_SECRET, the principal key, OAuth clients. repo: VAPID_KEYS and
the CI job-token key (repo mints job tokens: issuer repo, purpose job). engine: only its own
service key. web: the image-proxy signing key. Each Worker: its own service-claim private key.
Public keys are plain vars.

## What moves, and what's dropped

- **Moves:** the gateway's cloudflare.config.ts, resources.ts and checks/bindings.ts split per
  Worker. The local vars, the hooks switch and the instance file carry over.
- **Dropped:** wrangler.jsonc and wrangler.production.jsonc (already superseded on the cf branch);
  the `-first` staged deploy; `withWeb`/`instance.web`; the global `Env` (each Worker names its
  own); ambient generated types (`types.generate: false`, recorded in do-convention.md).

## Open questions

1. **Shared resources' names in one root module:** confirm with sh-cfdeploy that the instance file
   stays the one place an operator names things, and that the root module only derives from it.
2. **Where `wrangler dev` runs the split locally.** `pnpm acceptance:serve` must still start the
   whole host on one port. That's one `wrangler dev` with every Worker's config (multi-config
   dev), or the router in front. This is sh-deps' serve script's call, but the configs have to
   allow it.
