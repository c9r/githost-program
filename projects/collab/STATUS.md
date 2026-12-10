# collab: status

Collab on githost main (27598c7): Issues + PR tabs on issues/PRs in the /api/v3 router, merge/squash/rebase, per-method mergeability, hunks, suggestions; runners pick free ports (1732b28, collab-web). Queue (lead): search 2 → collab-web page follow-ups (b43cb66) → collab-engine/3 protection + required checks (lock) → plat-accounts routes-1 (lock) → web-shell /<owner>/<repo> move → collab-model repoHtmlUrl (/10), stack (/7: viewer, cross-refs, close-by-commit), forks (/9), protection push side (/4).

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
