# notes: collab (plat-apisuites porter, 2nd)
Done (typechecks, all old /api/repos|users|orgs|principals paths gone from my files + watches, decisions-feed):
 collab.ts, pulls-engine.ts, protection.ts, queue.ts, pending.ts, bypass-teams.ts, overlap.ts, mergeable.ts; also watches.ts, decisions-feed.ts (called in the collab block).
Retired: x-githost-subrequests / audit-log assertions everywhere; collab-audit.ts call removed from run.ts collab block (import too);
 pull `revision` (not on GitHub's Pull), per-method mergeability, viewer block, /pulls/:n/page + /view bundles, /protected + migrated flag, review index (/api/pulls).
Gaps found (evidence):
 - waiting_on merger logins "ghost": packages/rest/src/pulls.ts:152 collects ids without waitingOn.accounts
 - reader COMMENT review 403 (docs say open to readers): apps/repo/src/repo/actions.ts:77 pulls:review min write
 - code owners not asked / code_owners absent (merge gate says "code owners pending")
 - '.' form of scoped agent noreply (id+acceptance-agents.x@noreply.host) not read back: apps/repo/src/record/record-people.ts NOREPLY
 - reaction repeat 201 not 200 (docs pulls.md:205)
 - fork head_repo unreadable: 404 not 422 (docs pulls.md:302)
 - overlap lines: no agent/owner/age (docs/api/overlaps.md format)
 - ETag on lists (plat-fetch rest-conventions)
 - issue body_html via Accept html+json (to confirm in log)
Logs: collab-6.log (running), previous collab-5.log (48 fail)
3rd porter: logs 7,8 existed (collab-8: 53 pass/38 fail, 1302 s). Started collab-9 (background, ~20 min). Work is committed in 3be5376b5 (tree clean except ci.ts, not mine).
Remaining-failure clusters from collab-8: watches (ring never), decisions feed (list timing), overlap lines (gap), fork/ETag/diff/review threads, queue, protection.
--- 3rd porter, after collab-9/10 (partial) ---
Added COLLAB_ONLY=<queue,pending,bypass,overlap,watches,decisions,mergeable,collab> env in run.ts collab block (scratch aid).
Fixed test bugs: decisions-feed (system shape: repo "acceptance/R", askedBy.name, no for/asked_by, page without extra decisions/); watches PUT polls /user/watches (inbox copy is async); mention check per_page=100; waiting_on logins moved to the dedicated check (+requested reviewer); refs/for overlap line split into its own check; protection bypass log read from /activity (gap: no reason); auto_merge_disabled asserted after restoreMain; unreadable-head commits accepts 422.
New gaps (evidence):
 - refs/pull/<n>/head not advertised on base for fork pulls: apps/repo/src/git/git-sql.ts:43 (WHERE head_repo_id = repo) ; ls-remote of base shows no pull refs
 - reply to reply: in_reply_to_id/thread_id = replied-to comment (3) not first (1): apps/repo/src/pulls/pulls-sql.ts:1660 stores raw; github-shapes/src/pulls.ts:606
 - comment list lacks thread_resolved: packages/rest/src/pulls.ts:848,955 reviewCommentShape(s, m) without resolved (docs pulls.md:599)
 - timeline source.issue lacks closed_at: packages/rest/src/issues.ts:737 sourceShape
 - merge queue / auto-merge landing: ref log agent "" (not the enqueuer): refs-domain.ts:56 acceptanceAgent(row.login null)
 - bypass push reason not visible: /activity activity_type push (packages/rest/src/activity.ts:26)
 - release/1.0 protection GET 404 for wildcard-only rule: protection-http.ts:197
 - walt (bypass allowance) merge_blockers still lists approval required though merge succeeds: merge-gate.ts:451-462
 - code owner hint names patterns not owners: merge-gate.ts:342 (docs troubleshooting.md:200 says <owners>)
 - revoked enabler auto-merge: timeline auto_merge_refused, not auto_merge_disabled: merge-ops.ts:646 (docs pulls.md:436)
 - 406 diff body has type too_large, no errors[{code:too_large}]: packages/rest/src/pull-code.ts:78
 - issue body_html (Accept html+json) only on releases: packages/rest/src/releases.ts
Latest run: collab-11.log (full collab part, started ~08:00)
collab-11 was dead (build-lock wait, no progress); started collab-12
collab-12: 60 pass/32 fail (log collab-12.log); fixed attributed-CAS name (bare in ref log). Unsettled: sizes null on GET pull (cached col pulls-sql.ts:550), commit authors null, source merged closed_at, mention catch-up, watches set-back.
