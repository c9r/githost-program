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

## For lead to raise upstream (publishing is the owner's call; not filed)

workers-sdk:
- wrangler's dev `ProxyController.createProxyWorker` builds its Miniflare without `logRequests`, so
  Miniflare's default (true) applies. Every proxied request then makes a loopback round trip to Node
  for a log line.
- miniflare's `maybeLogRequest` doesn't consume that response's body (its own `warnOnce` does).

Checked on wrangler 4.173.1 and miniflare 5.20261208.1, both the latest on 2026-12-14.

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
