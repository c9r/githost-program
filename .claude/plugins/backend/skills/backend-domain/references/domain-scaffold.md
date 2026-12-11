# Domain Scaffold

The composing aspect's unique files. Replace `<Domain>` and `<domain>` throughout.

## `<domain>-domain.ts` — Durable Object Class

```typescript
import { DurableObject } from "cloudflare:workers";
import {
  HttpError,
  applyAspectMigrations,
  toHttpErrorResponse,
  nextPathSegment,
} from "@mypackage/util";

import type { Env } from "../cloudflare.ts";
import type { Routing } from "../routing.ts";
import * as QueueOps from "../queue/queue-ops.ts";
import * as QueueSql from "../queue/queue-sql.ts";

import type * as <Domain> from "./<domain>.ts";
import * as <Domain>Actor from "./<domain>-actor.ts";
import * as <Domain>Ops from "./<domain>-ops.ts";
import * as <Domain>Sql from "./<domain>-sql.ts";
// Add each contributing aspect's *-sql.ts here so its migrations get applied:
// import * as SessionSql from "../session/session-sql.ts";

export class <Domain>Domain extends DurableObject<Env> {
  declare ctx: DurableObjectState<{}>;
  declare env: Env;

  context: <Domain>.Context | undefined;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.context = undefined;
  }

  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const routing: Routing = {
      env: this.env,
      url,
      path: url.pathname,
      request,
    };
    try {
      let response: Response;
      try {
        response = await route<Domain>Domain(this, routing);
      } catch (error) {
        if (!(error instanceof HttpError) || error.status === 500) {
          console.error(error);
        }
        response = toHttpErrorResponse(error);
      } finally {
        if (!request.bodyUsed) {
          await request.body?.pipeTo(new WritableStream());
        }
      }
      return response;
    } finally {
      if (this.context !== undefined) {
        await QueueOps.scheduleNextAlarm(this.context, Date.now());
      }
    }
  }

  override async alarm(): Promise<void> {
    const context = init<Domain>Domain(this);
    if (context === undefined) {
      return;
    }
    try {
      while (true) {
        const message = QueueSql.claim<<Domain>Actor.Message>(
          context.sql,
          Date.now(),
        );
        if (message === undefined) {
          break;
        }
        context.activeStream = new AbortController();
        try {
          await <Domain>Actor.receive({ context }, message.payload);
          QueueSql.ack(context.sql, { messageId: message.messageId });
        } finally {
          context.activeStream = undefined;
        }
      }
    } finally {
      await QueueOps.scheduleNextAlarm(context, Date.now());
    }
  }
}

function init<Domain>Context(
  domain: <Domain>Domain,
  entity: <Domain>.Val,
): <Domain>.Context {
  applyAspectMigrations(domain.ctx.storage.sql, [
    // ...SessionSql.migrations,
    ...QueueSql.migrations,
    ...<Domain>Sql.migrations,
  ]);
  domain.context = {
    env: domain.env,
    state: domain.ctx,
    storage: domain.ctx.storage,
    sql: domain.ctx.storage.sql,
    entity,
    activeStream: undefined,
  };
  return domain.context;
}

function init<Domain>Domain(domain: <Domain>Domain): <Domain>.Context | undefined {
  if (domain.context !== undefined) {
    return domain.context;
  }
  const entity = <Domain>Sql.select(domain.ctx.storage.sql);
  if (entity === undefined) {
    return undefined;
  }
  return init<Domain>Context(domain, entity);
}

async function route<Domain>Domain(
  domain: <Domain>Domain,
  routing: Routing,
): Promise<Response> {
  const context = init<Domain>Domain(domain);

  if (routing.path === "/") {
    switch (routing.request.method) {
      case "POST":
        if (context !== undefined) {
          throw new HttpError({ status: 409, message: "Already exists" });
        }
        return await post<Domain>(domain, routing);
      case "DELETE":
        if (context === undefined) {
          throw new HttpError({ status: 404, message: "Not found" });
        }
        return await delete<Domain>(domain);
      default:
        throw new HttpError({ status: 405, message: "Method not allowed" });
    }
  }

  if (context === undefined) {
    throw new HttpError({ status: 404, message: "Not found" });
  }

  const [segment, path] = nextPathSegment(routing.path);
  switch (segment) {
    // Add contributing aspect routes here:
    // case "sessions":
    //   return await routeSessions(context, { ...routing, path });
    default:
      throw new HttpError({ status: 404, message: "Not found" });
  }
}

async function post<Domain>(
  domain: <Domain>Domain,
  routing: Routing,
): Promise<Response> {
  const body = await routing.request.json<<Domain>.Def>();
  // create<Domain> internally calls initContext (which applies migrations)
  // before inserting, so the cached context is already in place when this
  // returns.
  const entity = await <Domain>Ops.create<Domain>(domain, body);
  return new Response(JSON.stringify(entity), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
}

async function delete<Domain>(domain: <Domain>Domain): Promise<Response> {
  await <Domain>Ops.delete<Domain>(domain);
  return new Response(null, { status: 204 });
}

export { init<Domain>Context as initContext, init<Domain>Domain as init };
```

