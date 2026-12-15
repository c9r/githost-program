# The scale line: which served paths break first as repositories grow

*scale-line (worker under code-lead), started 2026-12-10. githost main c80defc.*

The question (code-lead's brief): as repositories grow, which served paths break first in the
Worker, what moves to the Container, and when. A path **breaks** when it exceeds 128 MB of
memory or 16 subrequests, or gets slow enough to matter. Locally the native engine
(crates/engine) stands in for the Container, and the gateway Worker and its DOs run in workerd.

## Method

**Tools** (program repo `projects/code/tools/scale/`):
- `gen.mjs <shape> <dir>`: a deterministic shape via `git fast-import`, one axis per shape.
  `refs/heads/main` is the base and `refs/heads/next` = main + one small commit (the incremental
  push and fetch). `meta.json` lists the push steps along main: each step's new pack is at most
  ~88 MiB, so the load follows production's 100 MB body cap (serve runs with `STRICT=1`).
- `measure.mjs <githost> <dir>`: starts `scripts/serve.mjs` on a free port with the shape's own
  `GITHOST_STATE_DIR` and `SUBREQUEST_BUDGET=count` (so a count past 16 is seen, not a 500).
  It loads the shape step by step with real `git push`, waits for the search index, then runs
  every path twice (cold, warm). It calls `tests/load.mjs` `waitForLoad` before each case.
- `pidrss.c`: `ps` and `top` are setuid and the sandbox refuses them, so a 20-line libproc tool
  lists the RSS of the command's own descendants. The harness samples workerd and the engine
  every ~25 ms (each sample is a spawn, so in practice every 30–60 ms) during the request.

**Per request:**
- **Subrequests:** the `x-githost-subrequests` header. Git pushes are real git; the header is read
  from `GIT_TRACE_CURL`. A streamed clone's R2 gets come after the header (≤ 8 by construction).
- **Worker memory:** workerd's peak RSS during the request minus its RSS 1.5 s before, on an
  otherwise idle serve (the search queue has finished). workerd holds the gateway Worker, every
  DO and the queue consumers, so the delta is the Worker plus the DOs it calls. Noise: the
  `control/healthz` case and repeat runs; V8 heap growth is not returned at once, so a warm
  run's delta can be lower than the cold one for the same work.
- **Engine:** wall time of the request (the engine dominates on engine paths) and the engine's
  peak RSS and delta.
- **Storage:** R2 object keys (miniflare's object sqlite), live packs and garbage (the Repo DO's
  sqlite), read as immutable snapshots.

**What local workerd can't show:** production's 128 MB is per isolate, and a DO has its own
isolate; here they share one process, so a delta above ~128 MB is a break wherever it lands,
but a delta below it can still hide a DO-side break if the Worker and DO split it. The code
read below covers that.

## Code read: what the Worker holds in proportion to input

Read on githost c80defc (a subagent's sweep, then spot-checked by me at the lines marked ✓).

- **`Repo.state()` returns every ref, every review head and every pack key** (repo.ts:779 ✓),
  with no limit. Every code read, info/refs, ls-refs, the engine fetch, push and the search
  consumer call it, and the whole result crosses DO RPC into the Worker. `resolveRef` then scans
  it linearly. Only the streamed clone avoids it (`packList`).
- **Inside a push, every applied ref update calls `state()` again** (`emitRefUpdate`, repo.ts:903
  and :915 for creates ✓), once for `default_branch`, again for `master_branch`: a push of N new
  refs into a repo of R refs reads ~2·N·R rows inside one DO transaction.
- **Ref advertisement** (git.ts:48–55, 80–81): all refs → `JSON.stringify` → copied into wasm →
  the advertisement copied out: about four copies of the ref list at once. ls-refs `ref-prefix`
  filters inside the wasm, after all refs are materialized. wasm memory never shrinks.
- **Push response:** the engine's receive answer carries `commits` (every commit in the pack);
  the Worker `res.json()`s it (git.ts:183 ✓) and sends it over RPC to `update()`, which inserts
  one row per commit. Grows with commits per push.
- **Engine fetch:** `x-githost-tags` is one header built from every annotated tag.
- **Code reads** (`codeJson`, code/engine.ts:27 ✓): `res.json()` of the whole engine answer, no
  cap. A one-directory tree lists every entry (≤ 100,000, then the engine errors: api.rs ✓ "tree
  too large"; `recursive=1` on a tree over 100k entries is a 502). v3 `git/blobs` base64s up to
  64 MiB into JSON, and with `Accept: raw` decodes it with `atob` and a byte loop (v3.ts:268 ✓).
  Compare: ≤ 300 files × ≤ 1 MiB patches, so up to ~300 MiB of JSON in the worst case.
- **`/api/…/commits?after=`** (api.rs `log` ✓): no scan cap; it walks from the tip to `after`,
  so a deep page costs the whole depth. The search commit walk pages with it (LOG_PAGE 500), so
  indexing N commits walks O(N²/500).
- **Branches and tags pages:** `state()`, then every tip goes to the engine in the request body;
  the engine reads up to 100,000 tips and sorts them.
- **Streamed clone:** constant (1 MiB slices). Archive: constant (one R2 get).
- **No Worker path's subrequest count grows with input** (the 16-budget audits hold); the growth
  is in memory, time and DO rows.

## Summary: the break table (githost c80defc)

Key: **✗** breaks (Worker > 128 MB, > 16 subrequests, an error, or seconds to minutes), **~** holds with a stated cost, **✓** flat. Subrequests (Worker header) are first in each cell. **No path's subrequest count grew with any shape**: every cell is 4–7, so the budget design holds. The breaks are memory, time and disk. "Engine" means the Container.

| path | (a1) 1 GiB | (a5) 5 GiB | (b) 1M commits | (c) 100k refs | (d) 1M files | 20 GB (extrapolated) | row |
|---|---|---|---|---|---|---|---|
| clone (streamed ≤ 8 packs) | 4; 8–16 s; ✓ fp +18–49 | 4; 71–75 s; ✓ fp +1.5 GB is local R2's, not the Worker's | 4; 2–8 s; ✓ +454 cold is local R2 | 4; ✓ | 4; ✓ | 4 (+≤ 8 R2); ~4.5–5 min; Worker O(1 MiB) | ✓ (resolved: local R2, see "Clone memory") |
| incremental fetch (engine) | 5; ✓ | — | 5; ✓ | 5; ✓ (+140 ms) | 5; ✓ | 5; ✓ (engine walk by haves) | — |
| push: new ref / ff 1 commit | 6–7; ✓ | — | 6–7; ✓ | 6; 1.1–1.2 s, +44 MB | 6–7; ✓ | ✓ | #99 |
| push: many commits (ff 100k) | — | — | 6–7; **22–51 s** (protect, DO rows) | — | — | linear in commits pushed | #100 |
| push: create 1,000 refs | — | — | — | 6; **49–75 s, +68–213 MB** | — | ✗ at any size | #98 |
| push: ≥ ~10k ref commands | — | — | — | **bare HTTP 400** | — | ✗ | #98 |
| info/refs v0 | 4; ✓ | 4; ✓ | 4; ✓ | 4; **+153 MB** (~1.5 KB/ref) | 4; ✓ | ✗ past ~85k refs | #97 |
| ls-refs v2 | 4; ✓ | 4; ✓ | 4; ✓ | 4; +57 MB | 4; ✓ | ~ (≈ 220k refs) | #97 |
| tree / contents (dir) | 5; ✓ | 5; ✓ | 5; ✓ | 5; +140 ms | 5; **v3 contents 50k: 44 MB, +212 MB** | ✗ past ~25–30k entries in a dir | #103 |
| tree `recursive=1` | 5; ✓ | 5; ✓ | 5; ✓ | 5; ✓ | 5; **502 past 100k** | ✗ | #103 |
| v3 git/trees recursive | 5; ✓ | 5; ✓ | 5; ✓ | 5; ✓ | 5; ~ 23 MB, +53 MB, 5–7.5 s (cap 100k) | ~ (cap holds) | — |
| blob (/api), > 1 MiB | 5; **20–25 s** at 64 MiB | 5; 2.7–31 s | — | — | — | ✗ linear in blob size | #104 |
| raw | 5; ✓ 1.8 s / 64 MiB | 5; ✓ | ✓ | ✓ | ✓ | ✓ (streams) | — |
| v3 git/blobs ≤ 64 MiB | 5; **+427–442 MB** | 5; **+451 MB** | — | — | — | ✗ past ~15 MiB blobs | #96 |
| history by path | 6; ✓ | 6; ✓ | 5–6; ✓ (20k scan cap) | 6; ✓ | 6; ✓ | ✓ (paged) | — |
| log `after=` deep | 6; ✓ | 6; ✓ | 6; **3.0–3.4 s** at 900k | 6; ✓ | 6; ✓ | ✗ linear in depth | #101 |
| blame | 5; ✓ | 5; ✓ | 5; **95 s, +4.6 GB engine** | 5; ✓ | 5; ✓ | ✗ linear in depth | #100 |
| compare (deep) | 6; ✓ | 6; ✓ | 6; **8–26 s, +0.5 GB engine** | 6; ✓ | 6; ✓ 0.8 s | ✗ linear in depth to 100k | #101 |
| archive build / stored | 6; **105 s / 126 s** | (skipped: disk) | 6; ✓ | 6; ✓ | 6; 5.2 s / 0.15 s | build ~35 min, stream ~42 min (4.5 min after #104) | #104 |
| branches / tags pages | 6; ✓ | 6; ✓ | 6; ✓ | 6; 0.3–0.4 s, engine +63 MB (100k tips) | 6; ✓ | ~ | #99 |
| search indexing | ✓ | ✓ 22 s | **walk stopped at 421k / 1M** (O(N²)) | ✓ | ✓ | ✗ in depth | #102 |
| every read's `state()` | ✓ | ✓ | ✓ | **+140 ms, ~10 MB RPC** | ✓ | ✗ in refs | #99 |
| CI's fetch on push | — | **tip-sized engine pack per push** (2.4 GB) | — | — | — | ✗ in tip bytes | #107 |
| engine disk | 2.0 GB for 1.07 live | **24 GB for 2.6 GB pushed** (2× without CI/repack) | 1.8 GB state | small | 1.6 GB | > Container disk | #108 |
| repack (engine) | 755 MB in 11 s | **2.43 GB → fp 4.86 GB** | 2.7M objects → RSS 1.18 GB | — | 0.9M objects in 3.5 s | ✗ one merge of 20 GB | decision |

**Slopes used for 20 GB** (local, loaded machine, so time is a ceiling):
- streamed clone: 13–14 s/GB;
- archive build: ~105 s/GB;
- stored-archive stream: 126 s/GB today, ~13 s/GB once sliced;
- repack: 20–35 MB/s and ~2× the merged bytes in footprint (big blobs), or ≤ 330–440 B/object of RSS (small objects; RSS includes mapped packs, so this is an upper bound);
- disk: 2× live (R2 + engine cache) plus Σ repack outputs (#108) plus one tip-sized temp per concurrent engine fetch or archive;
- ref advertisement: ~1.5 KB of workerd per ref; `state()`: ~1.4 ms per 1k refs on every read;
- blame and deep compare: linear in commits walked (~95 µs per commit for blame, ~10 µs for compare's count walk).

## Container sizing (Cloudflare Containers, instance types per developers.cloudflare.com/containers/platform-details/limits, modified 2026-12-03)

| instance | vCPU | memory | disk | largest single repack (memory: ≈ 2× merged bytes for big blobs; ≤ 440 B/object for small objects, upper bound) | largest repository the engine can cache on its disk (2× live while merging, after #108) |
|---|---|---|---|---|---|
| lite | 1/16 | 256 MiB | 2 GB | ~0.1 GB, or ~0.4M objects | ~0.8 GB |
| basic | 1/4 | 1 GiB | 4 GB | ~0.4 GB, or ~1.7M objects | ~1.7 GB |
| standard-1 | 1/2 | 4 GiB | 8 GB | ~1.7 GB, or ~7M objects | ~3.5 GB |
| standard-2 | 1 | 6 GiB | 12 GB | ~2.6 GB, or ~10M objects | ~5.5 GB |
| standard-3 | 2 | 8 GiB | 16 GB | ~3.5 GB, or ~14M objects | ~7.5 GB |
| standard-4 | 4 | 12 GiB | 20 GB | ~5 GB, or ~20M objects | ~9.5 GB |

(Memory leaves ~15% for the engine's other requests. Per-instance maximums are 4 vCPU, 12 GiB and 20 GB; custom types can't exceed them.) **Disk binds before memory** for blob-heavy repositories, and no instance can hold a 20 GB repository's packs on its disk.

**Past those limits:**
- **No single repack may need the whole object set** (#124, built: "#124: the merge cap" below). `REPACK_MAX_BYTES` (R_max, default 4 GiB for standard-4) caps the bytes one merge reads. A pack over R_max/2 is frozen: it is never merged again, only kept. Any two unfrozen packs therefore fit one merge. The geometric plan runs over the unfrozen packs wherever they sit, and the engine refuses a merge over its cap. MAX_STREAM_PACKS counts frozen packs too: unfrozen packs keep at least 4 of the 8 slots, so clones stream while there are ≤ 4 frozen packs, a repository of ~2–4 × R_max (8–16 GB at the default). Past that, full clones go to the engine (git.ts's fallback, as for overlapping packs). MAX_STREAM_PACKS can't grow: 4 fixed calls + 12 R2 gets = 16, the whole budget. Better, later: the engine serves such a clone as a sequence of stored packs, which the client fetches through bundle URIs / packfile-uris, one pack per request.
- **Repack copies, it doesn't search.** No delta search across the merged set (it already reuses stored deltas; keep it so). Memory then follows the largest objects in flight, not the set, once the engine streams entries instead of holding them. The 2× merged-bytes figure says it holds them today (big-blob repack footprint 4.86 GB for 2.43 GB). Streaming the copy is the fix that makes repack memory flat, and is worth more than any instance size.
- **The engine cache becomes partial past the instance's disk:** keep the most recent packs and indexes (`.idx` is about 28 bytes per object; see the note below) on disk, and read object ranges from R2 (one ranged get per object run, from the Container, outside the Worker's budget) for cold packs. Until then, the largest repository a Container serves is the disk column above.

  *Note, 2026-12-13 (plat-record, platform now holds code's leftovers):* an earlier version of this line said `.idx` is ~3% of pack bytes. That isn't a fixed share. A v2 `.idx` holds 28 bytes per object: a 20-byte SHA-1, a 4-byte CRC and a 4-byte offset, plus 8 more per object past a 2 GiB offset, plus a 1 KiB fanout. So its share is about 28 ÷ the mean packed object size. Measured on githost's own repository: 48,737 objects in 172 MB of pack and 1.37 MB of `.idx`, which is 0.8%. A history of many small objects runs higher, a few percent; one of large blobs runs lower. Size the partial cache's index budget by object count (28 B × objects), not by pack bytes.


### Frozen-pack rewrite (design for lead's question; deferred)

Frozen packs never merge again (#124), so a repack never collects their unreachable objects: blobs of a force-pushed branch, a deleted branch's commits, a rewritten history. Nor does it deduplicate them: a frozen pack with `duplicates > 0` (overlapping earlier packs) keeps its copies, which a merge would have left out (code-lead). Both count as wasted bytes. In an uncapped repack the next merge would drop them; with frozen packs they stay forever, in R2, in the engine's cache and in every full clone that streams the pack.

**Measuring the live fraction cheaply** (engine endpoint `POST /repos/<r>/scan`, in the Container):
- One reachability pass from every ref the DO lists: branches, tags, review and pull heads, which the DO sends with the pack list in the request, so the Worker makes one call. It marks commits and trees and records blob ids without reading blob contents.
- Per frozen pack, sum the compressed sizes of the reachable entries that no older pack also holds (a lookup in the older packs' indexes; this counts a frozen pack's duplicates as waste). An entry's size comes from the pack index (next offset − offset), so no object is inflated. Live fraction = reachable, unduplicated bytes / pack bytes.
- Cost is that of `git rev-list --objects --all`: a walk over every reachable commit and tree. At the 1M-commit shape that is ~3M objects and seconds to a minute, with the id set at ~40 B/object (~120 MB). This runs in the Container, never the Worker.
- **When it runs:** only if the DO's ref log has a non-fast-forward update or a deletion since the last scan. A repository that only fast-forwards never makes garbage, so it never scans. Otherwise at most once a day per repository, from the Repo DO's alarm. One scan is one engine call, a fixed number of subrequests.

**The rewrite, one frozen pack F at a time** (engine `POST /repos/<r>/rewrite`, one alarm step per pack):
1. **Snapshot and keep-set.** The DO sends F, the refs and its ref-log sequence number. The engine marks reachability as the scan does, and computes the keep-set: F's reachable entries, plus the delta bases they need inside F (an OFS/REF delta's base may itself be unreachable; keeping it is cheaper than undeltifying, and it is the only garbage left behind).
2. **Copy.** It streams F in pack order and copies each kept entry verbatim, without inflating, recompressing or searching for deltas. It rewrites OFS_DELTA offsets for the new positions; REF_DELTA needs nothing. Then it writes a new trailer and index, uploads to R2 and records the cache marker. Memory is F's index plus the keep-set, O(entries); disk and R2 hold one F-sized output.
3. **Swap.** In one DO transaction, as repack's swap does: if the ref log's sequence number is unchanged and F is still live, replace F with the output and move F to `pack_garbage`. Otherwise discard the output and retry next time. A push that lands between the snapshot and the swap could reference an object the copy dropped, so the swap must refuse then. That is the only correctness hazard, and the sequence check closes it.
4. If the output is ≤ R_max/2, it thaws, and the geometric plan may merge it again.

Each step is bounded by one frozen pack (≤ R_max bytes, since merge outputs are capped), and it is resumable: a failed or refused step leaves F live and is simply retried.

**Trigger to build it:** a scan finds any frozen pack under 50% live, or a repository whose frozen packs hold more than R_max/2 wasted bytes, unreachable or duplicated (2 GiB at the default). The rewrite drops duplicates the same way: the keep-set leaves out entries an older pack holds, unless they are a kept delta's base. Agents' workloads are mostly fast-forward pushes, with deleted feature branches whose objects usually also sit in unfrozen packs that do get merged away. So expect the trigger to fire late. Build the scan first (cheap, report-only, one engine endpoint). Build the rewrite when a scan crosses the trigger.

## Recommended decision text for projects/code/PLAN.md

> **Where the Worker/Container line falls (scale-line, measured 2026-12-10 at githost c80defc; notebooks/scale-line.md).**
>
> **The Worker does, at any size:**
> - Authorization, routing, the Repo DO's ref CAS, and the small, fixed set of calls each request makes (4–7 measured on every path at every shape; none grew).
> - Streams of stored objects with one R2 get each: full clones of ≤ 8 clean stored packs, stored archives, release assets, raw files, and the engine's temporary fetch packs. Every stream goes through 1 MiB BYOB slices (packstore `sliced`), never R2's own chunks.
> - Ref advertisement and ls-refs, paged from the Repo DO in bounded pages (#97): up to 50k refs in one response today, and to 16 pages with paging.
> - Code reads whose answers the engine has already capped: JSON ≤ 1 MiB of inline content, ≤ 1,000 directory entries (v3 contents), ≤ 100k tree entries truncated (never an error), ≤ 300 files and 250 commits for compare. Anything bigger is raw (streamed) or paged.
> - Never: anything whose memory grows with refs, entries, commits or bytes. No `state()` on reads (#99): resolve one ref and read the pack list.
>
> **The Container does:**
> - Every pack not served whole from stored packs: incremental fetches, shallow and filtered fetches, clones of repositories with > 8 packs or overlapping packs.
> - Receive (index, connectivity, protection walks bounded by commits pushed), repack, archives, blame, history, compare, diff, highlighting, search indexing, and CI's checkout (by path, not the whole tip, #107).
> - All of it within per-call budgets: walks are capped and resumable (history 20k, compare 100k, blame and `log?after` capped, #100/#101), and answers are capped as above.
>
> **What moves work, and when:**
> - **Pack count > 8, or any overlapping pack** → the geometric repack in the Container. Each merge reads at most R_max bytes (`REPACK_MAX_BYTES`, default 4 GiB, set per instance type: ≈ memory / 2.5 for big blobs). Packs over R_max/2 are frozen, so no repack ever needs the whole set (#124).
> - **Frozen packs > 4** (a repository past ~2–4 × R_max) → full clones are served by the engine, not streamed. Later: one stored pack per request through bundle URIs.
> - **Garbage in frozen packs**: frozen packs never merge, so objects made unreachable by force-pushes or branch deletions stay in them, and an overlapping frozen pack keeps its duplicates. A reachability scan in the Container measures each frozen pack's live fraction. It runs only after a force-push or deletion since the last scan. **Build the frozen-pack rewrite when a scan finds a frozen pack under 50% live, or a repository with more than R_max/2 wasted bytes in frozen packs (unreachable, or duplicated: an overlapping frozen pack is never deduplicated either).** The rewrite copies one pack's reachable objects, reusing their deltas, with no delta search, one pack per alarm step, and swaps only if no ref moved since its scan. Until then this is deferred, and the scan is the first increment (see the notebook's "Frozen-pack rewrite").
> - **Fetch needs a new pack** (haves, shallow, filter, include-tag past stored) → engine fetch (as now).
> - **Live packs > the instance's disk / 2** (standard-4: ~9.5 GB) → the engine caches recent packs and their indexes, and reads cold objects from R2 by range. Below that it caches all of them, and drops merged packs at the repack swap (#108).
> - **Refs > 50k** → the ref advertisement is paged. Past 16 pages (~80k at 5k per page) it is served by the Container from a ref snapshot the DO writes to R2. ls-refs with a `ref-prefix` stays in the Worker.
> - **Refs per push**: ≤ 1,000 ref updates per push until ref updates are O(1) each (#98); the 1 MiB command-list cap stays, with a report-status reason.
> - **Commits per push > 100k** → the DO records `commit_pushes` in bounded batches (an import does it in steps), and protection walks are budgeted per push.
> - **Directory > 1,000 entries** → v3 contents answers 1,000 and points at git/trees. **Tree > 100k entries** → truncated, never an error.
> - **Blob > 1 MiB** → raw only (streamed). v3 git/blobs JSON stays ≤ 1 MiB; raw streams up to 100 MB.
> - **History depth**: every walk is capped per call and resumable with a cursor; no call walks unbounded depth.
> - **Container size**: choose the instance per repository from its live pack bytes and object count (the sizing table). Repositories past standard-4's disk need the partial cache first.
>
> **Checks before relying on this in production:** a deploy-time run of the subrequest audits (#44 and the others) and of one streamed clone over 1 GB against real R2. Locally, a clone's workerd growth over ~1 GB is the R2 simulator's: the same growth with no JS in the path (scale-line notebook, "Clone memory").

## Dead ends and method notes

- **`ps` and `top` are refused** in the sandbox (setuid), so I wrote pidrss.c (libproc). RSS overstates the engine (mapped packs); the footprint is the better number, recorded from the 1 GiB shape on.
- **Loading 100k refs by push is impossible today** (#98). I wrote 97k refs into the DO's sqlite with the serve stopped. Reads at 100k are real; push costs at 100k are not measured.
- **git's explicit refspecs are quadratic** client-side: 10k took 23 minutes. Glob refspecs avoid it.
- **`immutable=1` sqlite reads miss the WAL.** disk.mjs copies the database and its WAL first.
- **The first 5 GiB try breached the disk floor** (19.1 GB). The fix was the guard (2 s, 25 GB, ≥ 40 GB to start), CI off, fewer pushes, and deleting the source before the cases.
- **Timing is on a shared machine** (load 30–195): treat times as ceilings, and compare within a run.
- **heap.mjs (V8 heap through wrangler's inspector) doesn't see the serving isolate.** /json lists one "Cloudflare Worker" target, and the socket needs a devtools `Origin` header. Its `Runtime.getHeapUsage` stays at 2.4 MB used and 2.2 MB of ArrayBuffers through a 2 GB clone. `Runtime.evaluate` fails with "Cannot find default execution context". scale-worker saw the same during pushes. Use an RSS A/B instead (ab.mjs).
- **Load waits:** with the machine at load 60–190 for hours, two measurement runs spent their whole bound in waitForLoad. code-lead allowed `GATE_MAX_LOAD=150` for measurement runs only, with the load recorded. Gates keep the normal wait.
- Not measured: zip archives, the 5 GiB archive (disk), push cases on 5 GiB (source deleted), production R2.

## Results

### Shape (a1): bytes, 1 GiB of blobs (1,024 × 1 MiB random + one 64 MiB blob; 121 commits)

Loaded as 13 pushes of ≤ 88 MiB under STRICT=1, holding refs/locks/battery-large.

**Load:** each push took 1.3–32 s, subrequests 1,4,6,7. Engine RSS climbed 230 MB → 2.76 GB. Repacks: 9 packs → 755 MB (1,155 objects) in 10.9 s, then 1–2-pack merges of 84–168 MB in 1–6 s. After: 5 live packs (755, 168, 84, 67 MB, 375 B), no duplicates, no garbage. MAX_STREAM_PACKS holds. R2 2.15 GB; engine cache 2.0 GB; state 3.9 GB; source 1.0 GB.

**Engine RSS is not engine memory here.** The engine mmaps its packs, so RSS counts clean pack pages. The footprint (dirty, the Container's real cost) was much lower: archive build 2,422 MB RSS against 322 MB footprint; blob 1,279 against 211; clone 1,086 against 122. The repack and blame RSS figures in shapes (b) and (d) are upper bounds for the same reason; the 5 GiB load records the footprint per push.

| path | subreq | bytes | ms cold / warm | workerd Δ (fp) | engine Δ / fp peak |
|---|---|---|---|---|---|
| clone (streamed, 5 packs) | 4 (+5 R2) | 1.07 GB | 8,399 / 15,667 | +83 (+18) / +49 (+49) | 0 / 122 |
| fetch incremental (engine) | 5 | 0.7 KB | 44 / 200 | 0–1 | 0 |
| push new ref, refs-only, ff | 6–7 | — | 169–239 | 0–1 | 0 |
| tree, contents, git/trees (1k files) | 5 | ≤ 246 KB | 16–106 | 0–1 | 0–2 |
| **blob `big/huge.bin` (64 MiB)** | 5 | 136 B | **25,533 / 19,604** | +7 / +2 | +128 / 211 |
| raw `big/huge.bin` | 5 | 64 MiB | 1,813 / 1,769 | 0 | 0 |
| **v3 git/blobs (64 MiB)** | 5 | 89 MB | 4,978 / 4,746 | **+427 / +255** | +256 / +64 |
| history, log, blame, compare (121 commits) | 5–6 | ≤ 337 KB | 11–89 | 0 | 0–292 |
| **archive tar.gz** | 6 | 1.07 GB | **105,104 built / 126,505 stored** | 0 / +31 | +1,321 / 322 |
| branches, tags, search | 5–6 | small | 8–121 | 0–1 | 0 |

- **Break, time (code): a stored archive streams at ~8.5 MB/s.** archive.ts hands `obj.body` (R2's small chunks) straight to the Response, while the clone re-slices R2 bodies into 1 MiB BYOB reads (packstore.ts `readPack`/`sliced`: "R2 bodies arrive in small chunks"). A 1 GB clone took 8–16 s; the same-size stored archive took 126 s. Building it took 105 s (engine gzip of incompressible data, then a multipart upload). Fix: `sliced(obj.body)`; build zip/tar with store-only compression for binary entries, or stream the build.
- **Break, time (code): `/api/blob` on a large file reads the whole engine body to count it.** `readCapped` cancels after 1 MiB only when the engine declares a content-length, and the engine's blob answer doesn't. So a 64 MiB file is walked in small JS chunks: 20–25 s, linear in blob size (raw streams the same bytes in 1.8 s). Fix: the engine sends `x-githost-size` (or content-length) and the Worker cancels at INLINE + 1. Better still, the engine returns only the first INLINE + 1 bytes plus the size.
- v3 git/blobs: as at 200 MiB (#96), +427 MB.
- The clone stays flat with bytes: +18–49 MB footprint for 1.07 GB.

### Shape (a5): bytes, 5 GiB of blobs (5,120 × 1 MiB random + one 64 MiB blob; 633 commits)

Second try: 5 pushes of ~1.07 GB (STRICT=0, beyond production's 100 MB body cap; the slope from the first try's 33 pushes of ≤ 88 MiB is above). CI's runner was unreachable (`RUNNER_URL=http://127.0.0.1:9`), the guard polled every 2 s at 25 GB, and the battery-large lock was held. Free space at the start was 42 GB; the lowest point was 24 GiB (25.8 GB), with other agents writing. Then I deleted the state mid-run (push cases fail after that: the source was deleted first, see below).

**Load:** each push of ~1.07 GB took 25–95 s, subrequests 1,4,6,7, engine RSS ~1.15 GB but footprint 71–160 MB (receive streams). No repack: 5 packs ≤ 8. Search: code index 288 ms (961 docs), commit walk 633 commits, done 22 s after the load.

**Disk after the load, no CI, no repack: exactly 2× the bytes pushed** (disk.mjs: R2 live packs 5.373 GB, engine cache 5.373 GB, wrangler's R2 overhead 0, DOs 2 MB). So the first try's ~9× was CI's fetch temps plus the engine cache keeping merged packs (#108) plus R2 garbage in its 15-minute grace.

**Repack, from the first try** (merges of 1 MiB random blobs, footprint per push): 1.34 GB merged in 64 s → footprint 1.74 GB; 2.43 GB merged in 86 s → **footprint 4.86 GB (2.0× the merged bytes)**, RSS 13.8–16.3 GB. Rate ~20–35 MB/s.

| path | subreq | bytes | ms cold / warm | workerd Δ (fp) | engine Δ |
|---|---|---|---|---|---|
| **clone (streamed, 5 packs of ~1.07 GB)** | 4 (+5 R2) | 5.37 GB | 74,826 / 70,776 | **+1,592 (+1,477) / +152 (+152)**; workerd 314 → 1,779 → 1,903 MB and kept | 0 |
| info/refs, ls-refs | 4 | small | 8–18 | 0 | 0 |
| tree, contents, git/trees (5k files) | 5 | ≤ 1.2 MB | 36–822 | 0–3 | 0–16 |
| blob big (64 MiB) | 5 | 136 B | 2,677 / 30,823 (load ~170) | 0 | +197 / +64 |
| raw big | 5 | 64 MiB | 2,314 / 5,619 | 0 | +128 |
| **v3 git/blobs big** (JSON; raw) | 5 | 89 MB; 64 MiB | 37,099 / 31,062; 2,583 / 2,567 | **+451 / +259; +366 / +261** | +256 |
| history, log, blame, compare (633 commits) | 5–6 | ≤ 527 KB | 16–398 | 0–3 | 0–343 |

- **The streamed clone's workerd growth was the open question of this study; resolved: it is local R2's, not the Worker's ("Clone memory: Worker or runtime?", below).** The code holds one 1 MiB slice at a time (`readPack`, highWaterMark 0). Here are the measurements:

  | shape | packs | clone | cold Δ (fp) | warm Δ |
  |---|---|---|---|---|
  | 200 MiB | 3 × 84 MB | 210 MB | +16 | +13 |
  | 1 GiB | 5, largest 755 MB | 1.07 GB | +18 | +49 |
  | depth | 3, largest 228 MB | 254 MB | +454 | 0 (fp) |
  | 5 GiB | 5 × 1.07 GB | 5.37 GB | +1,477 | +152 |

  workerd kept the memory afterwards, and a second clone added little, so it plateaus. It doesn't leak per request. Local workerd enforces no 128 MB isolate limit, so V8 has no pressure to collect the per-slice `Uint8Array`s, and miniflare's R2 (in the same process) may cache ranges. I can't attribute it from outside, so my confidence that this is a production Worker cost is low to medium. **Before relying on streamed clones over ~1 GB, run one under a heap limit** (workerd's `--v8-flags=--max-old-space-size=128`, or the Workers vitest pool) and take a heap snapshot. That is a code-stream check, not a filed break.
- v3 git/blobs at 64 MiB: +451 MB (#96, as before). The new raw variant still holds +366 MB at c80defc (atob path).
- The 5 GiB archive was not built (disk). Extrapolated from 1 GiB: build ~105 s/GB → ~9 min, the stored stream ~126 s/GB → ~11 min until #104. Disk: the archive is the size of the tip (5 GB) twice, in the engine's tmp and in R2.
- Deleted: state 10.76 GB, source 5.0 GB (deleted after push 5, before the cases, to stay off the floor).

### Clone memory: Worker or runtime? (2 GiB shape, githost code/scale-108 35b6f1ea; 2026-12-10 23:00–23:45 PT)

**Verdict: the growth is the local runtime's, in the R2 simulator's read path. It is not the Worker's. Confidence is high. No LANDING row.**

The shape is bytes, 2 GiB (BYTES_MIB=2048), loaded in 26 pushes. The repacks left 4 live packs: 1,427, 588, 84 and 50 MB.

1. **Clone of 2.15 GB, uncapped vs. V8 old-space capped at 128 MB** (`MINIFLARE_WORKERD_V8_FLAGS=--max-old-space-size=128`, which miniflare passes to workerd as v8Flags). The capped clone completed, and workerd grew the same:

   | run | load | cold Δ RSS (fp) | warm Δ RSS (fp) |
   |---|---|---|---|
   | uncapped (first) | ~150 | +2,066 (+1,958) | +182 (+9) |
   | uncapped (second serve) | 55–190 | +2,041 (+1,935) | +161 (+3) |
   | capped 128 MB (first) | ~100 | +1,839 (+1,730) | +626 (+430) |
   | capped 128 MB (second serve) | 85–190 | +1,856 (+1,677) | +44 (+43) |

   So the growth isn't JS-heap objects: a 128 MB old-space would have killed the isolate. The test leaves ArrayBuffer backing stores open, since those live outside old-space and do count in production.
2. **A/B on one stored pack (1.43 GB), with no JS in the path vs. our path** (ab.mjs). A temporary gateway route, never committed, returned either the R2 object's body as the Response (`native`: no JS touches a byte) or the same bytes through `readPack` (`slices`: 1 MiB BYOB slices, as clones read them). Each order ran in its own fresh serve:

   | serve | run | cold/warm | Δ RSS | Δ fp | fp after |
   |---|---|---|---|---|---|
   | 1 | native | cold | **+1,746** | **+1,722** | 895 |
   | 1 | native | warm | +29 | +29 | 562 |
   | 1 | slices | after fp fell to 562 | +1,266 | +1,421 | 636 |
   | 2 | slices | cold | **+1,842** | **+1,819** | 874 |
   | 2 | slices | warm | +135 | +135 | 749 |
   | 2 | native | warm | +66 | +66 | 527 |

   With no JS in the path, workerd grows by ~1.2× the object's size, as much as through `readPack`. The footprint is then mostly returned (895 → 562 MB), and a repeat soon after costs little. This matches the earlier shapes. Growth appeared only when an object was large: +454 MB for a 228 MB pack (depth), +18 MB for a 755 MB one (1 GiB, under lower load). It doesn't scale with bytes streamed. That points to miniflare's R2 simulator, which runs in the same workerd process, reading the object or range into memory.
3. **Code read, unchanged:** `readPack` holds one 1 MiB slice, highWaterMark 0. `streamPacks` copies each slice once for sideband and hashes it in `PackConcat`. Both are O(1 MiB) per request.

So the Worker's own clone memory is O(1 MiB). In production R2 is a separate service, so this growth has no counterpart there. A deploy-time clone over 1 GB against real R2 remains in the decision text's checks, as a confirmation, not as an open risk. Tools: tools/scale/ab.mjs (A/B, needs the temporary route; its comment says how), heap.mjs (a dead end, see "Dead ends"). All runs were measured with `GATE_MAX_LOAD=150` (code-lead), load as listed. Deleted: the 2 GiB state (4.0 GB after R2 collection; 7.3 GB before it) and its source (2.0 GB).

### #124: the merge cap (githost code/scale-124 53eaf44c, on #108; 2026-12-11 00:20–00:27 PT)

**The change:**
- `repackPlan(packs, max, rMax)` returns the indexes to merge. A pack over rMax/2 is frozen. The geometric plan runs over the unfrozen packs wherever they sit, shrunk to fit rMax. The unfrozen packs' share of MAX_STREAM_PACKS is what the frozen packs leave, and never under 4.
- `REPACK_MAX_BYTES` (gateway var) and `GITHOST_REPACK_MAX_BYTES` (serve's env, read by both the gateway and the engine) set the cap. The default is 4 GiB.
- The engine refuses a merge over its own cap before doing any work. Uncapped, the plan is the old one, and the old tests pass unchanged in substance.
- Unit tests:
  - the cap holds;
  - frozen packs are left out;
  - **new small packs keep merging geometrically beside a frozen one** (200 pushes; lead's test);
  - unfrozen packs between frozen ones aren't stranded;
  - the plan stops when only frozen packs exceed the limit;
  - overlap in unfrozen vs. frozen packs;
  - the env parse.

**e2e on the 512 MiB shape** (20 pushes of ~27 MB, CI off, back to back, load 25–48). The engine peak is over the whole load plus 30 s, so it includes the repacks; this is new in measure.mjs.

| | merges | largest merge | engine peak RSS (fp) over the load | live packs after | full clone |
|---|---|---|---|---|---|
| default cap (4 GiB = uncapped here) | 9→269 MB, 1→25 MB, 9→470 MB | 470 MB | **1,521 MB (527)** | 4 | streamed (earlier runs; this run's clone cases were cut by the disk guard at 25.0 GB free) |
| R_max = 64 MiB | 8 × (2 → ~50 MB) | 50 MB | **233 MB (181)** | 12 (11 frozen) | **engine** (12 > 8): 537 MB in 10.4 s, 6 subrequests, engine +961 MB cold, workerd +843 MB cold (local R2, see "Clone memory") |

The cap bounds repack memory as designed: 527 → 181 MB of footprint, and every merge reads ≤ 64 MiB. The price is the pack count. At a cap small relative to the repository, clones move to the engine, as the decision text says, at about 4 frozen packs. The engine cache equals live in both runs (#108). Deleted: both states (1.8 and 1.4 GB on disk) and the source (528 MB).

### #108: the engine cache drops merged packs (githost code/scale-108 bbf05c37; 2026-12-10/11 PT)

**The change** (crates/engine/src/main.rs `drop_merged`, called at the end of `repack`): once the merged output is indexed and recorded, the repack removes each merged key's marker, then its `.idx` and `.pack`. It leaves the files alone when a kept pack or the output has the same checksum: a 1-pack repack reproduces the input byte for byte. It also sweeps any other marker that is not in the live list and is over a minute old. A fetch that raced an earlier swap refills such a pack from R2, and the sweep drops it again.

Anything dropped wrongly costs time, never correctness:
- the next request that lists the key refills it from R2 (`ensure_packs`), which keeps merged packs for the 15-minute grace and keeps forked packs per the ledger;
- a fork's copy is its own hard link;
- if the DO doesn't swap, it still lists the merged packs, and they refill.

A unit test covers kept, same-checksum, stray, fresh-push and output cases.

**Before and after on the same shape:** bytes 512 MiB (gen.mjs `BYTES_MIB=512 STEP_MIB=20`), 20 pushes of ~27 MB, CI off, `GATE_MAX_LOAD=150`, back to back. Main ran at load 228 → 41, the branch at 39 → 133. disk.mjs ran right after each load:

| | engine repacks | live packs | engine cache | merged-away in cache | R2 garbage (in grace) | state |
|---|---|---|---|---|---|---|
| before, main bdfe569d | 269 MB (9), 25 MB (1), 470 MB (9), 25 MB (1) | 0.537 GB | **1.276 GB = 2.38× live** | 0.739 GB | 0.789 GB | 2.61 GB |
| after, 35b6f1ea | 269 MB (9, 269 MB freed), 25 MB (1, 0 freed), 470 MB (9, 470 MB freed) | 0.537 GB | **0.537 GB = 1.00× live** | 0 | 0.764 GB | 1.85 GB |

Before: the cache was Σ pushed (0.537) + Σ repack outputs (0.789), less the two 25 MB 1-pack repacks that rewrote the same file. After: the cache equals live.

On a larger shape (2 GiB, 26 pushes of ~80 MB, 8 repacks), the after run left the cache at 2.149 GB = live, with 0 garbage and 0 unmarked packs, where Σ repack outputs were 3.41 GB. For the Container sizing above, the engine's disk is now live + one merge's output + fetch temps. The "Σ repack outputs" term is gone.

Deleted: both runs' states (2.56 GB and 1.81 GB on disk) and the source (528 MB).

### Disk growth: server state ≈ 9× the bytes pushed (5 GiB shape, first try)

The first 5 GiB load (64 pushes of ≤ 88 MiB, STRICT=1, CI on) was stopped by my disk guard at push 33. **Free space had fallen to 19.1 GB, below the 20 GB floor**: the guard polled every 10 s with a 21 GB threshold, and the drop outran it. I told code-lead at once and deleted the state. The guard now polls every 2 s at 25 GB, and a load starts only with ≥ 40 GB free.

At the stop, ~2.6 GB had been pushed (live packs 2.35 GB in 8 rows) and the state was **24 GB**:

| part | size | what |
|---|---|---|
| R2 (local) | 7.6 GB | live packs 2.35 GB; 21 merged packs in `pack_garbage` (15-min grace before the R2 delete); CI's fetch packs under `tmp/` |
| engine `objects/` | 8.3 GB | the engine's pack cache: the live packs plus merged-away packs not yet dropped (3.5× live) |
| engine `tmp/` | 8.0 GB | four CI fetch packs of 0.85–2.4 GB each, in flight (deleted on drop: `RemoveOnDrop`) |
| engine staging, DOs | < 0.1 GB | |

- **CI's per-push fetch** (ci's; reported via code-lead): each push dispatches the runner, which fetches the pushed commit at depth 1–2, the whole tip tree with every blob, before looking for `.github/workflows` (crates/runner/src/dispatch.rs:99, :130). That's 28 engine-built fetch packs during the load, each the size of the tip (up to 2.4 GB), each written to the engine's disk and to R2 `tmp/`. On disk this is the largest transient, and it grows with tip bytes × push rate.
- **Repack garbage** doubles R2 and the engine cache for 15 minutes after each merge. Geometric merges re-copy the big packs (2.43 GB merged at push 31), so the transient after a big merge is ~2× live.
- For the Container this means the disk, not memory, sets the largest repository an engine instance can hold. Live packs ×2 (cache + one merge's output) plus garbage plus fetch temps (one per concurrent engine fetch, each up to the tip size): **~3–4× live pack bytes**, or ~9× while CI fetches every push. On standard-4's 20 GB disk that is a ~5 GB repository today, ~2 GB with CI's fetches.

### Shape (b): depth, 1,000,000 commits (3.0M objects, 340 MB source pack)

`hot.txt` changes every commit, but its line 1 is set in the first commit and never changes (worst-case blame); `README.md` changes only in the first commit (sparse history). Loaded as 10 pushes of 100k commits.

**Load** (each a fast-forward of main by 100k commits; ~25 MB pack each):

| push | wall | engine "check" | engine peak | subrequests |
|---|---|---|---|---|
| 1 (create) | 3.5 s | — | 124 MB | 1,4,6,7 |
| 2–9 | 29–51 s | 22–40 s | 161–252 MB | 1,4,6,7 |
| 10 (+ repack of 9 packs → 1: 2.7M objects in 13.4 s) | 46.5 s | 40.5 s | **1,183 MB** | 1,4,6,7 |

- The check is the protection walk (protect.rs; #100). A 1-commit fast-forward on top of 1M commits checks in 15 ms (push 181 ms), so **its cost follows the commits in the push, ~0.3 ms each, not history depth**. The rest of each push is the gateway: ~4–9 s over the engine, while the DO records 100k `commit_pushes` rows (the `commits` array; code read).
- **Repack memory: ~440 B of engine RSS per object merged** (1.18 GB for 2.7M). It's Container-only, and it decides the Container's size: 20 GB of ordinary history is ~30–60M objects, or 13–26 GB to merge in one go. Geometric repack merges small suffixes, but the first full merge after a big import is the whole set.
- Live packs after load: 3 (228 MB, 25 MB, 351 B), no duplicates, no garbage left: MAX_STREAM_PACKS holds.

**Reads at 1M commits** (two runs. Run 1 at load ~30; run 2 with footprint, quieter):

| path | subreq | bytes | ms | workerd Δ | engine Δ (peak) |
|---|---|---|---|---|---|
| info/refs, ls-refs | 4 | 0.4 KB | 7–19 | 0 | — |
| clone (streamed, 3 packs) | 4 (+3 R2) | 254 MB | 2.0–8.3 s | **+367 / +459 cold** (fp +454); +42–52 warm (fp 0) | 0 |
| fetch incremental (engine) | 5 | 0.6 KB | 28–42 | 0 | 0 |
| push new ref / refs-only / ff by 1 commit | 7 / 6 / 6 | — | 177 / 83 / 181 | 0–1 | 0–7 |
| tree, contents, git/trees, blob, raw | 5 | ≤ 9 KB | 17–35 | 0 | 0 |
| history hot / sparse (README, 20k scan cap → empty page + cursor) | 6 / 5 | 17 KB / 2 B | 21–39 / 330 | 0 | 0 / +35 |
| log first page / `after=` 900k deep | 6 | 17 KB | 21 / **3,000–3,400** | 0 | 0 / +189–220 |
| **blame hot.txt** | 5 | 10 KB | **95,010 cold** / 25 cached | 0 | **+4,649 (5.0 GB)** |
| compare main...next | 6 | 0.9 KB | 20–107 | 0 | +4–16 |
| **compare 900k commits** (/api; v3) | 6 | 91 KB; 366 KB | **8.3–26 s; 8.5–10 s** | 0–5 | **+461–566; +221–226** |
| commit, archive (2 KB tree), branches, tags, search | 5–6 | small | 13–77 | 0 | 0–19 |

- **Search indexing** (search's): the code index took 17 ms (11 docs). The commit walk ran 174 s after the load and stopped with **421k of 1M commits indexed**. `walkCommits` restarts from the tip whenever the tip moves, and pages with the uncapped `log?after=`, so walking N commits costs O(N²/1000) commit visits (search/consumer.ts:83). Engine +182 MB, workerd +8 MB.
- **The clone's cold workerd delta is not attributable to the Worker.** `readPack` is a pull stream of 1 MiB slices with highWaterMark 0. Local R2 runs inside the same workerd, and the delta came on the first read of a 228 MB object: dirty memory (footprint +454), gone warm. Three 84 MB packs (smoke shape) gave +16 MB. My best reading is that miniflare's ranged get buffers the range. Confidence it's a production Worker cost: low. It stays an open check: a clone of one ≥ 1 GB pack in the bytes shapes (below).
- The engine keeps blame's 4.4 GB resident after the request (the allocator doesn't return it): in a Container that is the high-water mark for every later request.
- Disk: state 1.8 GB, source 324 MB (deleted after measuring).

**Breaks at 1M commits:** blame (#100); deep compare at 8–26 s and +0.5 GB (engine time; new, see below); `log?after=` deep at 3 s (and search's walk on top of it); repack memory; protect per commit pushed (#100).

### Shape (d): monorepo, 1,000,000 files, 50,000 in `big/` (1.0M objects, 103 MB source pack)

Loaded as 12 pushes (11 of ~100k files, then 20 small edits). The rest of the tree is `m/dNNN/eN/` at 1,000 files a directory.

**Load:** each push took 0.3–5 s, subrequests 1,4,6,7. Engine RSS climbed 66 MB → 1.66 GB over the load; the receive, the search index of each new tree and the repack all share it. Repack of 9 packs → 0.9M objects, 68 MB in 3.5 s. After the load: 5 live packs, 9 in garbage (15-minute grace), R2 26 objects.

**Reads at 1M files:**

| path | subreq | bytes | ms cold / warm | workerd Δ (fp) | engine Δ |
|---|---|---|---|---|---|
| clone (streamed, 5 packs) | 4 (+5 R2) | 77 MB | 682 / 602 | +2 / +4 | 0 |
| fetch incremental, push, ff, refs-only | 5–7 | small | 75–101 | 0–1 | 0–8 |
| tree root | 5 | 0.5 KB | 48 / 12 | 0 | 0 |
| tree `big/` (50k entries) | 5 | 6.75 MB | 398 / 502 | +29 / +8 | +90 / +27 |
| **tree `recursive=1` (1M entries)** | 5 | **502** "tree too large" | 273 / 153 | 0 | 0–20 |
| **v3 contents `big/` (50k)** | 5 | **44 MB** | 3,155 / 3,447 | **+212 / +141 (fp +213 / +141)** | +43 / +30 |
| v3 git/trees recursive (truncated at 100k) | 5 | 23 MB | 7,529 / 5,131 | +53 / +4 | +62 / +17 |
| blob, raw, history, log, blame (small files) | 5–6 | ≤ 11 KB | 10–32 | 0 | 0 |
| compare 31 commits (1M files added) | 6 | 86 KB; v3 234 KB | 818–848 | 0 | +153–374 |
| archive tar.gz (1M files) | 6 | 35 MB | **5,221 built** / 151 stored | +2 | +183 |
| search/code | 5 | 23 KB | 363 / 300 | +1 | +85 |

- **Break, Worker (code): v3 `contents` on a directory has no entry cap in the Worker's answer.** The engine stops at MAX_TREE = 100,000 entries with no `truncated` flag. The Worker maps every entry through `contentEntry`, which adds six URLs (~880 B an entry). 50k entries = 44 MB of JSON and +212 MB workerd, so **~25–30k entries in one directory reach 128 MB**. GitHub caps this listing at 1,000 entries and points at git/trees.
- **Break, function (code): `/api/…/tree?recursive=1` answers 502 past 100k entries** instead of truncating like v3 git/trees. The web UI and agents lose the whole listing at once.
- v3 git/trees recursive at 100k entries: 23 MB of JSON and 5–7.5 s; +53 MB cold. It holds, but it is the largest Worker JSON at this shape. Past ~250k entries a page of it can't be held twice in 128 MB, so the 100k cap is what protects it.
- `tree big/` (6.75 MB) is fine at 50k (+29 MB); the entry is ~135 B. It reaches 128 MB at ~400k entries, but the engine's 100k cap comes first (and then 502s).
- Archive: 1M files in a 35 MB tar.gz took 5.2 s to build, engine +183 MB; reused after.
- Search code: the indexer ran per push during the load. Its stats keep only the last run (21 docs). I couldn't separate its RSS from the receive and repack, which shared the engine: engine peak 1.3–1.66 GB during the load.
- Disk: state 1.6 GB, source 99 MB (deleted after measuring).

### Shape (c): refs, 100,000 branches (1,000 commits; 1.2 MB pack)

**Loading refs is the first break.** With real git pushes of new branches (refs only, the
objects already there), measured at c80defc:

| push | refs in repo after | wall | subrequests | workerd peak Δ | workerd before |
|---|---|---|---|---|---|
| 10,000 explicit refspecs | — | 1,406 s, then **HTTP 400** | 1,4,6,5 | +24 MB | — |
| 1,000 (glob `b/000*`) | 1,001 | 48.9 s | 1,4,6 | +68 MB | 222 MB |
| 1,000 | 2,001 | 74.5 s | 1,4,6 | **+213 MB** | 346 MB |
| 1,000 | 3,001 | 55.5 s | 1,4,6 | +2 MB | 568 MB |

- The 23 minutes of the 10k push were git's own client-side refspec matching (quadratic in
  explicit refspecs); the server then answered 400 in 7.8 s: **the engine refuses a command list
  over 1 MiB** (main.rs `read_commands`, "command list too long", ~10k refs), and git shows only
  "RPC failed; HTTP 400". A bound is right; the message should reach the client (report-status
  `unpack` / an `ERR` pkt-line).
- 1,000 new refs cost 49–75 s in the Worker + Repo DO, and workerd stayed ~350 MB higher
  afterwards. The code read explains the shape: every created ref runs `emitRefUpdate`, which
  calls `state()` (all refs, all packs) twice and emits two events, inside one transaction.
  Subrequests stay flat (6): it's time and memory, not the budget. In production a DO request
  over 30 s of CPU, or an isolate over 128 MB, fails. **Break: pushes that create ~1,000 refs,
  at any repository size; worse with R.**
- So 100k refs can't be loaded by pushing. The remaining 97,000 refs were written into the Repo
  DO's `refs` table with sqlite while the serve was stopped (dead end recorded; the read paths
  are what matter at 100k), every one pointing at a real commit.

**Read paths at 100,003 refs** (serve restarted on that state; cold / warm; header subrequests):

| path | subreq | bytes | ms cold/warm | workerd Δ cold/warm | engine |
|---|---|---|---|---|---|
| info/refs v0 | 4 | 6.5 MB | 270 / 207 | **+153 / +63 MB** | — |
| ls-refs v2 (heads, tags) | 4 | 6.5 MB | 257 / 231 | +57 / +20 MB | — |
| clone (v2, 3,002 distinct wants; streamed) | 4 (+1 R2) | 1.2 MB | 274 / 236 | +18 / +34 MB | — |
| fetch, incremental (engine) | 5 | 0.6 KB | 160 / 148 | +9 / +10 MB | +0 |
| push, 1 new ref | 6 | — | 1,188 | +44 MB | +0 |
| push, fast-forward main | 6 | — | 1,116 | +45 MB | +0 |
| tree, blob, raw, contents, git/trees | 5 | ≤ 17 KB | 140–180 | +0–36 MB | +0 |
| history, log | 6 | 17 KB | 165–225 | +0–8 MB | +0 |
| blame | 5 | 25 KB | 190 / 968 | +29 / +3 MB | +0 |
| compare (main...next) | 6 | 0.9 KB | 350 | +0–2 MB | +0 |
| archive (stored) | 6 | 1.9 KB | 175 / 276 | +8 / +29 MB | +0 |
| branches page 1 | 6 | 8.5 KB | 386 / 311 | +19 / +16 MB | +63 MB (100k tips) |
| tags page 1 | 6 | 43 B | 178 | +31 / +11 MB | +0 |
| search/code | 5 | 1.6 KB | 13 | +0 | +0 |

The same reads at 3,003 refs took 9–25 ms, so **`state()` with 100k refs costs ~140 ms and
~10 MB of RPC on every request that calls it**: every read above except search. Confidence in
the Worker deltas: medium. The control (healthz) reads +0; repeats of the same request vary by
±20–30 MB because V8 grows its heap in steps and doesn't return it at once. A delta over
~100 MB, though, like info/refs v0 (cold), is the request's own. The advertisement is built
four times over (RPC result, JSON, wasm copy, output), and it grows linearly: about 1.5 KB of
workerd per ref at cold, so **~85k refs reach 128 MB**.

## Breaks filed (LANDING #96–#104, #107, #108)

code-lead filed these on program main as #96–#100, every one owned by code (protect.rs with collab-lead reviewing). The origin commits are noted where they came from another stream. Code-stream fixes are proposals only; code-lead picks them with the lead.

<a id="b-refs-create"></a>**B1 (#98; emitRefUpdate's state() calls came with bdfc1af, plat-events): creating refs is O(N·R) in the Repo DO.** `emitRefUpdate` (repo.ts:903, :915; from bdfc1af, plat-events) calls `state()` (every ref, review head and pack) once per updated ref for `default_branch`, and again per created ref for `master_branch`. Measured: 1,000 new refs take 49–75 s at 1–3k refs, workerd +68–213 MB. Fix: read the default branch once per `update()` (or `meta("default_branch")` plus an indexed lookup), not `state()` per ref.

<a id="b-cmd-400"></a>**B2 (#98): a push over the 1 MiB command list gets a bare HTTP 400.** The engine's `read_commands` refuses it (main.rs:515, "command list too long", ~10k refs) and the gateway answers `400 bad request: …`, which git shows as "RPC failed; HTTP 400" with no reason. Proposed fix: answer 200 with report-status (`unpack command list too long: push at most N refs at a time`, every ref `ng`) or a side-band ERR, as for other refusals; document the per-push ref limit in docs/AGENTS.md. Keep the cap.

<a id="b-adv"></a>**B3 (#97): info/refs v0 and ls-refs hold the ref list ~4× over.** +153 MB cold at 100k refs (6.5 MB advertisement; ~1.5 KB of workerd per ref), so ~85k refs reach 128 MB; ls-refs +57 MB. Proposed fix: a Repo DO `refsPage(after, limit)` (an index range on `refs.name`) and an advertisement built in pages of ~5k refs into a `ReadableStream`, each page encoded through wire and released. Memory is then flat in R. Subrequests: one DO call per page, so ≤ 16 pages = 80k refs inside the budget. Beyond that, the ref advertisement is Container work (the engine reads refs from an R2 snapshot the DO writes), or ls-refs only with a `ref-prefix`. Trigger: refs > 50k.

<a id="b-blame"></a>**B4 (#100): blame has no walk cap.** On the 1M-commit shape, blaming hot.txt (line 1 set in the first commit, the rest changing every commit) took 95 s and +4.6 GB of engine RSS (cold). Proposed fix: a commit budget per call (e.g. 50k commits, like history's 20k scan) and the stats it already returns (`commitsTraversed`). A capped blame returns the unattributed lines as `{"commit": null, "boundary": true}` (git's `--incremental` boundary idea), and the result is cached so a repeat is free. Or blame in steps, resumable from the frontier like history's cursor.

<a id="b-gitblob"></a>**B5 (#96): v3 git/blobs inlines up to 64 MiB as base64 JSON.** A 64 MiB blob: workerd +442 MB cold / +258 MB warm, engine +256 MB; the Worker `res.json()`s an ~85 MB body, and `Accept: raw` decodes it with `atob` and a byte loop (v3.ts:268). Proposed fix: lower the JSON limit to 1 MiB (as contents' INLINE) and answer 403 `too_large` above it, as GitHub does over 100 MB. `Accept: raw` streams the engine's bytes (as /raw does) with no JSON.

<a id="b-protect"></a>**B6 (#100; protect.rs came with 2aacc03, collab-engine/4): the push-side protection check walks the whole history.** `protect::check` (protect.rs, from 2aacc03) runs `Simple::new([new]).hide([old])` for every updated ref. Measured: 22–40 s for each 100k-commit fast-forward, but 15 ms for a 1-commit fast-forward at 1M commits. So the cost follows the commits pushed (~0.3 ms each), not depth. Bounded by BUDGET = 1,000,000 commits, so it stays finite but slow. Fix: the ancestry walk already found `old` (not forced), so the merge scan can stop at `old`'s generation/time rather than hide-walk, or use the same capped walk with a visited set.


**#99 (code): reads pull every ref through `state()`.** +140 ms and ~10 MB of RPC per read at 100k refs (shape c table). Proposed fix: `Repo.resolve(ref)` (one indexed row) plus `packs()`, instead of `state()` on code reads; `state()` only where every ref is needed (ref advertisement, which #97 pages).

**Filed by me later** (program main; all owned by code):
- #101 (e502453): deep compare and `log?after=` (shape b);
- #103 (b1a1a32): big directories (shape d);
- #104 (afce7d0): large bodies read chunk by chunk (shape a1);
- #108 (5411c36): the engine cache keeps merged packs ("Disk growth").

**Filed by code-lead from my reports:**
- #102: the search commit walk ("Shape (b)": restart-on-tip-move, O(N²) over `log?after=`, 421k of 1M);
- #107: CI's tip-sized fetch per push ("Disk growth").

**Resolved, not filed:** the streamed clone's workerd growth over ~1 GB is local R2's ("Clone memory: Worker or runtime?").

---

## Final handover (scale-line, 2026-12-11; retiring)

**Where it stands.** Every code scale row from this study has landed. The break table, slopes, Container sizing and decision text are above; code-lead copied the decision into PLAN.md (project/code 6654004, then 27fab06 with the merge cap and frozen-pack garbage).

**My landings on githost main:**
- **#108 at 0d285169.** The engine drops merged packs from its cache at the repack swap, and sweeps stale markers. Measured on one shape, the cache went from 2.38× live (Σ pushed + Σ repack outputs) to 1.00× live ("#108"). Rebased on 8b69bf2c, where the main.rs conflict with #98's `read_commands_tests` was resolved by keeping both modules.
- **#124 at 136c2aa3.** The repack merge cap: `GITHOST_REPACK_MAX_BYTES` (R_max, default 4 GiB), frozen packs over R_max/2, the engine guard, 12 plan tests, and tests/api/repack-cap.mjs (a streamed clone after a non-suffix merge passes fsck --full). The engine's repack peak went from 1,521 MB to 233 MB RSS at R_max 64 MiB ("#124"). Landed under refs/locks/landing with every suite but ui green.

**Follow-ups resolved:**
- **Clone memory:** a streamed clone's workerd growth over ~1 GB belongs to local R2, not the Worker. Confidence is high, from a capped-heap run and a native-vs-readPack A/B ("Clone memory"). No row was filed; a deploy-time clone over 1 GB stays in PLAN's checks as confirmation.

**Deferred, with triggers (in PLAN's decision text):**
- **Frozen-pack rewrite** ("Frozen-pack rewrite"): build the reachability scan first, run only after a force-push or deletion. Build the rewrite when a frozen pack is under 50% live, or a repository has more than R_max/2 wasted bytes in frozen packs (unreachable or duplicated).
- **Clones past ~4 frozen packs** go to the engine. Later: one stored pack per request through bundle URIs / packfile-uris.
- **Partial engine cache** when live packs exceed half the instance's disk.
- **Streaming repack copy**, so repack memory stops being ~2× merged bytes for big blobs.
- **Not measured:** zip archives, the 5 GiB archive and push cases (disk), push costs at 100k refs (loaded via sqlite), production R2.

**The harness** (projects/code/tools/scale; every tool's header says how to use it):
- `gen.mjs`: deterministic shapes by fast-import (`BYTES_MIB`, `STEP_MIB`, `DEPTH_COMMITS`, `REFS`, `MONO_FILES`).
- `measure.mjs`: serve plus load plus cases. Disk guard at 25 GB every 2 s; a load starts only with `DISK_START_GB` (40) free; `LOAD_EVERY`, `GATE_MAX_LOAD` for measurement only; the whole-load engine peak (`LOAD_SETTLE_S`).
- `disk.mjs`: state accounting. `ab.mjs`: the native-vs-readPack A/B, which needs a temporary route its header describes. `lock.mjs`: holds the battery's large-run lock. `pidrss.c`: RSS and footprint, since ps is refused.
- `heap.mjs` is a dead end: the inspector doesn't reach the serving isolate.
- Run everything through bounded.sh; never TaskStop.

**Disk:** no shape, state, source or clone is left. My $TMPDIR holds only the harness's small files. The cargo target and gate dirs were deleted at retirement.
