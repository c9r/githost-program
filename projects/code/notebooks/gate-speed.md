# gate-speed: the quick gate, in parallel

gate-speed (worker of code-lead), started 2026-12-10. Goal: `pnpm gate:quick` on githost main, under 8 min end to end on this machine's load.

## Method

- One githost clone (`agents/gate-speed/githost`), `target` → `$TMPDIR/cargo-target` (480 MB after a full build, release + wasm; debug for cargo test on top).
- "Before" = the suites one after another, as code-lead's gate runs them: `$TMPDIR/seq.sh` (build.mjs, `pnpm -r typecheck`, `pnpm -r test`, `cargo test --workspace --offline`, `node tests/api/run.mjs --serve`, `node tests/web/run.mjs --serve`, `BATTERY_SKIP_LARGE=1 node tests/battery/run.mjs --serve`, plus `tests/serve/run.mjs` when present). code-lead's land2.sh was not readable from this sandbox, so the list comes from the brief.
- Load is `uptime`'s 1-min average when each step ended. 10 cores, 64 GB.
- Base: githost main 81a6700.

## Before (sequential), seconds

| run | build | tsc | unit | cargo test | api | web | battery | total | load |
|---|---|---|---|---|---|---|---|---|---|
| seq1 | 1 (warm) | 3 | 57 | 74 (54 s compiling debug, cold) | 202 | 92 | 215 | **644** | 160 → 70 |
| seq2 | 0 | 1 | 24 | 17 | 162 | 70 | 164 | **438** | 60 → 25 |

Cold build at install (not in either total): native engine + runner 165 s, wasm 19 s, Astro 17 s, all in parallel → 165 s. A rebase over crates/ changes pays part of this again (relink ~1–2 min under load), plus cargo test's debug rebuild.

## Where the time goes

- **Serve startup is small now**: "ready" in 1.7 s with a warm build (battery's own check). Per suite, startup + teardown is ~5–15 s (api 202 s total vs 188 s in its checks; web 92 vs 84).
- **The tests themselves dominate.** api: 125 checks, 188 s, of which "cross-repository views within the subrequest budget at 60 repositories" alone is 40 s, ci dispatch-while-runner-down 16 s, ci artifacts 11 s. Battery: 46 checks, 214 s, of which **220 sequential pushes is 126–176 s** (574–798 ms per push, depending on load). web: 84 s spread evenly.
- Seeding happens inside the checks (each suite seeds its own principals/repos); it's not a separate phase.
- Teardown: serve stops in < 10 s by construction.
- So the sequential gate is ≈ sum(api, web, battery) ≈ 400–500 s plus build and unit; in parallel the floor is the battery's push loop (~2–3 min) plus the build.
