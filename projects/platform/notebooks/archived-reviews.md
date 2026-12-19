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

Written on the branch: all of the above, with tests for both sides. Not proven yet: no test, typecheck or walk
has passed (GitHub run 50203311903 is queued; the walk waits for its turn).

Search keeps archived repositories: web and REST search pass `archived: "any"` unless the query has `archived:`.
One repository's own list keeps its entries too.

The walk restarts a serve on kept state. Between the two, it puts the Tenant's SQLite back as main leaves it (no
`archived` column, no backfill table, directory 0011 unrecorded), so the second start runs the real migration
and backfill. Two things stopped earlier tries, both in the script:
- Home's Ready for you leaves out the viewer's own pull requests, so an agent has to open them.
- An agent's login has a slash (`owner/name`), which must be encoded in a git URL.

Numbering: this is the Tenant's own directory aspect (apps/repo/migrations/directory, 0010 last on main). The D1
directory (packages/directory/migrations/directory) is another sequence.

## Next, in order

1. floor-schema and issue-counts, merged with main as `platform/floor-schema-counts` (GitHub run 50206293144,
   queued). Still to do: a walk of git, MCP and REST on a counting serve. Neither drops data.
2. The dropped-data check (architect, MECHANISMS.md "The rebuild, in order"): a migration with DROP TABLE, DROP
   COLUMN or DELETE needs a `-- carried:` line. Not started beyond a survey. Match statements, not text: triggers
   hold DELETE in their bodies, and tables rebuilt to widen a CHECK (copy, drop, rename) lose nothing.
