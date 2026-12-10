# collab: plan (collab-lead)

## Where we start (githost 7c17170)
Reviews already exist: `refs/for/<branch>` push → `refs/reviews/<id>` in the Repo DO (`reviews`, `revisions`, `comments`, `verdicts` tables), verdicts approve/reject, merge by approver via engine `merge` (ff or merge commit, conflicts listed). Events `review.*`.

## Intent
Pull requests are the successor of reviews: the same rows, renamed and extended, not a parallel system.
1. **Engine** (no accounts needed): `/engine/pulls/...`-style actions for merge, squash, rebase (+ dry-run mergeability, conflict paths). Rebase = cherry-pick each commit onto target; committer is the merger.
2. **Data model** in Repo DO: one `numbers` sequence shared by issues and PRs. Migrate `reviews` → pulls keeping ids as numbers. refs/for pushes keep working and open/update PRs; `refs/reviews/<n>` kept as alias of `refs/pull/<n>/head`.
3. **GitHub-shaped API** `/api/repos/:owner/:repo/{issues,pulls}` (after platform publishes namespaces and `can()`); old `/reviews` endpoints kept as aliases while agents use them.
4. **Issues**: labels, milestones, assignees, comments, reactions, mentions (→ platform events/notifications), cross-refs (#n in bodies/commits), close-by-commit on push to default branch.
5. **Review**: line threads (anchored to path+line+side+commit), suggestions (```suggestion blocks, apply = commit by engine), APPROVE/REQUEST_CHANGES/COMMENT reviews, dismiss on push (re-review).
6. **Branch protection**: required approvals, dismiss stale, required checks (ci-lead's checks API), enforced at merge and push.
7. **Forks**: PR head in another repo (code-lead owns forks); engine needs objects from both — fetch head into base repo's packs at PR open/update.
8. **UI** pages in apps/web/src/pages/r/... for issues and pulls on web-lead's components.

## Dependencies
- platform-lead: principals, `can(principal, repo, action, ref?)`, events/queues, owner/name namespaces.
- code-lead: diff/compare API reuse.
- ci-lead: checks API.
