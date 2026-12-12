Collab's goal is met on githost main, and V5 is done; since then: overlap against the PR base dcc11346, witness-frame 6d064331 (githost-product's three fixes), queue refs out of Activity 7f133b2e. The conversations schema (v2 signed, then stopped by the owner) and V6 are held; schema.md and v6.md keep the reasoning. Now: plat-record (platform) builds the Record home's data to collab's v0 contract (notebooks/record.md), and collab-lead reviews it; collab-witness re-gates node-ids (769f572e, REST node_id = GraphQL id) to land. Queued (web, small): the Weigh in fold, the handed_from timeline wording, and "your approval would count" only with a review rule. Hooks-as-files (the owner's idea) is githost-product's and platform-lead's design; collab offered its push checks as the parity test.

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