## `<domain>-ops.ts` — Lifecycle

The ops layer doesn't touch migrations — those are applied as a side effect of `init<Domain>Context` (see the DO class above). The create path provisions external resources, builds the entity, calls `init<Domain>Context` (which applies migrations and caches the context), then inserts the entity row into DO SQL.

```typescript
import type { Env } from "../cloudflare.ts";

import { initContext } from "./<domain>-domain.ts";
import type * as <Domain> from "./<domain>.ts";
import * as <Domain>Sql from "./<domain>-sql.ts";
// import * as <External>Vec from "../<external>/<external>-vec.ts";  // if applicable

export async function create<Domain>(
  domain: <Domain>Domain,
  params: <Domain>.Def & Partial<<Domain>.Val>,
): Promise<<Domain>.Val> {
  // 1. External resources first — a failure here leaves no SQL row to clean up.
  // await <External>Vec.createIndex(...);

  // 2. Build the entity in memory.
  const now = Date.now();
  const entity: <Domain>.Val = {
    ...params,
    createdAt: params.createdAt ?? now,
    updatedAt: params.updatedAt ?? now,
  };

  // 3. Init context — applies migrations as a side effect, caches the context.
  //    After this returns, the DO SQL tables exist.
  const context = initContext(domain, entity);

  // 4. Insert into DO SQL.
  const inserted = <Domain>Sql.insert(context.sql, entity);
  context.entity = inserted;
  return inserted;
}

export async function delete<Domain>(
  domain: <Domain>Domain,
): Promise<void> {
  const context = domain.context;
  if (context !== undefined) {
    // 1. Delete external resources FIRST (so partial failure doesn't orphan them).
    // await <External>Vec.deleteIndex(...);
    // 2. Drop DO SQL state.
    <Domain>Sql.delete(context.sql);
  }

  // 3. Clear all DO storage and the alarm.
  await domain.ctx.storage.deleteAll();
  await domain.ctx.storage.deleteAlarm();
  // 4. Clear the cached context (the caller may also do this).
  domain.context = undefined;
}
```

The DO class's POST handler calls `<Domain>Ops.create<Domain>(domain, body)`. It does NOT separately call `initContext` afterward — `create<Domain>` already did, as part of getting the tables in place.

## `cloudflare.ts` — Env Type

```typescript
export interface Env {
  readonly <Domain>Domain: DurableObjectNamespace;
  readonly CLOUDFLARE_ACCOUNT_ID: string;
  readonly CLOUDFLARE_API_TOKEN: string;
  readonly MODE?: string | undefined;
}
```

## `worker.ts` — Worker Entrypoint

```typescript
export { <Domain>Domain } from "./<domain>/<domain>-domain.ts";
export { <Domain>Service, <Domain>Service as default } from "./service.ts";
```

## `routing.ts` — Routing Interface

```typescript
import type { Env } from "./cloudflare.ts";

export interface Routing {
  readonly env: Env;
  readonly url: URL;
  readonly path: string;
  readonly request: Request;
}
```
