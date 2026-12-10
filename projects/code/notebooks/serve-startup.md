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

Current: none pushed yet; gate: not run; next: parallel build + input-hash skip + postinstall prebuild in scripts/build.mjs and serve.mjs.
