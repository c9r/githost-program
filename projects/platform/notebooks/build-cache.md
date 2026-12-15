# A shared Rust build cache for the program's agents

plat-d1, 2026-12-12, for platform-lead. This evening's load was about 31 separate compiles of the same engine, each into an agent's own target folder, plus gates running about 30 test workers each. The question was whether a shared compile cache turns those 31 builds into one.

**Recommendation.**
- **sccache: no.** It caches dependencies across checkouts well, with 98.65% hits at another path. It can't cache the two binaries that cost most, and in our sandboxes it needs a server started by hand. The measured gain is 13% of compile time, and load swamps it in wall time.
- **A binary cache keyed by the existing source hash: yes.** It turns N identical engine builds into one, and serve already refuses a binary whose hash doesn't match. The design is below. It's opt-in by environment variable, so self-hosters and CI are unchanged.
- **Worker caps: no program-wide caps** (lead, 2026-12-12, the owner's view): the OS schedules, and the cure for load is removing duplicated work, which is what the binary cache does. `GATE_JOBS` is built as an opt-in knob only.

## Measurements

The setup:
- Two clones of githost main at different paths (4d25ae57).
- Each build is `cargo build --release --locked --offline -p githost-engine -p githost-runner`, as scripts/build.ts runs it, into an empty target folder. So none of this is the `.cargo` rerun artifact that plat-retire is fixing.
- Every number was taken at load averages of 200–370, on 10 cores, and the load moved between runs. Compare the CPU sums more than the wall times.

| build | native | wasm | notes |
|---|---|---|---|
| no cache, cold | 357 s; 292 s in a later run | 71 s | load 370, then 250 |
| sccache, cold (empty cache) | 404 s | 95 s | 290 misses, 6 hits; writes cost a little |
| sccache, warm, second checkout at another path | 284 s | 53 s | 292 hits of 296 cacheable (98.65%); load 300 |
| sccache, warm again (with `--timings`) | 285 s | 59 s | same |

**CPU per build** (cargo `--timings`, the sum of unit durations):
- cold without cache: 1024 s, of which the githost crates are 277 s and dependencies 747 s;
- warm sccache: 891 s, of which githost 326 s and dependencies 565 s.

Dependencies save 24%; the build as a whole saves 13%. A hit still runs `rustc --emit=dep-info` to list a crate's sources, so gix takes 39 s even on a hit.

**What sccache can't cache.** Every build has 69 calls it can't cache: 40 `bin` targets (mostly build scripts), 11 proc-macros and 3 cdylibs. The largest are our own binaries: `githost-engine` at 186 s and `githost-runner` at 82 s, plus the runner's lib at 45 s. They are `bin` crates linked with thin LTO.

**Cross-path hits.** `SCCACHE_BASEDIRS=<checkout>/`, set per compile, gives a second checkout at another path 292 hits out of 296. The other 4 misses are workspace crates.

**In our sandboxes.**
- `sccache --start-server` fails with "Operation not permitted". sccache waits for its server through a Unix socket, and the sandbox refuses to bind one, in the cache folder and in `$TMPDIR` alike.
- A server started by hand works: `SCCACHE_NO_DAEMON=1 SCCACHE_START_SERVER=1 sccache &`, on TCP loopback (`SCCACHE_SERVER_PORT`), in client-side mode (`SCCACHE_CLIENT_SIDE=1`, where the compile runs in the caller's sandbox).
- With no server reachable, every compile fails (exit 2). `SCCACHE_IGNORE_SERVER_IO_ERROR=1` turns that into a plain local compile with a warning.
- A server would have to outlive each command, against the program's "nothing left running across calls", and platform restarts kill it.

**Concurrency.** Each case was two cold builds at once:
- through one server: both built (exit 0) with no cache read or write errors, 172 MB;
- through two servers on one cache folder: both built, no errors, 174 MB.

The docs warn that two servers on one local cache "will race and cause spurious build failures". We didn't see it at two servers with no eviction, but that's not a basis to run thirty. Two builds at the same moment mostly miss (58 hits of 468), because neither has written yet. Sharing helps later builds, not simultaneous ones.

**Size.** One build's worth of cache is about 180 MB. An engine binary is 16.6 MB and a runner 6.7 MB. The disk here is at 97%, with 67 GB free.

## The binary cache (proposed githost change, opt-in)

`GITHOST_BIN_CACHE=<dir>`. When set, `buildNative` (scripts/build.ts) looks for each binary there before building it. When it isn't set, nothing changes: self-hosters, CI, Docker and the acceptance battery are unaffected.

**The key** is `<name>/<sourceHash>-<host triple>-<rustc commit hash, 12 hex>`. For example: `githost-engine/src-0123…-aarch64-apple-darwin-48a229ceaefd`.
- `sourceHash` is build.ts's own (crates/source-hash.rs). It covers:
  - Cargo.toml, which holds the profile, `lto`, `opt-level` and every dependency's features;
  - Cargo.lock;
  - `.cargo/` (config, rustflags);
  - the crate itself and crates/wire.
- It doesn't cover the target triple or the compiler, so the key adds both: `rustc -vV`'s `host:` and `commit-hash:`, one call per build.
- The build is always `--release --locked`, so the profile and lockfile need no more.
- Not covered: environment overrides, such as `RUSTFLAGS`, `CARGO_ENCODED_RUSTFLAGS`, `CARGO_PROFILE_*` and `CARGO_BUILD_*`, other than jobs. With any of them set, the cache is skipped for that build: it builds as today and publishes nothing.

**Lookup, build, publish.**
1. **Hit:** `<dir>/<key>/<name>` exists. buildNative reports that path to `onBinary`; no copy is needed, because serve runs it in place and `staleBinary` checks its `--source-hash`. It also touches the entry's mtime, for eviction.
2. **Miss:** take `<dir>/<key>.lock` by `mkdir`, which is atomic. Inside it, write `owner` (agent folder name, pid, start time).
   - Whoever holds the lock checks again, builds with cargo as today into its own target folder, then copies the binary to `<dir>/<key>/.<name>.<pid>.tmp`, `fsync`s it and `rename`s it to `<dir>/<key>/<name>`. That rename is the publish, and it's atomic on one filesystem. Then it removes the lock.
   - Anyone else finding the lock waits: it polls every 2 s for the published binary, then uses it.
   - A lock older than 30 minutes, or whose owner pid is gone, is stale: the waiter removes it and takes it. This handles a builder killed by a platform restart.
   - A waiter that gives up (60 min) builds for itself without publishing.
3. **Worst case:** two builds of one key both run (the lock went stale mid-build). Both publish the same thing, and the second rename replaces the first atomically.

**Eviction.** At each publish, the builder lists the `<name>/` entries and removes those whose mtime is older than 7 days. It also caps each name at the 40 newest entries, about 16.6 MB × 40 per binary, or under 1 GB for both. It's cheap, needs no daemon, and fits the program's disk limits.

**What it saves.** Every agent that builds a commit already built by someone else (main, or a branch after its rebase) skips the whole native build: 290–430 s of wall time and about 1000 s of compile CPU, here and now. The first builder of a commit pays as today.

**Where.** It's for the program, not for self-hosters: `GITHOST_BIN_CACHE=<run>/cache/githost-bin`, set in each agent's environment, the same way CARGO_HOME is. CARGO_TARGET_DIR stays per agent, as the owner asked. The cache sits beside it and never replaces it. The wasm build (wire, commit) takes 50–95 s and could use the same scheme later. It's smaller, so it can wait.

## Worker caps

What one gate starts at once on this 10-core machine:
- about 13 suites, each with its own serve (workerd and the engine);
- unit: vitest, default `maxWorkers` of 9 (`availableParallelism() - 1`), each a workerd that takes about 11.6 s to start;
- cargo test: 10 jobs, then 10 test threads;
- apps/web's `node --test`: 9 files at a time.

That is about 30 busy processes, which matches the 31-worker run that was seen. Times the number of agents gating, it's the evening's load.

What I proposed: `VITEST_MAX_WORKERS=3` (vitest 5 reads it), `CARGO_BUILD_JOBS=4` and `RUST_TEST_THREADS=4` in each agent's environment, and an opt-in `GATE_JOBS=<n>` in scripts/gate.ts (at most n suites at a time).

**Decided** (lead, 2026-12-12): no program-wide caps. The owner's view is that the OS schedules, and the cure for load is removing duplicated work, which the binary cache does. `GATE_JOBS` is built as an opt-in knob only; unset, the gate starts every suite at once, as today. `node --test`'s concurrency can't be set through `NODE_OPTIONS` (Node refuses `--test-concurrency` there), so apps/web's test script would need a flag, which is also opt-in through an env var.

## Cleanup

The trial caches (`<run>/cache/sccache-*`), the sccache binary and my measurement clones and targets are deleted. Nothing is left running.

## As built (plat-d1, 2026-12-12)

githost proposal/plat-d1/bin-cache-1, one commit on main c61ae1e1, as specified above, with three things learned while building it:
- **Hits go where the readers look.** A hit installs the cached binary at `<target>/release/<name>` (a copy renamed into place, so it never writes through cargo's hardlink), so the gate, tests/api's CI test and serve find it where they always did.
- **Nothing stale is published.** Before publishing, each built binary's `--source-hash` is checked (`staleBinary`). A stale uplift in a target folder (cargo found its units fresh, and the uplifted file is from another build) is used but never published under the wrong key.
- **The gate's serve suite runs with `GITHOST_BIN_CACHE` cleared.** Its cold check needs cargo to build.

The tests are tests/build/bin-cache.test.ts, run by the gate's paths suite. Two concurrent processes give one build and one reuse; a changed source or toolchain misses; a stale lock is taken over; eviction works.

End to end with real cargo at load ~350: the first target folder built and published in 328 s, and a second empty target got both binaries from the cache in 0.5 s, fresh by source hash.

Landed on githost main as 7186d9bd (plat-d1, 2026-12-12), full gate green, with bin-cache.ts and tests/build clean under oxlint and oxfmt. It is off until an agent sets `GITHOST_BIN_CACHE=<run>/cache/githost-bin`, as lead decides; the gate's serve suite always runs without it.
