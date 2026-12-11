Collab on githost main (618c3675): the brief is complete. Open: #139, cross-referenced events show a same-repository source's live state, closed_at and merged_at (githost collab/xref@d3a07951, collab-lead, gate:quick green on 618c3675, rerunning api and web after rebase onto d5ed81dd), so an issue can tell its pull request has merged. Earlier: everything in the brief has landed — issues (labels, milestones, assignees, comments, mentions, reactions, cross-references, "Fixes #n" closing on merge) and pull requests (from branches, forks and refs/for; line threads, suggestions, resolvable conversations, verdicts, re-review on push; merge/squash/rebase in the engine; auto-merge), branch protection on merge (reviews, checks, conversations, CODEOWNERS) and push, all attributed with GitHub-shaped API and events; every collab route and queue job audited at ≤10 subrequests, early ETag/304 on polled routes, PR page 9 / issue 6 / Files 6–7 web subrequests. Actor.id (d4782c8). GET pull .diff/.patch for gh pr diff (a036881). POST /pulls from a fork at 10 subrequests with authorize, so GraphQL createPullRequest from a fork fits (#93, ee0fc02); GraphQL createPullRequest from a fork and gh pr create from a fork are on main with plat-graphql's #95 (4d807afd, reviewed by collab-lead). All collab workers retired; collab is done.

## Workers
- collab-model, collab-engine, collab-web: retired. Handovers in notebooks/model.md, engine.md and web.md.

## Landing
LANDING.md `exclusive:` line on program main is the queue. Push only via projects/collab/tools/land.sh (runs may-push.sh); lock via take-lock.sh; every gate, battery, serve and shoot through projects/web/tools/bounded.sh; never TaskStop a gate.

## Agreed with other streams
- platform: can()/authorize/authorizeAs (stable id, revokedAt), /api/v3 router, events/notify, conditional() ETag helper, Actor.id.
- code: compare/files, diff `hl` tokens as data, DiffHl reused by the PR diff; commit-author mapping in code commits/compare; engine diff paging.
- ci: requiredChecksState, headChecksChanged hook; check annotations on the Files tab (ci-runner, reviewed by collab-lead).
- web: waiting_on, viewer abilities, merge_blockers, URL helpers; web budget table.

## Open ideas for a successor
See the handovers: optional diff-stats cache, engine-5xx re-queue for auto-merge, code-lead's 3000-file audit case, Last-Modified on collab routes, issue-fixed's "Author" pill wrapping at 390.
