---
name: backend-service
description: "When writing service-scope code that runs in the WorkerEntrypoint rather than inside a specific Durable Object — the worker's top-level fetch/queue/scheduled handlers and any routes that don't address a particular Domain. Use when creating or modifying src/service.ts, adding a new service-level route (OAuth callbacks, health probes, cross-Domain lookups, admin endpoints), wiring up a Cloudflare Workers Queue consumer, or adding a scheduled handler. For routes that live inside a Domain's fetch handler, use backend-routing instead."
---

# Writing Service-Scope Code

Service-scope code runs in the WorkerEntrypoint — the worker's top-level handlers for requests that don't enter a specific Domain. Cross-Domain lookups against global D1, OAuth callbacks before account identity is known, health probes, Workers Queue dispatch — these have no Domain to enter and no Context to read.

`src/service.ts` defines the WorkerEntrypoint class. Contributing aspects extend it through `*-service.ts` files.

## The class

```typescript
export class AccountService extends WorkerEntrypoint<Env> {
  override async fetch(request: Request): Promise<Response> { ... }
  override async queue(batch: MessageBatch<unknown>): Promise<void> { ... }
}
```

Exported from `src/worker.ts` as the default export. Cloudflare instantiates one per request.

## The fetch handler

Service-scope routing uses the same `nextPathSegment` / `HttpError` shape as Domain-scope routing but without a Context — routes that need DO state dispatch into the Domain through its namespace binding:

```typescript
override async fetch(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const routing: Routing = { env: this.env, url, path: url.pathname, request };
  try {
    return await routeService(routing);
  } catch (error) {
    if (!(error instanceof HttpError) || error.status === 500) {
      console.error(error);
    }
    return toHttpErrorResponse(error);
  } finally {
    if (!request.bodyUsed) {
      await request.body?.pipeTo(new WritableStream());
    }
  }
}
```

No alarm scheduling — that's a Domain concern. Body drain stays.

```typescript
async function routeService(routing: Routing): Promise<Response> {
  const [segment, path] = nextPathSegment(routing.path);
  switch (segment) {
    case "healthz":
      return new Response("ok", { headers: { "Cache-Control": "no-store" } });
    case "accounts":
      return await routeAccountsService({ ...routing, path });
    default:
      throw new HttpError({ status: 404, message: "Not found" });
  }
}
```

## The queue handler

Workers Queue messages arrive as batches. The `queue` handler dispatches by `batch.queue` to each aspect's per-batch handler:

```typescript
override async queue(batch: MessageBatch<unknown>): Promise<void> {
  switch (batch.queue) {
    case "myapp-work":
      await WorkQueueHandler.processBatch(this.env, batch as MessageBatch<WorkMessage>);
      break;
    default:
      console.warn("Unknown queue:", batch.queue);
  }
}
```

Each aspect owns its queue's handler in `*-queue.ts`. See `backend-queue`.

## Service tokens

Service-scope code sometimes acts autonomously — bootstrapping, system cleanup, scheduled work. The convention is a service token bound as a secret, used as the bearer when no user identity applies:

```typescript
await Account.create({ ...this.env, token: this.env.SERVICE_TOKEN }, params);
```

Use the user's token when work is on behalf of a user. Use the service token only for truly autonomous work.
