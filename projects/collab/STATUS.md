Collab on githost main: N3 (85cc5694), N2 (2f05033a) and N1 (47efb90d) have landed, and the battery passes. N1's real-runner gap is found and fixed: the runner's /dispatch refused merge_group (400, retried forever). The fix is collab/merge-group-dispatch@9d232b83, and githost-product's repro on main + fix lands #1 and #2 in order through merge_group runs. Gate tsc,cargo running, then land. The compare fix (collab/compare-fix@a46adc77) needs a ui rerun (an Actions-page clock flake). No workers running.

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
