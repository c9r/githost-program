# acceptance:serve reloaded mid-run, and a POST got 503

plat-git, 2026-12-13.

## What the outside battery saw

On githost main 46a3940a, one of 36 checks failed: "refuses administration without the token" got
a 503. The owner's server log for that run (run 441) shows:

- `[serve] runner up (26.1s)`, then a few `POST /acceptance/agents 201`.
- `⎔ Reloading local server...`, then `Parsed 1 valid header rule`, then
  `POST /acceptance/agents 503 Service Unavailable (75ms)`.

The same log has three more reloads later in the run (lines 603, 646 and 682), at points
where nothing of ours writes anything. The builds were all done or up to date by 2.3 s
(runner and engine "up to date", web "rebuilt" at 17.5 s, before wrangler started).

## Where a 503 can come from, measured by reading the code

- **The gateway:** it answers that request 401 with no I/O (`acceptance()` in
  apps/gateway/src/index.ts). It never returns 503 there.
- **scripts/front.ts:** returns 503 only after holding a request for 10 minutes while waiting
  for "ready". It isn't that.
- **wrangler's dev proxy (ProxyWorker):** its only 503 is "Your worker restarted mid-request".
  It happens when a reload pauses the proxy (on a config update, a bundle start or a reload
  start) while a non-GET request it was forwarding fails. GET and HEAD are retried; POST isn't.
- **miniflare's dev-registry proxy:** 503 for service bindings or queues that it finds only
  through the dev registry. githost's WEB binding is in-process (multi-worker), so this
  doesn't apply.

So the 503 was a reload that met a POST.

## What wrangler dev watches (wrangler 4.171)

- **The bundle's inputs:** esbuild's watch mode, which polls. That's the gateway's sources and
  node_modules, and the web worker's server output.
- **The assets directory:** apps/web/dist/client, watched with chokidar.
- **The config files:** both `-c` files, watched with chokidar.

None of these can be turned off from the CLI. The resolved config's `dev.watch` is set only by
the programmatic API, and WRANGLER_CI_DISABLE_CONFIG_WATCHING stops only the config watcher
(workers-sdk issue 10481). Nothing in a fresh clone writes into these paths after "ready". The
likely source of the owner's reloads is the OS: on a heavily loaded Mac, FSEvents drops events
and asks watchers to rescan, which chokidar reports as changes. That's unverified, and it doesn't
matter for the fix.

## Measured here

- In this sandbox `fs.watch` fails with EMFILE on any directory, so chokidar's watchers are dead
  in every agent's runs. esbuild's polling still works. That's why no gate here ever saw a
  reload.
- **Changing a gateway source during a run:** every change reloaded the server (10 reloads in 10
  changes). No 503 came out of 6,074 tokenless POSTs from 32 clients: the window where a POST is
  in flight as the old worker goes is narrow unless the machine is loaded.
- **Earlier probes without forced reloads:** no 503 and no reload. That covers the gateway suite
  run once and twice alongside, a fresh web build, and a second serve sharing the dev registry
  (6,061, 20,988 and 26,452 POSTs).

## The fix

Landed on githost main at 76f2d75f. Run before landing: tests/serve twice (the second time on rebased main), the battery stand-in (56 passed, no reload in its log), lint:gate, tsc, fmt and sources.

scripts/wrangler-nowatch.ts is preloaded into serve's wrangler with `node --import`. It wraps
wrangler's `DevEnv.prototype.dispatch` so that every configUpdate carries `dev.watch: false`,
which turns off esbuild's watcher, the assets watcher and the custom-build watcher. serve also
sets WRANGLER_CI_DISABLE_CONFIG_WATCHING=true for the config watcher. If wrangler's CLI loses
that shape, the preload throws and serve fails to start, rather than serving with watching on.

tests/serve/run.ts check 4, "no reload", writes into a gateway source and the assets directory
while 8 clients POST, and puts both back. It then asserts that serve logged no reload and that
every response was 401. It was red before the fix (two reloads) and green after.

## Also found on the way

- apps/web/test/ui.test.ts started its own `wrangler dev` without CLOUDFLARE_CF_FETCH_ENABLED
  =false, so miniflare fetched workers.cloudflare.com/cf.json on every start (refused by the
  sandbox, a 3 s wait). That's the outside fetch plat-retire saw in the unit suite. serve.ts
  already had it off.
- The gateway unit suite's "Network connection lost" lines come from unawaited background calls
  to ENGINE_URL 127.0.0.1:8788, where nothing listens in unit tests. events.test's DNS failure
  comes from its webhook to hooks.example.com. Both are local and fail fast; neither is a wait.
