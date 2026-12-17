# Edge cache for public reads: the code page first

plat-d1, 2026-12-13. Issue: edge-cache-public-reads (program main).

## The code page, profiled (local serve, signed out, one public repository of 21 files)

Method: `acceptance:serve` on a free port. A script creates a person and a public repository
through the API and pushes 21 files, then fetches `/<owner>/<repo>` from N concurrent clients for
10 s, each request from a random address (so the page-view limit doesn't bind). It records latency
and the web worker's `x-githost-web-subrequests`. The machine is shared and noisy, so each
comparison is two paired runs.

What a page makes (main 6cb47dd0): 10 calls to the gateway.
- The page-view charge.
- 7 parallel reads: repo, refs, log, open pulls (100), tree, latest commit, readme.
- Then, serially, a second wave from the layout: RepoHeader's open pulls (per_page 1), a
  **duplicate** of the page's, and AppHeader's sign-in info (signed out: may a stranger join?). The
  sign-in info is one D1 read.

Where the time goes, from earlier runs:
- At c=1, the gateway's own time is 3–41 ms of a 34–379 ms page. The local proxy stack (front,
  wrangler, workerd) dominates idle latency, so c=1 numbers say little about production.
- At c=32, workerd is CPU-bound. In a CPU profile, SQL `exec` takes 13% and one bundle function
  14.5%. Throughput is the measure that moves.

Fix (githost, this round): the code page passes its own open-pull count to the header when it has
them all (`next === null`). Signed out, the middleware starts the memoized sign-in-info call beside
the page-view charge, so the header's await finds it done.

| | before (main 6cb47dd0) | after |
|---|---|---|
| web subrequests | 10 | 9 |
| c=1 p50 | 240 / 120 ms | 240 / 173 ms (noise) |
| c=32 pages/s | 6 / 6 | 22 / 15 |
| c=32 p50 | 5.2 / 4.1 s | 1.3 / 2.3 s |

## The stranger TTL cache (apps/web/src/middleware.ts)

- **Who:** a GET of a repository page with no session cookie and no `Authorization`. Only those
  requests read the cache or fill it. A signed-in reader never touches it, and a test pins that.
- **Order:** charge the page view first, so every client is still limited. Then `match` against a
  named cache (`strangers`) keyed by the URL alone, ignoring cookies and headers. A hit answers
  with 2 web subrequests and reaches no gateway read and no DO. On a miss, render; a 200 HTML page
  that sets no cookie is `put` with `s-maxage=5`. A 404 (private or missing), a redirect, a 429 or
  anything with Set-Cookie never goes in.
- **Budget:** `match` and `put` are spent on the page's Budget. tests/web/budget.ts holds a hit to 2,
  and a miss to its page's ceiling plus the two cache calls.
- **Why a hit needs no visibility check:** the copy was rendered for a stranger, so it's a 200
  only because the repository was public at render time. A private one renders as a 404, which is
  never stored. The only way a hit can be wrong is a repository made private within the last TTL,
  and the TTL bounds that window: 5 s, documented in docs/api/rate-limits.md. The test makes a
  repository private and requires strangers to get 404 within the TTL plus 2 s. A visibility check
  on each hit would be a Repo DO call, the very load the cache exists to remove. It's the same
  reasoning as /og.
- **No zone cache rule:** this is the Cache API in code. The page-view charge runs before it on
  every request.

Measured, paired runs on a quiet machine (cache off: main before; cache on: this change):

| | c=1 | c=8 | c=32 |
|---|---|---|---|
| pages/s, off → on | 6 → 19 | 8 → 44 | 9 → 56 |
| p50, off → on | 160 → 33 ms | 1042 → 148 ms | 3553 → 375 ms |
| hit rate | 99% | 97% | 89% |
| web subrequests per view, off → on (mean) | 9 → 2.1 | 9 → 2.3 | 9 → 3.0 |
| Repo DO reads per view, off → on | 7 → 0.07 | 7 → 0.2 | 7 → 0.8 |

The DO's load per view falls with the hit rate: 7 × (1 − hit rate) reads.

**Stampede:** when a copy expires, every concurrent stranger misses until one render finishes. At
c=32 locally (renders of a second or more), that's why the hit rate is 89%, not 99%. In production
a render is tens of milliseconds, so the window is small. If it shows, the fix is one render per
key per expiry, by a lock in a DO or `stale-while-revalidate`, which the Cache API doesn't offer
in code. Not needed now.

## Made private means gone at once (plat-git, 2026-12-14; planned, not built)

