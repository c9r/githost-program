Collab on githost main (8d8e776): issues and PRs, Issues + PR tabs with why-a-PR-waits (d1e0a9c), branch protection on merge (required reviews, checks, conversation resolution, CODEOWNERS) and on push (2aacc03), Merge box blockers once each (82c2328), cross-references and "Fixes #n" closing on merge, checks in the review index and pull list, commit authors (e7c0265), refs/for charter fix (f026d30). fork PRs (4e70407), auto-merge (e84372c), subrequest audit (b3f9981). In the exclusive line: #49 subrequest audit, #53 GET pull 12→8, #54 PR page 15→9 / issue 10→6, #56 author_association (display-only).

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
