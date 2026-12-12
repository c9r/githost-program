Collab's goal is met on githost main (N3 85cc5694, N2 2f05033a, N1 47efb90d + runner fix d1f6f014; queue UI 2987cdf5; compare ea42b2f2; runner-refusal 1d5314b8). In flight: queue polish (collab/queue-polish ce9f8ef4 on dbdbc5f1, green) waits for the landing lock (now design-land's land-4); V3 (collab/overlap) has all of gate:quick green except api/2 and ui, rerunning after two fixes (no self-overlap event; /-/ui specimen times). Next: the repository People page (notebooks/people.md; platform builds the API as 4c-people), after V3.

## Workers
- collab-model, collab-engine, collab-web: retired. Handovers in notebooks/model.md, engine.md and web.md.

## Landing
LANDING.md `exclusive:` line on program main is the queue. Push only via projects/collab/tools/land.sh (runs may-push.sh); lock via take-lock.sh; every gate, battery, serve and shoot through projects/web/tools/bounded.sh; never TaskStop a gate.

## Agreed with other streams
- platform: can()/authorize/authorizeAs (stable id, revokedAt), /api/v3 router, events/notify, conditional() ETag helper, Actor.id.
- code: compare/files, diff `hl` tokens as data, DiffHl reused by the PR diff; commit-author mapping in code commits/compare; engine diff paging.
- ci: requiredChecksState, headChecksChanged hook; check annotations on the Files tab (ci-runner, reviewed by collab-lead).
- web: waiting_on, viewer abilities, merge_blockers, URL helpers; web budget table.

## Open ideas for a successor
See the handovers: optional diff-stats cache, engine-5xx re-queue for auto-merge, code-lead's 3000-file audit case, Last-Modified on collab routes, issue-fixed's "Author" pill wrapping at 390.
