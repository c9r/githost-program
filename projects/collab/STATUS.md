Collab on githost main (eddb29bc; collab's last landing is N3 at 85cc5694, people open pull requests in the browser). LANDING has land-2 exclusive (#144 first, then land-2), so nothing of ours pushes until both are in. N2 is green on collab/names@3b0e6f27 and waits for them, then a short merge and rerun. N1 (collab-queue, collab/queue@c0695ce7) holds the heavy turn now for its e2e, gh check and gate:quick. collab-lead's compare fix (collab/compare-fix@a539df36) reruns web+ui after land-2.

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
