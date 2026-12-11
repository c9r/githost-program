# Aspect Scaffold

A contributing aspect's complete file set. Replace `<Aspect>` and `<aspect>` throughout.

## `<aspect>.ts` — Types

```typescript
import type { Env } from "../cloudflare.ts";

// Ref: address — fully qualified, every PK column present
interface <Aspect>Ref {
  readonly <aspect>Id: string;
}

// Def: definition — fields that define this entity (persistence layer fills lifecycle metadata)
interface <Aspect>Def extends <Aspect>Ref {
  readonly name: string;
  // ... defining fields
}

// Val: complete value — what reads return
interface <Aspect>Val extends <Aspect>Def {
  readonly createdAt: number;
  readonly updatedAt: number;
}

// Row: only when SQL representation diverges from Val
// interface <Aspect>Row { ... }
// function from<Aspect>Row(row: <Aspect>Row): <Aspect>Val { ... }

export type {
  <Aspect>Ref as Ref,
  <Aspect>Def as Def,
  <Aspect>Val as Val,
};
```

For autoincrement IDs, Def does NOT extend Ref:
```typescript
interface <Aspect>Ref {
  readonly <aspect>Id: number;
}

interface <Aspect>Def {
  // no <aspectId>
  readonly name: string;
}

interface <Aspect>Val extends <Aspect>Ref, <Aspect>Def {
  readonly createdAt: number;
}
```

## `<aspect>-sql.ts` — Storage

```typescript
import type { Migration } from "@mypackage/util";

import migration0001 from "../../migrations/<aspect>/0001-initial.sql";
import * as <Aspect> from "./<aspect>.ts";

const <aspect>Migrations: readonly Migration[] = [
  { aspect: "<aspect>", version: 1, name: "initial", sql: migration0001 },
];

function select<Aspect>(sql: SqlStorage, ref: <Aspect>.Ref): <Aspect>.Val | undefined {
  const cursor = sql.exec(
    "SELECT <aspect>Id, name, createdAt, updatedAt " +
      "FROM <Aspect> " +
      "WHERE <aspect>Id = ?",
    ref.<aspect>Id,
  );
  return cursor.next().value as <Aspect>.Val | undefined;
}

function insert<Aspect>(
  sql: SqlStorage,
  params: <Aspect>.Def & Partial<<Aspect>.Val>,
): <Aspect>.Val {
  const now = Date.now();
  const cursor = sql.exec(
    "INSERT INTO <Aspect> (<aspect>Id, name, createdAt, updatedAt) " +
      "VALUES (?, ?, ?, ?) " +
      "RETURNING <aspect>Id, name, createdAt, updatedAt",
    params.<aspect>Id,
    params.name,
    params.createdAt ?? now,
    params.updatedAt ?? now,
  );
  return cursor.next().value as unknown as <Aspect>.Val;
}

function update<Aspect>(
  sql: SqlStorage,
  update: <Aspect>.Ref & Partial<<Aspect>.Val>,
): <Aspect>.Val {
  const columns: string[] = [];
  const values: unknown[] = [];
  if (update.name !== undefined) {
    columns.push("name = ?");
    values.push(update.name);
  }
  columns.push("updatedAt = ?");
  values.push(Date.now());
  const cursor = sql.exec(
    "UPDATE <Aspect> SET " + columns.join(", ") +
      " WHERE <aspect>Id = ? " +
      "RETURNING <aspect>Id, name, createdAt, updatedAt",
    ...values,
    update.<aspect>Id,
  );
  return cursor.next().value as unknown as <Aspect>.Val;
}

function delete<Aspect>(sql: SqlStorage, ref: <Aspect>.Ref): <Aspect>.Val | undefined {
  const cursor = sql.exec(
    "DELETE FROM <Aspect> WHERE <aspect>Id = ? " +
      "RETURNING <aspect>Id, name, createdAt, updatedAt",
    ref.<aspect>Id,
  );
  return cursor.next().value as <Aspect>.Val | undefined;
}

export {
  <aspect>Migrations as migrations,
  select<Aspect> as select,
  insert<Aspect> as insert,
  update<Aspect> as update,
  delete<Aspect> as delete,
};
```

## `<aspect>-ops.ts` — Business Logic

```typescript
import type * as Domain from "../<domain>/<domain>.ts";
import * as <Aspect>Sql from "./<aspect>-sql.ts";

function create<Aspect>(
  access: Domain.ContextAccess,
  params: <Aspect>.Def & Partial<<Aspect>.Val>,
): <Aspect>.Val {
  const { context } = access;
  return <Aspect>Sql.insert(context.sql, params);
}

export { create<Aspect> as create };
```

## `<aspect>-actor.ts` — Queue Messages

```typescript
import type * as Domain from "../<domain>/<domain>.ts";
import * as <Aspect>Ops from "./<aspect>-ops.ts";

type <Aspect>Message = <Aspect>CreateMessage;

interface <Aspect>CreateMessage {
  readonly type: "<aspect>/create";
  readonly <aspect>Id: string;
  readonly name: string;
}

async function receive<Aspect>Message(
  access: Domain.ContextAccess,
  message: <Aspect>Message,
): Promise<void> {
  switch (message.type) {
    case "<aspect>/create": {
      await <Aspect>Ops.create(access, {
        <aspect>Id: message.<aspect>Id,
        name: message.name,
      });
      break;
    }
  }
}

export type {
  <Aspect>Message as Message,
  <Aspect>CreateMessage as CreateMessage,
};
export { receive<Aspect>Message as receive };
```

## `index.ts` — Curated Namespace (external consumers only)

```typescript
export type { Ref, Def, Val } from "./<aspect>.ts";
```

Add client exports only if the aspect has a client file.

## `migrations/<aspect>/0001-initial.sql`

```sql
CREATE TABLE <Aspect> (
  <aspect>Id TEXT PRIMARY KEY NOT NULL,
  name       TEXT NOT NULL,
  createdAt  INTEGER NOT NULL,
  updatedAt  INTEGER NOT NULL
) STRICT;
```
