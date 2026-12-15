# Review search qualifiers (plat-fetch, 2026-12-15)

Issue and pull request search's qualifiers, ported from main's `apps/gateway/src/search/metaquery.ts`
(`ISSUE_FIELDS`, `IS_VALUES`; plat-git: "the code is the spec") onto the Tenant's reviews read.
Phase 1 is in project/platform (qualifiers-1). Phase 2 is plat-git's (platform-lead, 2026-12-15);
this is where it starts.

## Phase 1: what landed

- **Qualifiers answered, exactly:** author: and assignee: (a login, an agent's `owner/name`, or
  @me), repo:, is:merged / is:unmerged, is:draft / draft:, and GitHub's ranges on comments: and
  updated: (`>n`, `>=n`, `<n`, `<=n`, `a..b` with `*` for open, or `n`; a bare date is its whole
  UTC day). The existing is:open/closed/issue/pr and author:@me / involves:@me are unchanged.
- **One narrowing for every hop:** `apps/repo/src/tenant/reviews/reviews-narrow.ts` (type
  `Reviews.Narrow`). It travels as query parameters: web's `ReadsClient.reviews`, then
  `/reads/reviews`, then the sources body's `narrow` string, then the Tenant's `/feed/pull` and
  `/reviews`. `narrowOf` parses it (400 contract on a bad value) and `narrowParams` /
  `narrowText` write it. The SQL is in `reviews-sql.ts` (`reviewsWhere`, shared by the page and
  the count).
- **The total:** with `count=1` on a first page, each Tenant counts the matches the reader sees,
  using the same rank and grant checks as the list, and counts at most `MAX_COUNT` (1,000).
  The merged reads sum the counts. A source that capped or didn't answer marks the total
  `capped`, and web's `incomplete_results` says so, as it does for omitted sources.
- **Names:** web resolves author:, assignee: and repo: in one directory batch (`repoAndLogins`),
  +1 subrequest, only when the query names any. A name the directory doesn't know matches
  nothing, and the page says so; it is never searched without it.
- **Values that don't parse** are ignored as typed and listed on the page, never guessed at.

## Held back on purpose (platform-lead agreed)

- **review-requested:** the Tenant's `involved` holds assignees only (translate fills it from
  `IssuesSql.selectAssignees`), so matching it would answer a different question, with wrong rows
  and no sign of it.
- **involves:** for anyone but @me: main's is any role (author, assignee, mentions, commenter,
  review requested). Author-or-assignee would silently miss rows.
- Both stay ignored, and the page says so, until phase 2.

## Phase 2: what's needed, and where

The data has to come from the Repo: translate's `review()` in
`apps/repo/src/replication/replication-translate.ts` sends `review/upsert` to the Tenant. Each
item below needs a field on `Reviews.Entry`, a reviews migration (the next is 0007) and a
`reviewsWhere` condition.

1. **label:** (repeatable; every label must be present) and **no:label**. Carry the label names
   on the entry. Keep them in a `review_labels (repo_id, number, name_lc)` table indexed by name,
   so the filter is an indexed `EXISTS` and not a JSON scan.
2. **Each result's labels** (name and color) on `Reviews.Listed`, so web fills `labels` in place of
   its `gap("issue-search-body", [])` in `apps/web/src/lib/search/read.ts`.
3. **mentions:**: the ids mentioned in the body and comments. The Repo's mention parsing already
   produces them for notifications.
4. **commenter:**: the ids who commented.
5. **Assignees apart from requested reviewers:** keep `involved` as assignees and add the requested
   reviewers, from the pull's requested_reviewers. Then review-requested: is exact. involves:
   becomes author OR assignee OR mentioned OR commenter OR requested, and no:assignee is
   `involved = '[]'`.
6. **Dates:** created:, closed: and merged: need `created_at`, `closed_at` and `merged_at` on the
   entry. The rows carry `mergedAt` already; `iso(e.updatedAt)` in web's `created_at`, `closed_at`
   and `merged_at` then becomes the real time. web's `issueQuery` already parses dates
   (`rangeOf(raw, dayOf)`), so each is one more `k ===` line.

Then web's `issueQuery` (`apps/web/src/lib/search/issue-query.ts`) stops ignoring them, and the
`issue-search-body` gap in `apps/web/src/lib/gaps.ts` closes. Main also took **in:** (title or
body), **org:** and **user:** (the Tenant's `repos` table has the owner), and answered 422 for an
unreadable value where we ignore it and say so. These are smaller and need nothing new from the
Repo.

Tests to extend: repo `test/tenant-domain.test.ts` ("narrows reviews by a search's qualifiers…"),
repo `test/reads.test.ts` ("searches issue and pull request titles across sources…") and web
`test/issue-query.test.ts`.
