# Workarounds, shims and stand-ins on githost main (architect, 2026-12-14)

Lead asked for a sweep: anything that exists because the choice underneath was wrong, a layer
added around a symptom. For each one: what it works around, the right foundation, what removing it
takes, and who owns it. Worst first.

**Scope.** Read on githost main as pulled today (`bff08939d`):
- `scripts/` and `patches/`;
- the test harnesses and vitest configs;
- the gateway and web runtime code;
- the notebooks that set performance targets.

Cloudflare facts come from the cloudflare-docs MCP, today.

**Already in platform-lead's hands, and not repeated:**
- the one-Miniflare serve and the Node front;
- the logging audit and the rate-limit shed;
- explicit imports;
- the old classes going away with the rebuild;
- (since this morning) one config with environments and a binding-parity test (plat-md, after I
  found that `wrangler.production.jsonc` has no `worker_loaders`, so push hooks are off in
  production).
  - **Correction (platform-lead):** I was wrong to call that a bug. `docs/selfhost/deploy.md`
    leaves hooks off on purpose, because Dynamic Workers bill per use, so turning them on is the
    operator's call. For githost.ai, that means the owner's.
  - The "fix" is reverted. The Instance gets `hooks: boolean`, false by default, and production
    binds `HookLoader` only when it is true.
  - With hooks off, a hook registration is refused with a stated reason. The binding-parity test
    expects `HookLoader` exactly when hooks are on.
  - What my report actually showed is that `push.ts:275` throws when the binding is absent: the
    deliberate default was handled as a crash.

Where an item below is the root those in-hand pieces grow from, I say so.

**Still to come:** lead's item 3, every wait in the suites read one by one. Four readers are on it,
and it lands as an appendix.

---

## 1. Tests drive a full `wrangler dev` per configuration over HTTP. Most of the rest grows from this.

