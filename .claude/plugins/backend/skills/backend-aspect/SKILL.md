---
name: backend-aspect
description: "When scaffolding a new aspect (concern) for an existing Durable Object Domain. Use when adding a new concern like sessions, credentials, triggers, or any new entity to an existing Domain. Also use when deciding how to decompose a Domain into aspects, or when adding files to an existing aspect."
---

# Scaffolding a New Aspect

An aspect is one concern of a Durable Object, separated into its own directory under `src/`. The directory holds the files for that concern — types, storage, ops, routes, clients, queue messages — and the Domain is composed from these aspects sharing one DO's state. The aspect named for the Domain defines the DO class and lifecycle; the rest layer everything else in alongside.

This separation exists because a monolithic Durable Object class that handles identity, sessions, credentials, and queue processing tangles code that has no reason to know about each other. Adding a concern means editing a file that already does too much. Aspects keep concerns separate while sharing the DO's state without coupling.

For the composing aspect's specific responsibilities (DO class, fetch/alarm, lifecycle, dispatch tree), see `backend-domain`.

## Files in a contributing aspect

Most aspects have only a few of these. Start with the type file; add layer files as the concern grows the responsibility they cover.

- `<aspect>.ts` — types: Ref/Def/Val if the aspect owns an entity, plus context types, queue message shapes, client param shapes. See `backend-types`.
- `<aspect>-sql.ts` — DO SQL operations and migrations. Present when the aspect owns DO-SQL tables. See `backend-sql`.
- `<aspect>-d1.ts` — D1 operations. Present when the aspect's tables live in per-Domain D1. See `backend-d1`.
- `<aspect>-kv.ts` — KV operations. Present when the aspect's data is blobs keyed by paths. See `backend-kv`.
- `<aspect>-vec.ts` — Vectorize operations. Present when the aspect maintains semantic embeddings. See `backend-vectorize`.
- `<aspect>-ops.ts` — business logic that orchestrates beyond a single storage call. See `backend-ops`.
- `<aspect>-domain.ts` — domain-scope dispatch and endpoint handlers. Present when the aspect's routing outgrows the composing aspect's file. See `backend-routing`.
- `<aspect>-service.ts` — service-scope handlers (no Domain entered). See `backend-service`.
- `<aspect>-actor.ts` — queue message types and receiver. Present when the aspect has work that flows through the actor queue. See `backend-actor`.
- `<aspect>-queue.ts` — per-batch handler for a Workers Queue. Present when the aspect has cross-Domain async work. See `backend-queue`.
- `<aspect>-client.ts` — typed HTTP wrappers for external callers. See `backend-client`.
- `<aspect>.test.ts` — unit tests, co-located. See `backend-unit-test`.
- `index.ts` — curated namespace exporting types and client functions for external consumers.

## How aspects compose

### Migrations

Each aspect's `*-sql.ts` exports a `migrations` array. The composing aspect's create path spreads them into a single `applyAspectMigrations` call. Adding a new aspect's migrations is two lines: the namespace import and the spread. `applyAspectMigrations` tracks per-aspect schema versions independently — aspects evolve without coordinating version numbers.

### Routes

The composing aspect's `*-domain.ts` switches on URL segments and routes into each aspect. A new contributing aspect with a handful of endpoints starts with its handlers inside the composing aspect's file; when that file gets crowded, the aspect grows its own `*-domain.ts` and the composing aspect forwards into it. See `backend-routing`.

### Actor messages

Contributing aspects with async work export a `Message` type and a `receive` function from `*-actor.ts`. The composing aspect's `*-actor.ts` unions every aspect's Message and dispatches by prefix. See `backend-actor`.

### State

The Domain owns the storage and SQL handles. Every aspect reads and writes through the same `context.sql`, `context.storage`, and `context.env`. The composing aspect's `entity` field on Context is the only mutable field — aspects reassign it after writes that change the entity row.

## Cross-aspect imports

Internal code imports the layer file directly:

```typescript
import * as SessionOps from "../session/session-ops.ts";
import * as SessionSql from "../session/session-sql.ts";
```

`index.ts` exists for consumers outside the package. Routing internal imports through it forces transitive module loading and inflates the build-time invalidation graph.

## Adding a new contributing aspect

A typical sequence — skip steps that don't apply:

1. Create `<aspect>/<aspect>.ts` with the types.
2. Add a storage layer file with migrations and CRUD as needed.
3. Add `<aspect>-ops.ts` for business logic that orchestrates beyond a single storage call.
4. Wire migrations into the composing aspect's create path: add the namespace import and spread.
5. Add route handlers — initially in the composing aspect's `*-domain.ts`, break out when the volume warrants.
6. If the aspect has actor-queue work: add `<aspect>-actor.ts`, union its Message and wire its receiver into the composing aspect's dispatch.
7. If external callers need this aspect: add `<aspect>-client.ts` and `index.ts`.
