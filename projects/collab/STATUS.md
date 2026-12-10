# collab: status

Nothing of collab's on githost main yet (main at b7e791d, 2026-12-09); two workers building: collab-engine (merge/squash/rebase in the engine, $35, ~$2 spent) and collab-model (issues + PR model and GitHub-shaped API, $70, ~$5 spent).

## Agreed with other streams
- platform (MODEL.md f2aaff8 on project/platform): owner/name, can(), /api/v3 router with our `routes`, GitHub-named events + `notify`. Protection rules ours; git.ts calls our hook after can() denies `protected`.
- code: PR files/commits via engine `/engine/code/compare`; forks via base-engine `adopt` (code-releases).
- ci: required checks via `requiredChecksState(sql, sha, contexts)` inside the Repo DO.
- web: PR pages avoid the review defects in notebooks/log.md; `waiting_on` field.

## Next
UI worker (issues + PR pages) once the API exists; branch protection; fork PRs after `adopt`; close-by-commit and cross-references.
