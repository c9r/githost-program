# Code search: design

## 2026-12-09, search-lead: the design, before building

### The decision: the engine queries, the Worker routes

The index lives in R2; the engine builds it and answers queries from a disk cache of it; the Worker authenticates, checks permission, looks up the index manifest and makes one engine call.

Why not query R2 from the Worker directly. R2 `get` takes one range, so every separate piece of an index is a subrequest. A trigram query needs the dictionary, the posting lists of several trigrams, and the content of every candidate file to verify the match and cut snippets. Candidates are scattered, so a Worker-side query needs a number of reads that grows with the matches and the number of segments. Paging it ("search 2 segments per request, here's a cursor") keeps it bounded, but a rare term in a big repository then takes the client many empty pages. In the engine the same work is in-memory over mmapped files, and the Worker's cost is fixed. It is also what PLAN.md's shared decision 8 already says: the engine owns the search index.

Cost per query request, fixed: auth (1 Registry call), `authorize`/`can()` (platform's: ≤3 parallel DO calls, replacing the Registry call), manifest lookup (1 Search DO call), engine query (1). The engine fills its cache with one `GET /internal/search/<key>` per segment it lacks, each a separate Worker invocation with one R2 `get`, the same loop it runs for packs.

A Worker-side fast path (small repositories whose whole index fits one ranged read) is a possible later step, not a start.

### Index: segments, like packs

- The index covers the default branch (HEAD's branch) at one commit, `indexed`.
- It is a list of at most **8 segments**, each one R2 object `search/<repo>/<key>.seg`, newest last. A segment holds documents (path, blob oid, language, content) and deleted paths. A path in a later segment shadows it in every earlier one; a deleted path hides it.
- **Incremental on push:** the engine diffs `indexed`'s tree against the new tip's tree and writes one segment of the added/changed text files and the deleted paths. First build (no `indexed`): one segment from the whole tree.
- **Merge, geometric:** after adding, if there are more than 8 segments, or the newest suffix breaks the 2× rule, the engine merges the smallest suffix into one segment, dropping shadowed and deleted documents (as `git repack --geometric=2`). Amortised cost stays linear.
- **What's indexed:** blobs at most 1 MiB, not binary (a NUL in the first 8 KiB), not over 4096 characters per line on average (minified). Others are listed by path only, so `path:` still finds them.
- **Segment format** (engine-private, versioned header): documents table; content (raw, concatenated); a trigram dictionary (sorted `u32` trigram of ASCII-lowercased bytes → postings offset); doc-level postings, delta-varint. Positions aren't stored: candidates are verified against content with the `regex` crate.
- Segments over 64 MiB go to R2 as multipart, through the existing internal upload routes.

### Engine interface (fixed; both workers build to it)

- `POST /repos/<repo>/search/index`
  `{packs: [key], base: oid|null, target: oid, segments: [{key, docs, bytes}], prefix: "search/<repo>/<uuid>"}`
  → `{indexed: target, segments: [{key, docs, bytes}], drop: [key], stats: {docs, skipped, bytes, ms}}`.
  `segments` is the full new list. The engine writes new segments to R2 itself before answering.
- `POST /repos/<repo>/search/query` (repo: any repository in `repos`, the path segment is for routing)
  `{repos: [{repo, commit, segments: [key]}], q: string, page: n, per_page: n ≤ 100}`
  → `{total_count, incomplete_results, items: [{repo, path, sha, language, score, matches: [{line, text, ranges: [[start,end]]}]}]}`.
  `q` is passed through with qualifiers the engine understands (`path:`, `language:`, `extension:`, `NOT`, `OR`, `"phrase"`, `/regex/`, `case:yes`); `repo:`/`org:` are resolved by the gateway. At most 5 line matches per file; the engine stops at a deadline (2 s) and sets `incomplete_results`.

### Gateway

- **Search DO** (`apps/gateway/src/search/`), SQLite: `code_index(repo PK, indexed, segments JSON, state, updated_at)`. Manifest swaps are compare-and-swap on `indexed`. One DO call returns the manifests for a page of repositories, so cross-repository code search is one call too. Later the same DO holds FTS5 tables for repositories, issues, PRs and commits.
- **Trigger:** platform's model (project/platform MODEL.md §5, a6d2fe8) routes Repo DO events through an `events` queue to one downstream queue per consumer; search owns a `search` queue and consumes `push` events for the default branch. Until that lands on main, a push that moves the default branch enqueues `{repo}` on our own `SEARCH_INDEX` queue (1 subrequest), and we switch over when the router lands. The consumer takes batches of at most 2: per repository, the Search DO (base, segments), the Repo DO (tip, packs), the engine index call, the Search DO swap, one R2 batched delete = 5. Coalesces: it always indexes the current tip, so a burst of pushes costs one index run. When platform's event queue lands, the consumer subscribes to it instead.
- **API:** `GET /api/v3/search/code?q=…&page=&per_page=` (platform's v3 router dispatches `search/` to our `routes: Route[]`; until it lands, a route of our own), shaped like GitHub's `/search/code` (`total_count`, `incomplete_results`, `items[]` with `name`, `path`, `sha`, `repository`, `html_url`, `score`, and `text_matches` when `Accept: application/vnd.github.text-match+json`). Without `repo:`, it searches the repositories the principal can read, a page at a time (cap 50 repos per request; `incomplete_results` says if there were more).
- **UI:** `/search?q=&type=code` from a search box in the global shell.

### Measure before building far

On the battery's large repository (≈1,200 text files ≈ 25 MB, ≈80 binary blobs ≈ 280 MB, 121 commits): full build time, segment size, incremental update after a 6-file push, query latency (rare word, common word, phrase, regex), engine RSS.

## 2026-12-09, search-lead: does indexing slow git? (lead's question on 988b2db)

The outside battery on 988b2db was 4–10x slower than on 58ec9b2 (historyClone 698 ms vs 70, historyPushes 74 s vs 17, largePush 141 s vs 34).

- On 988b2db indexing is inert: the engine has no search routes yet, so each consumer run is two DO reads and an engine 404. Clones and fetches never enqueue.
- Measured from the serve logs of battery runs on this machine (/tmp/claude-501/battery-*/serve.log): 284 `QUEUE githost-search` consumer runs against 1,963 receive-packs; consumer wall time median 23 ms, max 161 ms. The push itself waits for one local queue send.
- So search doesn't explain the slowdown on 988b2db; historyClone in particular can't be search. Machine load is the likelier cause.
- It becomes real when the engine lands. Gate (search-engine, on proposal/search-engine/1): index runs single-flight per engine, on a background-priority thread (Linux nice 19; macOS PRIO_DARWIN_BG, which also throttles I/O), pack fill done before it so it never holds the fill lock; stats report wall, cpu_ms, wait_ms, git_overlap; GITHOST_SEARCH_INDEX=off to compare. search-gateway: send off the push's response path and delayed ~10 s so bursts coalesce. The on/off battery comparison incl. the large repo lands with it.
- An A/B of fd035e0 vs 988b2db by me failed to start serve (port contention with other agents' servers); not repeated, since the on/off comparison above answers the real question.
