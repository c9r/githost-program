# deps: githost's dependencies at their latest compatible versions

sh-deps, 2026-12-14. Goal from selfhost-lead: the owner asked for Astro 7.5, @astrojs/cloudflare 15, and every dependency at its latest compatible version.

## Where it stands

- 2026-12-14 (sh-deps), fixed forward: main's `pnpm typecheck` broke in `tsc -p apps/web/test` once restore.test imported api.ts's types. That program also holds miniflare (through ui.test and scripts/workers.ts). There were two causes: miniflare's own copy of @cloudflare/workers-types, now one copy through a pnpm `overrides` entry, and the node-test stub of cloudflare:workers lacking `env`. Fixed in 0487295c9, which also oxfmt'd seven files.
- **2026-12-14, landed (sh-deps): the cf move is on githost main at 69f2fa301.** It brings Astro 7.5.1 with @astrojs/cloudflare 15 and Vite plugin 2, `cf` builds from cloudflare.config.ts, serve on one Miniflare listening on $PORT with no front, selfhost on cf, the suites, tests/serve, and the gateway config and parity check. Before landing: tsc, lint and fmt passed; acceptance:serve was ready in 34 s; the battery passed (48 steps, 497 s, large skipped as the gate runs it). unit and api/1 passed on c79c5f826. The full gate on the landed SHA runs after the landing, per the owner's rule to land on the checks that catch a real break and fix forward. The merge with main moved @resvg/resvg-js into the catalog and kept main's `brand` script.
- 2026-12-14 19:25 (sh-deps), before a platform restart: the tip is `proposal/sh-deps/cf` c79c5f826 (main 12da9b7e1 merged in, sh-suites' egress fix and PUBLIC_ORIGIN fix on top). A full gate with GATE_JOBS=1 passed cargo, tsc, lint, unit (478 s) and api/1 (408 s), and was stopped during api/2 for the restart. Next: merge current main (with design-system's ui fix 2f295032f), then the full gate again with tests/serve, and ui green. Then report to selfhost-lead suite by suite for the landing.
- 2026-12-14, later (sh-deps): `proposal/sh-deps/cf` is at 9f55ab92a, on main 5d24763e5. It carries the bumps, the cf move, serve on one Miniflare with no front, plat-md's gateway config and parity check, and sh-cfdeploy's selfhost on cf (selfhost gate 452 s; selfhost-lead approved it). typecheck, lint and fmt pass. Still to come: sh-suites' suites, then plat-pack's tests/serve. Then the full gate, and it lands whole. The split into eight Workers comes after this landing.
- 2026-12-14, 15:30 (sh-deps): `proposal/sh-deps/cf` is on main (4e60aa07a). It carries the catalog and bumps commits, then the cf move: web on adapter 15 with `cloudflare.config.ts`; serve on one Miniflare (`scripts/workers.ts`), still behind front.ts; the wrangler patch and `wrangler-nowatch` gone. plat-md's gateway config sits on top. Not yet served end to end. playwright-core 1.66 reached main on its own (runner-ui, c76abb075), so my pin branch is dropped. Unit on 1.66: web passes. principals-scale's 2 s wall-clock bound flakes under load (plat-fetch is making it count work instead). The web build takes no `--mode`, because Vite refuses "local". Its stamp sits in the output dir, which every build empties.
- Branch `proposal/sh-deps/1` on githost is lead's deps-catalog commit, rebased on main, plus one commit with the bumps:
  - astro ~7.5.1
  - @astrojs/react ^7.1.10
  - jsdom ^31.3.0
  - playwright-core ^1.66.0
  - pixelmatch ^8.0.0
  - `cargo update` within semver: autocfg, cookie, httpdate, indexmap, tar.
- @astrojs/cloudflare stays on 14.4.10 in this piece only, so the plain bumps don't wait. Its peer range, astro ^7.4.0, includes 7.5. The owner decided the whole move to adapter 15 and `cf`, gateway included, at full pace. See [issues/cf-move.md](../issues/cf-move.md).
- @types/node stays on 24.x, the oldest Node in `engines`. @astrojs/check's TypeScript stays on 6 in a named catalog, because @astrojs/check 0.9.12's peer is ^5 || ^6.

## Newer Rust majors (not bumped)

Within semver everything is current, gix 0.91 and gix-pack 0.78 included. These have newer majors:
- sha2 0.10 → 0.11: engine, runner, and the build script crates/source-hash.rs.
- hmac 0.12 → 0.13: engine/src/markdown.rs.
- sha1 0.10 → 0.11: crates/wire.

