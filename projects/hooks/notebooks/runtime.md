# Runtime: the Worker Loader under local workerd (hooks-push, 2026-12-13)

**Step 0 settled: it runs, at the versions githost pins, with no bump.** githost main 47a15eb9: wrangler 4.171.1, workerd 1.20261201.1 / 1.20261203.1, miniflare 5.20261203.0-beta, @cloudflare/vitest-plugin 1.10.4, compatibility_date 2026-12-01.

## What I ran
- **`wrangler dev`**: a probe Worker with `"worker_loaders": [{ "binding": "LOADER" }]` (no compatibility flag needed) calling `env.LOADER.get("probe:1", () => ({compatibilityDate, mainModule, modules: {"hook.js": src}, globalOutbound: null, env: {}, limits: {cpuMs: 50, subRequests: 0}}))`, then `getEntrypoint()` and both `.fetch()` and an RPC method on a `WorkerEntrypoint` default export.
  - The RPC method got its structured-clone argument and returned a value. OK.
  - `fetch()` inside the dynamic worker throws: "This worker is not permitted to access the internet via global functions like fetch()…". `globalOutbound: null` holds locally.
- **vitest Workers pool** (apps/gateway's own vitest.config.ts, the binding added to apps/gateway/wrangler.jsonc): the same, passing. A throw in the dynamic worker rejects the caller's RPC promise with the message (and `remote: true`).
  - It also surfaces as a vitest "unhandled rejection" even when awaited through `expect().rejects`. Design consequence: the in-sandbox runner catches every hook's throw and *returns* `{error}`; nothing relies on a throw crossing the boundary.

## What local workerd does not enforce
- **`limits.cpuMs` is not enforced locally.** A hook spinning 2 s with `cpuMs: 50` ran to completion.
- **A spinning dynamic worker blocks its caller's isolate thread locally:** a `Promise.race` against a 300 ms `setTimeout` in the gateway resolved only after the 2 s spin finished. So locally, an infinite loop in a hook hangs that request; there is no local guard against it short of a separate process.
- Production enforces `cpuMs` (docs: "If exceeded, the invocation throws"). The gateway still races a wall-clock timeout (for a hook awaiting forever, which does yield), and the tests don't include an infinite loop. Recorded so nobody takes a passing local test as proof of the CPU cap.
- Subrequests: with `globalOutbound: null` and an empty `env` the sandbox has nothing to make a subrequest with; `subRequests: 0` is belt and braces.

## Docs read (2026-12-13)
developers.cloudflare.com/dynamic-workers/ (api-reference, getting-started, limits, pricing; newest page 2026-12-08). `get(id, cb)` caches by id, so the id must change with the code: `<repo id>:<bundle oid>`. At most 4 distinct dynamic Workers in flight per request, 10 per DO: we use one per push. Workers Paid, billed per unique Worker per day past 1,000/month, per request and per CPU ms: turning it on at deploy is the owner's call.

## Can a spinning hook be kept off the caller's thread locally? No (hooks-push, 2026-12-13)
- Tried the Loader call from inside a Durable Object, with the gateway racing it against a 300 ms timer: the race still resolved only after the hook's 3 s spin. Local workerd runs the gateway, its DOs and the dynamic workers on one thread, so no in-process arrangement (DO, service binding in the same `wrangler dev`) helps. A second workerd process would, and isn't worth its cost for a local-only gap.
- **So it's a local-only limit, documented as such:** under `pnpm acceptance:serve` a hook stuck in a synchronous loop hangs the push that runs it (and that serve's other requests meanwhile). In production the Loader's `limits.cpuMs` (50) ends it and the push is refused naming the hook.
- **The production path relies on `limits`**, not the gateway's wall-clock race. The race (5 s) only covers a hook that awaits something that never settles, which yields and so can be timed out locally too; that case is tested.