The leak: a repository made private kept serving strangers its cached page for up to
STRANGER_TTL_S (tests/web/run.ts waited it out). `cache.delete` can't fix it: the Cache API is per
data center, and a delete clears only the colo the PATCH ran in.

**Decision (platform-lead, A):** move the stranger cache to Workers Caching, which is tiered and
purged globally by tag through Instant Purge. Rejected: (B) a visibility generation in the key,
because every stranger hit would read the repository's own DO, so one popular repository funnels
all its anonymous traffic through one object, which is what the cache exists to prevent; (C) a
shorter TTL, which only narrows the window; (D) no cache.

**Shape:**
- Astro 7's route cache with the adapter's `cacheCloudflare()` provider. It emits
  `Cloudflare-CDN-Cache-Control` and `Cache-Tag`, and `invalidate({tags})` calls `cache.purge`. The
  middleware sets `ctx.cache.set({maxAge: STRANGER_TTL_S, tags})` only where it does today: clean
  signed-out GETs of a repository's page (no cookie, no Authorization, no form-state query).
- Workers Caching sits in front of the Worker, so a hit runs no code. To keep the stranger's
  page-view charge on every request, web splits: an uncached default entrypoint charges, then
  forwards through `ctx.exports` to a cached entrypoint that runs Astro. That's +1 invocation per
  forwarded page, counted in tests/web/budget.ts.
