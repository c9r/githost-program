Collab's goal is met on githost main (N3 85cc5694, N2 2f05033a, N1 47efb90d with runner fix d1f6f014; compare fix ea42b2f2; runner-refusal 1d5314b8). In flight: collab-queue's queue-in-the-browser (collab/queue-ui@0b77c66a: land-3 and 0c61b0a8 merged; its tsc,unit,api/2 gate was waiting on load, then a restart; rerunning, then gh,web,ui and land), with the dequeue-flake fix and the distinct-group-commit fix (selfhost dogfood item 6) in the same landing. Then V3's design note.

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