**What it works around.** The integration and end-to-end suites start `pnpm acceptance:serve`
(wrangler's dev CLI, workerd, and the native engine and runner) and talk to it over loopback. Test
tunables are process env vars, so each configuration needs its own serve. `tests/api` alone spawns
serve from 10 files. Everything that follows exists to keep that working:
- **`scripts/serve-slots.ts`:** a machine-wide mkdir semaphore with heartbeats, stale takeover,
  2 s polls, and slot counts retuned 4→6→8→12. It is a layer around overload: it rations serves
  because each test needs a whole host.
- **The cross-agent lock:** a "large-phase lock" stored as a git ref (`tests/battery/run.ts`).
- **`scripts/wrangler-nowatch.ts`:** a load hook appended to wrangler's CLI at runtime, forcing
  `dev.watch:false` and clearing the registry. It is not version-pinned.
  - **Lead's question, answered:** nothing but `wrangler dev` needs it. Its users are `serve.ts`,
    the serve tests that check it (`tests/serve/run.ts`, `watch-trace.ts`) and `gate-reach.ts`'s
    file list. It goes when the CLI does.
- **The pinned patch:** `patches/wrangler@4.171.1.patch` (the inspector, and `logRequests`). It
  patches the dev server, which nothing in production runs.
- **Readiness:** polling `/healthz`, then `/signin`. "ready" is rewritten to "up" in every child's
  log so grep doesn't match early. Fixed sleeps after ready (`ui-shots.ts:721-733`).
- **Ports:** pick-then-release (`serve.ts:199-234`, `tests/port.ts`).
- **Shutdown:** process-group kills, spin-waits, and `rmSync maxRetries`.
- **Timeouts raised:** 600–900 s ready timeouts, and `testTimeout: 60_000`.
- **Test-only switches in production code** (item 4), and `NOTIFY_SETTLE=0`, which sends nearly
  every suite down an inline delivery path production doesn't run. The alarm path runs only in
  `settle.ts`, with fixed sleeps.
- **`tests/upgrade/settled.ts`** reads DO `.sqlite` files off Miniflare's disk.
- **Polling as the way to wait:** 35 of 55 `tests/api` files, and 36 gateway unit files.

**The foundation.** Cloudflare's own testing split:
- **Integration and end-to-end: `createTestHarness()`** from wrangler (2026-07-21; Cloudflare's
  recommended API, replacing `unstable_startWorker`/`unstable_dev`). It:
  - runs the gateway and web Workers in one process from their production build, with routes across
    Workers;
  - takes per-Worker `vars` and `secrets` in the test: no process env, no serve per configuration;
  - offers `bindingOverrides` (a test Worker for the fake runner or a stub engine);
  - offers `reset()` between tests, `debug()`, MSW for outbound requests, and a Playwright fixture.
- **Unit and Domain: the Workers Vitest pool.** It covers:
  - `runDurableObjectAlarm` and fake timers;
  - `createMessageBatch` and `getQueueResult`;
  - `fetchMock` and `outboundService`;
  - `applyD1Migrations`, `listDurableObjectIds` and `introspectWorkflow`.
- **The charter's `pnpm acceptance:serve`** becomes `createTestHarness(...).listen()` on the
  production build: one process with no CLI, no file watching and no inspector. Neither wrangler
  patch nor the nowatch hook has anything left to patch.

**What removing it takes.**
- The rebuild's Domains write their tests on the pool and the harness from the start, and old suites
  retire with their classes, so nothing is migrated twice.
- Acceptance serve moves first: it is small, and it is the interface the battery and the owner use.
- `serve-slots`, the lock ref, nowatch, the patch, the ready rewriting and the port code are deleted
  once nothing spawns `wrangler dev`.

**Who owns it.** platform-lead's one-Miniflare serve is this move. I'd make the harness its
foundation rather than a hand-built Miniflare. plat-md for serve and the harness; each Domain's
builder for its tests.

## 2. A hand-built subrequest counter patches runtime objects in production, and queue batches are sliced to fit it

**What it works around.** Local development doesn't enforce the subrequest limit, so the charter
asks the program to catch violations before they ship. That aim is right. The mechanism is the
workaround: it runs in production, inside the runtime's own objects.
- `budget.ts:89-100` replaces `globalThis.fetch`.
- `budget.ts:191-260` wraps every binding in a counting `Proxy` (DO namespaces and their stubs, R2,
  multipart uploads, service bindings).
- `budget.ts:279-296` overwrites the methods of D1's statement objects in place
  (`Reflect.set(st, "bind", …)`). It has already had to dodge D1's batch "reading their private
  state" once.
- `counted.ts` installs all of this in the base class of every DO and entrypoint.
- Queues always run in `enforce` mode (`index.ts:623-640`). A miscount there throws in production,
  and the batch is retried.

**The ceiling it enforces** is the program's 16 (per class 16–32). The platform's is now 10,000 by
default on Paid, configurable (2026-02-11), with DO calls counted. 16 is a design choice, and still
a good one: fixed and small. But because it's applied per *invocation*, batches had to shrink to
fit:
- consumers take one message and `retry()` the rest (`pulls/consumer.ts:102`,
  `pushhooks/consumer.ts:35`);
- the events router stops at a cap and `retry({delaySeconds:1})`s the remainder
  (`events/queue.ts:230`);
- production batch sizes are 1–8, while dev's are deliberately larger "because Miniflare drains one
  batch at a time".

**Each `retry()` counts as a delivery attempt.** A message that was never processed burns one of its
`max_retries` (10, and 3 on `githost-wake`) and can reach `githost-dead` without ever having run.
So slicing turns a self-imposed cap into lost work under load. Dev runs different batch sizes from
production, so this path is barely exercised where it matters.

**The foundation:**
- **Count in tests, at the binding boundary, from outside the code:** the pool's and harness's
  binding overrides, `outboundService` and MSW, with D1 counted at its binding. Per-route and
  per-message ceilings become assertions in the suites that already exist (`*-budget.test.ts`).
  Production code carries no counter.
- **In production,** set `limits.subrequests` in config as the platform-enforced backstop, at a
  comfortable multiple of the design bound.
- **Budget per message, not per batch.** A consumer's cost is `max_batch_size × per-message bound`,
  which is fixed by config, so that is the bound to check. Then no consumer needs to slice.
- **Where a batch truly must stop early, leave it unacknowledged without counting an attempt.** Size
  `max_batch_size` so it never happens, rather than calling `retry()`.

**What removing it takes:**
- move counting into the test harness, and delete `budgeted`/`newBudget`/the Proxies/`Reflect.set`
  from runtime code;
- add `limits.subrequests` to the config;
- remove the slicing, and give dev and production one set of batch sizes.

**Who owns it:** platform-lead (it is the charter's check, so the mechanism change is theirs to
decide). plat-md implements.

## 3. The Containers: a stand-in branched at every call site, and a lifecycle run by hand

**What it works around (the local stand-in).** The dev config has no `containers` block, so
gateway code branches between `EngineDomain`/`RunnerDomain` and `ENGINE_URL`/`RUNNER_URL`:
- about 20 call sites build `${env.ENGINE_URL}/repos/…`, and `engineFetch` (`budget.ts:149-165`)
  picks the binding or a raw fetch;
- `/internal/*` is served on the **public** route whenever `EngineDomain` is unbound
  (`index.ts:400-405`), so a deploy without the containers block exposes it behind INTERNAL_SECRET
  alone;
- size is kept separately for local runs (`engine-size.ts:229` `localSizes`);
- runner timeouts differ: `AbortSignal.timeout` locally, a `Promise.race` against the DO in
  production (`ci/runner.ts:100-125`);
- `pushhooks/pushed.ts:92` and `write.ts:156` still set `x-githost-secret: INTERNAL_SECRET`, which
  `engineFetch` overwrites. A path that bypassed it would send the master secret to the engine.

**What is never run outside production:** the code that does run there, namely
`interceptOutboundHttp` to `EngineEgress`/`RunnerEgress` with `enableInternet:false`, `loopback.ts`,
sizing and restarts.

**The 361-line binary cache** (`bin-cache.ts`) and the hand-copied `source-hash.rs` in `build.ts`
exist to feed the stand-in.

**What it works around (the lifecycle by hand).**
- **Readiness** is polled: `getTcpPort(8080).fetch("/health")` up to 300 × 100 ms
  (`container.ts:107-116`), copied in `ci/runner.ts:265-274`.
- **Stop state** lives in DO memory, with a 60 s `setTimeout` (`container.ts:222-240`). The comment
  at `:63` concedes the container outlives the object. New requests wait on
  `while (this.stopping)` for up to 60 s.
- **A macOS memory observation restarts production containers:** `engine-size.ts:259-268` destroys
  the engine once push intake passes half its memory, throwing away the warm disk, "until the first
  deploy's RssAnon check says whether Linux keeps it too".

**The foundation:**
- **One seam,** inside the Engine and Runner DOs. Gateway code always calls the DO's typed client.
  Only "start the container and get a port" differs, local versus Container. `/internal` never sits
  on a public route, in any configuration.
- **The lifecycle:** `@cloudflare/containers`'s `Container` class (`startAndWaitForPorts`,
  `onStart`/`onStop`/`onError`, `sleepAfter`), or its documented equivalents on `ctx.container`
  (`monitor()` for exit). Stop state is kept in storage, not memory.
