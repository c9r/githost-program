# Notebook: `pnpm acceptance:serve` startup time

## 2026-12-09 serve-speed: baseline at githost b15cba6

Machine: 10 cores, shared with other agents (load varies; numbers are ±20%).
Method: `$TMPDIR/.../ts.mjs` wrapper timestamps every output line of a command; READY is the
"githost ready" line.

**Cold, end to end** (fresh `git clone`, `pnpm install --frozen-lockfile`, then serve): **122.5 s** to ready.

| step | s | notes |
|---|---|---|
| cargo native (`-p githost-engine -p githost-runner`, one invocation) | 89 | serial with everything below |
| cargo wasm (`githost-wire`, wasm32) | 12.4 | waits for native: same target dir lock |
| Astro build | ~12 | |
| engine + runner start (serial) | 0.4 | |
| wrangler start to ready | 8.6 | first workerd launch in the checkout; ~1.5 s warm |

Separately on another fresh clone, built one by one: engine alone 149 s, then runner 63 s,
wasm 18 s, Astro 11.8 s.

**Warm** (second run, nothing changed): **5.7 s**: cargo no-ops 0.5 s, Astro rebuilds anyway
3.3 s, engine+runner 0.6 s, wrangler 1.5 s.

Findings:
- Two cargo processes on one target dir serialize ("Blocking waiting for file lock on build
  directory", checked on cargo 1.98). The wasm build needs its own `--target-dir` to overlap.
- Building `-p githost-engine` and `-p githost-runner` separately and then together rebuilds
  ~100 s (feature unification differs per package set). serve always builds them together, so
  it is consistent; anyone building one alone in the same checkout costs the next serve that.
- Touching `crates/wire` rebuilds engine+runner natively (64 s; thin LTO relink).
- **Network after install**: wrangler does an npm update check (banner "update available") and
  miniflare fetches `Request.cf` from workers.cloudflare.com (3 s timeout) on every start, twice
  (gateway and web). Off with `WRANGLER_HIDE_BANNER=true` (skips the update check; see
  `printWranglerBanner`) and `CLOUDFLARE_CF_FETCH_ENABLED=false` (miniflare `setupCf`).
- Astro has no output cache: it rebuilds in 3–4 s warm, 12 s cold.

## 2026-12-09 serve-speed: the change (githost proposal/serve-speed/1, 2b13030)

What changed (scripts/build.mjs, scripts/serve.mjs, package.json postinstall, deploy-dry-run awaits build):
- **Parallel builds**: native (engine+runner, one invocation, unchanged flags plus `--offline`),
  wasm (`--target-dir target/wasm`, so it doesn't wait on the native build's lock) and Astro run
  at once. Wire.wasm is copied only when its bytes differ.
- **Astro skip**: sha256 over apps/web (minus dist, node_modules, .astro, .wrangler, test),
  apps/gateway/src (web imports a type from it), pnpm-lock.yaml, package.json,
  pnpm-workspace.yaml, node version, PUBLIC_*/ASTRO_* env; stamp at apps/web/dist/.githost-build,
  removed before a rebuild and written after success.
- **Build lock** per checkout (target/.githost-build.lock, pid inside, a dead owner's lock is
  taken over): two serves starting together would otherwise run Astro into one dist.
- **Start as soon as possible**: serve picks the engine/runner loopback ports up front (both held
  open until both are picked), so engine+runner start when the native build ends and wrangler
  starts when wasm+web are built, side by side. "ready" is still printed only after engine and
  runner said "listening" and /healthz (run id) and /signin answer.
- **No network after install**: `WRANGLER_HIDE_BANNER=true` (no npm update check),
  `CLOUDFLARE_CF_FETCH_ENABLED=false` (no Request.cf fetch). Checked: the sandbox logged 2
  denied workers.cloudflare.com requests per old run, none per new run.
- **`--inspector-port 0`**: one warm run failed with "Address already in use (socket
  direct:1:default)": wrangler's devtools inspector defaults to 9229, checked free then bound
  later, so every wrangler on the machine races for it. Port 0 lets workerd pick. Pre-existing
  flake, not caused by the port pre-pick.
- **Prebuild at install**: postinstall is `cargo fetch --locked && node scripts/build.mjs
  --prebuild`. Network is allowed during install and the build needs none. `--prebuild` never
  fails the install (serve builds again and reports); `GITHOST_SKIP_PREBUILD=1` skips it.
  Checked: pnpm runs the root postinstall after apps/web's node_modules are linked, and cargo
  run from pnpm's environment fingerprints the same as from serve (serve's cargo is a 0.4 s no-op).

Measurements (same loaded 10-core machine, ±20%; s to "ready"):

