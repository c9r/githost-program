---
name: backend-fts
description: "When adding or maintaining SQLite FTS5 full-text search over relational data in DO SQL or per-Domain D1. Use when creating an FTS5 virtual table in a migration, writing inserts/updates/deletes that sync content into the FTS index, escaping user query input with prepareFtsQuery, filtering content with prepareFtsContent, or troubleshooting FTS5 batching with the subquery-rowid pattern. For plain DO SQL or D1 work without FTS, use backend-sql or backend-d1."
---

# Working with FTS5

FTS5 serves keyword search alongside relational filters without leaving the database that holds the source data — search clause and filter run in one query, in DO SQL or per-Domain D1, no separate search service to keep in sync. That single-database property is the reason it's here rather than an external search product.

## The virtual table

Create FTS5 tables in a migration. `content=''` makes it contentless — the FTS table holds only the inverted index and a `rowid` that references back, not a copy of the source rows:

```sql
CREATE VIRTUAL TABLE OperationSearch USING fts5(
  serviceName,
  operationName,
  method,
  path,
  summary,
  description,
  content='',
  tokenize='porter unicode61 remove_diacritics 2'
);
```

## Query escaping

FTS5's query syntax includes special characters (`"`, `*`, `(`, `)`, `:`, `/`, `AND`, `OR`, `NOT`) that produce syntax errors or silent misbehavior when passed unescaped from user input. Always run user input through `prepareFtsQuery`:

```typescript
const ftsQuery = prepareFtsQuery(options.query);
if (ftsQuery !== undefined) {
  conditions.push("OperationSearch MATCH ?");
  params.push(ftsQuery);
}
```

`prepareFtsQuery` quotes terms with reserved characters, drops stop words, and returns `undefined` for empty input so the caller can skip the WHERE clause.

## Content filtering

Content going into the index passes through `prepareFtsContent` before insertion — stop words and noise bloat the index without improving search quality:

```typescript
sql.exec(
  "INSERT INTO OperationSearch (rowid, serviceName, operationName, summary) " +
    "SELECT rowid, ?, ?, ? FROM Operation WHERE ...",
  prepareFtsContent(row.serviceName),
  prepareFtsContent(row.operationName),
  prepareFtsContent(row.summary ?? ""),
);
```

## Why not triggers

Triggers copy unfiltered content to the FTS table — there's no clean way to inject `prepareFtsContent` from a SQL trigger. Maintain the FTS index manually from state functions.

## The subquery-rowid pattern

The naïve upsert + FTS sync creates a data dependency — the FTS insert needs the rowid from the main upsert. On DO SQL that's fine (synchronous). On D1, the dependency forces sequential round-trips. The fix: write the FTS insert as a subquery that looks up the rowid by primary key. Both statements can then batch into one D1 round-trip:

```typescript
sql.exec(
  "INSERT OR REPLACE INTO OperationSearch (rowid, serviceName, operationName) " +
    "SELECT rowid, ?, ? FROM Operation " +
    "WHERE accountId = ? AND serviceName = ? AND operationName = ?",
  prepareFtsContent(row.serviceName),
  prepareFtsContent(row.operationName),
  accountId, serviceName, operationName,
);
```

Neither statement depends on a value *returned* by the other — only on the row's existence.

For deletes, reverse the order — delete from the FTS table first using a subquery against the main table, then delete from the main table. The FTS delete needs the row to still exist for the subquery. For bulk deletes use `IN (SELECT rowid ...)`.

## Querying

Combine FTS5's `MATCH` with regular SQL filters in a single SELECT:

```typescript
const cursor = sql.exec(
  "SELECT o.serviceName, o.operationName, o.summary " +
    "FROM Operation o " +
    "JOIN OperationSearch s ON s.rowid = o.rowid " +
    "WHERE s.OperationSearch MATCH ? AND o.accountId = ? " +
    "ORDER BY rank LIMIT ? OFFSET ?",
  ftsQuery, accountId, limit, offset,
);
```

`rank` is FTS5's built-in relevance score (lower is better — `ORDER BY rank` returns most-relevant first).