- **The memory restart** is a measurement to make before it becomes a rule. Until there's a Linux
  number, it belongs behind a config value that is off by default.
- **Egress already uses intercepts. Good.** The per-call `gee_` tokens and grants on top of it
  (`engine-auth.ts`) are a scoping choice, not a workaround: the scope varies per call (a fork reads
  its ancestors), which an intercept's fixed props can't express. I'd keep them, and route the
  native process's callbacks through the same `EngineEgress` entrypoint locally, so the path is
  tested.

**What removing it takes:**
- move the `ENGINE_URL` call sites behind the Engine client (the rebuild's Repo does this anyway);
- drop the public `/internal` branch and the leftover secret headers (do this now: it is small, and
  it is security);
- adopt the Container lifecycle API;
- gate the memory restart behind config.

**Who owns it:** plat-pack (engine) and runner-lead (runner). plat-d1 reviews the `/internal`
removal.

## 4. Test-only switches, including security relaxations, ship in the production Worker

**What it works around.** Tests can't control time or outbound traffic (item 1), so the app grew
switches that ship in production code, in the same `vars` as production settings:
- **Time:** `DEV_CLOCK` overwrites `Date.now` for the process. In every DO's constructor
  (`counted.ts:34`) it replaces `setAlarm`/`getAlarm`/`deleteAlarm`/`alarm`, capping alarms 2 s
  ahead. The same flag opens `/api/dev/r2`, raw R2 get and put for admins.
- **Behavior:** `NOTIFY_SETTLE`, `HOOK_BACKOFF`, `ORPHAN_AGE_MS`, `REPACK_MAX_BYTES`,
  `ENGINE_IDLE_MS`, `CI_MAX_INFLIGHT_DISPATCHES=0`, `RATE_LIMITS`.
- **Security relaxations:** `WEBHOOK_PRIVATE_TARGETS=allow`, `IMAGE_PROXY_PRIVATE_TARGETS`,
  `OAUTH_CIMD_ALLOW_LOOPBACK`, and http loopback in `PUSH_ORIGINS`.
- **Secrets on the command line:** passed as `--var`, and serve recomputes HMAC derivations,
  duplicating the labels (`serve.ts:73-83`).

The production settings of the SSRF guards, the backoff and the in-flight cap are never exercised
end to end. A misset var in production turns a guard off, or turns every alarm into a 2 s poll.

**The foundation:** production code has one path.
- Time is the pool's fake timers and `runDurableObjectAlarm`.
- The network is MSW or `outboundService`: a test answers for a public-looking host, instead of the
  guard being loosened.
- Real configuration (sizes, windows) stays configuration, with test values set in the harness.
- Secrets go through the harness's `secrets`.

**What removing it takes:** each switch goes as its suite moves, and DEV_CLOCK goes with the seed
tooling's rewrite (it exists for back-dated demo data; seed writes rows with explicit times
instead). Add a lint: no shipped code or config reads `DEV_*`, `*_PRIVATE_TARGETS` or
`*_ALLOW_LOOPBACK`.

**Who owns it:** plat-md for the list and the lint; each area's owner for its switch.

## 5. Local wall-clock timings used as targets, and a battery that passes only outside production's limits

**What it works around.** On a machine at load 12–260, a local timing measures the machine. Where
the program wanted "fast", it measured milliseconds. Where the real cause was found, it was always a
count.

**The battery's large phase** (`tests/battery/run.ts:1482-1548`):
- It pushes ~283 MB in one push, which production's 100 MB edge cap (Free/Pro) refuses with 413.
  `ARCHITECTURE.md:276` admits it is "the one test run outside strict mode".
- Body caps apply only under `STRICT=1` (`serve.ts:182`). No suite sets it, and the battery sets it
  only under `BATTERY_STRICT`, where it skips the push.
- The local front reads every body whole and forwards a `Content-Length`. push-perf's main win
  depended on that, and whether Cloudflare's edge does the same is unconfirmed (`deploy.md:226`).

**The push-perf goal** was "the 286 MB push in ≤ 15 s" on this machine. What moved it was
algorithmic: the connectivity check re-resolved delta chains, objects × depth.

**Conversations' layout decision** (`projects/platform/notebooks/conversations.md:31-34,137,349-371`)
was made on p50s of 26 ms versus 318 ms through `acceptance:serve` at load 36–45. The notebook's own
analysis says the cost was 2.66 MB compressed and put to R2 per write, against 1.1 KB.

**The "≥ 100 MB/s archive" target** (`projects/code/notebooks/scale-search.md`) is still open as
"re-measure on a quiet machine". The cause was R2 chunk count.

