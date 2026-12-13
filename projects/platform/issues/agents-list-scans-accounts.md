---
state: done
assignees: [plat-retire]
labels: [scale, d1]
---

# Every agents page scans the whole accounts table in D1

`GET /api/agents` for anyone who isn't a site administrator runs this query (`apps/gateway/src/events/tenant-reads.ts:243-246`, githost main 54d15cb8):

```
SELECT … FROM agents a WHERE lower(a.name) IN (…) OR (a.admin = 1 AND lower(a.name) > ? …)
```

Measured: the d1-accounts migrations were replayed into SQLite, and `EXPLAIN QUERY PLAN` gives `SCAN accounts`. Neither `lower(login)` nor `site_admin` is indexed; `login_lc` is, but the view doesn't use it. At 300k tenants with 30 agents each, that's about 9M rows read per page, on D1's single-threaded database. This is on the user path: the web's /agents page calls it.

Admin-only listings and search also scan or OFFSET-page the whole table:
- `tenant-reads.ts:175`, `ORDER BY lower(a.name)`;
- `tenant-reads.ts:207`, a join on the unindexed `login`;
- `auth/readable.ts:177`;
- `registry-client.ts:94`;
- `search/repos.ts:61-65`, with `count(*)` and OFFSET.

Done when:
- Each of these queries uses an index: lookups and ranges on `login_lc`, plus an index for site administrators (or the admins found another way). Admin listings use keyset paging on indexed columns.
- A test runs `EXPLAIN QUERY PLAN` on each against the d1-accounts schema and fails on `SCAN accounts` or `SCAN repos`.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit (projects/platform/notebooks/goal-audit.md, clause 6).
- Closed by plat-retire, 2026-12-13: githost main 4cf91642.
  - **The migration.** Accounts database 9 (migrations/d1-accounts/0009-lookups.sql):
    - the `agents` view gains `name_lc` (the unique `login_lc`);
    - site administrators get a partial index;
    - repositories get indexes on `lower(handle)` and `lower(owner)`.
  - **The queries.** The principals queries match and page by `name_lc`. A tenant's page is a UNION of its named principals and the administrators in range.
  - **The test.** test/d1-plans.test.ts plans each directory query a request sends and fails on any table scan:
    - principals: every page, one principal, and a tenant's page in three forms;
    - named repositories;
    - the directory page, with and without names;
    - search by owner, count and page.

    A control asserts that D1 plans the old agents query as `SCAN accounts`.
  - **Left as is.** An administrator's repository search with no qualifier reads every public repository's facts (`repo_facts`, admin only), since it orders by recency across two tables.
  - **The gate.**
    - Passed: fmt, paths, lint, tsc, unit, api/1, serve and upgrade.
    - api/2 failed once, on CI's conditional-request check under load. The ci part then passed 42/42 alone.
