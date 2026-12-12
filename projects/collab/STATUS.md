Collab on githost main (47efb90d): N3 (browser pull requests, 85cc5694), N2 ("pull request" is the only name, 2f05033a) and N1 (merge queue, 47efb90d) have all landed. collab-lead is running tsc, web, ui and battery on main + the compare fix (collab/compare-fix@a46adc77) to confirm the battery on N1+N2 and land the fix. Next: V3 design note, then V5 and V6 (with platform, split agreed). collab-names and collab-queue are retired; queue increments 2/3 are listed in notebooks/queue.md.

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
