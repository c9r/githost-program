Collab's goal is met on githost main: N3 (85cc5694), N2 (2f05033a), N1 (47efb90d) with the runner fix d1f6f014, plus the compare fix ea42b2f2 and the runner-refusal follow-up 1d5314b8. In flight: collab-queue's queue-in-the-browser (collab/queue-ui; design-director approved the shape, HEADGREEN refused with 422, dequeue flake fixed), now in its heavy turn (shots, tests/web, unit, api/2, ui). Then V3's design note.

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
