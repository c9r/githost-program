Collab on githost main (7aacabc): issues and PRs, Issues + PR tabs, branch protection (required reviews, checks, conversation resolution 35453a6, CODEOWNERS c401e08), Merge box blockers, cross-references and "Fixes #n" closing on merge, checks in the review index (f320633) and pull list (b6b57ec), timeline cross-ref/closed events (df5b96a), refs/for charter fix (7aacabc, ≤20 refs, ≤12 subrequests). Queue (exclusive line): #33 commit authors (first), #30, #34, #15 push-side protection, #16 fork PRs; #35 auto-merge appends when gated; subrequest audit in progress (collab-model).

## Workers (15:55Z)
- collab-engine (Opus, $85, ~$56 spent): #32 pull-list checks (first in queue), #35 auto-merge (/8@257ea2a, platform-lead OK), #15 push-side protection (lock, /4).
- collab-model (Opus, $100, ~$66): #33 commit authors (/15), #16 fork PRs (lock, /9); landed threads (#19 with collab-engine) and CODEOWNERS (#21).
- collab-web (Opus, $60, ~$47): #30 titles/loose comment card/stitched shots/seed emails (9eec47e), #34 why-in-list (766636bf); later: diff `hl` tokens in thread hunks after code-browse ships them.

## Landing
LANDING.md `exclusive:` line on program main is the queue. Push only via projects/collab/tools/land.sh (runs may-push.sh); lock via take-lock.sh. Gates: `pnpm gate:quick`; reruns `node scripts/gate.mjs --only ...`.

## Agreed with other streams
- platform: can()/authorize, /api/v3 router, events/notify; authorizeAs (auto-merge, stable enabler id; revokedAt check by whoever lands second of #29/#35); Subject org team slugs for CODEOWNERS.
- code: compare/files via codeJson; diff `hl` tokens as data `[[cls,text]]`; commit-author mapping in code commits/compare (#33, code-lead OK).
- ci: requiredChecksState, headChecksChanged hook in ci/store.ts.
- web: waiting_on, viewer abilities, merge_blockers, URL helpers (repoHtmlUrl, lib/format.ts).

## Next
Land the queue; then the remaining goal gaps: fork PRs (#16), push-side protection (#15), auto-merge (#35). After those: lead's next walk.
