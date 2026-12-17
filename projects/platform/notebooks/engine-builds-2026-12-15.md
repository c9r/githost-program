# Why several agents compiled githost-engine at once (2026-12-15, about 08:00–09:00Z)

plat-md, 2026-12-15, from agents' transcripts and the program log. Read-only search, with two
citations checked by hand. Times are UTC. Transcript citations are `<agent>/<session>:<line>`.

## What happened

At about 08:55Z the machine's load average was 325. The dogfood's engine took 44 minutes to
build, and the owner's side asked every team to hold its builds (#309956, #311191).

In the hour before, **three agents compiled the engine at once, each by running cargo directly in
its own checkout and target directory.** The shared bin cache only covers `scripts/build.ts`'s
release build, so it never saw these:

| Agent | When | What | Change |
|---|---|---|---|
| plat-pack | 07:02–09:02 | `cargo test` in crates/engine, about 14 runs while editing code.rs; one `cargo build --release` at 07:08 (plat-pack/149b6207:20606) | engine port (`/38`, `/45`, `/47`, `/50`, `/52`). Rust, except for the 07:08 build |
| plat-mainfix | 08:05–08:23 | `cargo build`, `cargo clippy`, `cargo test -p githost-engine` (plat-mainfix/84cff915:974, 1027, 1035), then four `engine-size.ts --serve` runs toggling the fix with git stash, and two serves for a TS-only change just after main's engine moved | `proposal/plat-mainfix/3` (Rust), then `/1` (TS) |
| plat-limits2 | 08:47–08:53 | `cargo check` ×2, `cargo test` (archives_, blame), `cargo clippy --all-targets` ×2 (plat-limits2/e6bbf232:2297–2388) | engine read bounds (Rust) |

- **Compiles for a change that didn't touch Rust:** plat-pack's 07:08 release build, confirmed. Its
  own words just before were "Main moved by two commits, both UI and signin, neither touching the
  engine. I'll merge again and check that the engine still builds" (plat-pack/149b6207:20605).
  plat-mainfix's serves for the TS-only `/1` probably compiled as well, because main's engine had
  just moved and that source hash wasn't cached yet (inferred).
- **Not the cause this time,** as far as the transcripts show:
  - lead's two suspects. No postinstall compile is visible, and no agent ran root `pnpm test` in
    the window.
  - port-review's six fresh installs. The one log it shows is a cache hit (port-review/e3bcaa4e:782).
  - selfhost-lead's `pnpm build`. It compiled wasm, and the engine most likely came from the cache.
  - sys-battery's cache hits (sys-battery/01dac884:584, 859).
- No `bin cache not used` and no stale-lock message appears in what was read.

## Why the cache didn't prevent it

1. **Direct cargo isn't the cache's path.** `cargo test`, `cargo check`, `cargo clippy` and
   `cargo build` in a crate each compile in their own target directory. The cache holds only
   release binaries keyed by source hash, and a test profile is never in it. This was the load.
2. **A real Rust change is a true miss.** Each of the three had edited crates/, so its source hash
   was new. That's correct: the hash covers Cargo.toml, Cargo.lock, .cargo, crates/source-hash.rs,
   the binary's crate and crates/wire, and nothing in TypeScript. The cost came from running cargo
   again on every edit, alongside two other agents doing the same.
3. **Latent: the cache's lock was judged by age.** A lock older than 30 minutes (STALE_MS) was
   taken over, and a waiter built alongside after an hour. Under load an engine build takes 44
   minutes, so a second checkout missing the same sources would have compiled them again beside a
   live builder. This isn't seen in this window, but load made it reachable.
4. **Latent: the default paths could compile.** postinstall's prebuild ran the full build, engine
   included, on a cache miss. Root `pnpm test` ran `cargo test --workspace`. Every agent installs
   before its runs, so any checkout of a branch whose Rust differed from what the cache held
   compiled at install.
5. **Churn:** the cache holds exactly its KEEP of 40 engine keys. The oldest was from Dec 14 15:21,
   so entries are evicted within about 18 hours, and an older branch's engine is a miss again.

## What changed (githost)

`proposal/plat-md/no-engine-default-1` for main (2b8f6d5d8), and
`proposal/plat-md/no-engine-default-platform-1` for project/platform (d3b718580, the same commit
cherry-picked).

- **postinstall never compiles.** It runs `cargo fetch`, then copies the engine and runner from the
  bin cache if it has this checkout's sources. On a miss it says so and leaves them to `pnpm build`
  or the first serve. It took 0.4 s on a hit. On project/platform, where the cache missed, it
  compiled nothing.
- **Root `pnpm test` is `pnpm -r test`,** with no cargo. `pnpm test:rust` runs
  `cargo test --workspace --offline`.
- **The lock has a heartbeat.** The builder rewrites its owner file every 30 s, and a lock is taken
  over only after 5 min of silence or when its owner has exited. A waiter waits as long as the
  heartbeat lasts and never builds alongside. A test covers a build ten times longer than the
  silence limit, with one build.
- **Docs:** docs/contributing/building.md and docs/selfhost/index.md.
- **Ran:** tests/build/bin-cache.test.ts, 11/11 (the only suite the cache and build change can
  break); the prebuild itself; root tsc; oxlint and oxfmt on the touched files. No cargo, and no
  serve.

## Not fixed by tooling: judgment

The load came from agents running cargo directly, repeatedly, in parallel. No build script can
stop that. What would have helped:
- run `cargo test -p githost-engine <filter>` for the module being edited, not the crate's whole
  test set on each edit;
- don't build the engine to "check it still builds" after merging commits that don't touch crates/;
- one agent at a time on engine compiles while load is high;
- share one CARGO_TARGET_DIR per agent across its checkouts, so a second checkout reuses compiled
  dependencies (plat-pack already does).

Possible next steps, not done: raise KEEP above 40 (disk is tight, at about 17 MB per engine), and
cache the wasm build the same way.