All three move to digest 0.11. Type aliases become newtypes, output is hybrid-array, and the edition is 2024. hmac 0.13 needs sha2 0.11. platform-lead routed them to plat-d1, which takes them after its guard lands. The call sites went to plat-d1 by message on 2026-12-14.

## Adapter 15 and @cloudflare/vite-plugin 2: what the docs say (read 2026-12-14)

- vite-plugin 2 and adapter 15 shipped stable together after a long beta. The "v2-beta" left in the docs URL is a leftover. Adapter 15 needs astro ^7.5.0 and vite-plugin ^2.0.3.
- v2 "reads configuration from `cloudflare.config.ts`. It does not load Wrangler configuration files." "Wrangler cannot deploy applications built with Vite plugin v2." Adapter 15 fails the build if a wrangler.json(c)/toml exists without a cloudflare.config.ts. Its `configPath` option is gone.
- The `cf` CLI (`cf dev`, `cf build`, `cf deploy [--dry-run] [--secrets-file] [--mode]`) replaces wrangler for those projects. Wrangler ignores cloudflare.config.ts.
- How githost's resources are written in cloudflare.config.ts:
  - Durable Objects: `exports: { X: exports.durableObject({ storage: "sqlite" }) }`. This replaces the ordered migration history, and renames and deletions become tombstones.
  - Workflows: `exports.workflow`.
  - Containers: `defineContainer`, attached by `exports.durableObject({ container })`.
  - Secrets: `bindings.secret()`, with values from `--secrets-file` or `.dev.vars`.
  - Environments: a function of `ctx.mode`.
- `cf migrate` doesn't convert `migrations`, Workflows or Containers, and doesn't read secrets. githost uses all of them.
- No page we read covers vitest-plugin and cloudflare.config.ts, or programmatic dev. Pages: developers.cloudflare.com/workers/vite-plugin/v2-beta/, /cf/wrangler/migrate/, /cf/projects/cloudflare-config, and docs.astro.build's Cloudflare integration guide.

Why the adapter didn't move with the bumps: serve.ts runs the gateway and web's generated `dist/server/wrangler.json` in one `wrangler dev`, and `pnpm selfhost` deploys both with wrangler. Adapter 15 output can't go through either one, so the change touches serve, selfhost, its tests, docs and the dogfood.

## Durable Objects under declarative exports, and local state under `cf` (plat-md, 2026-12-14)

For the gateway's part of cloudflare.config.ts. Read in Cloudflare's docs, and in workers-sdk's source
where the docs say nothing.

**Removing a class.** Dropping a class from `exports` deletes nothing. Deploy reconciles `exports`
against the namespaces already provisioned and reports each mismatch as a structured per-class error:
- `orphaned_provisioned_namespace`: a namespace exists for a class that is neither in code nor
  declared. The suggestion is to "add a `deleted` tombstone to remove the namespace".
- `provisioned_class_missing_from_config`: the class is still in code with no `exports` entry.

Deletion is explicit, `X: exports.durableObject({ state: "deleted" })`. It is permanent ("not a soft
delete", "no Trash"). It's refused while the class is still in the Worker's code, and refused
(`tombstone_delete_blocked_by_external_bindings`) while another Worker in the account binds the
namespace. When a tombstone is no longer needed, deploy lists it in `removable_entries`, and it's
then deleted from `exports`. The docs say a failed deploy "shows a structured error per class". They
don't say outright that a mismatch fails the deploy, but the error cases imply it.

**Renaming a class.** `Old: exports.durableObject({ state: "renamed", renamedTo: "New" })` keeps the
data, like `renamed_classes`. Zero downtime takes three deploys: alias the new class under the old name
and deploy; add the tombstone and the new entry and deploy; drop the alias and deploy. Moving a class
between Workers uses `expecting-transfer` / `transferred`, over four deploys. Storage type can't change
once a namespace exists. A Worker uses `exports` or `migrations`, never both. `cf migrate` doesn't
convert `migrations`; the entries are written by hand.

**For githost.** Nothing is deployed (lead), so the config declares the classes that exist now, each
`exports.durableObject({ storage: "sqlite" })`, and nothing for Search or other deleted classes. The
rebuild's cutovers retire old classes (Tenant, the Registry's leftovers) beside the new Domains: a fresh
Domain is a new class, not a rename, because its tables are new. So each cutover's deletion step is
- remove the old class from the code;
- add `Old: exports.durableObject({ state: "deleted" })` and deploy, which deletes its data for good;
- drop the tombstone once deploy lists it as removable.
On a deployed instance, nothing may still bind the old namespace at that point. selfhost's prune should
check `removable_entries` before dropping the tombstone.

