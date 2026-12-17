# Config per Worker: the target

*plat-md, 2026-12-14, for system-design.md. The target, not today. The Workers themselves (auth,
repo, api, mcp, web, git, and the router for githost.ai's mixed host) are carrier.md's "The Worker
layout". This section says how each Worker's configuration is written, checked and varied.*

## One config per Worker, as data (landed as proposal/plat-md/split-1)

- **`config/workers.ts`** is the one hand-written list: each Worker's role, package, the Durable
  Object classes it defines, and its edges, meaning which Workers it binds and which of their
  classes it calls directly. An edge may be local-only. It also holds `QUEUES`: each queue's one
  consumer and the Workers allowed to send to it, since a queue binding is the authority for its
  messages (design/secrets.md).
- **`apps/<role>/resources.ts`** declares what that Worker owns: D1, R2, KV, the queues it
  consumes and sends to, Containers, rate limiters, secret names and local vars. A resource
  another Worker binds is named there by its owner (`uses: { owner, kind, binding }`), so every
  name lives once.
- **`config/worker-config.ts`** turns those into a cf config. Every
  `apps/<role>/cloudflare.config.ts` is three lines. Modes are `local` (serve and tests, with
  native engine and runner) and `production`, where an instance file (`GITHOST_INSTANCE`)
  supplies `workers[role] = { name, resources, vars, host }`.

```
router → web, git                (+ api, mcp locally: one host and port for serve)
web → auth, repo
api, mcp → auth, repo, web       (web: the page cache's purge)
git → repo
auth → repo
repo → hooks, engine
hooks, engine → (none)
```

(platform-lead, 2026-12-14; system-design.md wins where this differs.) repo never calls auth:
what repo tells Account goes by queue (`githost-wake`, `githost-session-moved`). A deploy from
the leaves never names a missing Worker, so the staged first deploy and `withWeb` go.

**The check** (`pnpm check:workers`, config/check.ts) builds every Worker in three cases (local,
an instance, an instance with hooks off) and asserts:
- each Worker binds exactly its edges and classes, and exports exactly what it defines;
- the call graph has no cycle;
- each class has one definer;
- each queue has one consumer and only `QUEUES`' producers;
- HookLoader is bound exactly when hooks are on.

web stays on its Astro config until its port, listed as pending. Per-Worker parity against each
Worker's own `Env` comes with each port.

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

## Status (plat-md, 2026-12-14, late)

Merged into githost project/platform:
- split-2 (54469302): the Workers as data, a config per Worker, `pnpm check:workers`;
- router-1 (215d5dc4): the router, with the credential shed split from the anonymous one;
- hooks-1 (198606c4): the hooks leaf and its three JSON routes, with no claims (agreed);
- auth-routes-1 (39a7cb40), carrying system-1: scripts/system.ts and config/keys.ts (serve starts
  every Worker, each holding exactly what it declares), auth's apex routes from its
  PUBLIC_PATTERNS, limiter namespaces from the instance, local origin http://localhost:7800,
  www → apex in the router;
- limits-1 (6536d8dc): sign-in's secrets as a `choice` of pairs built from auth's
  PROVIDER_SECRETS (at least one complete, none half set; `secretProblems()` in
  config/resources.ts is what selfhost calls), and `limits.subrequests` per Worker: router 2,
  hooks 1, auth from its route table. The rest are on the platform default, listed in
  config/workers.ts.

Decided on the way:
- A credential is shed once, by the public Worker it arrives at. Unverified credentials are also
  charged to the IP by the fronts, because a fresh random credential is never shed by key
  (platform-lead).
- An override from serve may set only a name the Worker declares.
- web stays pending until plat-web moves apps/web onto workerConfig. PENDING (config/workers.ts)
  may only shrink.

Still to do:
- serve.ts calls system.ts at the cutover (plat-pack's part);
- as each port's route table lands, derive that Worker's `limits.subrequests` from its maximum
  bound and drop it from the default list (platform-lead: every port owner);
- per-Worker parity against each port's own Env.

## What config may import (plat-md, 2026-12-15)

config/ and each apps/<role>/resources.ts are loaded by Node (check:workers, selfhost, serve) and
type-checked by every app's tsc, so everything they value-import must be plain data. From an app,
that's its resources.ts, its route table (src/routes.ts), and modules listed in
config/config-reach.ts's CONFIG_SAFE (auth's signin/providers.ts). Any other app module is reached
by `import type` only. @githost/lib may be reached, and nothing reached imports a `cloudflare:`
module. check:workers walks the value imports and names any module past the rule. It came from
api's routes.ts reaching acceptance.ts (Workers' timingSafeEqual) through LOG_PAGES, which turned
web's typecheck red.
