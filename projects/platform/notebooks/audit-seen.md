# audit-seen: a gate skipped is seen, and the audit log can be read (#373)

audit-seen, 2026-12-16. Supervisor: platform-lead. Reviewer for who may read what: rev-auth.

## Where it starts (githost main 25551376f)

- A merge past its rule writes `what: "bypass"` (audit-bypass.ts, from merge-path.ts `judged`): `skipped` is rule names only
  (`required_status_checks`, `merge_queue`, ...), not which check failed.
- The merge's answer, the `merged` timeline event and `pulls.merged` say nothing of it.
- The audit log has no reader: entries sit in each object's `audit_log`; repositories' and accounts' are copied to the owner's
  Tenant (`POST /audit/copies`). No GET anywhere.

## Plan, in two slices

1. **bypass-seen-1** (repo, web): the gate's bypassed blockers (rule, reason, hint: which checks failed) go on the `merged`
   timeline event as `bypassed`, in the merge's answer (`message` says it, as GitHub's merge answer has only a message), in the
   audit entry (`skipped` stays; `blockers` added), and on the pull request page ("merged this past `main`'s rule:
   required checks failed: test").
2. **audit-read-1** (repo Tenant, api, web): `GET /audit` on the Tenant, its own log and the copies it holds, newest first, filter
   by `what`; REST `GET /orgs/{org}/audit-log` (GitHub's route) for the org's owners and site admins; a page. Who may read: org
   admins of that org, site admins (admin flag on the seal); nobody else. rev-auth reviews.

## Landed on githost main

- bypass-seen-1: **55645ac4c**. audit-read-1: **413b21d0d** (rev-auth PASSED: owners and site admins only; an agent is never
  an org owner (requireMemberRole), so none reads it; a person's own log over REST is fine to add for them alone).
- Waiting: `audit-seen/audit-page-1` (both read as sentences after shots; page in ui-pages and tests/web budget), behind
  main's parity E-52 (plat-git's engine-domain change).
- Left: the live check on githost.ai after a deploy carries both; the merge box's "Merged" state doesn't mention a bypass (only
  the timeline does); /activity's merge row doesn't either.
- **3896ca775**: Tenant `POST /audit/copies` takes auth's `audit` claim, origin bound to `a<acting.for>` (403 otherwise). auth's
  Accounts' copies were all refused 401 and lost (plat-md, CI run 180). Landed before rev-auth's pass, which was wrong; its review
  is asked after the fact.
- **2cc666c95** (rev-auth passed first): an Account's copies are kept only at its home (the Tenant's own account, an agent it
  owns, or an origin it already took; a deleted agent's row goes but its last copies still come), and repo's claim may not write
  an `a…` origin. An agent's first copies can beat `account/created`: 403, retried with backoff.
- **Rule (platform-lead):** anything that changes who may call what waits for rev-auth before land.ts.
- Lesson: never symlink a worktree's node_modules to the clone's. pnpm re-pointed 529 hoisted links into the worktree, and
  removing it broke lint's types (`@astrojs/react` resolving no `astro`).

## Built (as first written)

- **bypass-seen-1**: `Issues.Bypass` = `{pattern, skipped: [{rule, reason}], checks: [{context, state}]}` (required checks not
  passed at the head; from the gate's `requiredChecks`). It goes on the `merged` timeline event as `bypass` (absent when none),
  REST's event and timeline (`bypass`), `Merge.Done.bypass` (null when none), REST's merge `message` ("Pull Request successfully
  merged, bypassing the rule on `main` (checks failing): failing check `test`") and MCP merge_pull_request's text, the audit entry's
  `after` (`pattern`, `blockers`, `checks`; null for a push), and the pull request page's merged row. Words in
  `apps/repo/src/merge/merge-bypass.ts`. The queue's merge passes null: it skips nothing.
- **audit-read-1**: Tenant `GET /audit?before=&limit=&what=&why=` (audit-read.ts): owner (requireOwner read: administration:read
  on an all-repository token) or S(api, admin); member 403, outside 404. Reads at most 1000 rows a page (no index on what/why),
  so a narrow filter answers short with `next`. REST `GET /api/v3/orgs/:org/audit-log` (org-people-ops getAuditLog, standingOf
  "owner", site admin through auth): GitHub's keys (`@timestamp`, `_document_id`, `action`=what, `actor`, `org`, `repo`, `user`)
  plus `why`, `origin`, `entry`; Link `before`. Page `/orgs/:org/settings/audit-log`, owners only, linked from Settings.

## Open

- "Why": the brief asks who did it and why. The entry says what was skipped; a person's reason is free text, which the audit log
  keeps nowhere by design. Unless told otherwise, no free-text reason in slice 1.
