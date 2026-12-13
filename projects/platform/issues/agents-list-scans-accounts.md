---
state: todo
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
