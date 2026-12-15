# The test serve's socket leak (plat-pack, 2026-12-14)

platform-lead's brief. A test serve (the api collab shard, about 30 minutes in) held about 24,000
TCP connections, and about 4,000 were in CLOSE_WAIT on workerd's side. The machine's loopback ports
ran out. It was the third socket leak from a test serve in two days.

## How I found it

- **Sockets by process and peer.** lsof sees only my own processes, so I ran the shard under a sampler
  of my own, every 20 s, grouped by process and the listener on the other end. Over the whole run
  the serve held about 100 sockets. During the collab audit's burst, the proxy workerd's
  connections to one Node listener rose to about 640, then fell back to about 110 within a minute.
  That listener was in the wrangler process, and it answers 403 to anything without Miniflare's
  loopback secret: it's Miniflare's loopback server.
- **What goes over it.** A `--import` preload, passed through NODE_OPTIONS, recorded every HTTP request
  the serve's Node servers received. For 700 requests there were 740 `POST /core/log`, one per request,
  and nothing else of note.
- **Why one per request.**
  - Miniflare's `logRequests` defaults to true, and wrangler never sets it for its dev ProxyWorker.
    (It sets `logRequests: false` for the user worker.)
  - So the proxy's entry worker (`maybeLogRequest`) POSTs the `[wrangler:info] GET … 200` line to
    Node on every request, in `waitUntil`, and doesn't read or cancel the response.
  - Those lines went into serve.log, and nothing reads them.

## The fix

A pnpm patch to wrangler 4.171.1 gives the dev proxy `logRequests: false`. It's in `patches/`, with
`patches/README.md` saying why and when to drop it. The gateway's own console output is untouched,
and the collab audit's `audit queue` lines still come through.

## Measured, one serve, /healthz

| | Request lines | Sockets at N=600 | at 3N |
|---|---|---|---|
| 4 concurrent, unpatched | (not counted) | 53 | 53 |
| 4 concurrent, patched | 0 | 53 | 53 |
| 64 concurrent, unpatched | 1,852 | 713 | 713 |
| 64 concurrent, patched | 0 | 527 | 524 |

- Short bursts don't grow without bound even unpatched. The extra connections track the requests in
  flight.
- So the 24,000 needed a long run in which Node answered the log calls more slowly than they arrived.
  The patch takes the whole channel away, which is why I chose it over cancelling the body in
  miniflare. I tried that first, and it releases a connection only once Node has answered.
- The collab shard on the patch, with the same sampler, is the end-to-end check; its result is below.

## The check

tests/serve/run.ts, check 7. The serve suite runs in every gate.
- It drives 400 requests and then 800 more at 32 concurrent through the front.
- The serve's process group's TCP sockets must stay within the concurrency's slack.
- serve.log must hold no `[wrangler:info] GET /healthz` lines, which would mean the proxy logs each
  request again, for example after an upgrade that dropped the patch.

## Upstream write-ups: not filed, the owner's decision, 2026-12-14: ours to fix

The leak was mainly ours: a dev server used as a long-lived test server, a gateway that logs on
ordinary requests, and a saturated machine. The fixes are the one-Miniflare serve (no wrangler, front,
inspector or dev registry), the gateway logging audit, and check 7 counting every serve process's
sockets over time. The notes below are kept as a record of the mechanism only.

**Versions:** wrangler 4.173.1, miniflare 5.20261208.1 and workerd 1.20261208.1 (the latest on
2026-12-14), on Node 26.15, macOS arm64.

### 1. `wrangler dev`'s inspector proxy sends Node one HTTP request per console line

- **Mechanism (InspectorProxyWorker):**
  - `handleRuntimeIncomingMessage` runs for every message the runtime's inspector sends, and each
    `console.log` produces one (`Runtime.consoleAPICalled`).
  - It calls `sendDebugLog("RUNTIME INCOMING MESSAGE", msg)`, which is
    `sendProxyControllerRequest({ type: "debug-log", args })`. That's a `PROXY_CONTROLLER.fetch` POST
    to the ProxyController in Node, over Miniflare's loopback.
  - Nothing awaits it. So under load, one console line per request means as many loopback requests in
    flight as requests, each on a connection of its own.
  - ProxyController handles `debug-log` by printing at debug level, which is off by default. In the
    common case, the whole channel carries text nobody sees.
- **Also, from reading the source (not measured):** `runtimeMessageBuffer` gets every runtime message
  pushed onto it, but it's drained only once a DevTools client is attached. With none attached, it
  grows for the life of the session.
- **No way to turn it off from the CLI.** `resolveInspectorConfig` returns no inspector only for the
  API's `dev.inspector: false`. `--inspector-port` moves the inspector but doesn't remove it.
- **Minimal repro:** a Worker that logs one line per request, run with `wrangler dev`, with 10,240
  requests driven at 32 concurrent. Sockets are counted with `lsof -iTCP` after each round of 1,024,
  and Miniflare's loopback server's requests are counted by a Node `--import` preload that hooks
  `http.Server.prototype.emit`.
  ```ts
  // src/index.ts. wrangler.jsonc: { "name": "repro", "main": "src/index.ts", "compatibility_date": "2026-12-01" }
  const LOG = true;
  export default {
    fetch(request: Request): Response {
      if (LOG) console.log("request", new URL(request.url).pathname);
      return new Response("ok");
    },
  };
  ```
  | | `debug-log` POSTs to Node | workerd ESTABLISHED under load | after 30 s idle |
  |---|---|---|---|
  | `LOG = true` | 10,276 | 392–466 | 10 |
  | `LOG = false` | 33 | 276–294 | 10 |

  So it's one loopback request per console line, and about 150 more connections held during load.
  In this minimal case they're released when the load stops. A larger Worker that logs several lines
  per request over a long dev session kept them: about 30 new connections a second, 22,754 open after
  12 minutes, and 11,000 of those in CLOSE_WAIT on workerd's side. The machine ran out of loopback
  ports.
