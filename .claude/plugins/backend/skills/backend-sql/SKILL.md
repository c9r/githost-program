---
name: backend-sql
description: "When writing Durable Object SQL operations or DO SQL migrations. Use when creating or modifying a *-sql.ts file, writing SELECT/INSERT/UPDATE/DELETE against SqlStorage, creating migration .sql files, or working with the DO SQL migration framework. For D1 operations, use backend-d1 instead. For FTS5 full-text search, use backend-fts."
---

# Writing DO SQL Operations

DO SQL is synchronous, transactional, and sub-millisecond — the right default for any data that changes with the Domain. The single-threaded execution model gives strong consistency without concurrency complexity, and state functions are the sole entry point for writes. That eliminates entire categories of races: state functions can read before writing atomically, and application code has full visibility into both old and new state. But single-threaded execution demands discipline — every millisecond spent in one request is a millisecond no other request can run.

A `<aspect>-sql.ts` file has three sections: migration imports, the migration array, and CRUD functions.

```typescript
import type { Migration } from "@mypackage/util";

import migration0001 from "../../migrations/session/0001-initial.sql";
import migration0002 from "../../migrations/session/0002-add-expiry.sql";
import * as Session from "./session.ts";

const sessionMigrations: readonly Migration[] = [
  { aspect: "session", version: 1, name: "initial", sql: migration0001 },
  { aspect: "session", version: 2, name: "add-expiry", sql: migration0002 },
];

// ... CRUD functions ...

export {
  sessionMigrations as migrations,
  selectSession as select,
  insertSession as insert,
  updateSession as update,
  deleteSession as delete,
};
```

## Migrations

Migration SQL lives in numbered `.sql` files under `migrations/<aspect>/` in the package root. SQL is imported into the `*-sql.ts` file rather than embedded as a string literal. Each migration entry carries its aspect name and version so `applyAspectMigrations` can track per-aspect schema versions independently within the same DO — aspects evolve without coordinating version numbers.

The exported `migrations` array is this aspect's whole contribution. The composing aspect's `init<Domain>Context` spreads every aspect's migrations into a single `applyAspectMigrations` call that runs on every wake. `applyAspectMigrations` is idempotent — it reads the tracking table and skips migrations whose `(aspect, version)` has already been recorded — so it's cheap when there's nothing new. See `backend-domain` for how migrations compose.

## SQL style

String concatenation with `?` placeholders. Template literals look convenient for SQL and are exactly the wrong tool — they normalize putting values directly into query strings, making injection visually indistinguishable from parameterization. Under concatenation, a grep for `${` inside SQL strings catches every risk.

Explicit column lists — no `SELECT *`. Columns added to a table shouldn't silently appear in results. Explicit lists break loudly when the code references a column that isn't selected.

RETURNING on every mutation — eliminates follow-up selects and keeps operations atomic.

## Function patterns

### Select (entity table — one row per Domain)

```typescript
function selectAccount(sql: SqlStorage): Account.Val | undefined {
  try {
    const cursor = sql.exec(
      "SELECT accountId, accountHandle, planName, ownerName, " +
        "ownerEmail, stripeId, createdAt " +
        "FROM Account",
    );
    return cursor.next().value as Account.Val | undefined;
  } catch {
    return undefined;
  }
}
```

No Ref parameter — the entity table holds one row per Domain. The `try/catch` lets a fresh Domain with no tables yet return undefined rather than throwing, so the lifecycle gate treats it as "not constructed yet."

### Select (multi-row table)

```typescript
function selectSession(sql: SqlStorage, ref: Session.Ref): Session.Val | undefined {
  const cursor = sql.exec(
    "SELECT sessionId, accountId, provider, expiresAt, createdAt " +
      "FROM Session " +
      "WHERE sessionId = ?",
    ref.sessionId,
  );
  return cursor.next().value as Session.Val | undefined;
}
```

### Insert

```typescript
function insertSession(
  sql: SqlStorage,
  params: Session.Def & Partial<Session.Val>,
): Session.Val {
  const now = Date.now();
  const cursor = sql.exec(
    "INSERT INTO Session (sessionId, accountId, provider, expiresAt, createdAt) " +
      "VALUES (?, ?, ?, ?, ?) " +
      "RETURNING sessionId, accountId, provider, expiresAt, createdAt",
    params.sessionId,
    params.accountId,
    params.provider,
    params.expiresAt ?? null,
    params.createdAt ?? now,
  );
  return cursor.next().value as unknown as Session.Val;
}
```

`Def & Partial<Val>` lets callers override lifecycle fields for migration, replication, or tests while defaulting them for normal use. State functions are faithful to caller input — if the caller provides `createdAt`, use it; provide defaults for ergonomics, never override.

### Dynamic update

Check each field for `undefined`, accumulate columns and values, compose the SET clause:

```typescript
function updateAccount(
  sql: SqlStorage,
  account: Account.Ref & Partial<Account.Val>,
): Account.Val {
  const columns: string[] = [];
  const values: unknown[] = [];
  if (account.accountHandle !== undefined) {
    columns.push("accountHandle = ?");
    values.push(account.accountHandle);
  }
  if (account.ownerEmail !== undefined) {
    columns.push("ownerEmail = ?");
    values.push(account.ownerEmail);
  }
  if (columns.length === 0) {
    return selectAccount(sql)!;
  }
  const cursor = sql.exec(
    "UPDATE Account SET " + columns.join(", ") +
      " WHERE accountId = ? " +
      "RETURNING accountId, accountHandle, ownerEmail, createdAt, updatedAt",
    ...values,
    account.accountId,
  );
  return cursor.next().value as unknown as Account.Val;
}
```

Never build SQL from `Object.entries()` — TypeScript's structural typing doesn't preclude extra properties, and iterating entries risks injecting unexpected column names into queries.

COALESCE upserts fail for NOT NULL columns — SQLite validates the INSERT row before the conflict clause runs, so passing NULL for a NOT NULL column fails before COALESCE can fire. The dynamic-columns pattern avoids this entirely.

### Delete

```typescript
function deleteSession(sql: SqlStorage, ref: Session.Ref): Session.Val | undefined {
  const cursor = sql.exec(
    "DELETE FROM Session WHERE sessionId = ? " +
      "RETURNING sessionId, accountId, provider, expiresAt, createdAt",
    ref.sessionId,
  );
  return cursor.next().value as Session.Val | undefined;
}
```

## Row conversion

When Val and SQL diverge — booleans stored as integers, maps as binary blobs, objects as JSON:

```typescript
const row = cursor.next().value as Session.Row | undefined;
return row !== undefined ? Session.fromRow(row) : undefined;
```

When Val and SQL match, no Row type is needed — the cursor value is already the right shape.

## Fully qualified primary keys

Entity tables use fully qualified primary keys — include the full context (accountId, resourceId, etc.) even though the DO implies it. A Permission's primary key is `(accountId, resourceId, operation, subjectId)`, not just `(resourceId, operation, subjectId)`. This mirrors the Ref types, means SQL queries use the same fields as TypeScript code, and makes rows interpretable during debugging without knowing which DO you're in.
