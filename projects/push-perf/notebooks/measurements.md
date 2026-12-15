# Measurements

## 2026-12-09, push-perf: reproducing

Machine: arm64 macOS, Apple git 2.50.1, githost 0ebbaf2, `pnpm acceptance:serve` fresh per run, stock `git push` with empty global config (postBuffer 1 MiB, so chunked). Sandbox load is not controlled: other agents run; `uptime` showed load 57–96 during the owner-shape runs.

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

**A/B 58ec9b2 vs 988b2db** (old engine both: the engine didn't change): run 1, 58ec9b2 at load ~60: history 105 s, large push 345 s (intake 60 s, check 262 s, store 22 s). Then 988b2db at load ~60→100: history 196 s, large push 355 s (intake 132 s, check 188 s, store 33 s). Then 58ec9b2 at load ~100→70: history 173 s, large push 209 s (intake 93 s, check 108 s, store 6.5 s). The fourth run was cut by a platform restart. The same code swings 209–345 s and the two commits overlap: **the owner's 34 → 141 s between 58ec9b2 and 988b2db is machine load, not search's code** (search-lead also measured its indexing inert, 23 ms median). Every phase (intake, check, store) scales with load; the check and intake are the ones that also scale with the repo's shape.

## 2026-12-09 21:00–21:40, push-perf: git vs other senders; store overlap; dev proxy

**git vs an 8 KB-chunk sender, same serve, interleaved** (load 90–130, new check): git intake 228.6 s and 47.6 s; bench/send.mjs (same body, 8 KB chunks) 2.4 s and 2.3 s. Chunk size alone doesn't explain git.

**git's exact bytes replayed** (bench/record.mjs records git's connection through a forwarding proxy; bench/replay.mjs replays the POST at full speed, load ~60): git through the recorder: intake 5.3 s (git finished sending in 2.7 s), store 15.8 s, total 21.8 s. Replay of the same bytes: intake 2.1 and 2.2 s. The bytes and framing are fine; what costs is the timing (git trickles ~10k reads of mixed size; every one crosses every hop by itself) and, above all, load. Earlier, via chunkproxy at load ~97, intake was 23–75 s.

**The store is serial and slow through the same hops**: 5–33 s for 286 MB, after the check. Overlap written (githost-dev, crates/engine/src/store.rs): pack bytes are teed as indexing reads them, 64 MiB parts go to 3 upload threads while intake continues; a pack too small for a part is one put as before; a pack that fails or holds nothing new is aborted (multipart deleted); if the streamed byte count differs from the pack file, it falls back to uploading the file. Same 64 MiB parts, one R2 call per internal request: body caps and the subrequest budget unchanged. Measured at load 130 (gate running alongside): parts 1–3 uploaded during intake; after the check only 4.5–5 s remained (was 11–33 s serial).

**wrangler dev's hops** (wrangler 4.171 / miniflare 5): client → workerd #1 (miniflare entry → ProxyWorker default export → Durable Object stub `fetch` → ProxyWorker DO → `fetch(userWorkerUrl)` over loopback HTTP) → workerd #2 (miniflare entry worker → gateway) → `fetch(ENGINE_URL)` through miniflare's JS outbound worker → engine. The engine's R2 writes come back the same way in. In production: Cloudflare's edge → the Worker, and the Worker's Container binding fetch → the Container. ProxyWorker and the second workerd exist only for wrangler dev's hot reload and inspector, which acceptance:serve doesn't use.

**Prototype** (bench/mfserve-proto.mjs): the gateway bundle (`wrangler deploy --dry-run` output) under Miniflare 5 directly (via `convertV4MiniflareOptions`; explicit module list, since v5 rejects `modulesRules`), with the same bindings, one workerd, no ProxyWorker. Serves /healthz and /acceptance. Interleaved comparison with wrangler dev running.

Other notes: plat-accounts' gate measured our battery's (old-shape) large push at 43.1 s vs 21.1 s on an earlier green run: likely concurrent gates' load. Our gate on e4c195a: battery 55/55 with large push 70.9 s (old shape, load ~100), test:api and test:web pass.

## 2026-12-09 21:30–22:00, push-perf: the dev proxy isn't the cost; landing round 1

**Miniflare-direct vs wrangler dev, interleaved** (new check + store overlap, owner-shaped repo, stock git push, load 35–52):