- **The ask:** don't send `debug-log` over HTTP per message. Batch it, send it only when debug logging
  is on, or send it over the existing ProxyController WebSocket the worker already uses for
  `sendProxyControllerMessage`. Bound `runtimeMessageBuffer` while no DevTools client is attached.
  And give `wrangler dev` a CLI switch for no inspector (`--inspector=false`), matching the API's
  `dev.inspector: false`.

### 2. `wrangler dev`'s ProxyWorker logs every request through Node

- wrangler's dev `ProxyController.createProxyWorker` builds its Miniflare without `logRequests`, so
  Miniflare's default (true) applies. Every proxied request then makes a loopback round trip to Node
  for a log line: 10,245 `/core/log` POSTs for the 10,240 requests above, with or without the
  Worker's own logging.
- miniflare's `maybeLogRequest` doesn't consume that response's body (its own `warnOnce` does).
- **The ask:** set `logRequests: false` for the ProxyWorker, as wrangler already does for the user
  Worker, or log from the ProxyWorker without a round trip per request. And have `maybeLogRequest` consume or cancel the response
  body.

## Status

- **Landed** on githost main: the proxy's request log (abef2e89) and the inspector (545e0a0a). Both
  are pnpm patches to wrangler 4.171.1, and check 7 holds them. lead judged the long run the answer.
- **Next:** port both patch parts to wrangler 4.173.1 on selfhost's dependency bump. Both retire if
  `cf dev` takes wrangler's proxies out of the serve path; measure that with the method below.
- The SIGKILL orphan fix comes second. TaskStop sends SIGTERM to the whole tree and then SIGKILL within
  about 1 to 3 s, detached children included (measured). So what survives is whatever had already left
  the tree: a process that outlived its command (as mine did, with `&`), or one whose parent exited
  first.

## Second hop: the inspector (2026-12-14, later)

- The owner measured a 12-minute serve holding 22,754 connections on workerd's side, 11,000 of them in
  CLOSE_WAIT, against node's FIN_WAIT_2. That's about 30 new a second.
- The cause: wrangler's devtools inspector proxy forwards every `Runtime.consoleAPICalled` to the
  ProxyController as a `debug-log` POST to Node, one per console line the gateway writes.
- **Fix (githost main 545e0a0a):** the wrangler patch adds GITHOST_WRANGLER_NO_INSPECTOR, and serve sets
  it. Cloudflare's docs give no supported switch for the inspector.
- **Check 7, rebuilt:**
  - It drives requests the gateway logs (GITHOST_AUDIT).
  - It counts the sockets of every process under serve; the first version saw only serve.ts's own group.
  - It fails if Miniflare's loopback hears from workerd per request
    (tests/serve/loopback-trace.ts).
  - With the inspector on, it fails: 1,506 debug-logs over 1,500 requests.

**Long run on the fix:** one serve, the collab, graphql and conversations shards, 8.5 minutes,
sampled every 20 s.
- Sockets: 3 at start, 61 once serving, then 25–60 throughout, 0 at stop. No growth and no CLOSE_WAIT.
- The loopback traffic left is 10,895 `/core/log` calls from Miniflare's queue broker, one per queue
  batch. The broker awaits each, so they don't accumulate.

**For every checkout:** run `pnpm install --frozen-lockfile` after pulling. A serve from an older install
still leaks. To confirm: `grep -c GITHOST_WRANGLER_NO_INSPECTOR
apps/gateway/node_modules/wrangler/wrangler-dist/cli.js` prints 1.

**Method, for selfhost's cf dev measurement:** this note, plus tests/serve/loopback-trace.ts and check 7.

## Logging audit (2026-12-14, plat-pack), in flight at the restart

Measured on a serve: the gateway logs nothing on a plain API call, a fetch or a push. The engine
logged 7 timing lines per push and 2 per search index, and MCP logged what the client advertised on
every request. The change (githost branch proposal/plat-pack/8): the engine's timing lines print only
with GITHOST_ENGINE_TIMINGS=1, and MCP logs on initialize and tools/list only. Failures, refusals
and maintenance jobs still log. Miniflare's local `QUEUE` lines remain until the Miniflare serve.
Gate, stopped for the restart: fmt, lint, cargo, api/1 and battery passed. tsc failed on an Astro
"Operation not permitted" filesystem error during the sandbox change. Serve check 7 failed with the
baseline sampled high (251 before, 142 after 500 requests, 256 after 1,500), which needs a look.
api/2 didn't finish. After the restart: rerun tsc, serve and api/2, then land.

Next after that: the reclaim cache fix. Forget a rewritten pack at the swap, not after R2's delete,
and tombstone the key in the engine so a stale fetch can't register it again. Then the Miniflare
serve on sh-deps' proposal/sh-deps/cf.
