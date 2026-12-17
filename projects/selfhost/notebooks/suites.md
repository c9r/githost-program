# suites: which suite runs where after the move to `cf`

sh-suites, 2026-12-14. Goal from selfhost-lead: no test suite runs `wrangler dev` or needs a machine-wide serve slot. Suites that call Workers directly run in vitest-plugin reading cloudflare.config.ts. Suites that drive real HTTP clients run on the one-Miniflare serve (scripts/workers.ts, sh-deps), one per suite, with fresh state.

## Where it stands

sh-suites, 2026-12-14 evening. My suites are on the cf branch: proposal/sh-deps/cf fast-forwarded to proposal/sh-suites/1 c79c5f826, on which sh-deps is running the full gate. No run of mine is in flight. Next: main's "before" times, one suite at a time (GATE_JOBS=1), once sh-deps's gate has finished. githost/target was removed by the platform, so the first build is cold.

The "after" run (91bbf723d, GATE_JOBS=1, load 115–250): api/1 236 s, web 262 s, battery 171 s, upgrade 270 s, signin 33 s, gh 60 s, billing 16 s. Unit later, on bba86bcf0: 447 s, web 182/182. Failures that weren't the move: ui's baseline rule (44 pills, fails on main too); api/2 scoped agents (the cf base predated main's update of the test; passes on main). Fixed on the branch: gh's egress proxy runs as its own process (execFileSync git deadlocked it in-process), and the gateway tests run with PUBLIC_ORIGIN "" (the config's local origin made MCP refuse their http://h/ calls).

## Per suite, and why

| Suite | Where | Why |
|---|---|---|
| unit: apps/gateway (vitest) | pool, `cloudflareTest({ config: true })` | It calls the Worker and its DOs directly. The docs' `config` option loads cloudflare.config.ts in mode `test` (the config must handle that mode). Storage is isolated per test file. |
| unit: apps/web/test/ui.test.ts | Miniflare (startWorkers): web Build Output plus the mock gateway | It drives Chrome and axe over HTTP. The pool runs inside workerd and doesn't listen. Today it starts its own `wrangler dev`. |
| battery, api (2 shards, plus its own hosts for limits, plans, engine-size, forks-gc, repack-cap), web, signin, gh, billing, ui, tests/runner/githostd | Miniflare serve (`pnpm acceptance:serve`) | Real git, gh, Playwright, githostd and HTTP clients. They already start serve.ts, so sh-deps's serve takes wrangler out of them. Mine is dropping `serveSlot` and the wrangler-sized start timeouts. |
| upgrade | Miniflare serve for this code; the baseline's own serve for v0.2.0 | The baseline is a frozen release whose serve.ts runs `wrangler dev`. That stays until the baseline is re-pinned to a release built on cf. It's also the suite that proves the state-path compatibility (deps.md, plat-md). |
| serve | sh-deps | |
| selfhost | sh-cfdeploy | |
| paths, plugin, tsc, fmt, lint, cargo | unchanged | They start no Workers. |

**Reset.** One fresh state directory per suite's serve, which serve already makes and removes. Not a reset per check: checks isolate by unique names. A reset would mean restarting workerd and the native engine (its own data dir), 1–2 s or more across hundreds of checks. Checks that need an empty or differently configured host already start their own serve, and that's cheap without wrangler. (Waiting on lead's OK.)

**Slots.** scripts/serve-slots.ts, its tests and every `serveSlot()` call go. The slot was a backstop for wrangler-weight serves (a wrangler, a ProxyWorker, an inspector and watchers per serve). A Miniflare serve is one workerd plus the engine.
