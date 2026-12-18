# Archived repositories leave the review lists

## Where it stands (2026-12-17)

Unfinished; work in progress on githost `platform/archived-reviews`, pushed.

The problem: archived repositories' pull requests still show on Home and /agents. `archived` lives only in each
Repo's settings. The Tenant's `repos` row and review index never hear of it, so readReviews can't filter
without one subrequest per repository.

Design:
- `repo/facts` carries `archived` (a repo edit that archives or unarchives already sends facts). The Tenant's
  `repos` row gets an `archived` column (directory 0011, a new migration). An event recorded before the
  change, without the field, leaves the column as it was (COALESCE).
- readReviews leaves archived repositories out by default when it isn't one repository's list. A narrow opts
  in, agreed with home-feed (their preferred shape). The filter is a per-entry PK probe of `repos`, about +1 R
  per entry examined. Archiving costs 1 W on the Tenant row plus the stream event. A flag per entry was
  rejected: an archive would cost O(entries) W.
- Backfill for repos archived on live data: directory 0011 adds an `archived_backfill` cursor row, only where
  the Tenant has repositories. At wake, the Tenant queues `directory/archived`. Each message calls a page of
  its repositories on Repo `POST /facts/archived` (S(repo, archived-facts)), which re-sends facts only if
  archived. That's a fixed number of subrequests per message, and the row goes after the last page.

Done so far: the facts field, the column and COALESCE, and the Repo route and client. Next: the Tenant actor
and backfill ops, the readReviews filter and narrow wire, tests, rows, and a walk on a serve (archive a repo;
its PRs leave Home).
