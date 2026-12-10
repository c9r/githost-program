# collab: status

On githost main (45eccef): issues and PRs, one number sequence, refs/for as PRs, GitHub-shaped API at /api/v3, merge/squash/rebase, waitingOn; owner/name PR engine calls still broken until collab-engine/2 (980c2f6, quick-gated) or plat-accounts' fix lands. Queue: landing lock held by code-releases; then collab-engine/2, collab-web pages (5ed3e8a), plat-api router, collab-model v3 move + viewer, collab-web port fix.

## Workers
- collab-engine ($35, ~$6): engine pieces landed; gateway side in pulls/ on top of proposal/collab-model/1.
- collab-model ($70, ~$16): proposal/collab-model/1@9ae43b3, full gate rerun; next viewer abilities, /api/v3 remount.
- collab-web ($60, ~$1): Issues + PR pages on web-lead's design system (7e4e0c0).

## Agreed with other streams
- platform (MODEL.md f2aaff8 on project/platform): owner/name, can(), /api/v3 router with our `routes`, GitHub-named events + `notify`. Protection rules ours; git.ts calls our hook after can() denies `protected`.
- code: PR files/commits via `codeJson(…,"compare")` (code/browse 7b6050c); forks via `forks/adopt.ts` (code/releases fe9b545).
- ci: required checks via `requiredChecksState(sql, sha, contexts)` inside the Repo DO.
- web: PR pages avoid the review defects in notebooks/log.md; `waiting_on` field (done in model).

## Next
UI worker (issues + PR pages) once the API is on main; branch protection; fork PRs; close-by-commit, cross-references, mentions; per-method mergeability.