**Tests that assert durations:**
- `principals-scale.test.ts:93,163,218` (`< 2_000` / `< 5_000` ms over 10k repositories);
- `pushhooks-hostile.test.ts:202` (`< 500` ms glob);
- `crates/engine/src/main.rs:2492` (`< 5 s` parse);
- `cascade.test.ts:201-206` (all refused within 15 s of real time);
- `wake-consumer.test.ts:374`.

**The engine's results depend on wall-clock deadlines:** `LOG_TIME`, `COMPARE_TIME` and
`BLAME_TIME` are 10 s, and search's `DEADLINE` is 2 s. The same request gives different
`incomplete_results` depending on load or container size.

**The foundation:** measure the quantities that are the same everywhere.
- **Subrequests** per request and per message.
- **Bytes moved:** to and from R2, to and from the engine, and compressed per write.
- **Reads and chunks:** JS reads per body, ≤ bytes / 1 MiB + k.
- **Work in our own code:** rows read (`cursor.rowsRead`), statements, objects resolved, matcher
  steps, parse passes.
- **Memory:** the Worker heap delta, and engine peak RSS.
- **Alarm turns** to completion, driven deterministically.
- **The engine's caps:** commit, document and byte caps are the contract, with time only as a
  last-resort guard.

**What removing it takes:**
- **Battery:** strict by default. Assert that a 100 MB + 1 push gets 413 and stores nothing; large
  content goes through the import path, asserting parts ≤ `partSize` and bytes written ≈ bundle
  size; the clone asserts bytes sent ≈ pack size. Keep fsck and tree equality.
- **Each duration test** is rewritten to its count.
- **Retire the timing goals** in the push-perf, conversations and code notebooks, restating each as
  its count. Where a decision rested on a p50, confirm it on bytes. Conversations' flat-versus-
  sharded choice likely survives, since the bytes say the same thing.

**Who owns it:** the battery is plat-md's; push-perf and the engine caps are plat-pack's; the
conversations notebook is platform-lead's; the duration tests belong to each file's area.

## 6. Long-polls hold Durable Objects and Workers open

**What it works around.** Agents and runners wait for work by holding requests open:
- `Inbox.take` (`events/inbox.ts:1076-1140`) and `runner-queue.ts:99-125` hold the call, and the
  Worker request in front of it, for up to 50 s, with an in-memory `waiters` set and `setTimeout`;
- the tenant event feed sleeps in the Worker between three DO calls (`tenant-reads.ts:69-105`);
- the runner polls every 2 s per waiting job for concurrency groups (`dispatch.rs:695-703`).

A DO holding a request can't hibernate, and is billed wall-clock time per waiting agent. At several
million users, that is a cost cliff.

**The foundation:** the Hibernatable WebSockets API on the Inbox and RunnerQueue DOs. A waiter is a
hibernated socket, and work is pushed to it on arrival. Long-poll stays only as a fallback for
clients that can't hold a socket, and it should be short.

**What removing it takes:** a socket endpoint on each DO, with the Rust runner and the agent clients
moving to it. The concurrency-group poll becomes a message on the same socket.

**Who owns it:** runner-lead (runner queue), whoever owns events/inbox in the rebuild (the Inbox
Domain).

## 7. Per-isolate memory standing in for shared state

**What it works around.**
- **`prewarm.ts:27-29`'s cap** of 30 a minute is per isolate. It is meant to stop no-op pushes from
  starting containers, but it grows with the number of isolates, so it isn't a cap.
- **`authorize.ts:527-543`** caches a bot's chain for 60 s per isolate. That is authorization data:
  a revocation lags by up to 60 s in each isolate. It sits outside the revocation window lead set
  (a synchronous first page, then depth × drain hop).
- **OIDC discovery and JWKS, and OAuth client documents,** are kept in per-isolate Maps.

**The foundation:**
- **A cap that must hold** lives in the DO that owns the thing being capped: the Engine DO decides
  whether to prewarm itself.
- **Authorization** comes from the owner's DO, or the cache is invalidated by version: the Account
  bumps a chain version that the sealed claims carry.
- **Public metadata** goes in the Cache API.

