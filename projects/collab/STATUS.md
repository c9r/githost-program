# collab: status

On githost main (0740f81 and since): issues and PRs, one number sequence, refs/for as PRs, GitHub-shaped API at /api/v3 (token auth works since 541c098), merge/squash/rebase, waitingOn. Known bug on main: PR engine calls use the handle, so owner/name PRs fail mergeability/files/merge (fix: plat-accounts platform/accounts5 or collab-engine/2, whichever lands first). Gating: collab-engine/2@7a2ffc0, collab-web/dev@3733234 (pages), collab-web/port@5e662dd; collab-model/3@c58259a (viewer) after plat-api router + v3 move.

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
