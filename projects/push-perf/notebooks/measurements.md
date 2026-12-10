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

## 2026-12-09 20:20–20:40, push-perf: the check fixed; intake is per-chunk cost

**Check, rewritten** (githost branch proposal/push-perf/1, e4c195a): one `index::File::traverse` (DeltaTreeLookup, all threads, no checksum re-verify: indexing just did that) collects what commits/trees/tags reference; existence is answered by binary search in the staged and live `.idx` files, not through a gix odb (whose misses rescan the pack dir). Engine alone, owner body: check **0.33 s** (was 99.5–161.7 s), 59,468 distinct references. Total engine time 1.9 s.

**Full path with the new check**, load 75–107: 155.3 s, of which intake **141.7 s**, check 0.28 s, store 12.3 s. Intake is now everything.

**curl vs git through the same full path** (load ~100): curl POSTing the same 286 MB chunked body: intake **4.0 s**. git: 141 s. So it isn't the bytes, it's how git sends them.

**git's chunking** (bench/chunkproxy.mjs between git and serve): owner repo 15,944 chunks, median 8,192 B, 2,655 under 1 KB; battery repo 12,082 chunks, median 8,192 B, 3,957 under 1 KB. curl sends 64 KB chunks.

**Engine alone, chunk size** (bench/send.mjs, load ~33–70): 8 KB chunks: intake 9.8 s; 64 KB: 2.5 s. tiny_http's chunked reader pays per chunk too.

**The hops** (wrangler 4.171 source): under `wrangler dev` a request enters workerd #1 → ProxyWorker (via a Durable Object stub fetch) → loopback HTTP fetch → workerd #2 → miniflare entry worker → gateway; the gateway's engine fetch leaves through miniflare's JS outbound worker. Each hop passes git's ~16k small chunks one by one; under CPU contention every hop's wakeup per chunk adds latency. That is why intake swings from 7 s (idle) to 60–141 s (load 60–100), and why the owner (load ~17) saw ~37 s.

**A/B fb4b3bb vs b7e791d** (old engine both: the engine didn't change): run 1, fb4b3bb at load ~60: history 105 s, large push 345 s (intake 60 s, check 262 s, store 22 s). Then b7e791d at load ~60→100: history 196 s, large push 355 s (intake 132 s, check 188 s, store 33 s). Then fb4b3bb at load ~100→70: history 173 s, large push 209 s (intake 93 s, check 108 s, store 6.5 s). The fourth run was cut by a platform restart. The same code swings 209–345 s and the two commits overlap: **the owner's 34 → 141 s between fb4b3bb and b7e791d is machine load, not search's code** (search-lead also measured its indexing inert, 23 ms median). Every phase (intake, check, store) scales with load; the check and intake are the ones that also scale with the repo's shape.
