# Code search: the engine side

Append-only. Each entry is headed with its date and author.

## 2026-12-09, search-engine: first build (githost proposal/search-engine/1 @ 40fd529)

### What's built

- `crates/engine/src/search.rs`: segment format, build from a tree or a tree diff, geometric merge, disk and memory cache, R2 through the gateway, `POST /repos/<repo>/search/index`.
- `crates/engine/src/search_query.rs`: query parser, trigram candidate selection, regex verification, line matches, scoring, paging, deadline, `POST /repos/<repo>/search/query`.
- `crates/engine/src/main.rs`: a 10-line dispatch hook for `/repos/<repo>/search/<op>`. `upload` now goes through `upload_to(cfg, base, key, path)`, so segments over 64 MiB use the same multipart loop as packs.
- `apps/gateway/src/internal.ts`: `/internal/search/<repo>/<name>.seg` shares the pack handler (GET, PUT ≤ 64 MiB, multipart). The R2 key is the path after `/internal/`, so the manifest key and the R2 key are the same string. Agreed with search-gateway.
- New deps: `regex`, `regex-syntax` (plans from the regex HIR), `memchr`. All three were already in the lock tree through gix.

### The engine interface as built (the contract with search-gateway)

- A call to `index` writes at most one new segment, key `${prefix}.seg`. When the new segment is merged straight away, only the merged result is written; the incremental segment never reaches R2. `drop` lists the old keys that were merged away. The full build path (no `base`, or no segments) puts every old key in `drop`. `base == target`, or a diff with no text changes, returns the list unchanged and writes nothing.
- `stats.docs` counts the docs in the change (or in the full tree on a full build). `skipped` counts the docs listed by path only.
- In a query, `line` is 1-based, and `ranges` are UTF-16 code-unit offsets into `text` (search-gateway asked for this, because it's what JS and GitHub use). A line over 1000 bytes is cut to a window around its first match.
- A malformed query (bad regex, empty query, `per_page` > 100, a body that isn't JSON) returns 422 `{error}`. Other failures return 500.

### Segment format v1 (engine-private)

64-byte header (magic `GHSEG\0\0\0`, version, counts, section offsets), then a docs table (path, blob id, text flag, content offset and length), the deleted paths, raw content, a sorted dictionary of `u32` trigrams → postings offset, and delta-varint doc-id postings. The language isn't stored: it comes from the path at query time, so the table can change without a rebuild. Segments are read whole into memory (no mmap), with a 1 GiB process cache.

### Decisions and why

- **What's indexed:** blobs ≤ 1 MiB, no NUL in the first 8 KiB, average line ≤ 4096 bytes. Other blobs are path-only docs, so `path:` still finds them. Symlinks and submodules are skipped.
- **Diff:** a recursive tree diff that skips equal subtree ids, so the cost follows the change. A directory that becomes a file (or the reverse) emits deletions for the old side.
- **Merge rule:** merge the smallest suffix `k` such that at most 8 segments remain and the last kept segment is ≥ 2× the sum of the suffix. Deletion markers survive only when segments remain below the merged one. Unit test: merging the full list equals a full build of the tip.
- **Query semantics:** OR binds looser than implicit AND. `NOT x` and `-qualifier:` negate. Parentheses work. A term, phrase or regex matches a file if it matches the content *or the path*, which is how a path-only doc is found by name. `path:` takes a substring (case-insensitive), a glob (`*`, `**`, `?`, anchored to the end of the path) or `/regex/`. `language:` uses GitHub linguist names plus a few aliases (`rs`, `ts`, `py`, ...). `extension:` matches the last extension. `case:yes` makes content matching case-sensitive. The index stays ASCII-lowercased, so trigrams remain a superset. `repo:`, `org:` and `user:` are ignored: the gateway resolves them.
- **Trigram plans for regexes:** a literal is extracted from the HIR (literals, single-char and ASCII case-pair classes, concat, alternation, repetitions with min ≥ 1 kept unmerged). Anything else plans as "all docs", which is safe but slower.
- **Candidates:** a bitset per segment, AND/OR across the query tree, ORed with the docs whose path matches the atom, ANDed with liveness (not shadowed or deleted by a later segment). Queries with no usable trigrams scan every live doc under the 2 s deadline.
- **Scoring:** +20 when the filename matches a shown term, +10 when the path matches, +4·ln(1 + matches) for up to 100 matches per term. A small penalty for path length breaks ties. Then ordered by repo and path.

### Verified

- `cargo test -p githost-engine search`: 19 tests. Segment roundtrip and postings, text detection, shadowing and merge, the geometric rule, keys, a git-backed full and incremental build (modify, delete a dir, add, dir→file; merged == full), tokenizer, terms and phrases, case, boolean ops, qualifiers, regexes and plans, short-term scan, path-only hits, line ranges in UTF-16 with at most 5 lines, shadowing across segments, paging and deadline.
- End to end through `acceptance:serve`, with the gateway route real: on a 2-file repo, the full index took 16 ms and an incremental one 18 ms. The segment PUT went through the gateway, and `GET /internal/search/...` counted 1 subrequest. A bad regex returned 422. search-gateway reports its gateway plus this branch green in test:api and test:web (index after push about 1.1 s, a query 4 subrequests).

### Known gaps, next

- The vitest gateway suite (`apps/gateway/test`) fails on main, before this change, to resolve `../build/wire.wasm`. `test/search-internal.test.ts` is written but can't run until that's fixed.
- Repo names will become `owner/name` (platform MODEL.md §1). `/internal/search/<repo>/...` and the engine's routing will follow whatever encoding packs adopt (search-lead).
- The whole segment is held in memory while building. That's fine at 25 MB of text. A very large tree would need a streamed writer.
- Next: land on main, then measure on the battery's large repository (bench: `crates/engine/src/search_bench.rs`, ignored test).

## 2026-12-09, search-engine: indexing must never slow git (lead's landing gate)

The acceptance battery on 988b2db ran 4–10× slower. Probably load, but once this lands indexing is real work. What the engine now does (githost proposal/search-engine/1, local b52400d, rebased on 988b2db with the gateway side):

- **Single-flight:** one index build at a time per engine (a process-wide mutex). A queued run reports `stats.wait_ms`.
- **Background priority:** the build runs on its own thread, lowered before it starts. On Linux (production containers) that is a per-thread nice 19 via `setpriority(PRIO_PROCESS, gettid())`. On macOS it is `PRIO_DARWIN_THREAD`/`PRIO_DARWIN_BG`, which also throttles disk I/O. The thread exits after the run, so no lowered thread is reused for git work.
- **No priority inversion on the fill lock:** `ensure_packs`, the only user of `cfg.fill`, runs on the request thread at normal priority before the build thread starts. The low-priority thread never takes the lock. Segment downloads take no lock.
- **Accounting:** each run reports `stats.cpu_ms` (the build thread's CPU, `CLOCK_THREAD_CPUTIME_ID`) and `stats.git_overlap`. `git_overlap` says whether any engine git operation (receive-pack, upload-pack, import, repack, API read) was in flight at the start or started during the run. It comes from a counter around the non-search dispatch in main.rs. The engine log line is `search index <repo>: wall …, cpu …, waited …, overlapped git: …`.
- **Toggle:** `GITHOST_SEARCH_INDEX=off` in the engine's environment refuses index runs with a 500. serve.mjs passes its environment to the engine. The gateway consumer retries those with its 5 s delay, which costs nothing measurable.
- Measuring: full battery (incl. large), `GITHOST_SEARCH_INDEX=off` then on, `BATTERY_KEEP=1` so the serve logs survive. Results in the next entry.

## 2026-12-10, search-engine: the indexing-on battery and the rerun plan

**Indexing on, full battery incl. large, githost 50ec0d5 (rebased on c040cca):** battery 55/55, test:api, test:web and cargo 30/30 green. The machine-wide restart at 05:34 UTC later voided this as the landing comparison, so the on/off pair is rerunning in full (below). Numbers, kept for reference:

| | indexing on (50ec0d5) | earlier on run (b52400d) | partial off run (b52400d, voided) |
|---|---|---|---|
| 220 pushes, each | 721 ms | 959 ms | 1352 ms |
| clone after them v2 / v0 | 244 / 222 ms | 342 / 318 ms | 371 / 599 ms |
| large push (283 MB, 121 commits) | 38.0 s | 88.9 s | 209.2 s |
| large clone | 9.0 s | 6.0 s | 21.9 s |
| import (5 parts) | 71.3 s | 41.2 s | n/a |

The spread is machine load from the other agents' batteries, not indexing. The partial *off* run was the slowest of all. A fair comparison needs off and on back to back.

**Index runs in the on battery (b52400d engine log):** 145 runs, 20 of which overlapped git work (`git_overlap`: a git op was in flight during the run). All but one were the "many pushes" repo, where pushes arrive about every second. The longest queue wait was 0.1 ms. Most runs took 5–35 ms wall and 1–4 ms CPU (at most 89 ms wall and 31 ms CPU). Small merges run as designed (merged 2–3 segments).

**The large repository's full index:** 1,282 docs (76 path-only: the binary assets and the 1 MiB+ blobs), 2.01 s wall, 0.71 s CPU on the background-priority thread. Reading the blobs took 90 ms. The segment is 45.5 MB, 1.8× the ~25 MB of text. That puts ~1.3 s of the wall time in the 45 MB upload through the gateway and in background priority. The run didn't overlap the push: indexing starts after the push has answered.

**Plan:** quick gate (`BATTERY_SKIP_LARGE=1` battery, test:api, test:web) on 5682f30 (rebased on 729655f). Then the full battery with `GITHOST_SEARCH_INDEX=off` and with it on, back to back in a private `$TMPDIR`. Compare, then land.

The first quick-gate battery failed at startup: wrangler's file watcher hit `EMFILE: too many open files, watch`, and serve never printed ready. That is the environment (kqueue watchers under many agents' serves), not this change. test:api and test:web, which also start serve, passed. A standalone serve retry showed the same EMFILE.

Update 06:05 UTC: test:api, test:web and cargo 30/30 are green on 5682f30. The first off run lost port 18951 to another agent's server (admin calls got 401). It reruns on port 27431 right after the on run, so the pair stays back to back.

Current: githost proposal/search-engine/1@5682f30 (search index + query, indexing gate; rebased on 729655f); gate: test:api, test:web and cargo green, full on battery running, off battery queued; next: compare on/off, record here, land on main.

## 2026-12-10, search-engine: indexing on vs off, back to back (githost 5682f30)

Two full batteries (incl. large), one right after the other in a private `$TMPDIR`. The engine is the same; the only difference is `GITHOST_SEARCH_INDEX`. The on run finished at about 06:00 UTC and the off run started right after it. Each ran alone apart from the other agents' load on the machine.

| | indexing **on** | indexing **off** |
|---|---|---|
| battery | 55/55 | push and clone phases all pass; killed at the import phase by the 06:05 platform restart |
| 220 pushes, each | 1232 ms | 1159 ms |
| clone after them, v2 / v0 | 941 / 554 ms | 294 / 343 ms |
| large: generate | 206.5 s | 121.0 s |
| large push (283 MB, 121 commits) | 126.6 s | 126.0 s |
| large clone | 6.8 s | 28.4 s |
| import (5 parts) | 115.8 s | (not reached) |

Reading it:
- Push times are the same: 1.23 s vs 1.16 s per push, and 126.6 s vs 126.0 s for the large push. Indexing runs after a push has answered (search-gateway's delayed send), at background priority, so it doesn't sit on the push path.
- Clones vary both ways, more than any effect indexing could have. The large clone was *faster* with indexing on (6.8 s vs 28.4 s). The clone after 220 pushes was slower on (941 vs 294 ms), but its 220 index runs had finished long before. That is the machine's load from other agents (the "generate" step, which runs no githost at all, swings 121 → 206 s). There is no sign of a slowdown from indexing.
- **Index runs, on battery** (engine log, `stats.py`): 159 runs, total 9.7 s wall and **2.4 s CPU** over the whole battery. 11 runs overlapped a git operation, all in the "many pushes" repo, where a push lands about every second. The longest queue wait was 3.7 ms. Runs took at most 125 ms wall and 26 ms CPU apart from the large repo.
- **Large repo full index:** 1,282 docs (76 path-only), 4.86 s wall, **0.75 s CPU**, 90 ms reading blobs, a 45.5 MB segment. It did **not** overlap the push or the clone. Most of the wall time is the segment upload through the gateway at background priority.

So: indexing costs about 2.4 s of engine CPU per full battery, all on a background-priority thread one run at a time, and the push and clone timings don't move beyond the machine's noise.

Current: githost proposal/search-engine/1@e74a95c (rebased on 2f1b886, no files of mine moved); gate: quick gate (no-large battery, test:api, test:web, cargo) running; next: land on main, then the large-repo bench (build size, incremental update, query latencies, RSS).

## 2026-12-10, search-engine: landed; the large-repository bench

**Landed:** githost main e74a95c, fast-forward from 2f1b886. Quick gate: battery without large 45/45, test:api, test:web, cargo 30/30. search-lead verified it end to end with the gateway.

**Bench** (`crates/engine/src/search_bench.rs`, ignored test, release build: `cargo test --release -p githost-engine search_bench -- --ignored --nocapture`; `SEARCH_BENCH_DIR` keeps the repo). The repo is generated like the battery's `generateLarge`: 1,200 text files of 200–600 lines from a 2,000-word vocabulary, 80 binary blobs of 2.5–4.5 MB, 120 history commits of 6-line edits, plus 6 extra files. Mine comes out at 33.7 MB of text, against about 25 MB for the battery's (its line lengths differ slightly). The bench calls the engine's functions directly, with no HTTP, R2 or upload. Run on this shared machine under load:

| | |
|---|---|
| full build: docs | 1,286 (80 path-only) |
| full build: reading blobs | 0.55 s |
| full build: total (read + trigram postings + write) | **3.85 s** |
| segment size | **43.4 MB** (1.29× text) |
| 6-file incremental update | **5.4 ms**, 6 docs, 329 KB segment; geometric rule: no merge (43 MB ≥ 2 × 0.3 MB) |
| full merge of the two segments | 3.9 s → 43.4 MB |
| peak RSS: before / after full build / end of queries | 62 / 248 / **385 MB** |

Queries over the two segments (median of 5, page 1, per_page 100, including line matches for the page):

| query | hits | median |
|---|---|---|
| rare word `zebracornflux42` | 1 | **0.23 ms** |
| common word (in 78 % of files) | 1004 | **15.4 ms** |
| phrase `"jqxcvsfn stebwmhga"` | 2 | **19.3 ms** |
| regex with a literal `/zebra\w+flux\d+/` | 1 | **0.48 ms** |
| regex over common words `/w1 [a-z]+ w2/` | 0 | 11.0 ms |
| regex with no trigrams `/q[a-z]z[a-z]q/` (scans 33.7 MB) | 0 | 203 ms |
| 2-char term `qz` (scan; `is_match` stops at the first hit) | 1200 | 6.0 ms |
| `path:d07 extension:txt` | 30 | 0.18 ms |

Reading it:
- Queries are fast. Even the trigram-less regex scan is 10× under the 2 s deadline at this size.
- Most of the full build goes to the trigram postings: one `u64` per (distinct trigram, doc) pair, sorted. The battery's engine log shows 0.75 s CPU for its large repo, against 3.85 s wall here for more text under heavier load. Merge costs about the same as a full build because it re-tokenizes content. Both are fine at this size. If repositories grow 10×, the fix is per-segment trigram maps instead of one global sort, and merging postings rather than re-tokenizing.
- Peak RSS of 385 MB is the bench process holding two segments, the merged copy and the docs' content all at once. The engine holds one segment per repo (45 MB) plus the build's transient pairs vector (about 100 MB at peak). The design note's "streamed writer" remains the fix for very large trees.
- The 6-file incremental update is the common case on push: 5 ms here, 5–35 ms wall in the battery including the R2 upload.

Current: githost main@e74a95c (search engine landed); proposal/search-engine/1@e74a95c (same); local: bench `rss_mb` via getrusage (sandbox blocks `ps`), not pushed yet; gate: landed green; next: release build cost 2f1b886 vs e74a95c (lead's ask), then land the bench fix.

## 2026-12-10, search-engine: what search costs the release build (2f1b886 vs e74a95c)

Lead asked after the acceptance battery on e74a95c died inside the release Rust build. I built each tree clean (`git archive` into my `$TMPDIR`, its own `target/`, shared cargo registry), with `cargo build --release -p githost-engine` under `/usr/bin/time -l`, one after the other, then deleted both trees.

| | 2f1b886 (before) | e74a95c (search) | Δ |
|---|---|---|---|
| crates compiled | 135 | 138 | +3: `regex-syntax`, `aho-corasick`, `regex` (`regex-automata`, `memchr` and `libc` were already in the tree through gix) |
| CPU (user) | 172.6 s | 191.2 s | **+18.6 s (+11 %)** |
| wall | 123.7 s | 68.9 s | load on the machine, not the build (the second build ran on a quieter machine) |
| `target/` size | 283 MB | 303 MB | **+20 MB** |
| engine binary | 7.5 MB | 9.4 MB | +1.9 MB |

Peak rustc RSS: `/usr/bin/time -l` printed no maximum-RSS line under this sandbox, so it isn't measured. regex-syntax and regex-automata are among the larger crates here, but gix's own crates dominate.

**Read:** search adds about 11 % of CPU and 20 MB of disk to a clean release build of the engine. That is enough to matter on a disk at 99 %, but it doesn't explain a build dying by itself. A truncated rustc line at 99 % disk points at the disk. If it recurs, the cheapest change is `regex` with `default-features = false, features = ["std", "perf", "unicode"]`. That drops little, since the Unicode tables are what `regex-syntax` is made of. Dropping `unicode` would make `\w` and case folding ASCII-only, which is wrong for code search.

**Also:** githost proposal/search-engine/1@6ecb349 makes the bench report peak RSS through `getrusage`, because the sandbox blocks `ps`. It's only an ignored test, and it lands with my next change.

Current: githost main@e74a95c (search engine landed); proposal/search-engine/1@6ecb349 (bench RSS via getrusage, ignored test only); gate: main landed green, 6ecb349 has cargo 30/30 only; next: whatever search-lead prioritizes. Candidates: segment build cost at 10× (per-segment trigram maps, merging postings without re-tokenizing), streamed writer, owner/name repo keys when packs move.

## 2026-12-10, search-engine: bounded memory for build, merge and query, measured at 1× and 10×

**What changed** (githost proposal/search-engine/1: 7019cb5 engine, b7217b2 bench; rebased on main):
- **Streamed segment writer** (`SegmentWriter`). Docs and content go to scratch files as each blob is read, so memory holds one blob (≤ 1 MiB). The (trigram, doc) pairs collect in a buffer of at most 4M pairs (32 MiB); full buffers are sorted and spilled as runs, and `finish` k-way merges the runs straight into the dictionary and postings. The file is assembled by streaming copies.
- **Merge without re-tokenizing** (`merge_to`). Survivors keep their input order, so each input's doc ids map to an ascending range and the remapped postings stay sorted. Dictionaries are merged by trigram through a heap with one cursor per input. Content is copied through.
- **Queries read segments through mmap** (`Segment::open`). Only the docs table is decoded into memory. Downloads stream to disk. Uploads go through `upload_to`, which holds at most one ≤ 64 MiB part in memory.
- **Format v2:** u64 postings offsets, so the postings can pass 4 GiB. v1 segments still read.
- **Tests:** a build that spills dozens of runs is byte-identical to an in-memory one. Merged postings name the same files as a fresh build of the tip. A rebuilt v1 segment reads. cargo 32/32.

**Measured** (`search_bench`: generate in one process, measure in a fresh one; release; this shared machine). Heap is the peak of live allocations per phase, from a counting allocator in the test binary. RSS also counts mmapped segment and pack pages, which are file-backed and reclaimable.

| | 1× (1,286 docs, 33.7 MB text) | 10× (12,086 docs, 337 MB text) |
|---|---|---|
| full build | 1.5 s | 23.5 s |
| full build: **peak heap** | **65 MB** | **66 MB** |
| full build: peak RSS (incl. mmapped packs) | 57 MB | 206 MB |
| segment | 43.4 MB (1.29× text) | 433.8 MB (1.29× text) |
| 6-file incremental update | 10.7 ms, heap 2.4 MB | 7.8 ms, heap 3.3 MB |
| merge of full + incremental | 0.30 s, **heap 1.6 MB** | 2.5 s, **heap 2.7 MB** |
| queries: **peak heap** | **1.8 MB** | **3.1 MB** |
| peak RSS after queries (segment pages mapped in) | 97 MB | 550 MB |

Query latency (median of 5, page 1, per_page 100, two segments):

| query | 1× | 10× |
|---|---|---|
| rare word | 0.33 ms | 1.1 ms |
| common word (in ~80 % of files) | 42 ms | 55 ms |
| phrase | 3.7 ms | 151 ms |
| regex with a literal | 0.50 ms | 1.35 ms |
| regex over common words | 3.8 ms | 36 ms |
| regex with no trigrams (scans all text) | 140 ms | **1.33 s** |
| 2-char term (scan, stops at first hit per file) | 22 ms | 273 ms |
| `path:d07 extension:txt` | 0.18 ms | 17 ms |

The times are noisy: the 1× run here was slower than the first 1× run of the same code, also under load. That run measured common 6.5 ms, phrase 7.0 ms, trigram-less regex 40 ms, build 1.05 s.

Reading it:
- **Heap no longer depends on repository size.** The build peaks at about 65 MB at both 1× and 10×: the pairs buffer and its sort, by design, with `RUN_PAIRS` as the knob. Merge and queries stay at 2–3 MB. Before this change the 1× build alone took 248 MB of RSS and the bench 385 MB.
- What grows at 10× is RSS from mapped files: the packs during the build and the segment during queries. That's page cache. The kernel can drop it, and inside a Container it is the file cache, not the heap. A query touches only the pages of candidate docs and their postings. A full scan touches the whole segment.
- The build costs about 70 ns per text byte (23.5 s for 337 MB), dominated by run sort and merge. Merge is about 10× cheaper than a rebuild, because it no longer re-tokenizes.
- At 10×, every query stays under the 2 s deadline. The trigram-less regex scan (1.33 s) is the one near it: at 15–20× that query would return `incomplete_results`, which is how it was designed to behave.

Current: githost proposal/search-engine/1@b7217b2 (bounded-memory index + bench; rebased on main); gate: full on battery, off battery, test:api, test:web running (alone, private TMPDIR); next: land on main when green, report to search-lead, stop.

## 2026-12-10, search-engine: bounded-memory index, landing gate (on/off)

Full batteries incl. large, each run alone in a private `$TMPDIR`. The on run was on b7217b2. The off run was on the same engine rebased onto 0740f81 (collab and ci only), because the restart at ~07:05 killed the first off run.

| | indexing **on** | indexing **off** |
|---|---|---|
| battery | 55/55 | 55/55 |
| 220 pushes, each | 1568 ms | 1118 ms |
| clone after them v2 / v0 | 532 / 538 ms | 674 / 682 ms |
| large: generate (no githost involved) | 143.8 s | 117.8 s |
| large push | 171.6 s | 161.4 s |
| large clone | 17.0 s | 15.4 s |
| import | 198.8 s | 84.7 s |

test:api and test:web passed after the off run.

On the per-push gap (1568 vs 1118 ms): "generate", which runs no githost, swung 144 vs 118 s across the same two runs. The large push differs by 6 %, clones go the other way, and import swings 2× with no indexing involved. The first comparison (b04e1e1) had the per-push order reversed. This is the machine's load, not indexing.

Engine log, on run (`stats.py`): 191 index runs, **3.05 s CPU in total**, 11 overlapped git work (the "many pushes" repo), longest wait 0.7 ms, at most 232 ms wall and 27 ms CPU per run. Large full build: 0.89 s CPU, 3.9 s wall, 45.6 MB segment (format v2), no overlap.

Current: githost proposal/search-engine/1@(rebased on 0740f81: bounded-memory index + bench); gate: on 55/55, off 55/55, test:api, test:web green; next: HOLD for plat-accounts increment 2 (lead), then rebase; if it touches nothing of mine, quick gate and land; report to search-lead; stop.

## 2026-12-10, search-engine: bounded-memory index landed

githost main **8a19dab**, a fast-forward from bac9b79: e5e61af (bench RSS via getrusage), 5e8de2f (bounded-memory build, merge and query), 8a19dab (bench at any scale, heap per phase). Gate:
- Full batteries on/off, recorded above: 55/55 each.
- After the rebases onto 541c098 (platform accounts) and bac9b79: quick gate on random ports (battery without large 45/45 on port 22432, test:api on 29766, test:web on 29262), cargo 32/32.

Nothing in the engine search code depends on repo naming. Platform's consumer now calls the engine with `r<id>` as the repo path segment and the key prefix (`search/r<id>/…`), which `valid_repo` and `key_name` already accept. I told search-gateway where a different key scheme would touch the engine: the dispatch hook, `key_name` and `cache_path`, and `validSegmentKey` in internal.ts. Keying by `r<id>`, like packs, needs no engine change.

Left for whoever picks up search engine work:
- Build cost is about 70 ns per text byte, dominated by run sort and merge.
- A trigram-less regex scan at 10× (337 MB) takes 1.3 s; past about 15× it will hit the 2 s deadline (`incomplete_results`).
- The gateway vitest suite's wasm path is broken on main, so `test/search-internal.test.ts` hasn't run.

Current: githost main@8a19dab (bounded-memory search index landed); proposal/search-engine/1@8a19dab (same); gate: green as above; next: none, my goal is complete (stopping).
