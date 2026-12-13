# Engine ceiling (plat-record, 2026-12-13)

What a repository's engine costs, what wakes it, and how many fit in the account. Scale-plan's
"The engine" asked for these measurements before choosing a design.

## What reaches the engine

Every gateway call to the engine goes through `engineFetch` (apps/gateway/src/budget.ts). That
reaches the repository's Engine DO, which starts its container if it isn't running
(container.ts `start()`). The DO can't answer "only if awake": any engine call starts a container.

- **Push:** receive-pack. `refs/for/*` without a title also reads commits.
- **Reads that need the engine:**
  - REST and v3 code reads: commits, compare, tree, blob, raw, readme, highlight, blame, branches, tags, contents, `git/trees`, `git/blobs`, archives (always, even with the R2 copy), tag objects, provenance;
  - a pull request's view, files, commits and diff (live, unless an ETag hit);
  - code and commit search;
  - `git fetch`, shallow and filtered clones, and full clones past 8 packs or with duplicates.
- **Reads served without it:**
  - plain full clones (stored packs streamed from R2);
  - `info/refs` and `ls-refs` (Repo DO);
  - the record, board and conversation reads (DO SQL);
  - pull-request ETag hits.
- **Background:** the repack and the tree mirror (Repo DO alarm), record passes, the search and collab queues, CI's workflow reads, mergeability and auto-merge.

None of the engine reads checks for anonymous callers. A crawler walking public repositories'
trees starts one container per repository; only the anonymous per-IP rate limit (60 a minute)
slows it. Prewarm checked for anonymous callers, but on a signed-in page view it woke a
container whether or not the page needed it.

## What bounds the awake set

- Production uses `scheduling_policy: "durable_object"`. Cloudflare's scheduling-policy page:
  "The `durable_object` policy does not support `max_instances`. Running instances count toward
  your account limits." (max_instances, 20 by default, applies only to the deprecated `default`
  policy.) So nothing in githost's config bounds how many engines run.
- Account limits (containers limits page, defaults that "can be increased"): 60 TiB of memory,
  15,000 vCPU and 300 TB of disk, concurrent.
- The engine is standard-2 (1 vCPU, 6 GiB, 12 GB), chosen in `ctx.container.start({instance})`.
  Without `instance` it would be `lite`.
- The ceiling is 60 TiB / 6 GiB = **10,240 awake engines**; vCPU would allow 15,000, so memory
  binds first. Past it, a start fails. The docs don't say how; presumably an error from `start()`,
  so every engine read and push on a sleeping repository fails until engines sleep.
- Each engine stays up `ENGINE_IDLE_MS` (30 minutes) after its last call. Memory is billed as
  provisioned while running: 6 GiB × $0.0000025/GiB-s × 1,800 s ≈ **$0.027 per wake** before CPU.
  A crawler touching 10,240 public repositories in half an hour fills the account's container
  memory and costs about $277 of memory.

## Memory per operation

Measured with projects/platform/tools/engine-measure.ts on this machine (macOS). The engine is a
native process. `/memory` (main.rs) reports RSS and anonymous memory (phys_footprint). RSS
includes mapped pack pages, which are file-backed and reclaimable inside the container's microVM;
anonymous memory is what the 6 GiB must hold. The engine's threads follow the CPU count, which
is many here and one on standard-2, so parallel phases hold more here than they would there:
upper bounds.

Repository: the battery's owner-shaped one (3,000 commits, 59k objects, 273 MiB pack).

| Operation | Wall | RSS peak | Anon peak |
|---|---|---|---|
| push: the whole repository (273 MiB) | 51 s | 394 MiB (process) | 118 MiB |
| record, search index and tree mirror after it | 20 s | 130 MiB | 170 MiB |
| full clone (streamed from R2 in the Worker; engine idle) | 20 s | — | — |
| root listing, whole tree (2,040 entries), one file | ≤ 1 s | 68 MiB | 170 MiB |
| 100 commits, a path's history, compare 300 commits | ≤ 0.8 s | 122 MiB | 122 MiB |
| tarball of the tip | 2.4 s | 124 MiB | 156 MiB |
| small push, incremental fetch, 9 small pushes and their repack | < 1 s each | 75 MiB | 118 MiB |
| repack of 9 packs of one 48 MiB random blob each (453 MB merged; `chunk_size: 50`) | 141 s | 1,356 MiB | 795 MiB |

Everything but the repack stays under about 200 MiB anonymous. The repack holds about 1.8× the
merged bytes, as scale-line's "about 2× merged bytes for big blobs" said. At the default R_max of
4 GiB that is about 7.4 GiB, more than standard-2's 6 GiB (plat-git's finding, confirmed).

Why: `write_counts` hands gix's `iter_from_counts` chunks of 50 entries, and each entry carries
its compressed bytes. All 27 objects fit in one chunk, so the whole merge is held at once.

### One entry per chunk

| Run | Operation | Wall | Anon before → peak |
|---|---|---|---|
| chunk 50 | push a ninth 48 MiB blob + the 9-pack repack (453 MB) | 24 s + 141 s | 72 → 795 MiB |
| chunk 1 | the same | 314 s together | 617 → 680 MiB (+63) |
| chunk 50 | filtered clone, nothing filtered (engine serves all 59k objects) | 39 s | 169 → 360 MiB |
| chunk 1 | the same | 48 s | 161 → 331 MiB |
| both | shallow clone, depth 1 | 2.4–2.6 s | ≤ 360 MiB |

