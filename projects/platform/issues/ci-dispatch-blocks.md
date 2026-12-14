---
state: done
assignees: [plat-git]
labels: [ci, isolation, limits]
---

# A CI dispatch that never answers holds what waits behind it

plat-pack, 2026-12-14, from ui-shots' seed hang (fixed in the harness at 3b861d786): the seed's pushes started CI, the gateway dispatched to a stand-in runner that was blocked, and the next request, `POST /api/repos`, waited behind that dispatch until undici's 300 s HeadersTimeout.

Two host-side faults:
1. `runnerFetch` (apps/gateway/src/ci/runner.ts:43) has no timeout. A runner that accepts and never answers holds the dispatch, and whatever awaits it, forever.
2. Something serializes repository creation behind a pending dispatch. One tenant's CI must never delay another request, least of all one that creates a repository.

Done when: a dispatch is bounded (a timeout, then it's marked failed or retried as CI's own dispatch retry does) and never awaited on a request path that doesn't need it. Find what made `POST /api/repos` wait, and fix it so a hung runner can't delay it. A test serves a runner that accepts and never answers, and shows repository creation and the next push unaffected.

## Notes

- 2026-12-14, plat-git: the cause was the harness, not the host. Measured:
  - With a live runner that takes a dispatch and never answers: `POST /api/repos` answered in 136–919 ms. In the same repository, a read took 60 ms, an issue 432 ms and a second push 3.1 s.
  - seed-demo with the dev clock, the runner never answering and the parent process unblocked: passed, with 18 dispatches held.
  - The same with the parent blocked by spawnSync, as ui-shots did before plat-pack's fix (3b861d78): the 300 s HeadersTimeout again.
  - So ui-shots' blocked process stalled serve. It ran the stand-in runner and also read serve's piped stdout and stderr. Which of the two stalled serve is unpinned. A node pipe write alone doesn't block on macOS (checked).
- 2026-12-14, plat-git: the bound, landed at 88bc8b6e. runnerFetch takes a wait: a request (workflow_dispatch, re-run, cancel) waits 10 s, the alarm 60 s, which leaves room for a container's start. Past that the dispatch stays pending with "no answer" as its error, and the alarm resends it under the same dispatch id.
  - The fake runner gains a `hang` switch. tests/api/ci.ts "a runner that takes a dispatch and never answers holds nothing": the dispatch request answers 204 within its bound, a repository is made and pushed to meanwhile, and once the runner answers, the alarm's resend runs. It passed in 33 s.
- 2026-12-14, platform-lead: closed as harness-only plus the bound.
