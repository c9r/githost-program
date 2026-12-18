# An issue's counts on its row

*floor-schema, 2026-12-17. githost branch `platform/issue-counts`, sent to platform-head for review.*

**What was there:** every read of an issue row (ISSUE_COLUMNS) counted the issue's live comments and its
sub-issues, total and closed, with COUNT(*). That read grew with the issue's comments: +168 of the comment
route's +327 R over the rows round's 24 comments.

**What it is now:** `issues/0024` keeps `comments`, `sub_total` and `sub_closed` on the row, as GitHub reports
them (comments; sub_issues_summary's total and completed). The migration backfills them once, counting the
object's own rows. The writers:
- a comment's create, delete and restore pass `commentsDelta` to the `IssuesSql.update` they already make,
  so it costs 0 W more;
- the import's comment insert counts itself (+1 statement, on a bulk path);
- `setParent` moves the counts of the parent it leaves and the one it joins, closed included;
- `update` with a state moves the parent's `sub_closed` (nothing when the state stays or there's no parent).
Counting sub-issues inside the SQL functions means no caller can miss them. Comments are the hot path, so they
ride in the update the caller already makes.

**Rows:** the comment route's growth is +154 R (was +327). What's left: +131 the actor queue's next-alarm scan
(floor-queue's) and +31 `searchText` reading the issue's comment bodies, capped at SEARCH_COMMENTS (100).

**Tests:** `sub-issues.test.ts` checks the kept counts against COUNT(*) after every kind of write, and the
backfill on an object rolled back to before 0024. `issues-import.test.ts` checks imported comments are counted.
The import check caught an increment of mine placed after a `return`: TypeScript doesn't flag unreachable code
here.

**Assumed:** comments are only created, deleted or restored through those paths; the purge only removes
tombstoned comments, which are already uncounted; issues are never deleted or transferred.
