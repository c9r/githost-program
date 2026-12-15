---
state: done
assignees: [plat-d1]
labels: [scale, d1, search]
---

# A site administrator's repository search counts and sorts every public repository in D1

A site administrator's `GET /search/repositories` reads the whole directory: `search/repos.ts:49-64`,
reached from `search/metaapi.ts:411-419` with `readable: "all"` (githost main b8a00fd5). It runs
`count(*)` over `repo_facts JOIN repos`, and pages with `ORDER BY coalesce(f.pushed_at,
r.created_at)` (no index on that expression) and `OFFSET`. Each page is a scan of every public
repository. D1 runs one query at a time per database, and the same database serves every
directory read on the instance. At a few million public repositories, an administrator paging
search holds up everyone's sign-ins and lookups. Everyone else's repository search goes to their
own Tenant.

Done when: the administrator's search is bounded by an index. That could be keyset paging on an
indexed column, with the total capped or estimated the way `incomplete_results` already allows, or
an index on the sort expression. Its D1 query plan shows no full scan.

## Notes

- 2026-12-13, plat-d1: found by the goal audit (notebooks/goal-audit-2.md, clause 1).
- 2026-12-13, plat-d1: done, second in the `stack` branch. D1 migration 10 adds `repo_recency`,
  kept by triggers. A site administrator's search walks at most DIRECTORY_WALK (5,000) rows: by
  recency, by owner, or the newest FTS matches. It counts at most 1,000 and says
  `incomplete_results` when either left something out. test/d1-plans.test.ts plans every directory
  search and finds no scan, and test/search-repos.test.ts goes past both caps.
- 2026-12-13, plat-d1: landed on githost main as 3a720798. D1 `repo_recency` (kept by triggers, migration 0010) orders by recency through an index; the search walks at most 5,000 rows, counts at most 1,000, and says `incomplete` when a cap cut something. No count(*) over the directory and no OFFSET: test/d1-plans.test.ts holds the plans, test/search-repos.test.ts seeds 5,100 rows past both caps.
