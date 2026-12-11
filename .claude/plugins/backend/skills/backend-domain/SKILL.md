---
name: backend-domain
description: "When creating a new Domain — a Durable Object composed from aspects. Use when setting up a new worker package with a Durable Object class, including the fetch handler, alarm handler, routing dispatch, queue drain loop, lifecycle management, and worker entrypoint. This is for building the whole Domain from scratch, not for adding aspects to an existing one (use backend-aspect for that)."
---

# Creating a New Domain

A Domain is a Durable Object that decomposes into aspects — each concern in its own directory, sharing the DO's state without coupling to each other. The composing aspect defines the DO class, owns the fetch and alarm handlers, the top-level dispatch tree, and `init<Domain>Context`. Contributing aspects layer routes, operations, migrations, and queue messages alongside.

This skill covers the composing aspect's files. For adding contributing aspects to an existing Domain, see `backend-aspect`.

## The Durable Object class

The DO class lives in `<domain>-domain.ts`:

```typescript
export class AccountDomain extends DurableObject<Env> {
  declare ctx: DurableObjectState<{}>;
  declare env: Env;

  context: Account.Context | undefined;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.context = undefined;
  }

  override async fetch(request: Request): Promise<Response> { ... }
  override async alarm(): Promise<void> { ... }
}
```

The `context` field caches the loaded entity state. It starts undefined and is populated on first successful init.

## The fetch handler

The fetch handler builds Routing, dispatches, catches errors, drains the body, and schedules the alarm. Every step matters:

```typescript
override async fetch(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const routing: Routing = { env: this.env, url, path: url.pathname, request };
  try {
    let response: Response;
    try {
      response = await routeAccountDomain(this, routing);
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
```

The inner `finally` drains unconsumed request bodies — they hold resources whether the route succeeded or threw. The outer `finally` ensures the alarm is in the right state after every fetch: ready messages arm it for now, only scheduled messages arm it for the next time, empty queue deletes it so the DO hibernates.

## The alarm handler

The alarm drains the queue one message at a time — the serialization point that prevents concurrent mutation:

```typescript
override async alarm(): Promise<void> {
  const context = initAccountDomain(this);
  if (context === undefined) {
    return;
  }
  try {
    while (true) {
      const message = QueueSql.claim<AccountActor.Message>(context.sql, Date.now());
      if (message === undefined) {
        break;
      }
      context.activeStream = new AbortController();
      try {
        await AccountActor.receive({ context }, message.payload);
        QueueSql.ack(context.sql, { messageId: message.messageId });
      } finally {
        context.activeStream = undefined;
      }
    }
  } finally {
    await QueueOps.scheduleNextAlarm(context, Date.now());
  }
}
```

## Lifecycle

### Construction is explicit

Any name reaches a fresh Durable Object. Auto-initialization on first access would let outsiders allocate persistent state by guessing names, with no way to bound the cost. Construction is an explicit, authorized POST `/`. The handler applies migrations, provisions external resources, and inserts the entity row. POST on an already-constructed Domain is 409.

### Existence gates everything else

`init<Domain>Domain` returns Context if the entity row exists, undefined if not. Every route except POST `/` gates on this — undefined means 404.

### External resources go first

On construction, provision external resources before the SQL insert. If the external call fails, there's no row pointing at a nonexistent resource. On deletion, reverse the order — delete external resources before clearing DO storage. If the external delete fails, the row still names the resource and can retry. The reverse order would orphan paid resources nobody can find.

Deletion sequence: external resources (Vectorize indices, D1 databases, Stripe subscriptions), then lookup rows in shared databases, then `storage.deleteAll()` and `storage.deleteAlarm()`, then clear the cached context.

## Migrations

`init<Domain>Context` runs migrations on every wake. Both paths reach it: the wake path (inbound request hits an existing Domain) and the construction path (the lifecycle function calls it before the entity insert). Each aspect's `*-sql.ts` is imported under a namespace and its migrations are spread into a single `applyAspectMigrations` call:

```typescript
function initAccountContext(
  domain: AccountDomain,
  entity: Account.Val,
): Account.Context {
  applyAspectMigrations(domain.ctx.storage.sql, [
    ...SessionSql.migrations,
    ...CredentialSql.migrations,
    ...QueueSql.migrations,
    ...AccountSql.migrations,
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
```

`applyAspectMigrations` is idempotent — it reads the tracking table and only executes migrations whose `(aspect, version)` hasn't been recorded. Adding a new aspect's migrations is two lines: the namespace import and the spread.

## Worker entrypoint files

**`src/cloudflare.ts`** — hand-maintained Env interface. Named and explicitly imported so the type doesn't collide across workers. Binding names follow the convention: PascalCase for DO/Service/Queue, lowercase for D1/KV, SCREAMING_SNAKE for secrets.

**`src/worker.ts`** — exports the DO classes and WorkerEntrypoint for Cloudflare to instantiate:

```typescript
export { AccountDomain } from "./account/account-domain.ts";
export { AccountService, AccountService as default } from "./service.ts";
```

**`src/index.ts`** — library entrypoint for other workers importing this package:

```typescript
export * as Account from "./account/index.ts";
export * as Session from "./session/index.ts";
```

`package.json` sets `main` and `types` to `src/index.ts`. `wrangler.jsonc` sets `main` to `src/worker.ts`. Two consumers, two entrypoints.