**Local state, and whether `cf dev` breaks the upgrade suite and the dogfood.**
- **The default root moves.** The new tooling keeps local state in `.cloudflare/state/v3` beside the
  nearest cloudflare.config.ts, not `.wrangler/state/v3`. The Vite plugin 2's `getPersistenceRoot()`
  (`packages/vite-plugin-cloudflare/src/miniflare-options.ts`) defaults to `.cloudflare/state` and
  appends `v3`. `persistState: { path }` gives `<path>/v3`, which is what `--persist-to <path>` gives
  wrangler today.
- **The layout under that root is Miniflare's**, the same code wrangler uses:
  - `getPersistPath` puts each plugin in its own folder (`do` for Durable Objects);
  - a class's folder key is still `<worker>-<Class>` (`getDurableObjectUniqueKey`), with an object's
    SQLite by its hex id inside.
- **So it's compatible if serve sets `persistState.path`** to the directory it passes as
  `--persist-to` today. The upgrade suite's saved baselines and the dogfood's state directory then
  carry over with no crossing or backup and restore. One thing is unverified: Miniflare's DO plugin
  reads `isolatedResourcePersistencePath` while the plugin sets `resourcePersistencePath`, and I didn't
  trace how one comes from the other. One `cf dev` run, listing `<path>/v3`, settles it before the
  switch. If it differs, the upgrade suite needs a crossing like the storage epoch.
- No doc gives `cf dev` a persistence flag of its own (`--persist-to` is documented only for
  `cf … --local` resource commands). Under Vite it's the plugin option.

Pages: developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/,
/cf/projects/cloudflare-config/, /changelog/post/2026-06-30-declarative-do-class-exports/,
/cf/wrangler/migrate/, /cf/projects/ ("Local resource data"), /workers/local-development/local-data/
(older: it still says `.wrangler/state`). Source: cloudflare/workers-sdk main,
`packages/vite-plugin-cloudflare/src/{miniflare-options,plugin-config}.ts`,
`packages/miniflare/src/plugins/{shared/index,do/index,do/namespaces}.ts`.

## Spike: what the tools actually do (sh-deps, 2026-12-14, in a scratch workspace)

Versions: cf 1.1.0, @cloudflare/vite-plugin 2.0.3, @cloudflare/config 1.1.1, miniflare 5.20261208.1, astro 7.5.1, @astrojs/cloudflare 15.0.0, vitest-plugin 1.11.3.

- **Web builds under adapter 15 in the sandbox.** `astro build` with `prerenderEnvironment: "node"` prerenders and writes Build Output to `.cloudflare/output/v1/workers/default/` (`worker.config.json`, `bundle/`, `assets/`). It doesn't write a wrangler.json. The adapter enables a `SESSION` KV binding on its own, and githost's `session: false` should turn that off (still to check).
- **One Worker per cloudflare.config.ts.** `CloudflareConfig` has `worker` and `containers` only. So the gateway and web stay two projects. web binds the gateway with `bindings.worker({ worker: "githost-gateway", exportName: "UiApi" })`.
- **cf picks a bundler per project.** It uses Vite if `@cloudflare/vite-plugin` is declared, and otherwise "Wrangler" (cf delegates to wrangler ≥ 4.163). The gateway can keep wrangler's esbuild bundling.
- **`cf migrate` 1.1.0 does more than the docs say.** It turned `migrations` into `exports` (deleted classes became `state: "deleted"`). It moved wrangler-only tooling (`rules`: CompiledWasm, Text) to `wrangler.config.ts` (`defineWranglerConfig` from `wrangler/experimental-config`). It converted queues (as `triggers.queue` and `bindings.queue`), D1, R2, ratelimits, worker_loaders and vars. `cf build` then bundled the .wasm and .sql modules. Lead said not to port the tag history, so the gateway's exports list only the live classes either way.
- **vitest-plugin 1.11.3 already reads cloudflare.config.ts.** Its pool options take `config: boolean | string`, and its resolver records `newConfig: true` for a cloudflare.config.ts. `wrangler.configPath` remains for the old shape.
- **`cf dev` on the gateway crashed with EMFILE** in the dev-registry watcher. That was this machine's watch handles, used up by everyone's dev servers, not a fault in cf (lead, 2026-12-14). On a normal machine its single watcher is fine.
- **Miniflare 5 takes the new config shape natively.** `new Miniflare({ workers: [{ config: <WorkerConfig>, dev: {...}, legacy?: {...} }] })`, and the instance options include `enableDevRegistry` (default true), `resourcePersistencePath` and `isolatedResourcePersistencePath`. cf's own local runtime builds Miniflare this way. The Vite plugin's preview builds its options from Build Output (`getPreviewMiniflareOptions`), then serves through Vite's Node server with `dispatchFetch`. That's a Node hop, like wrangler's ProxyWorker.

