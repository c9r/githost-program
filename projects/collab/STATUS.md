Collab on githost main (021a95d): issues and PRs (one number sequence, refs/for as PRs, /api/v3, merge/squash/rebase, mergeability, hunks, suggestions), Issues + PR tabs, branch protection with required reviews and checks, Merge box blockers, cross-references and "Fixes #n" closing on merge, conversation resolution (76fee78), checks in the review index (a4b971c), timeline cross-ref/closed events (0136020). Waiting on holds (#24, #10): #21 CODEOWNERS, #30 page fixes, #32 pull-list checks, #33 commit authors. Building: auto-merge (collab-engine). Lock entries: #15 push-side protection, #16 fork PRs. Lock tools: projects/collab/tools (program main 2c02d89).

Collab on githost main (8a26f91): issues and PRs (one number sequence, refs/for as PRs, /api/v3, merge/squash/rebase, per-method mergeability, hunks, suggestions), Issues + PR tabs (6eb3cad), branch protection with required reviews and checks (8a26f91). Next in LANDING.md: #9 repoHtmlUrl, #9a collab-model/7 (viewer, cross-refs, close-on-merge), #15 protection push side, #16 fork PRs, #17 collab-web fixes.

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
