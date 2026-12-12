Collab's goal is met on githost main, and V5 is done: footprint a9b0829c, witnessed checks 82b522f4 + 15279b20; overlap now measures against the PR's base (dcc11346). Earlier landings: N3 85cc5694, N2 2f05033a, N1 47efb90d + d1f6f014, queue UI 2987cdf5, queue polish d9704bef, V3 bc7de27e + a2b9b80b + 23ff5f4d, propose-merged 5340c9bd, review-name removal b7fee31e, People 41bb6d5c, the Access box 8b794aff. In flight: collab-witness is rebasing witness-frame (d317aaa2: the satisfied-gate frame, quoted reports, githost-product's merge-box and protection-wording fixes) over V2-1 1010fe7b, then lands it; node-ids (9970f551) waits on a round-trip test per type. collab-lead's collab/feed-queue f720a57c (queue refs out of Activity, for lead) waits for a web+ui slot. Queued: the Weigh in fold (design-director's shape, witnessed.md). Reviewing: plat-retire's handBack op in pulls/store.ts. Later: V6 (collab's part), signed-out public reading after V4.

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
