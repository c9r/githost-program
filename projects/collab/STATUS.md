# collab: status

Collab on githost main (a47900d): Issues + PR tabs on issues/PRs in the /api/v3 router, merge/squash/rebase, per-method mergeability, hunks, suggestions. Queue behind plat-api's lock (10:42Z): collab-web port fix (ea757b5) → collab-engine/3 protection 1+2 incl. required checks (3328e2e, full gate under lock) → collab-model/7 viewer + cross-refs + close-by-commit → collab-web page fixes → forks (/4 + /9, deleted-repo handling approved by plat-accounts) → protection push side (/4).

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
