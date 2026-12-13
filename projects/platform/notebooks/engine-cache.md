# Engine cache: strangers' code reads by commit (plat-d1, 2026-12-13)

platform-lead's item, from plat-record's finding in engine-ceiling.md. Every anonymous code read
woke the repository's engine, a 6 GiB container: tree, blob, readme, blame, archive and v3
contents. So a crawler woke one per public repository it visited, every visit, and the account
caps the awake set at about 10k engines.

## Design

- **One place.** Every code read reaches the engine through `codeEngine` (gateway
  `code/engine.ts`), and by then the Repo DO has already resolved the ref to a commit id, so no
  container is needed for that. The cache sits there.
- **Strangers only.** `strangerReads` is set where the caller is known: api.ts's code routes and
  api/v3.ts's code routes, which include provenance. A member's read is untouched, so its
  subrequests are as they were. The web's signed-out pages reach the gateway as anonymous through
  UiApi, so they're covered too; the crawl below shows their engine calls going to zero.
- **What's cached.** plat-record checked crates/engine/src/code.rs: no code action reads refs, and
  there's no mailmap. The packs list only says where the objects are. For tree, blob, diff,
  commits, log, history, commit, contents, object, blame, compare, archive, highlight and readme,
  a 200 is a function of the payload.
  - A call is cached only when every name in its id fields (commit, oid, head, base, start, shas)
    is a full 40-hex id, so a branch name, which moves, never makes a key.
  - Non-string values in those fields are ordinary payload. blob's `head` is a byte count; the
    first version treated it as an id, so blobs never cached, and the crawl showed 40 blob calls
    a pass until I fixed it.
  - A `force` archive, the rebuild path, is never cached.
- **The key.** The repository's storage key (`r<id>`, never reused), the action, and the whole
  payload but packs, sorted. readme's links and highlight's options are in the payload, so
  they're in the key.
- **Only 200s.** log, history, compare, blame and diff answer 422 "Timeout" past a time cap that
  depends on load. A 404 or 500 can come from a pack the engine hasn't refilled yet. Either can
  be a 200 next time.
- **TTL.** A day, which only bounds the cache, since the answers don't go stale. Archives are kept
  an hour: their answer is an R2 key under tmp/ that the engine keeps for 12 hours (ARCHIVE_TTL).
  The gateway's `force` path rebuilds a key that's gone, so even a dead key costs one rebuild,
  never an error.
- **Visibility needs no TTL here, unlike the page cache.** Every route reads the repository's state
  from the Repo DO and authorizes the caller before it calls the engine at all. A repository made
  private is refused on the next request, before the cache is consulted. tests/api checks this:
  the stranger's read just after the PATCH is a 404. So the TTL can be long without widening
  anything. A cached answer is only reachable by a caller who may read that repository now.
- **Cost.** A hit costs 1 subrequest, the match, where the engine call was 1. A miss costs 3: the
  match, the engine and the put, which runs in waitUntil and is counted. A route with k engine
  calls costs up to 2k more on a stranger's cold read. The api gate's budget audit held.

## Measured

projects/platform/tools has nothing for this. The crawler is a scratch script, `crawl.ts`: N = 20
public repositories, each with a README, a src directory and a file. Per repository, a pass reads
v3 contents (root, src and the file), readme, a recursive git tree, the commits list, the tarball,
and the web pages for the code page, a blob, blame and log. That's 220 requests a pass, each from
its own address, with 6 s between passes so the 5 s page cache has expired. Engine calls are
counted by a scratch log line in `engineFetch`, which wasn't committed. A wake is a repository
reached in a pass, assuming engines sleep between passes, as they do at a 2-minute idle.

| | pass 1 | pass 2 | pass 3 |
|---|---|---|---|
| before: engine calls | 339 | 339 | 339 |
| before: repositories woken | 20/20 | 20/20 | 20/20 |
| after: engine calls | 299 | 0 | 0 |
| after: repositories woken | 20/20 | 0/20 | 0/20 |

Pass 1 drops from 339 to 299 because repeats within the pass already hit: the web blob page and
the v3 contents read the same blob and highlight.

## What it doesn't do

- **The first read still wakes.** A crawler's first visit to a repository whose answers aren't
  cached yet wakes its engine. The cache turns "a wake per visit" into "a wake per repository per
  commit per location". A crawler that walks 10,240 distinct cold repositories in 2 minutes
  still fills the account. The remaining levers are plat-record's other two options: a short
  idle for engines woken by strangers, or refusing a stranger a cold start under load.
- **Cloudflare's cache is per location.** A crawler spread over many locations warms each one
  separately. The Cache API isn't tiered (Cloudflare's docs).
- **Moving names miss.** A read by branch is cached under the commit the branch points at, so
  each push makes the repository's next reads misses, which is right.
- **Not workers.dev.** The Cache API does nothing there; every read is a miss, as before the cache.
