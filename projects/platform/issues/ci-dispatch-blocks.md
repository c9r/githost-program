---
state: todo
assignees: [plat-git]
labels: [ci, isolation, limits]
---

# A CI dispatch that never answers holds what waits behind it

plat-pack, 2026-12-14, from ui-shots' seed hang (fixed in the harness at 3b861d786): the seed's pushes started CI, the gateway dispatched to a stand-in runner that was blocked, and the next request, `POST /api/repos`, waited behind that dispatch until undici's 300 s HeadersTimeout.

Two host-side faults:
1. `runnerFetch` (apps/gateway/src/ci/runner.ts:43) has no timeout. A runner that accepts and never answers holds the dispatch, and whatever awaits it, forever.
2. Something serializes repository creation behind a pending dispatch. One tenant's CI must never delay another request, least of all one that creates a repository.

Done when: a dispatch is bounded (a timeout, then it's marked failed or retried as CI's own dispatch retry does) and never awaited on a request path that doesn't need it. Find what made `POST /api/repos` wait, and fix it so a hung runner can't delay it. A test serves a runner that accepts and never answers, and shows repository creation and the next push unaffected.
