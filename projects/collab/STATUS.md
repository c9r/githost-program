Collab on githost main (a036881): everything in the brief has landed — issues (labels, milestones, assignees, comments, mentions, reactions, cross-references, "Fixes #n" closing on merge) and pull requests (from branches, forks and refs/for; line threads, suggestions, resolvable conversations, verdicts, re-review on push; merge/squash/rebase in the engine; auto-merge), branch protection on merge (reviews, checks, conversations, CODEOWNERS) and push, all attributed with GitHub-shaped API and events; every collab route and queue job audited at ≤10 subrequests, early ETag/304 on polled routes, PR page 9 / issue 6 / Files 6–7 web subrequests. Actor.id (d4782c8). GET pull .diff/.patch for gh pr diff (a036881). Open: the fork path of POST /pulls and GraphQL createPullRequest to ≤10 so gh pr create works from a fork (lead, +$15, collab-model; /22@5a2f1430 measures 12 → 10, reviewed OK, in its gate); then collab-model retires. collab-web and collab-engine retired.

## Workers
- collab-model (Opus, $125, ~$91 spent): Actor.id follow-up after #68, then final handover and retirement.
- collab-engine, collab-web: retired; handovers in notebooks/engine.md and notebooks/web.md.

## Landing
LANDING.md `exclusive:` line on program main is the queue. Push only via projects/collab/tools/land.sh (runs may-push.sh); lock via take-lock.sh; every gate, battery, serve and shoot through projects/web/tools/bounded.sh; never TaskStop a gate.

## Agreed with other streams
- platform: can()/authorize/authorizeAs (stable id, revokedAt), /api/v3 router, events/notify, conditional() ETag helper, Actor.id.
- code: compare/files, diff `hl` tokens as data, DiffHl reused by the PR diff; commit-author mapping in code commits/compare; engine diff paging.
- ci: requiredChecksState, headChecksChanged hook; check annotations on the Files tab (ci-runner, reviewed by collab-lead).
- web: waiting_on, viewer abilities, merge_blockers, URL helpers; web budget table.

## Open ideas for a successor
See the handovers: optional diff-stats cache, engine-5xx re-queue for auto-merge, code-lead's 3000-file audit case, Last-Modified on collab routes, issue-fixed's "Author" pill wrapping at 390.