| case | before (b15cba6) | after (2b13030) |
|---|---|---|
| cold: fresh clone, install, serve | 122.5 (install 19) | **7.1** (install 121: build moved there) |
| cold, prebuild skipped | 122.5 | 126.0 |
| warm, 4 alternating runs | 12.5, 8.0, 7.2, 11.7 | **2.4, 2.5, 2.0, 4.8** |

Breakdown after, cold with prebuild: cargo native no-op 0.6, wasm no-op 0.4, Astro skipped 0.0,
engine+runner up at 1.2, wrangler (first workerd launch in the checkout) to ready 6.6.
Breakdown after, cold without prebuild: Astro 16.2 and wasm 20.5 in parallel, gateway starting
at 20.6; native 125.1 (slower than the baseline's 89 from load and from sharing cores with the
wasm/Astro builds); ready 0.9 s after native. Prebuild during install: Astro 16.3, wasm 18.3,
native 107.5, all 107.5.

Conclusion: cold time is the native cargo build (90–125 s), which only prebuild at install
removes from time-to-ready; parallelism hides wasm, Astro and wrangler behind it.

Dead end / not done: profile changes (`lto = "thin"`, opt-level) would shorten the native build
but cost engine speed in the battery's large-repository timing, and Cargo.toml isn't this
stream's; left as is.

Current: none pushed yet; gate: not run; next: parallel build + input-hash skip + postinstall prebuild in scripts/build.mjs and serve.mjs.

Current: githost proposal/serve-speed/1@45a1f75 (local, not pushed; parallel cached build, prebuild, offline wrangler); gate: running on 2b13030 (differs only in a log line); next: gate green -> rebase on main, push to main, report to code-lead.

## 2026-12-09 serve-speed: gate, runner after ready, and what's next

