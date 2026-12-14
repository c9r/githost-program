# Install: where `pnpm install --frozen-lockfile` spends its time (plat-record, 2026-12-13)

The owner measured 263–299 s for `pnpm install --frozen-lockfile` on a clean checkout. Below is where that time goes, measured step by step on githost main as of 2026-12-13, after the strict-TS piece 6 landings.

## Method

`projects/platform/tools/install-timing.ts <checkout> <log> [cold|warm]` runs `pnpm install --frozen-lockfile --reporter=append-only` in a fresh `git clone`. It stamps every output line with the seconds since the start, then reads the phase ends from the markers that pnpm, cargo and `scripts/build.ts` print. `GITHOST_BIN_CACHE` is always unset, because a person setting up githost has none.
- **cold:** an empty `CARGO_HOME`, pnpm store, npm cache and `CARGO_TARGET_DIR`, so every crate and package is downloaded and everything is compiled.
- **warm:** the program's own cargo home and pnpm store, already populated. The target directory is still the clone's own `target/`, so it starts empty. That is the owner's case on every fresh clone, even when their caches are warm.

This machine is shared: 10 cores, with load averages of 30–290 during these runs from other agents' builds and suites. So wall times are high and noisy. CPU time and the order of phases are the steadier signals.

## Where the time goes

Cold (load about 33–100), total **252 s**:

| s | phase |
|---|---|
| 0–17 | pnpm resolves, downloads and links 489 packages |
| 17–25 | dependency lifecycle scripts (esbuild, workerd), no output |
| 25–42 | root `postinstall`: `cargo fetch --locked` downloads the crates (17 s) |
| 42–252 | `scripts/build.ts --prebuild`. Four builds run in parallel: MCP views 0.2 s, web (Astro) 41 s, wasm (wire and commit) 46 s, and the **native engine and runner, 211 s** |

Warm downloads, cold target (load about 75–100), total **158 s**. pnpm takes 3 s (everything reused), there's no fetch, and the prebuild's native build takes 155 s. Web is 29 s and wasm 36 s, both underneath it.

Repeat install in the same clone: **0.4 s**. The lockfile is unchanged, so pnpm doesn't even run the postinstall.

**The native release build of githost-engine and githost-runner is 80–98% of the install.** Downloads, cold, are about 40 s. Everything else runs in its shadow.

Inside the native build (cargo `--timings`, cold target):
- About 290 crates compile in parallel for roughly the first 50 s (under load).
- Then two serial tails: the runner's bin crate (18 s) and the **engine's bin crate (82 s)**. Each tail includes the thin-LTO link across every dependency.
- The engine's tail sets the end of the install.

## Tried: LTO off (rejected)

`lto = "thin"` has been in Cargo.toml's release profile since the first commit, never measured. Measured now:

| build | thin LTO | no LTO |
|---|---|---|
| engine crate alone (touch, rebuild) | 119 s wall, 211 s CPU | 31 s wall, 76 s CPU |
| engine + runner, cold target, CPU (2 runs each, alternating) | 371, 385 s | 367, 327 s |
| same, wall | 142, 229 s | 363, 115 s (load swamps it) |

So LTO adds about 135 CPU-seconds to the engine's serial tail. Total CPU barely changes, because without LTO the dependencies do their own codegen in parallel instead. The cost was the next row. Battery large phase, the owner-shaped 273 MiB repository, alternating, two pairs:

| | thin LTO | no LTO |
|---|---|---|
| push | 12.7 s, 24.2 s | 17.9 s, 41.0 s |
| clone | 4.9 s, 11.1 s | 5.9 s, 13.6 s |

No LTO was slower in both pairs, by roughly 20–40% on push. The owner times exactly this, so LTO stays. All runs passed.

## What a person should have to wait

Compiling a Rust host from source once, at about 2.5–4.5 minutes, is defensible for a first setup. Paying it again on every fresh clone whose Rust sources haven't changed is not. That is the acceptance battery: it clones fresh on every move of main. Since 2026-12-11, only 47 of main's 646 first-parent commits (7%) touched any of the native binaries' inputs (`Cargo.toml`, `Cargo.lock`, `.cargo`, `crates/`). So about 93% of those installs rebuild byte-identical binaries.

The program already has the mechanism: `GITHOST_BIN_CACHE` (scripts/bin-cache.ts). It keys binaries by their source hash, the host triple and rustc's commit, re-checks the hash before serving, and refuses flags the hash doesn't cover. It's opt-in, so a person's clone never uses it.

**Proposed (to platform-lead):** default the bin cache to a per-user cache directory (`$XDG_CACHE_HOME/githost/bin`, else `~/Library/Caches/githost/bin` on macOS or `~/.cache/githost/bin`), with a small KEEP for people. Then an install whose Rust sources are already built takes the download time plus the wasm build, about 40–90 s here, instead of about 250 s.
- What it costs: about 33 MB per cached source hash, outside the checkout, as cargo's and pnpm's caches are.
- What it changes: the owner's install timing would show the cached case on most moves, and the cold case only when Rust changes.
- The decision is the lead's or the owner's: it changes what the owner's instrument measures, and it writes outside the checkout by default.

**Decided and built, githost main 980683fc** (lead: yes, 2026-12-13, with conditions: keyed and verified by source hash, the platform's per-user directory, a small KEEP, an off switch in the selfhost and contributing docs, a CHANGELOG line, and only the user's own builds). The bin cache is on by default in `<per-user cache>/githost/bin` with KEEP 4, and off with `GITHOST_BIN_CACHE=off`. The directory is made 0700. A directory or binary owned by another uid, a symbolic link, or writable by group or others is not used. `tests/serve`'s cold check turns it off itself.

Before and after, same tool, warm downloads, each in a fresh clone with its own empty `target/` (the owner's case):

| | before (main) | after, first clone (fills the cache) | after, next clone |
|---|---|---|---|
| total | 158 s (load ~75–100) | 251 s (load ~100–255) | **34 s** (load ~210–255) |
| native | 155 s compiled | 242 s compiled | 0.6 s from the cache |
| tail | the engine | the engine | wasm 30 s, web 29 s |

The first clone does the same work as before; its higher wall time is the load. A fresh clone whose Rust sources are already built now waits for the wasm and web builds, about half a minute, instead of the native build.

Not pursued:
- **Prebuilt release binaries downloaded at install.** These would make even the first install fast, but they need publishing, which is a reserved call.
- **Building only the engine at install.** The engine and runner share one cargo invocation on purpose (build.ts: different features of shared dependencies), and the engine's tail, not the runner's, sets the end.

The owner's path, checked on the second fresh clone (cache hit), with no `GITHOST_BIN_CACHE`: install, then `node tests/battery/run.ts --serve` (acceptance:serve plus the full battery, the large phase included). 56 passed, 0 failed. The gate's serve suite also passes; its cold-engine check turns the cache off.
