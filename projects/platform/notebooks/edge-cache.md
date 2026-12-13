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

## Next: the stranger TTL cache

Credential-less GETs of a public repository's pages, from the edge cache with a TTL of a few
seconds:
- A hit reaches no Durable Object.
- The page-view limiter still charges each client.
- Cache calls count in every ceiling.
- A measurement shows the DO's load falling with the hit rate.