- A purge route on web, an HTTP route (render stays web's only RPC method), is called by the
  gateway over its existing binding, after the visibility is committed, from every route that
  changes what a stranger may read: PATCH repo, the v3 PATCH, transfer. That's +1 subrequest each,
  in budget.ts. It retries once in the request. If it still fails, it logs an error (a privacy
  event) and the request still succeeds: failing it would leave the repository public. The TTL
  stays 5 s as the stated backstop.

**What's verified where:** Workers Caching doesn't run locally. wrangler 4.171.1 sends `cache`
only with deploys and version uploads, never to Miniflare. So our tests prove our side:
1. every cached page carries the repository's tag;
2. every visibility-changing route purges exactly that tag before answering;
3. only clean signed-out GETs reach the cached entrypoint.
They observe at the binding boundary, plus a serve check that a page made private 404s at once
(locally there's no cache, so that holds by construction). The purge and the hit themselves are
verified only in production: they're the platform's guarantee, and nothing here can run them.

## Decision A as built: one gate, one purger (plat-record, 2026-12-15)

platform-lead gave plat-record decision A to build, with the public-visibility beacon and the
repository header view, published only by RepoDomain. The shape above had web purge its own pages,
called by the gateway's routes. Built that way, two Workers would purge, and a purge is scarce:
- Workers Caching always gets Free-tier purge limits, whatever the plan: 5 purges a minute per
  account, bursts of 25.
- Each purge is scoped to the entrypoint that calls it.

So the beacon is the one thing purged, and web's pages are gated by it rather than purged.

**The beacon (repo Worker). Built: proposal/plat-record/edge-cache-1.**
- `Beacon` (apps/repo/src/repo/beacon.ts) is a second WorkerEntrypoint on repo, with Workers Caching
  enabled. config/workers.ts declares `cached: ["Beacon"]`, which worker-config turns into
  `exports.worker({cache: {enabled: true}})`. RepoService stays the uncached default.
- Callers use their existing RepoService binding: `GET /-/vis/<owner>/<name>`. RepoService forwards
  it to `ctx.exports.Beacon`, so a hit runs no Beacon code and reaches no DO.
- Only "public" is kept (platform-lead): `{"public": true, "repoId": n}`, with
  `Cache-Control: public, max-age=60` and `Cache-Tag: repo:<id>`. Anything else answers
  `{"public": false}` with `no-store`: private, missing, deleting, or a lookup that fails. So a
  repository made public needs no purge, and a repository created later needs none either.
- A miss reads the directory D1's name lookup, then RepoDomain's anonymous `GET /` (not-found for a
  private or deleting repository). It never reads the facts D1, which lags: the beacon is a gate.
- It's keyed by lowercased name because every caller holds a name, and tagged by id, so one purge
  clears every name it was kept under.

**The purge (RepoDomain only).**
- `repo/beacon-purge` goes on the repository's own actor queue, in the transaction of the one
  change that has to reach every tier: a public repository made not public (editRepo), or
  deleted (removeRepo).
- A rename or a transfer needs none. The old name only redirects to the same public repository,
  and a redirect is never kept.
- The drain calls `ctx.exports.Beacon.purge(repoId)`, which runs `cache.purge({tags: ["repo:<id>"]})`
  inside Beacon, where its scope lies.
- On `success: false` (rate-limited), the message reschedules itself with doubling backoff from
  2 s. It stops once the next try would land past 60 s since the change: by then the max-age has
  expired every kept answer.
- **The backstop is the max-age (platform-lead).** Purges are rate-limited at 5 a minute per
  account. A burst of visibility changes across tenants queues behind that limit, and a delayed
  purge means a stale "public" for under a minute. A private repository is never served as public
  after that.
- Locally, where Workers Caching doesn't run, `ctx.cache` is absent and the purge answers true.

**web's stranger pages. Built: proposal/plat-record/edge-cache-2.**
- As built: `Pages` is an object export with a fetch handler, not a WorkerEntrypoint class. Both are
  named entrypoints, and the object form keeps web's lib.dom Request and Response types.
- The marker is the `x-githost-cached-render` header. Pages sets it on the request it renders, and
  the default entry deletes it from every request that arrives, so no client can claim a cached
  render.
- The pure parts are in apps/web/src/lib/stranger-pages.ts: the beacon check, the forward, and the
  kept cache-control. apps/web/test/stranger-pages.test.ts tests them.
- Images are signed in the default entry as the page passes through, never in the kept copy.
- The forwarded response carries `x-githost-cache: pages`, plus `x-githost-pages-subrequests` (the
  render's own count). tests/web/budget.ts holds the default entry to 3 and the render to its
  page's ceiling.
- Workers Caching sits in front of `ctx.exports` fetches: a hit returns without running Pages
  (Cloudflare's "Workers Caching examples"). It bypasses requests carrying `Authorization` and
  responses carrying `Set-Cookie` on its own as well.

**web's stranger pages, as designed.**
- web splits:
  - the default entrypoint stays uncached. It runs `receive()` and the middleware's page-view
    charge, as today.
  - `Pages`, cache-enabled, runs Astro's `handle()`.
- The middleware sends a clean signed-out GET of a repository page to `Pages` only after the
  beacon says public: `ctx.exports.Pages.fetch(new Request(url))`, no headers at all.
  - The render therefore depends on the URL alone, which is also the whole cache key (entrypoint,
    path, query).
  - `Pages` sets `Cache-Control: public, max-age=STRANGER_TTL_S` on a 200 HTML page with no
    Set-Cookie. The default entrypoint rewrites the response to `private, no-store` for the browser.
  - The beacon not public, missing or failing: render in the default entrypoint, uncached, where
    the page's own read decides (a private repository renders 404).
- So a repository made private stops reaching cached pages as soon as its beacon is purged. The
  page TTL governs freshness only, and stays 5 s.
- Profiles keep today's named Cache API copy for 5 s: no repository gates them, and a profile
  shows only what was public at render.
- A hit costs the charge, the beacon (through RepoService) and the forward: 3 web subrequests
  (2 today), counted in budget.ts. No DO in any of them.
- No purge route on web, and nothing for the gateway to call.
- No Astro route cache either: the middleware sets the two headers itself, which keeps the rule in
  one place and testable.

**The header view (RepoDomain's publish aspect; plat-md's to build, after (2)).**
- `repo/<id>/header` in KV `reads`: name, description, visibility, default branch, and open issue
  and pull counts. Each value carries the DO's `seq`, with a 1 h expiry.
- Published from the actor queue on change, at most once a second per key and at most 8 puts a
  drain.
- Read by a public repository's pages and API reads after the beacon says public. A request whose
  bookmark is ahead of the value's seq reads the DO. `viewerCan` always comes from the gate.
- KV holds facts, never permission, and is read only behind a "public" beacon. So it needn't purge
  with the beacon.
- A signed-in viewer's permission still needs RepoDomain's view, and strangers' pages are mostly
  served whole from (2)'s page cache. So measure DO reads per view with (2) on before building it.

**Order:**
1. The beacon and RepoDomain's purge, in repo.
2. web's split, gated by the beacon.
3. The header view.

Each lands with its three-part tests:
- the beacon's tag and headers (apps/repo/test/beacon.test.ts);
- going private and a public repository's delete each purge `repo:<id>` once, nothing else purges,
  and a refused purge retries until the max-age has run out (repo-domain.test.ts);
- only clean signed-out GETs whose beacon says public reach `Pages`, and a private repository
  never does.

The hit and the purge themselves run only in production, since Workers Caching doesn't run in
Miniflare.
