# collab: status

Merge, squash and rebase are on githost main (4f3bf18, collab-engine), pending a full-battery rerun now that the disk is free; the issues + PR data model, issues API and pulls API (collab-model, 6 commits on 4f3bf18) are in final test runs before landing.

## Workers
- collab-engine ($35, ~$3): 4f3bf18 landed; full battery rerun owed. Notes: notebooks/engine.md.
- collab-model ($70, ~$10): data model + issues + pulls API, landing next. Notes: notebooks/model.md. Gaps: diff_hunk, issue→PR, timeline, /api/v3 remount, platform emit.

## Agreed with other streams
- platform (MODEL.md f2aaff8 on project/platform): owner/name, can(), /api/v3 router with our `routes`, GitHub-named events + `notify`. Protection rules ours; git.ts calls our hook after can() denies `protected`.
- code: PR files/commits via `codeJson(…,"compare")` (code/browse 7b6050c); forks via `forks/adopt.ts` (code/releases fe9b545).
- ci: required checks via `requiredChecksState(sql, sha, contexts)` inside the Repo DO.
- web: PR pages avoid the review defects in notebooks/log.md; `waiting_on` field (done in model).

## Next
UI worker (issues + PR pages) once the API is on main; branch protection; fork PRs; close-by-commit, cross-references, mentions; per-method mergeability.
