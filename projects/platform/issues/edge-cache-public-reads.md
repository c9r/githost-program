---
state: doing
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
