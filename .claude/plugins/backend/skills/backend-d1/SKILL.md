---
name: backend-d1
description: "When writing D1 database operations or D1 migrations. Use when creating or modifying a *-d1.ts file, working with the D1 REST API, writing batch queries, or implementing the Query<T> pattern for composable D1 operations. For Durable Object SQL (synchronous SqlStorage), use backend-sql instead."
---

# Writing D1 Operations

DO SQL serializes all access through a single-threaded Durable Object. For tables whose read load would saturate that bottleneck — high-traffic entities, large datasets, FTS5 indexes that take minutes to optimize — D1 shifts the DO's role from encapsulator of state to coordinator of updates. The DO remains the sole writer, preserving update consistency; D1 handles the read load in parallel.

**Per-Domain D1** gives each Domain its own database, provisioned through the Cloudflare D1 REST API at construction. The database ID is stored in DO SQL so it survives hibernation. Deletion deprovisions the D1 database as an external resource — before clearing DO SQL state.

**Global D1** is one worker-wide database used by service-scope routes for cross-Domain lookups (handle to Domain, service ID to bridge). Writes go DO-first and are mirrored after.

Either way, calls are async and every call is a network round-trip. The patterns below minimize those round-trips.

## The Query<T> pattern

A `d1.Query<T>` separates query construction from execution, making every query batchable:

```typescript
function deleteSessionQuery(ref: Session.Ref): d1.Query<[Session.Val?]> {
  return {
    sql:
      "DELETE FROM Session WHERE sessionId = ? " +
      "RETURNING sessionId, accountId, provider, createdAt",
    params: [ref.sessionId],
  };
}
```

The `T` parameter represents the `results` array shape:

- `Query<Row[]>` — zero or more rows (list queries)
- `Query<[Row]>` — exactly one row (upserts with RETURNING, COUNT queries)
- `Query<[Row?]>` — zero or one row (point lookups, deletes by PK)
- `Query<never>` — no results (cache invalidation, DDL)

## Batching

Batch multiple queries into a single round-trip. This is the primary reason for the Query<T> pattern:

```typescript
async function deleteSession(
  db: d1.Context,
  ref: Session.Ref,
): Promise<Session.Val | undefined> {
  const {
    result: [
      ,                         // [0] never — cache invalidation
      { results: [session] },   // [1] [Session.Val?]
    ],
  } = await d1.batch(db, [
    invalidateCacheQuery(),     // [0]
    deleteSessionQuery(ref),    // [1]
  ]);
  return session;
}
```

Callers compose larger batches from query-returning functions:

```typescript
await d1.batch(db, [
  invalidateCacheQuery(),
  ...sessions.map((s) => deleteSessionQuery(s)),
]);
```

TypeScript infers batch result types from the `const` type parameter — no explicit type arguments needed when query-returning functions specify their return types.

D1 has a batch API. Use it. `Promise.all` of N executing functions is N HTTP requests in flight — still N round-trips, just concurrent. A batch of N is one round-trip. If your ops function calls `d1.query` two or more times in the same control path, compose the underlying `*Query` functions and call `d1.batch` once.

## Executing functions

For operations that don't need batching:

```typescript
async function selectSession(
  db: d1.Context,
  ref: Session.Ref,
): Promise<Session.Val | undefined> {
  const { result: [{ results: [row] }] } = await d1.query<[Session.Val?]>(db, {
    sql:
      "SELECT sessionId, accountId, provider, createdAt " +
      "FROM Session WHERE sessionId = ?",
    params: [ref.sessionId],
  });
  return row;
}
```

## Migrations

D1 migrations use the same aspect-versioned framework as DO SQL, but execution goes through `applyD1Migrations`. Migration tracking stays in DO SQL — the Domain is the authority on what schema version it has, including for external databases it owns:

```typescript
await applyD1Migrations(sql, database, migrations);
```

## SQL style

Same conventions as DO SQL: string concatenation with `?` placeholders, explicit column lists, RETURNING on mutations. The SQL dialect is the same (SQLite). The only difference is async execution.
