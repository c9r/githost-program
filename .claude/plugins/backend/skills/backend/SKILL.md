---
name: backend
description: "When writing or modifying backend TypeScript in a Cloudflare Workers codebase that uses aspect-based Durable Object decomposition. Activate whenever writing TypeScript files with suffixes like -sql.ts, -ops.ts, -domain.ts, -client.ts, -actor.ts, or -vec.ts, or when working with Durable Objects, DO SQL, D1, KV, or Vectorize. Also activate when the codebase uses capitalized namespace imports or the Ref/Def/Val entity type pattern."
---

# Backend Conventions

Cloudflare's documentation and examples orient around monolithic Durable Object classes with RPC methods and the actor pattern. That works when a Durable Object has one concern. When it has several — identity, sessions, credentials, queue processing — the monolithic class tangles code that has no reason to know about each other, and adding a concern means editing a file that already does too much.

This project decomposes Durable Objects into layered, composable units called *aspects*. Each concern lives in its own directory with its own types, storage, routes, and operations. The concerns share a Durable Object's state without coupling to each other. The aspect sharing the Domain's name is the *composing* aspect — it defines the DO class. The rest are *contributing* aspects.

This umbrella skill covers the conventions that cut across every aspect. Sibling skills handle specifics:

- `backend-types` — Ref/Def/Val, Context, access shapes
- `backend-sql`, `backend-d1`, `backend-kv`, `backend-vectorize`, `backend-fts` — storage tiers
- `backend-ops` — business logic, `backend-routing` — in-Domain dispatch, `backend-service` — WorkerEntrypoint
- `backend-client` — typed HTTP wrappers, `backend-actor` — in-Domain serialization queue, `backend-queue` — Workers Queue
- `backend-domain` — composing a new Domain from scratch, `backend-aspect` — adding a contributing aspect
- `backend-unit-test`, `backend-integration-test`, `backend-review`

## Storage tiers

Data lives in the tier that matches its access pattern. The question is always: where is the data owned, who reads it, how often, and what consistency does it need?

**DO SQL** is the default. Synchronous, transactional, sub-millisecond. The Domain's entity row, tables that change with the Domain, the actor queue. Primary keys mirror the Ref, so a Ref passes directly to SQL. Use DO SQL unless a specific reason pushes you elsewhere.

**Global D1** is a shared database bound to the worker. Service-level routes read it to find a Domain by handle or identifier without dispatching into a specific instance. Writes go DO-first, mirrored to D1 after the Domain's own state is committed.

**Per-Domain D1** gives each Domain instance its own D1 database, provisioned through the Cloudflare D1 REST API at construction. Sub-aspect tables with high read volume or large datasets live here rather than in DO SQL, where they would serialize through single-threaded execution. The DO stays the sole writer; D1 handles the read load.

**KV** holds blobs without SQL semantics — get, put, delete, list. Avatars, encrypted payloads, cached aggregates, audit entries keyed by composite paths.

**Vectorize** holds embeddings for semantic search, per-entity. Each entity provisions its own index at construction; there is no shared index across entities.

For full-text keyword search over relational data, see `backend-fts`.

## Imports

Layer files import under capitalized namespace handles. The call site reads as a namespaced operation, and lowercase stays free for variables:

```typescript
import * as AccountSql from "./account-sql.ts";
import * as AccountOps from "./account-ops.ts";

const account = AccountSql.select(sql, ref);
await AccountOps.update(access, { ...account, name });
```

When multiple layers export functions with the same name — `select`, `create`, `update` — namespace imports disambiguate without pushing layer information into function names.

The bare aspect file uses the aspect name alone: `import * as Account from "./account.ts"`.

## Exports

An aspect's `index.ts` exports only what external consumers need — typically types and client functions. Internal code imports the layer file directly: `import * as LoginOps from "../login/login-ops.ts"`. Routing imports through `index.ts` pulls in every re-exported submodule and inflates the build-time invalidation graph.

## Environment

The `Env` type is a hand-maintained named interface in `src/cloudflare.ts`. It is not generated and not global. Other workers import the named type to type their binding — a global `Env` would conflict when one worker imports types from another.

Binding-name conventions:

- DO namespaces, Service bindings, Queue producers — PascalCase (`AccountDomain`, `AuthService`, `WorkQueue`).
- D1 databases and KV namespaces — lowercase, domain-named (`identity`, `logs`, `avatars`).
- Secrets and tunables — SCREAMING_SNAKE (`SERVER_KEY`, `CLOUDFLARE_API_TOKEN`).
- Optional bindings (dev-absent Queues, optional integrations) — typed as `T | undefined`.