### Where this points for serve (proposal, not built yet)

serve runs prebuilt output and has no use for a watcher, a reload, a dev registry or an inspector. Each of those is a wrangler-dev feature githost patches out today. The direct route is for serve to start **one Miniflare** with both Workers' Build Output (gateway and web), `enableDevRegistry: false`, and the state directory as `resourcePersistencePath`, then put its own front in front of it as it does now. Nothing would be left to patch, because there's no ProxyWorker, inspector or watcher. cf stays the build and deploy tool, and `cf dev` stays available to anyone developing interactively. **Why this departs from Cloudflare's recommended dev path** (`cf dev`, or the Vite dev server), as the owner asked us to record:
1. (Withdrawn: EMFILE was this machine's exhausted watch handles, not a reason against `cf dev`. Our Miniflare turns the dev registry off only because serve doesn't need it.)
2. `pnpm acceptance:serve` serves one prebuilt build with no network after install (the charter). It must never reload, and it must not hop through a Node proxy or the inspector, which plat-pack measured as the port leak. A dev server is built to watch, reload and proxy.
3. The Miniflare embedding is the layer cf's own local runtime and the Vite plugin's preview build on. Cloudflare documents it as a public API, though not the default path:
   - developers.cloudflare.com/workers/testing/miniflare/ says "This documentation describes the Miniflare API, which is only relevant for advanced use cases. Most users should use Wrangler."
   - The Miniflare v5 changelog (2026-09-08, /changelog/post/2026-09-08-miniflare-v5/) says "Most projects should use those tools instead of depending on Miniflare directly". It also says v5's "new configuration shape … aligns Miniflare with `cloudflare.config.ts`", and that it "Removed Miniflare's built-in module discovery; higher-level tools … should be providing the module graph". So serve has to hand Miniflare the module list from the Build Output (`worker.config.json`'s manifest, plus `bundle/`). It also says v5 "Replaced per-resource persistence options with shared persistence root options".
   - So we're on a documented API for an advanced case, and the reasons above are that case.