At one entry per chunk a repack holds about its largest object, not its merge. Its time on this
machine roughly doubled (141 s → 268 s for the repack alone), but most of a local repack is the
upload to the local R2 through the gateway, and this machine's timings vary by 2× run to run (the
same 273 MiB push took 51, 58 and 107 s). The engine-served clone was about 20% slower. Production
has one vCPU, where gix's parallel chunks gain nothing. Landed: one entry per chunk everywhere
(main.rs `write_counts`). R_max keeps its 4 GiB default, since it now bounds disk (a merge's inputs
and output on the 12 GB disk) and time, not memory. Both comments and ARCHITECTURE.md say so.

### Unexplained: anonymous memory that stays

Across seven pushes of one 48 MiB blob each, the engine's anonymous memory rose from 227 to
569 MiB, about one pack's size per push, and stayed there through later work. After the big
repository's reads it fell back (170 → 94 MiB), so memory is returned in general. Nothing in
`receive()` keeps the pack: it streams through a bounded channel to the staged file and R2. On
macOS, phys_footprint can keep memory the allocator holds. The container is Linux, where RssAnon
would settle it; it can't be measured here. If it is real, a long-lived engine grows with the
pushes it receives until it sleeps.

## Many objects

A synthetic repository from tools/many-objects.ts: 2,000 commits, each rewriting 500 files over
200 directories of 250 files, repacked with deltas into 981,515 objects (89 MiB pack). Same tool,
`MEASURE_SKIP_BLOBS=1`. (The tool's step labels name the first repository; the rows are this one's.)

| Operation | Wall | Anon peak (sampled / process) |
|---|---|---|
| push: the whole repository (one 89 MiB pack, 982k objects) | 8.2 s | 135 / 290 MiB |
| filtered clone, nothing filtered (engine serves all 982k objects) | 22.7 s | 343 MiB |
| shallow clone, depth 1 | 0.5 s | 343 MiB |
| reads (listing, tree, file, 100 commits, history, compare, tarball) | ≤ 0.2 s each | ≤ 346 MiB |
| small push, incremental fetch, 9 small pushes and their repack | < 1 s each | 346 MiB |

Against the 59k-object repository (push 118 MiB, filtered clone 360 MiB), a push grows about
200 bytes an object, about 100 MiB plus 200 B × objects: roughly 2 GiB at 10 million objects.
Serving barely moves with object count. Bytes don't predict memory once a repack holds one entry at
a time (the 273 MiB repository needed less than the 89 MiB one); object count does, and the Repo DO
already keeps it per pack (`packs.objects`).

Sizing that follows (to confirm on Linux at the first deploy):

| Objects | Push peak, estimated | Instance | Awake ceiling (memory, vCPU) | Memory per 2-minute wake |
|---|---|---|---|---|
| < 2M | < 0.5 GiB | basic (1 GiB, 1/4 vCPU) | 60,000 | $0.0003 |
| < 12M | < 2.5 GiB | standard-1 (4 GiB, 1/2 vCPU) | 15,360 | $0.0012 |
| more | | standard-2 (6 GiB, 1 vCPU) | 10,240 | $0.0018 |

CPU is the other side: index-pack and fetches are CPU-bound, so a big push on 1/4 vCPU takes about
4× longer than on one. On this machine the 982k-object push took 8 s, so on basic it would be tens of
seconds, still bounded.

## What changed (githost, engine-ceiling)

- Packs are written one entry per chunk, and `/memory` was added to the engine.
- Prewarm fires only on a writer's push discovery, at most 30 repositories a minute per isolate.
  It no longer fires on a page view: a read that needs the engine calls it anyway.
- ARCHITECTURE.md: the Repack section as the code is (R_max, frozen packs, the share, no
  collection of unreachable objects), and "Engine sizing and the awake set".

## Open, for platform-lead

- **Size.** Every operation measured here fits in under 400 MiB anonymous memory on a 273 MiB
  repository. standard-2's 6 GiB is several times that. A smaller type raises the ceiling:
  basic (1 GiB, 1/4 vCPU) allows min(61,440, 60,000) = 60,000 awake engines; standard-1 (4 GiB,
  1/2 vCPU) allows 15,360. It also cuts the cost of a wake: basic is $0.0045 per 30 minutes against
  $0.027. Index-pack memory grows with object count, so the type should follow the repository: the
  Engine DO picks `instance` at each start, and it could pick by the repository's pack bytes. That
  needs a measurement on a repository of millions of objects first.
- **Sleep.** At 2 minutes idle, which deploy.md already recommends to operators, the account fits
  15× more repositories woken per half hour. Pushes keep their warm start through prewarm.
- **Anonymous code reads.** These still wake engines. Options: serve immutable reads (tree, blob
  and archive by commit) from the edge cache, as public-reads/edge-cache-public-reads propose;
  give engines woken by anonymous reads a short idle; or refuse a cold start for anonymous callers
  under load.
