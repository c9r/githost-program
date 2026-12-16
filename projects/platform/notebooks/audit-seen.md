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

## Open

- "Why": the brief asks who did it and why. The entry says what was skipped; a person's reason is free text, which the audit log
  keeps nowhere by design. Unless told otherwise, no free-text reason in slice 1.
