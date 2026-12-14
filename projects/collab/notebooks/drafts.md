# Drafts: whom a draft pull request waits on

collab-drafts, 2026-12-14. Issue: projects/design/issues/draft-pull-says-review.md (project/design).

## The problem

A draft's `waiting_on` said `reviewers`. GitHub asks no one to review a draft: the next step is the
author's. The web patched its own page (githost main f34819dd4) by overriding `waiting_on` in
PullHeader; API, MCP and the review index rows behind /pulls and the Overview still had it wrong,
and the index rows didn't carry `draft` at all.

## Where it's decided

One place: `waitingOn()` in apps/gateway/src/pulls/store.ts. Its result is stored in
`reviews.waiting_on`, recomputed by refreshWaiting for dirty rows (every flush), and every reader
takes the stored value: GET pull and the v3 list (pulls/shape.ts), MCP's pull_request (the same
route), and the review index rows (repo.ts indexed(), sent by indexState). GraphQL doesn't expose
waiting_on, so nothing to do there. Toggling draft already marks the row dirty (updatePull), so it
recomputes on the same flush.

## The change

- `waitingOn()`: after closed/merged (`nobody`), a draft is `{kind: "author", logins: [author]}`,
  ahead of failing checks, conflicts and turn-taking.
- Index rows (IndexedReview) carry `draft: boolean`.
- Stored rows: collab migration 6 (apps/gateway/migrations/collab/0006-draft-waits-on-author.sql)
  rewrites open drafts' `waiting_on` to exactly what waitingOn now returns, so GET pull is right at
  once without waiting for a flush, and marks every draft dirty so the index gets its row again with
  `draft`. Index rows sent before carry no `draft`; readers treat absent as not a draft, which is
  right for every row the migration didn't resend. Two in-DO statements: no subrequests.
- Web: PullHeader no longer overrides `waiting_on` for drafts (it still words an `author` wait as
  "still working on it" when the pull is a draft). /pulls passes the row's `draft` to waitOf. The
  Overview keeps drafts out of Ready to merge, Open questions and Needs changes, and lists them in
  their own "Drafts" group under In progress.

## Tests

- Gateway vitest: 916 passed, 1 skipped (includes the migration list and upgrade-from-old-state
  checks, so json_object in the migration runs under workerd).
- API (tests/api/mcp.ts, the MCP pull request check): a draft's waiting_on is author in MCP
  pull_request, GET pull and the v3 list; its index row has draft true and waitingOn author; marked
  ready, reviewers in both.
- Web (tests/web/run.ts, the Convert to draft check): the page, /pulls and the Overview's Drafts
  group say it's the author's.

## Landed: githost main 8e11855fa

Runs, on that tree or the one just before it:
- Gateway vitest: full suite passed before the last rebase. On the rebased tree a full run hit
  its 1200 s bound on the loaded machine, so I ran the files this change touches instead
  (migrate, issue-schema, kinds-migration, tenant-index, tenants, mergeable-failed,
  automerge-pages): 61/61 passed.
- API shards core, budget, collab, graphql and mcp: the draft check passes, and so do the DO,
  collab, budget and graphql subrequest audits. Unrelated failures varied between two runs
  (watch ring, delivery, board ms timestamps, a git push under load); I took them as load flakes.
  Subrequests unchanged: the change is in-DO SQL plus one more field on a row already sent.
- Upgrade suite: ok against baseline 0acfbdc6 (migration 6 forward, and the baseline serves the
  migrated state back).
- Web suite: the draft check passes on the page, /pulls and the Overview. Its other two failures
  were already on main and fixed there: Home's first run (5acd9d963) and the merge box's
  blockers (66213bd1f).
- Typecheck: `tsc -p test` in apps/web has 24 errors (Workers types missing when it reaches
  gateway files). They were already on main before this change (checked at 997fb62be). They
  aren't from this change, and I've told collab-lead.
- A mistake to avoid: I chained `git push` after a typecheck without gating on its exit code, so
  this landed before I'd confirmed those errors were pre-existing. Gate the push with `&&`.
