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
