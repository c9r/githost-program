# collab: status

Engine merge/squash/rebase (4f3bf18) and engine actions for per-method mergeability, diff hunks and suggestions (4279e2c) are on githost main, battery 55/55; collab-model's issues + PR model and API (8 commits) is in its final battery run before landing.

## Workers
- collab-engine ($35, ~$5): 4f3bf18 and 4279e2c landed; gateway side (pulls/) waits for collab-model.
- collab-model ($70, ~$13): 8 commits green on api/web, battery rerun after port collision; landing next.

## Agreed with other streams
- platform (MODEL.md f2aaff8 on project/platform): owner/name, can(), /api/v3 router with our `routes`, GitHub-named events + `notify`. Protection rules ours; git.ts calls our hook after can() denies `protected`.
- code: PR files/commits via `codeJson(…,"compare")` (code/browse 7b6050c); forks via `forks/adopt.ts` (code/releases fe9b545).
- ci: required checks via `requiredChecksState(sql, sha, contexts)` inside the Repo DO.
- web: PR pages avoid the review defects in notebooks/log.md; `waiting_on` field (done in model).

## Next
UI worker (issues + PR pages) once the API is on main; branch protection; fork PRs; close-by-commit, cross-references, mentions; per-method mergeability.