**What removing it takes:** move prewarm's decision into the Engine DO; put the chain version in the
claims (plat-record's verifier work); move the OIDC and OAuth fetches to `caches.default`.

**Who owns it:** plat-pack (prewarm), plat-record (chain), the sign-in owner (OIDC).

## 8. D1's schema is applied by a DO on first use, so starts and deploys pump a loop

**What it works around.** `d1migrate.ts` applies D1 migrations from the writer DO, and read copies
are mirrored by DOs. So nothing is current until something wakes each writer:
- serve POSTs `/internal/mirror/sync` every 200 ms, for up to 60 s;
- deploy loops `/-/setup/migrate`, with a 10 s sleep, a 30-minute `SETUP_TOKEN`, and a
  `StillFilling` that tells the operator to rerun;
- a stand-in server fakes all of this for the dry run.

**The foundation:** `wrangler d1 migrations apply` in the deploy step, and D1-direct writes
(landing 2), so there's no mirror to pump.

**What removing it takes:** landing 2, then delete `mirror-sync`, `/-/setup/migrate`, `dry-sync.ts`
and the serve loop.

**Who owns it:** plat-fetch.

## 9. The gateway and web Workers bind each other, so a first deploy takes three steps and a third config

**What it works around.** Each Worker page goes gateway → web → gateway over JSON `fetch`. A first
deploy is gateway without `WebService`, then web, then gateway again (`selfhost.ts:875-905`), with a
generated `-first.jsonc`.

**The foundation:** no cycle. Routes are split by path at the zone, with web calling the gateway's
`UiApi` and never the reverse; or one entry Worker.

**What removing it takes:** decide which Worker owns HTML routing, drop the reverse binding, and
delete the `-first` config. This fits plat-md's one-config work.

**Who owns it:** plat-md; platform-lead decides the entry.

## 10. Change detected by whole-second timestamps

**What it works around.** Tests sleep 1,100 ms because only `goal_set_at`, in whole seconds, shows a
goal changed (`plugin.ts:191,218,232`). Comment times are in seconds too (`web/run.ts:1244,3879`).

**The foundation:** a version counter on the row.

**Who owns it:** runner-lead (goals), collab (comments).

## 11. Hand-written binding fakes where the pool provides the real thing

**What it works around.**
- `test/batch.ts` is used in 12 files, against `createMessageBatch` in one.
- `test/env-with.ts` fakes D1's `withSession`, a DO namespace and a queue ("can't check that the
  code calls nothing more").
- `vi.spyOn(globalThis, "fetch")`.
- App seams marked "swappable in tests" (`imageproxy.ts:162`, `events/channels.ts:78`).

**The foundation:** the pool's real bindings and helpers. These retire with the old classes; the
rebuild doesn't copy them.

**Who owns it:** the Domain builders.

## 12. Build machinery around shared mutable output, and a binary cache with locks

**What it works around.**
- A per-checkout build lock (`build.ts:398-436`).
- Githost's own Astro input-hash cache.
- `gate.ts` copying binaries and `apps/web/dist` into each run, because a unit test builds Astro into
  the shared `dist` and `test:serve` deletes the engine binary.
- A separate cargo target dir after NotFound errors mid-build.
- `ui-same.ts` checking out the base tree in place.
- `bin-cache.ts` sharing binaries across checkouts, with mkdir locks, a 30-minute stale rule and
  2 s polls.

**The foundation:**
- per-run output directories (`astro build --outDir`);
- cargo's own shared `CARGO_TARGET_DIR`, which does its own locking and fingerprinting;
- `git archive` into a temporary directory for a base tree. No test writes into the shared build.

**Who owns it:** plat-md.

## 13. Selfhost rebuilds tooling by hand

**What it works around.**
- A recording stand-in for wrangler's account commands.
- A hand JSONC parser.
- Its own OCI client copying GHCR to Cloudflare's registry without Docker, plus a fake registry.

The Docker part is forced by the charter. The rest isn't.

**The foundation:** wrangler's config loading, or `cloudflare.config.ts`, instead of a parser;
environments instead of the rendered config (in hand); the fake wrangler shrunk to what the dry run
truly can't reach. Whether a Docker-free registry copy is the right long-term route is a question
for platform-lead.

**Who owns it:** selfhost.

## 14. Rate limits tested against the wall clock

**What it works around.** `h4-limits.test.ts` waits up to about 60 s for a minute boundary, and
`tests/api/limits.ts` sends for up to 3 minutes "until refused". Both assert something weaker than
"the 61st is refused".

**The foundation:** controlled time in the pool, asserting the exact boundary. The binding also
fails open and is optional (`authorize.ts:214-222`), which goes to the shed already in hand.

**Who owns it:** whoever holds the rate-limit shed.

## 15. Screenshot capture tolerates flake by retrying

**What it works around.** `tests/ui/shoot.ts` accepts a frame only after two agree, with up to 5
tries, and `ui/run.ts` re-shoots mismatches.

**The foundation:** deterministic rendering (fonts awaited, animations off, a fixed clock through
Playwright), and one browser per run under the harness's Playwright fixture.

**Who owns it:** the UI project.

## 16. Astro prerenders in Node because workerd's prerender server can't start in the sandbox

**What it works around.** `astro.config.ts:146-151` sets `prerenderEnvironment: "node"`, so
prerendered pages come from a different runtime than production. `api.ts:778` lazy-imports
`cloudflare:workers` to survive that.

**The foundation:** prerender in workerd. This is a sandbox limit, not a design choice, so it
belongs in the program's environment requests, with its reason written next to the config.

**Who owns it:** the web owner. platform-lead raises the sandbox side with the owner.

---

**Not workarounds (checked, for contrast).**
- No hand-written retries around DO calls: `domain-fetch.ts` returns 503 and doesn't retry.
- The `conversations` retry loops are optimistic-concurrency loops.
- The runner's 4-try HTTP retry carries sequence numbers.
- No polyfills: the only runtime `node:` import is `async_hooks`.
- The Cache API is used as designed in the image proxy and for signed-out pages.
- The `*-budget.test.ts` files assert counts, not times.
- `push.ts`'s `Promise.race` on hooks is the only wall-clock bound available for a Dynamic Worker.
  The Loader's limits are CPU-only.
- The many-pushes battery phase asserts correctness, not speed.

## Appendix: every wait in the suites (lead's item 3)

About 470 wait, sleep, poll and retry sites, classified:
- **A, a deadline on a real asynchronous event: 382.**
- **B, a sleep or retry that hides timing the test doesn't control: 53.**
- **C, a wait on the wall clock (a window, a backoff, a TTL, timestamp resolution): 25.**

I checked the worst four against the code myself. The per-file tally is in the reader's report; this
records what it means.

**The finding that matters most: several B and C waits hide production bugs, not slow tests.** Each
below is a case where a sleep or retry makes a test pass over behavior a user or agent would meet.

| Where | What the wait hides | Fix in the product |
|---|---|---|
| `collab.ts:1164,1175` (5 ms sleeps) | `waitingOn` (`pulls/store.ts:223-244`) orders turns by millisecond `at` with `>=`. A reply in the same millisecond as a review leaves the pull "waiting on author". Fast agents will hit this. | Order by a per-pull sequence. **Fixed** on githost main 7aff813cc (collab-honest-tests), by strictly increasing `at` per pull instead of a sequence column (`pulls/turns.ts` turnAt: the clock, or one past the latest). Same ordering, at the cost of a turn stamped a millisecond or so ahead of the clock. The 5 ms sleeps are gone. |
| `decisions-feed.ts:217` (60 s poll after a 204) | An ex-collaborator can still see a private repository's decision titles, for a window the code claims doesn't exist ("decided now"). | One read after the 204 must be empty; fix whatever makes it not. **Fixed** on githost main 4e6543140 (collab-honest-tests). The cause was wider: `hideRemoved` skipped same-tenant homes, and the repository's tenant learned of a removal only from the queued event, so a revoked author could also push new commits into a fork's pull request. Now the owner's tenant revokes at the removal's seq within the removing request, and the test reads once. DELETE ceilings for collaborators and org members are up by 1. |
| `reclaim.ts:447` (retry) | After a history rewrite, an object rewritten away (possibly a secret) can still be served from the engine's cache. | The cache forgets as part of the swap. **Fixed** on githost main b9b09d91f (plat-pack): forget runs right after the swap, before any request sees the new list, and the engine tombstones the key. The test reads once. A failed forget is retried once within the turn (131b2688b). What's left (two failed forgets while the engine still serves) ends at the next turn, and closes fully with the target's forget-in-grants. |
| `collab.ts:3380` (4 s, then a negative check) | Revocation's effect is never positively confirmed. | Assert the revocation, then wait on a positive event. **Fixed** in 961b54334 (collab-honest-tests): the revocation is asserted on the first read, and walt's fork pull is the positive witness. The witness relies on fork pulls syncing in one loop, ordered by base name, with readers decided before it. An "evaluated" mark per push would make it independent of loop order. For now, 81b4adad1 names the dependency at `syncForkPulls`'s loop. **For the port:** a per-push "synced" mark. |
| `witnessed.ts:458` (1 s, then "not merged") | The check that a spoofed report can't land a merge-queue group proves absence by sleeping. A slow lander passes falsely. | Assert the entry's held or blocked state. **Fixed** in f62188e5a (collab-honest-tests): the first read checks it. |
| `billing/run.ts:1155,1242` (300 ms) | The out-of-order and forged-subscription guards pass falsely if the apply is slow. | Wait on the event's recorded outcome. |
| `conversations.ts:1650` (retries the merge PUT until 200) | Likely the host's own "Fixes #n" close commit racing the merge. If so, that is a production 409 clients get. | Find the 409's source; merge once. **Fixed** in 95a4db67c (collab-honest-tests): probed, the first merge PUT returns 200 and nothing moves main or the head before it, so the test merges once. |
| `v3.ts:1689` (retries DELETE past 503) | Deleting a just-active repository fails for ordinary GitHub clients, which don't retry. | Tombstone, and drain the outbox afterward. |
| `web/run.ts:5220,5149` (refetch loops) | The redirect after Close renders from a pending index, so users don't see their own write; a page mixes two index versions. | Render from the committed write or one snapshot. **Fixed** in 188e6a2cc (collab-honest-tests): both of Close's calls note their files in the same call, so the first page after Close is checked once. The board wait after a push is an asserting `until` on the record generation the push bumps. |
| `plugin.ts:232` (1.1 s) | A role recast within one second is never announced to the session. | A role version, as goals already have. |
| `web/run.ts:4510` (1.5 s) | "New since your last visit" compares client-set one-second commit dates with `>`: a same-second push or a skewed client never shows as new. | Order by the ref log's sequence. |
| `web/run.ts:1245,3879`, `conversations.ts:477` (1.1 s) | An edit within a second of posting never shows "edited". | An edit counter. **Fixed** on githost main b2ab23af4 (collab-honest-tests): the index keeps a changed row's time just past its add's (`record.ts` putIssueFile), and the three sleeps are gone. **For the port:** the honest fix is the last-changing commit's sha in `record_issues`, a column the old Repo class couldn't take. |
| `oauth.ts:1703,1732` (re-press up to 3×) | If the view drops taps while redrawing, real users' taps drop too. | A view-ready signal, then one press. |
| `web/run.ts:7495` (15 s) | A repository made private keeps serving its cached public page for the TTL. | Purge on visibility change. |

**The rest of B: absence proved by sleeping.** A fixed sleep, then "nothing happened":
- `ci.ts:4726,4870`;
- `queue.ts:368,577`: **fixed** in f62188e5a (collab-honest-tests): the decision is made in the transaction that records the check, so the first read is authoritative;
- `protection.ts:1426`: **fixed** in f62188e5a (collab-honest-tests): the decision is made in the transaction that records the check, so the first read is authoritative;
- `pushhooks.ts:732,1163`;
- `forks.ts:315` (never confirms the repack ran): **fixed** in b9b09d91f, which waits on the fork's repack;
- `conversation.ts:244`: **fixed** in f62188e5a;
- `plans.ts:930,990`;
- `billing/run.ts:879,974,980,1208`.

The pattern that works is already in the suites. `overlap.ts:499` waits for a positive event on a
co-recipient, then asserts the absence. Each of these needs the same, or an "evaluated" marker the
Domain records.

**Helpers that swallow errors.** `web/run.ts:400`'s `until` (`.catch(() => null)`) and the record
loops built on it, and `runner/githostd.ts:128-137`, retry any 5xx or dropped connection silently
for 15–180 s. They should retry only on "not yet" and fail on a throw.

**Of A (deadlines on real events), two kinds still need changing:**
- **Deadlines shorter than the delivery bound.** Notification waits of 15–30 s (`web/run.ts`,
  `api/run.ts`, `collab.ts`, `conversations.ts`, `overlap.ts`, `watches.ts`, `retire.ts`) are
  shorter than notify's own hold (`CATCH_UP_MS` about 2 min, plus `NOTIFIED_MS`). These are latent
  flakes under load.
- **Loops that fall through at the deadline without failing,** leaving a misleading assertion:
  - the `web/run.ts` record loops;
  - most `ci.ts` runner loops;
  - `mcp.ts:386,1049`;
  - `collab-audit.ts:523`;
  - `collab.ts:3370`;
  - `collab-audit.ts:440`, which passes on partial completion.

**C (wall-clock windows and backoffs)** is item 14 (rate limits), plus:
- CI and billing backoffs (`ci.ts:5280,5359`, `billing/run.ts:1350`);
- token expiry (`tokens.ts:106`);
- the board window (`settle.ts:258`, vacuous if the record pass lags).

**What the waits say about the foundation.** About 80 of the A polls wait for an alarm to fire or a
queue to drain, because an end-to-end host has no way to say "now". The reader suggests a test-only
drain route, and more use of `DEV_CLOCK`. I disagree, for the reason in item 4: that grows the
production Worker's test surface. The foundation is item 1:
- in the pool, `runDurableObjectAlarm`, `getQueueResult` and fake timers make each of these one
  deterministic call;
- end to end, the harness's `server.reset()` and binding overrides cover the rest.

That leaves the A deadlines that are genuinely about an external event (git clients, the runner, a
browser). Those stay.

**Who owns it:** each production bug in the table goes to its area's owner now, independent of any
harness move. plat-md owns the helper fixes (`until` that swallows, loops that fall through), which
are an afternoon's work.

## Routing (2026-12-14)

**Lead and platform-lead assigned the items:**
- **#1:** plat-pack builds serve on `createTestHarness()`. It first checks `listen()` on a fixed
  `$PORT` with no network; if either fails, raw Miniflare is the documented departure. selfhost is
  also informed.
- **#2:** plat-record, after the seal. Counting moves to tests at the binding boundary,
  `limits.subrequests` becomes the production backstop, the budget is per message, and nothing
  slices batches.
- **#3:** plat-d1 now takes the public `/internal` branch and the raw `x-githost-secret`, with
  plat-record reviewing. plat-pack takes `ENGINE_URL` and the container lifecycle after the serve.
- **#4:** plat-actors.
- **#6:** plat-md's Inbox Domain.
- **#7:** plat-d1.
- **#8–#16:** my recommended order went to platform-lead: 12, then 11 and 10, then 8 with landing 2,
  then 9, 14, 15, 13 and 16.

**The appendix's hidden production bugs went to their owners, with lead copied on each:**
- **collab-lead:** all seven resolved on githost main by collab-honest-tests, with a turnAt guard test (9916fbe1b). Originally: decisions-feed confidentiality first, then turn ordering, revocation, the merge
  race, read-your-write on Close, the edited marker, and absence proved by sleeping.
- **plat-pack:** reclaim's stale cache.
- **runner-lead:** the role version.
- **design-head:** OAuth taps.
- **platform-lead:** DELETE 503, the private-repository cache purge, the "new since" ordering, and
  the billing guards.

**Later routing, the same day:**
- **Billing guards:** platform's (lead).
- **Repository DELETE:** a tombstone, a 204, then a drain, in the Repo saga list (plat-actors with
  plat-pack).
- **The visibility purge and "new since" ordering:** plat-git, after Tenant piece 1.
- **#12 and the helper fixes:** plat-fetch, while landing 2 waits.
- **#9 is decided** (platform-lead): the gateway is the entry and calls web's one RPC method,
  `render(request, api)`, passing a UiApi stub scoped by props. Web binds nothing back. Two
  conditions recorded: the props carry the caller's sealed claims unwidened, and `render` is web's
  only method.
- **The appendix rows:**
  - collab's seven go to collab-honest-tests, with decision titles first;
  - the role `set_at` bug goes to runner-server, and githostd's `until` to runner-local;
  - plugin.ts:488 goes to runner-server (lead's routing);
  - run.ts:1396 goes to plat-fetch with the helpers batch;
  - the OAuth taps go to design-system (the view's side), and the test then presses once;
  - watch-transcript goes to runner-ui.
- **#16:** the `::1` ask went to the owner through lead. sh-deps turns off the build's watcher (the
  EMFILE half) now: plat-md passed it on, since sh-deps owns apps/web's build.

**Correction (notify-lead):** at `tests/api/plugin.ts:488`, a late park fails the test rather than
passing it. Either the take waits out its 40 s and fails "ended well before", or it receives the
assigned line and fails the null check. So it is a flake, not a hidden false pass; the appendix
overstated it. The fix stands. notify-lead offered runner-server a draft on
`notify/plugin-test-park`.

**#1 revised (platform-lead and plat-pack, measured on wrangler 4.173.1).** `createTestHarness()`
can't serve acceptance:
- `listen()` takes no port: it hardcodes port 0, and the URL can change on `reset()`;
- it runs the full DevEnv, so the proxy Miniflare and its hop remain;
- it routes every Worker's outbound through a Node function, measured at 1,000 requests → 1,000
  loopback hops.

So serve runs on raw Miniflare, as a documented departure:
- one instance holds both Workers on `$PORT`;
- no `outboundService`, no inspector, no registry and no request logging;
- the suites share it, resetting from outside through Miniflare's API, with no reset route in
  shipped code.

The departure is recorded in the serve's notebook, to revisit when the harness takes a port. I
accept it: the reasons are measured, and it removes the CLI, the patch and nowatch all the same.
The other half of #1 is unchanged: Domain and unit tests move to the Vitest pool (alarms, queues,
fake timers), and that is where most of the polls and switches go away.

**#16 after the restart (architect, on main 144923edf; corrected).**
- **`::1` is fixed:** a Node listen and connect on it succeeds.
- **The prerender in workerd still fails,** with `EMFILE: too many open files, watch` from Miniflare's
  dev-registry watcher (chokidar 4.0.1, bundled).
- **Nothing in config can turn that watcher off:** `@cloudflare/vite-plugin` enables the registry
  unconditionally, in v1.72.1 and v2.0.3.
- **The cause is not established.** I first called it a sandbox denial of FSEvents. The owner tested
  a recursive `fs.watch` (FSEvents) in plat-md's sandbox, and it worked, so that claim is withdrawn.
- **What I measured in my own session,** with `ulimit -n` at 1,048,576 in the same command:
  plain `fs.watch` (kqueue), recursive `fs.watch` (FSEvents), and chokidar 4.0.1 called with
  DevRegistry's options all fail, with the same EMFILE delivered asynchronously through
  `FSWatcher._handle.onchange`. They fail in `$TMPDIR` and in the agent's own folder alike.
- **Open:** what differs between this session and plat-md's. The owner is testing my exact command.

**sh-deps confirmed on the cf branch** (Vite plugin 2.0.3, adapter 15.0.0, Astro 7.5.1): the
default prerender still starts the dev-registry watcher and fails the same way. Plugin v2 sets
`unsafeDevRegistryPath` unconditionally in both its preview and dev options. So the watcher question stands, and the Node prerender stays, with its reason, until watching works in agents' sessions or
upstream adds a switch.

**Landed (runner, on githost main):**
- `83828bc8a`: the role `set_at` carries milliseconds and strictly increases, with no new column.
  The 1,100 ms sleep is gone, and the test now recasts twice within one second.
- `f02f519f2`: the `plugin.ts:488` park fix.
- `25d5b2e36`: githostd's `until` retries only on "not yet".

**Correction to #4 (plat-actors).** `WEBHOOK_PRIVATE_TARGETS` is a documented operator setting, not a
test switch: a self-hoster whose hooks must reach an internal CI server sets it
(`docs/selfhost/deploy.md`, `docs/api/v3.md` "Targets"). Unset, the production default, the SSRF
guard holds.
- **It stays as configuration.** Only the tests' use of it goes: the serve runs production's guard,
  and delivery tests move to the pool, with `outboundService` answering for a public host.
- **The lint allows documented operator settings, with a link to their doc.**
- **These go:** `IMAGE_PROXY_PRIVATE_TARGETS`, `OAUTH_CIMD_ALLOW_LOOPBACK`, and OAuth turning the
  webhook setting on whenever loopback is allowed.

**#4 lint landed (plat-actors, githost main `85256d0d3`).**
- **Operator settings:** `OPERATOR_SETTINGS` lists the documented ones, starting with
  `WEBHOOK_PRIVATE_TARGETS` and its doc. The check fails if that doc stops naming it.
- **Test switches** still shrink.
- **Tests and tools that turn an operator setting on** are refused. The three that do so today are
  listed in `TESTS_REMAINING`, which shrinks as their checks move to the pool.
- **A host or CIDR list instead of `allow`:** left as a feature nobody has asked for. The deploy doc
  already says to set `allow` only on a private network where everyone who can create repositories
  is trusted.

**Hooks default, final (lead, later on 2026-12-14).** `hooks` defaults to true, and HookLoader is
restored in production.
- **Why:** hooks are githost's difference in kind. Dynamic Workers are pay-per-use at Workers
  Standard rates, plus $0.002 per unique Dynamic Worker per day past 1,000 a month, so they cost
  nothing until a repository registers a hook. The owner's spending call is made at each deploy, and
  the deploy brief lists the cost.
- **Operators:** can set `hooks` to false. `docs/selfhost` says what hooks cost and how to turn them
  off; the doc lands with plat-md's flag.
- **This supersedes** the correction above that made them default to off.