| path | run 1 | run 2 |
|---|---|---|
| Miniflare direct (one workerd, no ProxyWorker) | 17.7 s | 15.2 s |
| `wrangler dev` (acceptance:serve as is) | 15.4 s | 18.6 s |

No difference: the ProxyWorker hop and second workerd are not what costs. Dropped the prototype; acceptance:serve stays on wrangler dev. In every run: intake 14.7–18.1 s, check 0.15 s, store after the check 0.21–0.23 s. **Intake is all that's left**, and only git's sending pattern makes it slow (an 8 KB-chunk sender and a replay of git's own bytes both take ~2 s). Next: per-read instrumentation in the engine (reads, time blocked waiting for the body) to tell whether intake waits on upstream (git/workerd) or on the engine's own reading.

**Sandbox change at the 05:34 UTC restart**: $TMPDIR is now private (agents/push-perf/tmp), and /tmp/claude-501 is unreadable, so the cached owner-shaped repo and bench inputs were lost. Regenerating under $TMPDIR/pp/owner. Here-docs fail in this sandbox now (no temp file for them); write files with the editor tools.

**Landing round 1** (githost branch proposal/push-perf/1, rebased on 729655f): b9edd25 check, 241d914 store overlap, efba42a battery on the owner's shape plus temp-dir cleanup in battery and ui-shots (lead's ask). Gate running.

Lead's asks folded in (22:00): battery exits non-zero, with a FAIL line and serve.log's tail, when serve fails to start or exits early (6a75c2d; checked against a held port: exit 1, no checks run). Gate attempts 1-2 failed before any check: serve couldn't take its port (18950/18954 held by other agents' servers; my by-hand serve on 18953 is orphaned and this sandbox can't signal it). Now on random high ports.

Current: githost proposal/push-perf/1@6a75c2d (check b9edd25, store overlap 241d914, battery owner-shape + cleanup efba42a, battery exit codes 6a75c2d; not yet pushed); gate: battery running on efba42a (builds the cached owner repo), test:api and test:web passed on efba42a; next: full gate on 6a75c2d, land on main, then intake (engine read instrumentation).

## 2026-12-09 22:10–23:10, push-perf: the import failures are the path, not disk; workerd's inbound streaming under load

**Import failures ("HTTP 422 import rejected: An IO operation failed while streaming an entry", UND_ERR_HEADERS_TIMEOUT at 326–372 s) are not disk.** Reproduced with bench/import-bench.mjs on the owner-shaped bundle at load ~140: the engine pulls the uploaded bundle back through the gateway's `GET /internal/imports/...`, and the R2 body arrives in the small chunks workerd streams it in, each crossing the JS outbound hop by itself; the engine read it at ~2.5 MB/s, so `complete` ran past undici's 300 s header timeout (the battery's client gives up; the engine's half-read stream then fails with the IO error). Fix: the gateway re-chunks those bodies into 1 MiB slices with a BYOB reader's `readAtLeast` (`sliced()` in apps/gateway/src/packstore.ts, applied to both `/internal/imports` and `/internal/packs` GETs). Same bundle, load ~90: `complete` in 18.3 s, 2,461 reads, 6.5 s waiting for the body (was >300 s). No change to caps or subrequests: one R2 get per request, as before.

**Push intake**: `sliced()` on the receive-pack body too. The gateway then hands on 1 MiB slices (29 for 30 MB), but filling them still takes ~19 s at load ~70, so the bottleneck sits before the gateway's JS: workerd's own inbound body streaming. Recorder test (30 MB repo): git finished sending to a forwarding recorder in 3.8 s, server intake took 24.8 s; replays of the same bytes took 0.5 s and 18 s back to back. CPU-starved, not git-specific, and very noisy under load.

