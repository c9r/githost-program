Collab on githost main (661006c): issues and PRs (one number sequence, refs/for as PRs, /api/v3, merge/squash/rebase, mergeability, hunks, suggestions), Issues + PR tabs, branch protection with required reviews and checks (380d5f8), Merge box blockers (2e4f25a), cross-references and "Fixes #n" closing on merge (87c9412). Ready, landing next: #9c checks in review index (f462189), #20 timeline cross-ref/closed events (44c9a66). In flight: #19 conversation resolution (threads 47f4ce5 + gate blocker), CODEOWNERS (collab-model), #15 push-side protection and #16 fork PRs at their lock turns.

Collab on githost main (380d5f8): issues and PRs (one number sequence, refs/for as PRs, /api/v3, merge/squash/rebase, per-method mergeability, hunks, suggestions), Issues + PR tabs (eea9e00), branch protection with required reviews and checks (380d5f8). Next in LANDING.md: #9 repoHtmlUrl, #9a collab-model/7 (viewer, cross-refs, close-on-merge), #15 protection push side, #16 fork PRs, #17 collab-web fixes.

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
