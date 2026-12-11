---
name: backend-actor
description: "When writing actor queue message types and handlers in *-actor.ts files — the in-Domain serialization queue drained by the alarm handler. Use when adding async work that flows through the Durable Object's actor queue, defining queue message types, writing message receivers, integrating a new aspect's messages into the composing aspect's dispatch, or working with queue priorities and alarm scheduling. For Cloudflare Workers Queue (cross-Domain fan-out, rate-limited external calls), use backend-queue instead."
---

# The Actor Queue

The Durable Object runtime processes one fetch at a time, but that doesn't prevent concurrent mutation. Streams, alarms, callbacks, and `waitUntil` promises continue after the response goes out. State mutated across an `await` in those tails races with the next fetch. Any work that must not race with other work needs a serialization mechanism beyond what the runtime provides.

The convention is a Queue table in DO SQL with priority, scheduling, and attempt tracking. Producers enqueue from anywhere; the alarm handler is the sole consumer. Alarm handlers are not re-entrant, so the alarm is a single-threaded drain — two messages cannot interleave, and an in-flight operation cannot race with an enqueued one.

## Message discriminator

Message types use `<aspect>/<action>` as their discriminator. The prefix lets a multi-aspect Domain dispatch by extracting the prefix from `message.type` — each aspect owns its prefix, so there's no collision across aspects:

```typescript
type SessionMessage = SessionCreateMessage | SessionExpireMessage;

interface SessionCreateMessage {
  readonly type: "session/create";
  readonly accountId: string;
  readonly provider: string;
}

interface SessionExpireMessage {
  readonly type: "session/expire";
  readonly sessionId: string;
}
```

## Contributing aspect pattern

A contributing aspect's `*-actor.ts` defines its message interfaces, unions them, and exports a receive function:

```typescript
import type * as Account from "../account/account.ts";
import * as SessionOps from "./session-ops.ts";

type SessionMessage = SessionCreateMessage;

interface SessionCreateMessage {
  readonly type: "session/create";
  readonly accountId: string;
  readonly provider: string;
}

async function receiveSessionMessage(
  access: Account.ContextAccess,
  message: SessionMessage,
): Promise<void> {
  switch (message.type) {
    case "session/create": {
      await SessionOps.create(access, {
        accountId: message.accountId,
        provider: message.provider,
      });
      break;
    }
  }
}

export type {
  SessionMessage as Message,
  SessionCreateMessage as CreateMessage,
};
export { receiveSessionMessage as receive };
```

The receiver takes the composing aspect's ContextAccess because it runs inside the Domain's execution context.

## Composing aspect pattern

The composing aspect's `*-actor.ts` unions every contributing aspect's Message type and dispatches by prefix:

```typescript
import * as CredentialActor from "../credential/credential-actor.ts";
import * as SessionActor from "../session/session-actor.ts";

import type * as Account from "./account.ts";

type AccountMessage =
  | SessionActor.Message
  | CredentialActor.Message;

async function receiveAccountMessage(
  access: Account.ContextAccess,
  message: AccountMessage,
): Promise<void> {
  const slashIndex = message.type.indexOf("/");
  const aspect =
    slashIndex !== -1 ? message.type.slice(0, slashIndex) : undefined;
  switch (aspect) {
    case "session":
      await SessionActor.receive(access, message as SessionActor.Message);
      return;
    case "credential":
      await CredentialActor.receive(access, message as CredentialActor.Message);
      return;
    default:
      throw new Error("Unknown actor-queue prefix: " + message.type);
  }
}

export type { AccountMessage as Message };
export { receiveAccountMessage as receive };
```

The default case throws rather than silently acking — the type union is exhaustive at compile time but the JSON payload isn't.

## Enqueue and scheduling

Enqueue is synchronous — it inserts a row into the Queue table and returns:

```typescript
QueueSql.enqueue(context.sql, payload, {
  priority: Queue.PRIORITY_FOREGROUND,
});
```

Scheduling happens at the tail of every fetch and alarm handler, not at enqueue time. `setAlarm` requires `await`, and propagating async through every enqueue call site isn't worth it. The fetch handler's outer `finally` block inspects the queue and arms the alarm appropriately — ready messages mean fire now, only scheduled messages mean fire at next scheduled time, empty queue means delete the alarm and let the DO hibernate.

If a Domain accepts WebSocket connections, the WebSocket message handler arms the alarm inline (`void this.ctx.storage.setAlarm(Date.now())`) because it has no `finally` block.

## Priority

Domains that need to order queued work define priority constants. The integer column is ordered ASC, so lower numbers are higher priority:

```typescript
const PRIORITY_FOREGROUND = 0;
const PRIORITY_BACKGROUND = 1;
```

The claim query orders by `priority ASC, scheduled ASC, messageId ASC` so foreground work preempts pending background work at the next claim.

## Preemption

A Domain whose receivers need to be cancellable mid-message adds an `activeStream: AbortController | undefined` to its Context. The alarm loop sets it before processing each message and clears it after; cancel signals abort it; receivers that want to honor preemption read `access.context.activeStream`. Domains without long-running receivers don't need this.

## Workers Queue fallback

Some aspects route work through Cloudflare Workers Queue in production but fall back to the actor queue in dev where the Queue binding isn't bound. Both paths deliver to the same per-message ops function, so the work lives once. See `backend-queue`.
