Collab's goal is met on githost main (N3 85cc5694, N2 2f05033a, N1 47efb90d + runner fix d1f6f014; queue UI 2987cdf5; compare ea42b2f2; runner-refusal 1d5314b8). Landed since: queue polish d9704bef, V3 bc7de27e plus a2b9b80b, propose-merged 5340c9bd, review-name removal b7fee31e (v0.3.0), AGENTS.md overlaps 621f0ce3, People 41bb6d5c, the code page's Access box 8b794aff. In flight, both for V5 (funded by lead): collab-footprint (code_owners path counts and unowned, collab/footprint 08fef260, gated green, waiting on plat-d1's lock; notebooks/footprint.md) and collab-witness (required checks honor GitHub's app_id 15368 = githost's runner, so a reported check can't stand in for one githost must run; backend written on collab/check-source, then the settings editor and merge box; notebooks/witnessed.md). Later: V6 (collab's part), signed-out public reading after V4.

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
