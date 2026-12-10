# Measurements

## 2026-12-09, push-perf: reproducing

Machine: arm64 macOS, Apple git 2.50.1, githost 7c17170, `pnpm acceptance:serve` fresh per run, stock `git push` with empty global config (postBuffer 1 MiB, so chunked). Sandbox load is not controlled: other agents run; `uptime` showed load 57–96 during the owner-shape runs.

**Our battery's repo** (bench/gen.mjs = tests/battery generateLarge; 282.6 MB, 121 commits, 3,114 objects, one pack):
- packed: 11.4, 11.5, 12.1, 12.3, 14.2 s; one cold first run 19.6 s. Loose (no repack): 16.2, 16.5 s.
- Server split (engine log): intake+index 6.3–7.2 s (~40 MB/s through workerd), check 0.93–1.1 s, R2 store 2.8–3.3 s (4×64 MiB parts at ~650–1000 ms each), sequential.
- Curl trace: upload sent at +7.1 s, response at +11.4 s.
- HISTORY=150 first: 12.5 s. Repack alarms of the history repo finish in ~15 ms each; not a factor.

**Owner's shape** (bench/gen-owner.mjs: fast-import, 3,000 commits, 2,000 texts, 40 × 256 KB binaries, one rewritten every 3rd commit, gc --aggressive → 59,469 objects, 274.5 MiB pack; gc took 455 s, cache it):
- HISTORY=150, then push: **137.7 s**. Engine: received+indexed 50.1 s, check **82.9 s**, store 4.1 s.
- No history, load ~96: **190.7 s**. Engine: received+indexed 67.8 s, check 101.9 s.
- Client alone (`git pack-objects --stdout --revs` of main): 1.0–1.4 s. Not the client.
- Engine alone, body POSTed by curl straight to its port (no workerd): index **1.1 s** (Content-Length) / **1.6 s** (chunked); check 99.5 s / 161.7 s. `git index-pack` of the same pack: 2.7 s.

**So:**
1. The check is the biggest cost and it's algorithmic: for every object it does `try_header` + `find` on the staged odb, each resolving the whole delta chain from scratch (aggressive gc: depth up to 50), with no cache; and `live.exists` on an odb whose misses may trigger a store refresh. Cost grows with objects × chain depth, which is why our battery (3k objects, shallow) never showed it.
2. Intake through workerd: the engine indexes a chunked 286 MB body in 1.6 s when fed directly, but 50–68 s via the gateway under load (7 s at lower load with the other repo). The byte path through wrangler dev/workerd is CPU-bound and degrades with machine load.
3. R2 store runs after the check, serially: 3–4 s that could overlap intake.