4. **Cloudflare's tool for serving built output, `vite preview` (there's no `cf preview`), fails for serve.** Lead asked for it to be tried first (2026-12-14). Setup: the spike, with web on adapter 15 and the gateway as an `auxiliaryWorkers` entry in the same Vite build, persistState pointed at a wrangler-era state directory, run through Astro's `preview()` API. (The `astro preview` CLI backgrounds itself when it has no TTY, outside serve's process group.) It failed on:
   - (EMFILE at start: withdrawn as a reason. It was this machine's watch handles, as above.)
   - **A Node hop on every request, by design.** The plugin's preview (`configurePreviewServer`) serves through Vite's Node HTTP server and `miniflare.dispatchFetch`. That's the same kind of hop as wrangler's ProxyWorker.
   - **Network at start.** `getaddrinfo ENOTFOUND workers.cloudflare.com`: the `request.cf` fetch, which acceptance's no-network rule forbids.
   - Persistence would have worked: `persistState: { path }` exists. The loopback count couldn't be measured because it never served.
   So the reasons that stand against `vite preview` for serve are the Node hop into `dispatchFetch` (the kind of hop the owner is removing along with the front) and the network fetch at start (acceptance's no-network rule). Miniflare stays the departure for those two.
Interactive development keeps `cf dev`.

To check next: the worker options for a Build Output bundle (cf's `local-runtime` and the plugin's `getPreviewMiniflareOptions` show how), the Containers stand-in (serve's ENGINE_URL var), and plat-md's state-path question (wrangler-era state served by this Miniflare).

## Vite plugin 2 and the dev registry: not filed, the owner's decision, 2026-12-14: ours to fix

**Withdrawn** (lead, 2026-12-14): the EMFILE came from this machine's watch handles, used up by everyone's dev servers, not from the Vite plugin. On a normal machine the plugin's one watcher is fine. Kept below for the record.

For lead to take to the owner. Filing upstream is the owner's call. sh-deps, 2026-12-14.

**Versions:**
- @cloudflare/vite-plugin 2.0.3
- miniflare 5.20261208.1
- vite 8.4.2
- astro 7.5.1 with @astrojs/cloudflare 15.0.0
- Node 26.15.0, macOS

**What happens:** `vite preview` crashes at start with the error below. `vite dev` likely does too, since it builds the same Miniflare options, but we didn't run it.

```
Error: EMFILE: too many open files, watch
    at FSWatcher._handleError (miniflare/dist/src/index.js …)   ← Miniflare's bundled chokidar
```

The plugin creates its Miniflare instance without `enableDevRegistry`. Miniflare's option defaults to `true` (`enableDevRegistry: …boolean().default(true)`), which makes Miniflare watch the dev-registry folder. On a machine whose watch handles are exhausted (many dev servers, as on an agent host), the watch fails and the process exits. The plugin's options (`persistState`, `inspectorPort`, `auxiliaryWorkers`, `remoteBindings`, `experimental`…) offer no way to turn it off. Miniflare itself does: `enableDevRegistry: false`. `cf dev` crashes the same way, and wrangler has no switch either (workers-sdk issue 10481 is about wrangler's other watchers).

**Minimal reproduction:**
- A Vite project with `@cloudflare/vite-plugin` 2.0.3 and a one-line Worker (`export default { fetch: () => new Response("ok") }`) plus `cloudflare.config.ts`.
- Run `vite build`, then `vite preview`.
- Run it with the process's watch handles exhausted. On macOS, start enough other dev servers, or lower `kern.maxfilesperproc` for the shell. The crash is in Miniflare's watcher, not in Vite's.

**What we'd ask for:** a plugin option such as `devRegistry: false`, passed through as Miniflare's `enableDevRegistry: false`. At least `vite preview` should be able to run with it off, since it serves one prebuilt build and rarely needs to find Workers in other processes.

**Why it matters to githost:** it's one of the three reasons serve embeds Miniflare instead of using `vite preview` (above). The other two are the Node hop and the `request.cf` fetch. The Node hop is by design, so fixing this alone wouldn't make preview suitable for serve. It would make `cf dev` usable on agents' machines.

## createTestHarness (wrangler 4.173.1) checked for serve: it doesn't fit, raw Miniflare stays (sh-deps, 2026-12-14)

The architect and the lead asked whether wrangler's `createTestHarness()` (cloudflare-docs, /workers/testing/test-harness/) could replace raw Miniflare for `acceptance:serve`. I read its types (`wrangler-dist/cli.d.ts`, `TestHarnessOptions` and `WorkerInput`) and its implementation (`createTestHarness` in `wrangler-dist/cli.js`). Its options are `root` plus `workers: [{ configPath, env, prebuiltWorkerDir, vars, secrets, bindingOverrides }]`. Everything else is fixed inside it, in the `dev` block it passes to `DevEnv`:

| Need | Harness | Result |
|---|---|---|
| listen() on a fixed port | `server: { hostname: "127.0.0.1", port: 0 }`, hard-coded; `listen()` takes no arguments | **fails** |
| a persistence path for the state dir | `persist: false`, hard-coded | **fails** |
| no inspector or proxy hop | `inspector: false` passes. But the primary Worker sits behind DevEnv's ProxyController (the extra hop the wrangler patch exists to quiet), and outbound `fetch` goes through Node (`outboundService` calls `globalThis.fetch`) | **fails** |
| input our build produces | `configPath` must be a Wrangler config. `prebuiltWorkerDir` takes `wrangler deploy --dry-run --outdir` output. Neither accepts `cloudflare.config.ts` or the Build Output v1 that `cf build` and Vite plugin 2 write | **fails** |
| no network at start | `auth` only resolves an account for remote bindings, which we don't have, so likely passes | passes (not run) |
| Containers stand-in | `containerBuildId` is set, so a `containers` entry would mean an image build. The stand-in would have to be a service-binding override | doubtful |
| stops cleanly with its process group | `close()` tears down every DevEnv in-process | passes |

So four of the six points fail, and two of them fail in code with no option to change: the port and the persistence. Raw Miniflare (`scripts/workers.ts`) stays the documented departure for serve. The reasons: the harness is built for tests (random port, throwaway state) and reads only Wrangler configs, and serve needs a fixed `$PORT`, the state dir and our Build Output.

For the suites, the harness's test-shaped defaults would fit, but its input doesn't: after the move there is no Wrangler config for it to read. `@cloudflare/vitest-pool-workers` 1.11.3 reads `cloudflare.config.ts` directly (`cloudflareTest({ config: true })`), so that is the suites' path, not the harness.

## First serve on one Miniflare, and the dev registry under v2 (sh-deps, 2026-12-14, after the restart)

`pnpm acceptance:serve` on `proposal/sh-deps/cf` (95dcf3978) runs the gateway's `cf build --mode local` output and web's `astro build` output in one Miniflare in serve's process. It's still behind front.ts; plat-pack is removing that. It was ready in 14.6 s and 16.8 s, and in 69 s when web had to rebuild. /healthz, /signin, /docs and /sw.js all answered 200, and nothing logged an error.

Sockets across all of serve's processes, sampled every 2 s. In the sandbox lsof sees only the processes the sampling command started, so this is exactly serve's tree:
- Idle: 12 TCP, 6 of them listening, and 26–29 unix. By process: serve's node with front 15, workerd 11, engine 3, runner 3.
- With 20 concurrent page requests per tick: 88 TCP (node 53, workerd 49). That's front.ts's keep-alive pool plus the inbound connections, and it was still there 10 s after the load.
- On SIGTERM, serve's whole tree was gone.

Does Vite plugin 2 still start the dev registry's watcher in the prerender? **Yes.** In adapter 15, `dist/prerenderer.js` runs Vite `preview()` on localhost:0. That goes to the plugin's `getPreviewMiniflareOptions`, which sets `unsafeDevRegistryPath: getDefaultDevRegistryPath()` unconditionally. One build with `prerenderEnvironment` at its default failed in "prerendering static routes" with `EMFILE … watch` (FSWatcher), after the harmless `Request.cf` ENOTFOUND. Architect traced that EMFILE to the sandbox denying FSEvents, not to a shortage of handles. ::1 now works. So `prerenderEnvironment: "node"` stays, and workarounds #16 ("turn the watcher off") is dropped: no config reaches it.

## The front removed; generated types; the cap (sh-deps, 2026-12-14)

- **No front.** On lead's order, serve runs workerd on `$PORT` directly, and scripts/front.ts is gone. The body cap was already the gateway's under STRICT=1: index.ts refuses a declared length, and git.ts's `capped()` counts a chunked push. Without the front, chunked pushes now reach that count locally too. `apps/gateway/test/body-cap.test.ts` checks that a body over the cap is refused unread under STRICT=1, and isn't refused for its size without it. The cap stays STRICT-only for now, because the battery's single large push is over 100 MB. plat-pack's battery change makes it unconditional (a comment in limits.ts says so).
- **gh's local hosts.** workerd takes absolute-form requests with the URL whole: a raw `GET http://api.github.localhost/graphql` reached a Worker as that URL. So the front's rewrite became `scripts/gh-local.ts`, a Worker of serve's own, never deployed. Miniflare routes only `github.localhost/*` and `api.github.localhost/*` to it (`triggers: [{ type: "fetch", pattern }]`), and every other request goes straight to the gateway. serve turns the .ts into the module with `node:module`'s `stripTypeScriptTypes`. workerd answers CONNECT with a 500. Other absolute-form hosts reach the gateway, which forwards nothing.
- **Generated types stay out.** `astro build` and `astro sync` write `apps/web/.cloudflare/types/index.d.ts`, which holds ambient `Cloudflare.Env`, `Env` and the runtime types. Nothing includes it: `.astro/types.d.ts` doesn't reference it, and web's tsconfig now excludes `.cloudflare` explicitly (TypeScript's `**/*` already skips dot directories). The gateway's `wrangler.config.ts` sets `types: { generate: false }` (plat-md), and its tsconfig includes only `src`.

## limits.subrequests in the new config

Its form is `worker.limits: { subrequests, cpuMs }`, with camelCase keys (/cf/projects/cloudflare-config/, /cf/wrangler/reference/ "limits → worker.limits"). It's enforced only when deployed. plat-record adds it to both Workers after its seal, and has been told the form.

## Gate on the bumps (proposal/sh-deps/1, Astro 7.5.1 on adapter 14)

- Passed: tsc, lint, fmt, paths, cargo.
- unit failed. apps/web's browser tests reported axe `target-size` on the `.sections` nav links at 390 px (light) and timeouts in other checks. I ran `pnpm install` in the same checkout during the run, which swapped playwright-core under it, so the run is suspect. To rerun alone, and to compare with main if it repeats.

## The suites after the move (sh-suites, 2026-12-14)

Per-suite placement and reasons: [suites.md](suites.md). Two decisions recorded here, because they depart from what was first suggested:

- **State resets per suite, not per test.** Each suite's serve starts on a fresh state directory and removes it on exit. Checks inside a suite share it and isolate by unique names, as they do today. Lead first suggested a reset between tests. Miniflare has no reset built in: `mf.setOptions()` with a new persistence path restarts workerd (1–2 s), and serve's engine is a native process with its own data dir, so it would need a restart too. Across hundreds of checks that costs more than the isolation is worth. A check that needs an empty or differently configured host already starts its own serve (api's limits, plans, engine-size, forks-gc, repack-cap), and without wrangler that's cheap. The pool suites keep vitest-plugin's isolation per test file. Lead agreed, 2026-12-14.
- **The one remaining `wrangler dev`: the upgrade suite's baseline.** tests/upgrade serves a frozen release (v0.2.0, `tests/upgrade/baseline.json`) with that release's own serve.ts, which runs `wrangler dev`. It needs no slot after the move. It ends when the baseline is re-pinned to a release built on `cf`. Until then this suite is also what checks that wrangler-era state reads under the Miniflare serve (plat-md's state-path question, above).

## `pnpm selfhost` on `cf` (sh-cfdeploy, 2026-12-14)

Branch `proposal/sh-cfdeploy/1` in githost, on `proposal/sh-deps/cf`. `pnpm selfhost` provisions with `cf`'s account commands (generated from the API; each prints the API's `result` as JSON on stdout), builds the web UI with `cf build --mode production` for the instance, and deploys both Workers with `cf deploy --mode production`. Both Workers' `cloudflare.config.ts` read one instance file (`GITHOST_INSTANCE` → `.cloudflare/selfhost/instance.json`, scripts/selfhost/instance.ts): resolved names, D1 ids, digest-pinned images, vars, declared secrets.

**The dry run** runs the real `cf` against a loopback stand-in of Cloudflare's API (scripts/selfhost/dry-api.ts): `CLOUDFLARE_API_BASE_URL` redirects every API call (checked). Each pretend D1 is a real `node:sqlite` file, so `cf d1 query` runs real SQL. A deploy is `cf deploy --dry-run` (builds and checks, sends nothing), and the stand-in then records what a deploy leaves: the Worker's secrets, the custom domain's DNS record, and a refusal of declared secrets as Cloudflare refuses them. The suite's quick runs (`GITHOST_SELFHOST_DEPLOY_CHECK=skip`) record deploys without building; its first two runs build and check in full.

**Secrets, from cf 1.1.0's deploy code** (dist, the secrets-file module), which the lead accepted:
- The upload uses `keepSecrets: true` → `keep_bindings: ["secret_text", "secret_key"]`, so a deploy keeps every existing secret it isn't given.
- A declared `bindings.secret()` that's missing from `--secrets-file` is sent as `{type: "inherit"}`.
- Failure 1: a declared secret on a Worker that doesn't exist yet → "The following required secrets have not been set … This Worker does not exist yet". So the first deploy declares exactly what it gives.
- Failure 2: inheriting a secret the Worker lacks → API 10057, the same message. So a rerun declares only what the Worker has plus what the run puts, and a secret the Worker lost is given again from the secrets folder.
- The stand-in refuses both, and tests/selfhost checks both, plus that a newly declared secret goes with its deploy.

**Kinks, workarounds, and the upstream change that would fix each:**
- No D1 export in cf. The prune hint keeps `pnpm exec wrangler d1 export` (wrangler stays in apps/gateway as cf's bundler). Fix: a `cf d1 export`.
- No interactive single-secret put. cf 1.1.0 has `cf workers secrets update`, but it takes the value as an argument, and the docs say cf can't set a single secret. The docs keep `pnpm exec wrangler secret put <NAME> --name <worker>`, which prompts without echoing. Fix: a prompt (or stdin) on `cf workers secrets update`.
- A `{dockerfile}` container image needs Docker even under `cf deploy --dry-run`. selfhost always deploys `{reference}` images (copied, digest-pinned), so its dry run needs no Docker. A production build of the gateway without an instance can't be checked here. Fix: skip image builds under `--dry-run`.
- Custom domains: in non-TTY, `cf deploy` sends `override_existing_dns_record: true`, replacing an existing record without asking. preflight.ts's refusal of a first deploy over an existing record stays needed. Fix: a flag to refuse instead.
- Each `cf` invocation costs about 1 s, mostly its own start. selfhost prefetches its reads in parallel, valid until its first write: a quick rerun went from about 37 s to about 15 s, and the selfhost suite from 21.5 minutes to 7.5 (452 s through the gate, 25 checks passing, on proposal/sh-cfdeploy/1 7db291f4d). Fix: a faster start, or a batch mode.
- No rollback or tail in cf's project commands (`cf workers deployments create` and `cf observability tail` exist at the API level). The docs keep `pnpm exec wrangler rollback` and `wrangler tail` for hand use.

**A plain `cf auth login` is enough** (the owner's correction: no scoped token, no account id in the environment). `cf auth whoami --json` lists accounts from `/accounts` and `/memberships`. cf's default OAuth grant (dist, the login module's scope list) includes account:read, user:read, containers:write, d1:write, queues:write, workers_scripts:write, workers_routes:write, zone:read, dns_records:edit, and workers-r2.read/write, which covers every command selfhost runs. Unverified until a real login: R2 lifecycle under the workers-r2 scopes.

**D1 migrations:** none are applied by selfhost. The writer DOs apply them (apps/gateway/src/d1migrate.ts). When plat-fetch's landing 2 brings deploy-time `cf d1 migrations apply <uuid> --dir` (wire-compatible with wrangler's `d1_migrations` table; it takes the UUID), it goes before the deploy, with epoch.ts's refusal.

**Optional settings** whose only home was wrangler.production.jsonc (PLANS, CI_MAX_INFLIGHT_DISPATCHES, ENGINE_IDLE_MS, …) are now `vars` in githost.config.jsonc. selfhost refuses secrets, its own vars, and test-only ones. docs/selfhost/deploy.md lists each with its default.

**Still open:** HookLoader under `hooks` (plat-md: on by default, `"hooks": false` turns it off; Instance.hooks arrives on plat-md's branch); web-first deploy order and dropping withWeb with plat-md's item 9; plat-d1's INTERNAL_SECRET rotation and CI_SECRETS_KEYS; deleting the gateway's wrangler jsonc files after sh-suites.

## Secrets layout, the audit's items, and the nine-Worker selfhost (sh-cfdeploy, 2026-12-14)

**Landed on githost main, c557441ef:** sign-in credentials are secrets, from the secrets folder `~/.config/githost/secrets/` (one env file per Worker, outside every checkout).
- Pairs from `githost-auth.prod.env` (GITHUB_/GOOGLE_/OIDC_CLIENT_ID and _SECRET) become the gateway's `AUTH_*` secrets every run. A provider is on when both keys are there; half a pair fails, naming the key and the file.
- The gateway's generated keys are kept in `githost-gateway.prod.env`.
- A dry run with `--secrets-dir` reads that folder and writes nothing to it. The owner's check is `pnpm selfhost --dry-run --host githost.ai --secrets-dir ~/.config/githost/secrets`.
- No set-production-secrets script on main: `pnpm selfhost` is that path there. It belongs to the split, one env file per Worker.

**The cf branch: githost `proposal/sh-cfdeploy/3`, 448414611.** It merges main into `proposal/sh-deps/cf` 9f55ab92a.
- The secrets layout is carried over.
- The audit's selfhost items are fixed: defaults not saved; GITHOST_GHCR_USER required with a token; `sourceRepo` gives PUBLIC_SOURCE_REPO at the web build; staging recipe placeholders; one instance file per hostname; doc slips.
- The selfhost suite passes. sh-deps lands it in place of 9f55ab92a.

**The split: githost `proposal/sh-cfdeploy/2`, 7c8a4eaa1, on project/platform.**
- Done:
  - the order comes from each `cf build`'s bindings, with cycles refused (scripts/selfhost/order.ts);
  - per-Worker secrets from scripts/selfhost/keys.ts;
  - public-key vars;
  - KV;
  - `cf d1 migrations apply` before the deploys.
- tests/selfhost has two expected failures: web still binds the gateway (plat-web's transport switch), and auth's sign-in names.
- What the split still needs:
  - the secrets folder as env files per Worker (`githost-<role>.prod.env`; the split's folder code is still JSON per role);
  - plain names (GITHUB_CLIENT_ID…), with `secretProblems` from config/resources.ts as the one pairs check, and an OIDC pair needing its issuer;
  - per-instance rate limiter ids (plat-md auth-routes-1: "" in production);
  - auth's apex routes and router `www`;
  - set-production-secrets.ts.
- For the split's keys: one generator for serve and selfhost, settled: `config/keys.ts` (`makeKeys()`, `keyFor(keys, role, name)`; on project/platform, used by scripts/system.ts), which also makes AUTH_SEAL_KEYS, IMAGE_PROXY_KEYS, DATA_KEYS and VAPID. (plat-record dropped claims-keys.ts from lib-2, 14c370ce4.) Either replaces the generation in scripts/selfhost/keys.ts. selfhost keeps only what generation doesn't cover: reading the secrets folder, `--rotate` (prepend the next kid), and the per-Worker declared set.
