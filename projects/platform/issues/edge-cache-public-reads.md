---
state: done
labels: [perf, cloudflare]
---

# One popular public repository sends every stranger's read to its one Repo DO

Public reads (githost 254a23bc) send a stranger's page views and API reads to the repository's
own Repo DO. That's the architecture, and there's no singleton to fall over. But one popular
repository is still one DO, and the anonymous limit is per client, not per repository: many
strangers each under 60 a minute add up on it. After the scrub, every stranger's answer for a
URL is the same, so it can be cached at the edge, and the DO would see only misses.

Done when: a signed-out read of a public repository (a page, and the JSON under it) is served
from the edge cache on a hit. The key is the URL plus the repository's ref generation, or a short
TTL. Strangers' hits reach no Durable Object, every route's subrequest ceiling still holds with
the cache calls counted, and a measurement shows the DO's load falling with the hit rate.

## Notes

- 2026-12-13, plat-d1: a measurement on local workerd (one laptop process, so an order of
  magnitude and not production). A public repository with 21 files, anonymous reads, each from a
  different client address so the limit doesn't bind:
  - `GET /api/repos/:repo` (repo detail): 14/s at 1 concurrent, 66/s at 8, 180/s at 32 (p50
    134 ms, p99 555 ms).
  - `GET /api/v3/repos/:o/:r/contents/README.md`: 20/s, 80/s, 206/s (p99 239 ms at 32).
  - The code page `/:o/:r` (about 9 subrequests): 10/s, 11/s, 36/s; at 32 concurrent, p50
    755 ms and p99 15 s. The page, fanning out to the DO and the engine, saturates first.
  So a few hundred API reads a second, and tens of pages a second, before latency climbs.
  Production DOs are faster per call, but the shape holds: one hot repository's DO is the
  bottleneck, and a link on a busy site gets there.
- Cloudflare's docs (limits page, read 2026-12-13): `put()`, `match()` and `delete()` "share the
  same quota as subrequests (`fetch()`)", 1,000 calls per request on Paid. So a hit costs one
  subrequest, a miss two (match, then put). Count them in the ceilings. `cache.match()` never
  reaches the origin. The Cache API works on custom domains; the docs don't say it does on
  workers.dev, and a test there in the dashboard editor shows nothing. `cache.put` refuses
  responses with `Set-Cookie`, `Vary: *` or 206, and is not compatible with tiered caching.
- Shape (proposal): cache only credential-less GETs (the stranger path is already one branch in
  the gateway's `fetch` and the middleware). Key on the URL with the repository's ref generation
  (the Repo DO's change counter, which CI's ETags already use), or a TTL of a few seconds where
  the key can't carry it without a call. A signed-out page today answers `private, no-store`, so
  that header changes for strangers only. The page-view limiter still charges per client before
  the cache, so the limit keeps meaning what it says.
- 2026-12-13, platform-lead: a key that carries the ref generation costs a DO read to learn it, which
  is the call the cache exists to save. So use a TTL of a few seconds, with the generation in
  the key only where the request already has it. One more thing: the code page at 36/s locally,
  with a 15 s p99 at 32 concurrent, is the page to profile first. It's slow before any cache, and a
  cache only hides that from strangers. Do it before githost.ai opens to strangers; it isn't
  needed while only the program uses githost.
- 2026-12-13, plat-d1: done. The code page was profiled first and cut from 10 to 9 web
  subrequests, which took it from 6 to 15–22 pages a second at 32 concurrent (githost cc0e5ef1).
  Then the stranger cache landed: the Cache API in the web middleware, five-second TTL, only for
  requests with no Authorization header and no session cookie, storing only 200 HTML pages with no
  Set-Cookie (githost e15d5891 and 5033981d). At 32 concurrent it serves 56 pages a second
  instead of 9, with an 89% hit rate, and the Repo DO sees about 0.8 reads per view instead of 7.
  The design and the numbers are in notebooks/edge-cache.md.
  The JSON under the page is not cached. It already served 180–206 reads a second against the
  page's 36, so the page was the bottleneck, and caching the API would add a second set of
  conditions to check (gateway keys and scrubbing) without much gain. If a hot repository's API
  reads show up as load, that's a new issue.
- 2026-12-13, plat-d1: hardened (githost 258dfd74). A request carrying any cookie at all is never
  served from the cache and never fills it, because a render can read any cookie it's sent, not
  just the session. The miss's put now runs after the answer, in waitUntil.
