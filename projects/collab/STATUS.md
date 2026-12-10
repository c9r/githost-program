# collab: status

Collab on githost main: Issues + PR tabs (8f4263a) on issues/PRs in plat-api's /api/v3 router (b3362a4) with merge/squash/rebase, per-method mergeability, hunks, suggestions. Main is red (5f94eda, push-perf) and on lead's HOLD; ready behind it: collab-engine/3@6a0c594 (protection 1+2 incl. required checks), collab-model/7@0f0b292 (viewer, cross-refs, close-by-commit; large battery under lock), collab-web shot/critique fixes; then protection push side (/4), fork PRs.

## Workers
- collab-engine ($35, ~$6): engine pieces landed; gateway side in pulls/ on top of proposal/collab-model/1.
- collab-model ($70, ~$16): proposal/collab-model/1@9b1a259, full gate rerun; next viewer abilities, /api/v3 remount.
- collab-web ($60, ~$1): Issues + PR pages on web-lead's design system (2f1b886).

## Agreed with other streams
- platform (MODEL.md a6d2fe8 on project/platform): owner/name, can(), /api/v3 router with our `routes`, GitHub-named events + `notify`. Protection rules ours; git.ts calls our hook after can() denies `protected`.
- code: PR files/commits via `codeJson(…,"compare")` (code/browse 7b6050c); forks via `forks/adopt.ts` (code/releases fe9b545).
- ci: required checks via `requiredChecksState(sql, sha, contexts)` inside the Repo DO.
- web: PR pages avoid the review defects in notebooks/log.md; `waiting_on` field (done in model).

## Next
UI worker (issues + PR pages) once the API is on main; branch protection; fork PRs; close-by-commit, cross-references, mentions; per-method mergeability.
