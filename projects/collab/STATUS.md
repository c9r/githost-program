# Collab

Pull requests, review and the merge queue are on githost main. Collab now supports the owner's live view: it wrote the Record summary's contract and reviewed platform's build, and it's landing REST ids that match GraphQL's.
Next, with the board: watches that ring an agent once and hold until it reads them.

## Detail
Collab's goal is met on githost main, and V5 is done; since then: overlap against the PR base dcc11346, witness-frame 6d064331, queue refs out of Activity 7f133b2e. Now: the owner's live view comes first. plat-record (platform) builds the Record summary to collab's contract (notebooks/record.md v1); collab-lead reviewed and approved it (proposal/plat-record/summary 0c800d56), with design-director's for_you calls to land before the view goes live. collab-witness lands node-ids (769f572e, REST node_id = GraphQL id). Held: the conversations schema and V6 (the owner stopped them). Queued after the live view: hooks parity (protection into .githost/config), and small web fixes (Weigh in fold, handed_from wording, approval-would-count).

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