Gate on proposal/serve-speed/1 (now ba243f5, rebased on 006a7ba): api ✓, web ✓, cargo test ✓,
`BATTERY_SKIP_LARGE=1` battery 45/45 ✓. Full battery twice 52/55: every large push/clone/fsck
passes, the 283 MB import fails ("complete: HTTP 422 … An IO operation failed while streaming an
entry"; then "fetch failed (UND_ERR_HEADERS_TIMEOUT)" at 339 s). Lead: not disk. The engine reads
the import back in tiny chunks and passes the 300 s timeout under load; push-perf's intake fix
cures it. Same-machine main (006a7ba) battery: import passed at 288–290 s, just under the timeout. Third
run of mine in progress.

Runner after ready (lead's order, agreed with ci-lead): proposal/serve-speed/2 @ 60b624f.
- Still one cargo invocation for both binaries. Measured why: building `-p githost-engine` and
  `-p githost-runner` separately rebuilds githost-wire and relinks the other binary on every
  switch (65 s, 64 s, then 110 s for both together), because the runner turns on features of
  shared dependencies (serde_json preserve_order). `--config resolver.feature-unification="workspace"`
  is accepted by cargo 1.98 but didn't stop the flip in a test.
- `--message-format=json-render-diagnostics`: serve starts the engine when cargo reports its
  binary; the runner is spawned only after "ready" ("[serve] runner up on …" or "runner not
  started: …; serving on without it"); its exit never stops serve.
- Warm: engine up 1.0 s, ready 7.3 s, runner up 7.4 s. ci-lead ran test:api on /2 merged with
  main 0a36366 (gateway queues dispatches while the runner is down): all pass incl. real-runner e2e.

Disk (lead's ask): target in a gate checkout = 1.4 GB: debug 908 MB (deps 751, incremental 105;
from `cargo test --workspace`), release 495 MB, wasm 49 MB. Staged, not yet committed or measured:
`[profile.dev] debug = "line-tables-only"`, `incremental = false`, `[profile.dev.package."*"] debug = false`.
On "unify test and serve profiles": `cargo test --release` would share serve's release deps but
every test binary gets a thin-LTO link (~1 min each). The plan is to keep dev for tests, trimmed.

Current: githost proposal/serve-speed/1@ba243f5 (pushed? no: local; parallel cached build, prebuild,
offline wrangler); proposal/serve-speed/2@60b624f (pushed to origin; runner after ready);
gate: /1 short gate green, full battery rerun in progress (only import fails so far); next: land /1,
rebase+gate /2, measure+commit the dev profile trim.

## 2026-12-10 serve-speed: landed on githost main at cf1ff29

githost main a06d1a3..cf1ff29: 4af82a2 (parallel, cached build; prebuild at install; no
network after install; inspector port 0), 0ce0dd5 ("web build: cached"/"rebuilt", for web-lead),
cf1ff29 (CARGO_TARGET_DIR honoured, `.gitignore` `/target` so a target symlink is ignored, build
lock in node_modules/ so it stays per checkout when the target is shared).

Gate: full on ba243f5 (same scripts): battery 55/55 (import 140 s), api, web, cargo test.
The two full batteries before it failed only the 283 MB import (339 s > 300 s timeout under load;
lead: known engine read-back issue, push-perf fixes it). Same-machine main 006a7ba passed
import at 288–290 s. Quick gates (api, web, BATTERY_SKIP_LARGE 45/45, random ports) green on
every rebase: 49d6c84, 35729b1, d11e6f9, 6b4790c, e58f9f5. Main moved during four of them.
code-lead agreed: when the commits rebased over touch none of scripts/, package.json,
.gitignore, pnpm-lock.yaml or Cargo.*, push after one serve and the short battery.

Before → after, this machine (loaded, ±20%), seconds to "ready":
- fresh clone → `pnpm install` → serve: 122.5 → 7.1 (install 19 → 121; the build moved there)
- fresh clone with GITHOST_SKIP_PREBUILD=1: 122.5 → 126 (native cargo dominates either way)
- warm, nothing changed: 7.2–12.5 → 2.0–4.8

Current: githost main@cf1ff29 (landed); proposal/serve-speed/2@b45cdec (runner after ready,
rebased on cf1ff29, pushed); gate: /2 full gate running; next: land /2, then measure and land
the dev-profile disk trim (staged in a stash in my githost checkout).

## 2026-12-10 serve-speed: runner after ready (full gate) and Rust target sizes

proposal/serve-speed/2 @ b45cdec (runner after ready, rebased on cf1ff29; the conflict with
CARGO_TARGET_DIR resolved by using the binary path cargo reports): full gate green: api (incl.
"ci: end to end with the real runner" PASS), web, battery 55/55 (large push 134 s, clone 8 s,
import 64 s), cargo test.

Rust target sizes, gate clone (target symlinked to $TMPDIR/cargo-target per lead's disk rule):

| part | before | after (3063cb2) |
|---|---|---|
| target/debug after cold `cargo test --workspace --no-run` | 937 MB (deps 764, incremental 120) | **438 MB** (deps 391, incremental 0) |
| cold test build time | 32.6 s | 24.6 s |
| target/release (serve, engine+runner) | 495 MB | 495 MB (unchanged) |
| target/wasm (wire for wasm32, own dir so it builds in parallel) | 49 MB | 49 MB |
| whole target for a gate checkout | ~1.48 GB | ~0.98 GB |

Accumulated before cleanup: target/debug had grown to 1.5 GB over several SHAs (incremental
dirs pile up); without incremental it stays near one build's size.

Change (proposal/serve-speed/3 @ 3063cb2): `[profile.dev] debug = "line-tables-only"`,
`incremental = false`; `[profile.dev.package."*"] debug = false`. cargo test --workspace green.
Profiles: serve builds release only, tests build dev only, the wasm build has its own dir; nothing
is built twice in one profile. Not unified: `cargo test --release` would reuse serve's release
deps but give every test binary a thin-LTO link (~1 min each), slower than the 24.6 s dev build.

Current: githost main@cf1ff29; proposal/serve-speed/2@b45cdec (gated full) and
proposal/serve-speed/3@3063cb2 (pushed); gate: green; next: after push-perf lands, rebase,
serve + short battery, lock free → push /2+/3 to main.

## 2026-12-10 serve-speed: runner after ready and dev-profile trim landed at githost 2db4f28

githost main 9c850cc..2db4f28: 9e28d51 (runner built in the same cargo invocation as the engine;
serve starts the engine when cargo reports its binary and the runner only after "ready"; a runner
failure never stops serve), 2db4f28 (dev profile: target/debug 937 → 438 MB).
Gates: full on b45cdec (api incl. real-runner e2e, web, battery 55/55, cargo test); quick on
2db4f28 after rebasing over main's serve.mjs HOOK_BACKOFF var and @octokit/rest (fresh install;
api incl. e2e, web, BATTERY_SKIP_LARGE 45/45). Main had moved over package.json/pnpm-lock/serve.mjs,
so the full quick gate ran, not the light exception.

Where time to ready goes now (warm, b45cdec in the gate clone): cargo no-op 0.6 s, engine up 1.0 s,
wrangler 5–6 s (most of what's left; first workerd launch in a checkout is the slowest), runner up
~0.1 s after ready. Fresh clone: the build runs in `pnpm install`; serve ~7 s.

Open, not mine to change: wrangler logs "EMFILE: too many open files, watch" at start (its file
watchers; harmless). Cold native cargo (~90–125 s) is the remaining cost of a fresh clone, now
paid at install; profile changes to shrink it would trade engine speed.

Current: githost main@2db4f28 (everything landed; proposal/serve-speed/1–3 are merged);
gate: green; next: nothing pending. Ideas if wanted: start wrangler's workerd warm-up earlier.