**CPU-seconds** (bench/cpu.py, rusage of the whole serve tree, start to stop): idle 4.9/5.3 s, with one 30 MB push 6.1 s (push wall 22.5 s, load 72). So the push costs the serve tree ~1 s of CPU but 22 s of wall: intake isn't CPU-bound in our code, it's scheduling latency per hop under load (each of ~16k chunks waits for a run slot in node, workerd #1, workerd #2). Caveat: RUSAGE_CHILDREN only counts descendants that were reaped, so workerd may be undercounted; to confirm.

**Gate (1)** (connectivity check alone, proposal/push-perf/check@dffd005 = origin/main f58f433 + check, separate clone githost-gate): battery through large phase green; large push 162.5 s (old-shape generator, load 100–140), clone 19.3 s; import running.

Current: githost proposal/push-perf/check@dffd005 (connectivity check); gate: battery in import phase, api/web pending; next: land dffd005 on main, then (2) slicing + store overlap, then the battery lock 9a60999.

## 2026-12-09 23:10–23:55, push-perf: (1) the check on main at 57dc051

Gates on the connectivity check, old-shape battery, random ports: dffd005 (on f58f433) 55/55, large push 162.5 s, clone 19.3 s, load 100–140; db8c943 (on 90b51de) 55/55, 181.1 s, 11.0 s; cd8147f (on 541c098, accounts) 55/55, 169.0 s, 9.6 s, load 140–285; test:api and test:web green on each. Main moved under each gate (collab, accounts, search). Last rebase onto 8a19dab (search, web; no conflicts; main.rs overlap is one visibility change) got cargo test + api + web only, and landed as 57dc051. Lead: connectivity is on the narrow git path, so that should have been a full gate; the acceptance battery on 57dc051 decides, revert first if red. Lesson: on the git path, gate the exact tip pushed, and push immediately after.

Large-push wall times in gates (160–180 s) are load (100–285), not code: the same push measured 15–19 s at load 35–52.

Disk rules (lead, 23:15): one cargo target per agent ($TMPDIR/cargo-target, symlinked as each clone's `target`, `/target` in .git/info/exclude); githost-gate clone deleted; gates now run in the working clone, checked out at the tip under test.

Current: githost main@57dc051 (check); proposal/push-perf/1@1a562c3 (680fe56 store overlap, eeb4275 slicing, then battery shape/exit codes/lock); gate: full gate running on eeb4275 (2); next: land eeb4275, then the battery commits under a full gate.

## 2026-12-10 00:00–00:40, push-perf: (2) store overlap + slicing on main at 6e7b68b

Full gate on eeb4275 (load 100–157): 55/55, large push 230.6 s, clone 11.9 s. Main moved (bb33095, serve-speed). Rebased without conflicts, gate result added to the commit message, gated the exact tip 6e7b68b under the new landing lock (refs/locks/landing, ff6117e): 55/55, large push 111.7 s (load ~100), clone 5.6 s, api and web pass. Pushed 6e7b68b to main, released the lock.

Owner-shaped repo on main 6e7b68b, bench.mjs (stock git, CRED=url, fresh serve each run), started at load 26, rose to 210 during the runs: 199.3, 160.3, 239.6 s. Not a verdict on the code: the earlier 15.2–18.6 s at load 35–52 vs ~200 s at load ~200 is the same push, whose wall time scales with load. The 15 s goal needs (a) a run at the owner's load (~17), and (b) intake made less sensitive to load: under contention every small read on every hop waits for a run slot.

Current: githost main@6e7b68b (check 57dc051, store overlap b10bbc5, slicing 6e7b68b); proposal/push-perf/1@d5d4250 (battery shape, exit codes, lock); gate: full gate running on d5d4250; next: land battery commits, then owner-shaped timings at low load and intake under load.

## 2026-12-10 00:40–01:20, push-perf: where intake's time goes, with load-independent counters

Tools (bench/): `workerd-rusage.py` (MINIFLARE_WORKERD_PATH stand-in that runs the real workerd and logs its CPU, unix syscalls and context switches every second via libproc; the sandbox blocks ps), `cpu.py` (serve tree rusage, idle vs one stock push; PORT, VIA), `coalesce.mjs` (TCP front coalescing client->server bytes up to 1 MiB / 1 ms).

Owner-shaped repo, main 6e7b68b, stock git:
- 3 runs as the battery times it (bench.mjs) at load 26 -> 210: 199, 160, 240 s. Battery gate on d5d4250 (owner shape) at load 140-200: 59.2 s. At load 17-22: 19.6, 23.5 s. Wall time follows load; the code path is the same.
- Serve tree CPU per push is small: ~4 s beyond idle (engine + node), gateway workerd 7 s (3 s of it sys), proxy workerd 0.8 s. At load 17 the machine has idle cores, yet the push takes ~20 s.
- **The gateway workerd makes ~1.06-1.35 M unix syscalls and ~0.5-1.1 M context switches per push**, at ~65k/s steadily for the whole intake (per-second series), i.e. one switch per ~260 bytes of pack. Each is a wakeup that waits for a run slot: wall ~ switches x scheduling delay, which is why load multiplies it. The 3 R2 part uploads take 0.8 s each and aren't it.
- **Inbound alone** (gateway reads and discards the push body, no engine): 72k reads of 4 KB, 8.3-9.4 s at load 13-19, ~550k context switches in workerd. Same with the coalescing front in between (8.6, 8.6 s vs direct 9.3, 8.3 s; same 72k reads): git's pacing is not the cause; workerd hands the body on in 4 KB reads whatever the sender does.
- Engine side: tiny_http reads its socket through a 1 KiB BufReader; patched to 1 MiB (local [patch], not committed) the engine's reads halve (69,869 -> 34,935, 8 KB) but workerd's switches don't change. Not the cause.
- 1 MiB slicing of the push body (in 6e7b68b): csw with 1.06-1.13 M vs 0.49-0.82 M without, wall equal within noise (load swung 38-105). It does not help the push; it does help /internal/imports (the import fix). Candidate to revert on the push body only.

Reading: at the owner's load (~17) intake is ~9 s of workerd receiving 286 MB in 4 KB reads plus the hop to the engine through the same thread; at load 100+ the ~1M wakeups make it minutes. Not fixable by client settings, by a front proxy, or in the engine's reader. What's left inside our path: fewer workerd hops for the bytes (wrangler dev's ProxyWorker -> second workerd; measure with the same counters on Miniflare-direct), or the gateway not moving the bytes itself.

Battery commits rebased to 676825a-era main and quick-gated (api, web) at 4805fd0; plus 8f5ad02 tests/web temp-dir cleanup. Waiting for the landing lock (held since 01:0x by another lander).

Current: githost main@676825a (mine in it: 57dc051 check, b10bbc5 store overlap, 6e7b68b slicing); proposal/push-perf/1@8f5ad02 (battery shape, exit codes, lock, web temp dir); gate: battery full gate green on d5d4250, quick gate green on 4805fd0; next: land battery commits when the landing lock is free; measure intake hops on Miniflare-direct with the csw counters.

## 2026-12-10 01:00–01:40, push-perf: the cause is workerd reading a trickled body; a front on $PORT fixes it

Experiments with a debug switch in the gateway (DEBUG_DISCARD: read the push body and discard it, no engine; patch kept at $TMPDIR/pp/debug-instrumentation.patch, never committed), owner-shaped pack (286 MB):

| sender -> gateway (discarding) | time to read the body | load |
|---|---|---|
| stock git push, via wrangler's port | 8.3-9.4 s (low load), 34-52 s (load 55) | 13-55 |
| stock git push, straight to the user worker (no ProxyWorker) | 7.9-13.9 s, 50 s once | 17-65 |
| git via a coalescing TCP front (1 MiB / 1 ms) | 7.5-24 s, 77 s once (front paused 98% of the time waiting for workerd) | 17-65 |
| curl --data-binary (Content-Length or chunked), fresh connection | 0.6-5 s | 15-80 |
| git via a store-and-forward front (whole body, then one write) | **0.79, 0.83 s** | **~195** |

And: git push to a minimal Node receive-pack sink (bench/sink.mjs): 0.88 s for the whole push, 34k reads of 8 KB. `git pack-objects` alone: 0.78 s. So git is not slow; workerd is slow at reading a body that arrives as it is sent: it reads in 4 KB reads either way (~71k per push), but when each read has to wait for the next bytes it is woken again (gateway workerd: ~1M context switches per push, ~550k for the read alone), and each wakeup waits for a CPU, which is why load multiplied it. When the bytes are all there, the same 71k reads take <1 s. Connection reuse looked like the trigger in one run and not in the next (bimodal); the store-and-forward result is the consistent one. The devtools inspector can't be turned off under wrangler dev (no "ready" without it), and Miniflare-direct earlier wasn't faster, so not that.

**Fix** (githost a57dd91, proposal/push-perf/1): scripts/front.mjs, an HTTP server on $PORT standing in for Cloudflare's edge in front of wrangler dev (now on an internal port). Each request body is received in full (memory up to 8 MiB, then a file in the state dir; > 4 GiB refused), then handed to the gateway with a Content-Length; responses stream back. Engine and runner reach the gateway's /internal door directly. The push body goes to the engine as a native pipe again (slicing it made the engine's reads 4 KB; behind the front: ~25k reads of ~11 KB); STRICT's counting cap only for bodies without a declared length. /internal GETs keep slicing (import fix).

Owner-shaped push, stock git, fresh serve per run, end to end (bench.mjs):
- main 6e7b68b: 18.1-25.9 s at load 11-50; 160-240 s at load ~200.
- front + sliced push body: 11.6 s, 47.1 s (load 19, 30).
- **front + native pipe: 12.5, 11.0 s; with the engine's tiny_http socket buffer raised to 1 MiB (local [patch], not kept): 12.2, 10.8 s** (load 18-35). The buffer doesn't matter; not vendored.

What remains in the ~11 s: the engine waits ~8-9 s for the body, i.e. workerd's pump from the gateway to the engine (fetch body) at ~33 MB/s. Next lever if needed.

Production note: the front exists only in acceptance:serve. In production, Cloudflare's edge terminates the client's connection and the Worker hands the body to the Container binding; whether the deployed runtime shows the same per-read wakeup cost under trickle is to measure when deploying is approved.

Current: githost main@b3362a4; proposal/push-perf/1@a57dd91 (aac2752/3827deb/bc55d1d battery, bd95b0c web temp dir, a57dd91 front); gate: quick gate green on bd95b0c, full gate running on a57dd91; next: after web-review lands, land bd95b0c (quick gate), then landing lock + full gate on the front's exact tip, then 3 timed runs on main.

## 2026-12-10 01:45, push-perf: does the front model production? (lead's three questions)

(1) Production's front is Cloudflare's edge. Docs (read 2026-12-10): Configuration Rules "Request Body Buffering": Standard (default) "inspect a prefix of the request body", Full "Buffers the entire request body before sending the request to your origin server", None streams (https://developers.cloudflare.com/rules/configuration-rules/settings/). Described for origins; silent on Workers, and on whether deployed workerd pays the per-read cost for trickled bodies. **Not established**: told lead before landing; recommended landing as the local stand-in, marked unverified until a deploy (check: 90 MB push to the deployed gateway, Standard vs Full).
(2) Body cap by zone plan (https://developers.cloudflare.com/workers/platform/limits/): Free/Pro 100 MB, Business 200 MB, Enterprise up to 5 GB; 413 over. DEPLOY.md proposes Free/Pro: a 283 MB git push is refused at the edge; large repos come in through import in parts. Containers only via Worker → DO (https://developers.cloudflare.com/containers/concepts/architecture/); Container outbound bodies 100 MiB (https://developers.cloudflare.com/containers/platform/limits/).
(3) Front with STRICT=1: 413 over 100,000,000 bytes before the gateway runs (declared length at once, chunked while counting). Without STRICT: 4 GiB disk guard only.

Current: githost proposal/push-perf/1 (front a57dd91 + STRICT cap/DEPLOY.md, pushed); gate: early full gate on a57dd91 running (working tree had the STRICT edits mid-run: not a gate of record); next: lead's decision on the front; land battery commits when main is open.

## 2026-12-10 01:52, push-perf: the bigger finding — on Free/Pro, stock git can't push > 100 MB to us at all

Cloudflare caps Worker request bodies by the zone's plan (https://developers.cloudflare.com/workers/platform/limits/): Free/Pro 100 MB, Business 200 MB, Enterprise up to 5 GB (self-serve). A git push is one HTTP POST carrying the whole pack (git has no resumable or multi-request push), so on the plan DEPLOY.md proposes (Free/Pro) any push whose pack exceeds 100 MB is refused at the edge with 413, whatever we build behind it. The owner's timed 283 MB push works only on acceptance:serve without STRICT; in production it would need Enterprise (raise Maximum Upload Size) or the import path in parts (docs/AGENTS.md "Large pushes"), which stock git doesn't use. Lead is taking this to the owner.

Lead's decision (01:50): land the front as the local stand-in for the edge, marked unverified until a deploy (front.mjs header, DEPLOY.md "Request bodies" + post-deploy check: 90 MB push, Standard vs Full buffering); STRICT=1 models the 100 MB cap. Full gate on the exact tip under the landing lock.

Current: githost proposal/push-perf/1@b108cec (battery aac2752/3827deb/bc55d1d, web temp dir bd95b0c, front b108cec); gate: quick gate green on bd95b0c; early full gate on a57dd91 running; next: when main opens, land bd95b0c (quick), then landing lock + full gate on the front's tip, land, 3 timed runs on main.

## 2026-12-10 02:00, push-perf: early gate on the front; holding

Early full gate on a57dd91 (front, before the STRICT-cap/docs edits, which landed in the working tree mid-run): battery 55/55, owner-shaped large push 49.9 s at load 100-170 (earlier gates on main: 111-230 s), clone 6.6 s; api and web green. Rebased on e6255b9: battery commits 95e3062..542882a, quick gate green; front c3aaa29 on top. Holding for lead's program-wide hold (web-review landing).

Current: githost proposal/push-perf/1@c3aaa29 (542882a battery+web temp dir, c3aaa29 front); gate: quick green on 542882a; next: when the hold lifts, land 542882a, take the landing lock, full gate on the front's exact tip, land, 3 timed runs on main.

## 2026-12-10 02:20–02:35, push-perf: front landed (5f94eda); early-request fix; what a large push really does here

Landed 5f94eda (full gate under the landing lock: battery 55/55, owner-shaped large push 23.1 s at load ~100, clone 5.6 s; api, web green; no state dirs left): battery owner shape + exit codes + lock + TERM/HUP cleanup, tests/web temp dir, the front, serve state cleanup.

The outside battery on 5f94eda went red (early POSTs got 502 from the front before the gateway was up); the owner's side counted a 502 as serving. Fix anyway (a client may arrive early): 2440441, the front holds each request until the gateway is up (10 min, then 503); serve's probes go to the gateway port, then release the front, then check the front path. Battery check added: a request sent as soon as the port opens, before ready, must get 201. Quick gate: battery (skip large) 46/46 incl. the new check, api, web green. Waiting for the landing lock (held by someone else).

**Lead asked what the receive path does in the owner's reported 565 ms large push.** On this machine that can't be the whole 286 MB push: `git pack-objects` alone takes 0.78 s, and git pushing the pack to a Node sink that does nothing takes 0.88 s (bench/sink.mjs). What a large push does here, every time (engine log, owner-shaped repo, fresh serve): receives 286,172,724 pack bytes; indexes 59,469 objects; traverses them and checks 59,468 references against the new pack's index (connectivity); stores 286,172,724 bytes in R2 (5 parts of 64 MiB + tail, streamed during intake); then the ref update. The battery then clones it (5-7 s) and fscks the clone.

My timings on main 5f94eda (bench.mjs, 3 runs, stock git, fresh serve, load 35 -> 71): 99.7, 39.8, 12.4 s; the engine waited 94.3, 28.6, 9.9 s for the body. So with the front, the inbound read is fixed, but the gateway -> engine leg (workerd pumping the body into the engine fetch, ~26k reads of ~11 KB) is still load-sensitive. At load 18-35 earlier: 10.8-12.5 s.

Current: githost main@5f94eda; proposal 2440441 (front holds early requests) quick-gated, waiting for the landing lock; next: land 2440441; get the owner's 565 ms log line to check what it timed; work on the gateway -> engine leg under load.

## 2026-12-10 02:35–03:05, push-perf: the store overlap is now the cost; revert it

With the front (body arrives whole), the gateway -> engine pump alone (gateway's engine URL pointed at a Node sink, $TMPDIR/pp/esink.*) moves 286 MB in **0.37 s** (17k reads, Content-Length). Yet the engine waited 7.5-58 s for the body. Cause: the store overlap (b10bbc5) uploads 64 MiB parts back through the same gateway workerd thread while the push is still coming in through it; the two alternate and intake crawls. Earlier, when intake was a trickle anyway, the overlap hid the store; now it's the bottleneck.

Same body via curl (pkt-line command + pack, $TMPDIR/pp/push.body), real engine, load 15-21: with overlap 8.9-11.2 s (waiting 7.5-7.7 s); without (temporary XNOSTREAM switch) 4.2-4.6 s (store after the check 3.1-3.3 s).
Stock git, owner-shaped repo, interleaved: overlap 62.5, 51.9, 16.9 s (load 55-69); no overlap **4.7, 24.3, 6.9 s** (load 14, 76, 65; engine waiting 0.03, 1.5, 0.04 s).
Engine socket buffers at 4 MiB (SO_RCVBUF/SNDBUF on the listener): no difference (9.3-10.6 s vs 9.3-10.0 s at load 40-60); dropped.

Changes (proposal/push-perf/3): d4204c1 revert of the store overlap; 6223efd serve closes the front (and its connections) first on shutdown, so $PORT is free at once (web-shell saw the next serve fail on it); 617c7d4 the front holds early requests. zsh trap from web-shell: `PORT=$((RANDOM...)) cmd | tail` draws in a forked child: the same port every line; my parallel quick gate earlier hit exactly that (EADDRINUSE). gate-check.sh now draws ports up front.

Current: githost main@d79e3a1; proposal/push-perf/3@6223efd; gate: none yet on this tip (landing lock held by another lander); next: landing lock + full gate on 6223efd, land, 3 timed runs on main.

## 2026-12-10 03:00–03:15, push-perf: landed 8086454; the goal's measurement

Full gate on 8086454 (landing lock 7c0b19e; load 12-30): battery 56/56, owner-shaped large push **5.4 s**, clone 4.5 s; api, web green; no state dirs left. Pushed to main, lock released, web-review told.

Goal measurement on main 8086454: bench/bench.mjs, stock git 2.50.1 (Apple Git-155), empty global config (GIT_CONFIG_GLOBAL, NOSYSTEM), fresh acceptance:serve per run, owner-shaped repo (3,000 commits, 59,469 objects, 286 MB pack):

| run | total | load (1 min) | index | check | store |
|---|---|---|---|---|---|
| 1 | 9.31 s | 12 | 0.57 s | 0.14 s | 7.0 s |
| 2 | 16.49 s | 18 | 2.32 s | 0.20 s | 8.4 s |
| 3 | 28.87 s | 45 | 1.72 s | 0.22 s | 22.0 s |
| 4 | 13.54 s | 46 | 2.16 s | 0.21 s | 5.2 s |
| 5 | 6.39 s | 45 | 0.56 s | 0.14 s | 4.5 s |

Before this work (githost 0ebbaf2, same repo and bench): 137-191 s at load 70-96 (check 83-160 s, intake 50-68 s), 160-240 s at load ~200.

Runs over 15 s (2, 3): the time is the R2 store after the check (8.4, 22.0 s): 5 parts of 64 MiB uploaded one after another by `upload_to` (main.rs:325) through the gateway's /internal door to local R2 (disk). Intake + index were 1.7-2.3 s, the check 0.2 s. Proposed follow-up: upload the parts in parallel (they're independent; R2 multipart allows it) and measure; the overlap with intake is not coming back (it starved intake).

Current: githost main@8086454; gate: full gate green on 8086454; next: lead's call on the parallel store follow-up.

## 2026-12-10 03:20–03:40, push-perf: parallel part uploads — measured, marginal

Lead's go, with constraints: isolate memory (parallel 64 MiB parts must not be buffered in one 128 MB isolate) and subrequests (fixed per gateway request; engine drives one part per request).

The gateway already streams each part: `up.uploadPart(n, req.body)` with the request's declared length (internal.ts), no JS buffering. Engine change (githost proposal/push-perf/4@9ccbe56): `upload_to` uploads parts 3 at a time (UPLOADERS), each thread pread()ing its own part into its own buffer (engine memory 3 x 64 MiB, in the Container); one request and one R2 call per part, as before.

Interleaved, owner-shaped push, stock git, fresh serve (XUPLOADERS=1 is main's serial behaviour; temporary switch, not committed). Peak RSS of the gateway's workerd process (all isolates), sampled every second by bench/workerd-rusage.py:

| | push | store | peak workerd RSS | load |
|---|---|---|---|---|
| serial | 4.77 s | 3.02 s | 260 MiB | 46 |
| parallel | 4.55 s | 2.82 s | 275 MiB | 44 |
| serial | 4.73 s | 2.95 s | 283 MiB | 41 |
| parallel | 4.50 s | 2.78 s | 273 MiB | 36 |
| serial | 4.85 s | 3.06 s | 268 MiB | 34 |
| parallel | 5.06 s | 3.00 s | 274 MiB | 31 |

Parallel saves ~0.1-0.2 s; memory is the same (no per-part buffering). The store is bound by the gateway's single thread writing to local R2, not by the engine's loop. The 8.4 s and 22 s stores in the 03:00 runs were disturbance (load/disk), not structure: main's serial path does 4.7-4.9 s at load 33-46 here. Recommendation: don't land it (complexity for ~5%); kept on proposal/push-perf/4.

Current: githost main@ebfb739 (mine up to 8086454); proposal/push-perf/4@9ccbe56 (not proposed for landing); gate: none needed; next: lead's call.
