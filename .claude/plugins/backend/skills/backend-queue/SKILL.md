---
name: backend-queue
description: "When working with Cloudflare Workers Queue — the cross-Domain async messaging product, not the in-Domain actor queue. Use when adding a new Workers Queue binding, writing producer functions, writing per-batch consumer functions, routing batches by name from the WorkerEntrypoint, configuring retry/dead-letter behavior, or implementing an actor-queue fallback for dev environments where the Workers Queue binding is absent. For the in-Domain actor queue drained by the alarm handler, use backend-actor instead."
---

# Working with Cloudflare Workers Queue

Workers Queue dispatches async work that runs outside a Domain's single-threaded runtime — cross-worker fan-out, rate-limited external API calls, batched processing across many requesters. For work that must serialize against a specific Domain's other mutations, the actor queue (`backend-actor`) is the right mechanism. Reaching for Workers Queue when serialization is what you need produces races; reaching for the actor queue when the work is genuinely cross-Domain creates a bottleneck.

Message types live in `<aspect>.ts`; `<aspect>-queue.ts` holds the per-batch loop; the WorkerEntrypoint's `queue(batch)` in `src/service.ts` dispatches by `batch.queue`.

## Wiring

Producer and consumer bindings live in `wrangler.jsonc`. The producer binding appears on `env`. Declare it optional when the worker also runs in dev without the Queue binding:

```typescript
export interface Env {
  readonly WorkQueue?: Queue<WorkQueueMessage> | undefined;
}
```

## Message types live in `<aspect>.ts`

The message interface is an aspect data type — it belongs alongside Ref/Def/Val, not in the implementation file:

```typescript
export interface WorkQueueMessage {
  readonly type: "work/process";
  readonly workId: string;
  readonly payload: string;
}
```

## Producer

```typescript
export async function enqueueWork(
  access: Account.ContextAccess,
  message: WorkQueueMessage,
): Promise<void> {
  if (access.context.env.WorkQueue !== undefined) {
    await access.context.env.WorkQueue.send(message);
    return;
  }
  QueueSql.enqueue(access.context.sql, message, {
    priority: Queue.PRIORITY_BACKGROUND,
  });
}
```

The branch handles the dev fallback — when the Workers Queue binding is absent, the work routes through the actor queue instead. Both paths deliver to the same per-message ops function.

For sending many at once, use `sendBatch` instead of a `send` loop.

## Consumer

The per-batch handler lives in `*-queue.ts`. It iterates the batch, calls into ops per message, and acks or retries individually:

```typescript
export async function processBatch(
  env: Env,
  batch: MessageBatch<WorkQueueMessage>,
): Promise<void> {
  for (const message of batch.messages) {
    try {
      await processWork(env, message.body);
      message.ack();
    } catch (error) {
      console.error("processWork failed:", error);
      message.retry();
    }
  }
}
```

Per-message `ack()` and `retry()` are the right granularity — throwing from the handler retries the entire batch, wasting work on messages that already succeeded. The actual work belongs in the ops layer; the queue file owns only the batch loop.

## WorkerEntrypoint dispatch

```typescript
override async queue(batch: MessageBatch<unknown>): Promise<void> {
  switch (batch.queue) {
    case "myapp-work":
      await WorkQueueHandler.processBatch(
        this.env,
        batch as MessageBatch<WorkQueueMessage>,
      );
      return;
    default:
      console.warn("Unknown queue:", batch.queue);
  }
}
```

The cast narrows from `MessageBatch<unknown>` to the aspect's message type.

## Naming

Queue identifiers in `wrangler.jsonc` are project-prefixed and kebab-case (`myapp-work`). The binding name on `env` is PascalCase (`WorkQueue`).
