# Actor File Scaffold

## Contributing Aspect (`<aspect>-actor.ts`)

```typescript
import type * as Domain from "../<domain>/<domain>.ts";
import * as <Aspect>Ops from "./<aspect>-ops.ts";

// Union all messages for this aspect
type <Aspect>Message = <Aspect>CreateMessage | <Aspect>ExpireMessage;

// Message interfaces — discriminated on type: "<aspect>/<action>"
interface <Aspect>CreateMessage {
  readonly type: "<aspect>/create";
  readonly <aspect>Id: string;
  readonly name: string;
}

interface <Aspect>ExpireMessage {
  readonly type: "<aspect>/expire";
  readonly <aspect>Id: string;
}

// Receiver: takes composing aspect's ContextAccess (runs inside the Domain)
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
    case "<aspect>/expire": {
      await <Aspect>Ops.expire(access, {
        <aspect>Id: message.<aspect>Id,
      });
      break;
    }
  }
}

// Exports: individual message types + union + receiver
export type {
  <Aspect>Message as Message,
  <Aspect>CreateMessage as CreateMessage,
  <Aspect>ExpireMessage as ExpireMessage,
};
export { receive<Aspect>Message as receive };
```

## Composing Aspect (`<domain>-actor.ts`)

```typescript
import type * as <Domain> from "./<domain>.ts";
import * as SessionActor from "../session/session-actor.ts";
import * as CredentialActor from "../credential/credential-actor.ts";

// Union all contributing aspects' Message types
type <Domain>Message =
  | SessionActor.Message
  | CredentialActor.Message;

// Dispatch by extracting prefix from message.type
async function receive<Domain>Message(
  access: <Domain>.ContextAccess,
  message: <Domain>Message,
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

export type { <Domain>Message as Message };
export { receive<Domain>Message as receive };
```

## Enqueuing Messages

```typescript
import * as Queue from "../queue/queue.ts";
import * as QueueSql from "../queue/queue-sql.ts";

// Conscious (user-initiated, foreground):
QueueSql.enqueue(context.sql, payload, {
  priority: Queue.PRIORITY_CONSCIOUS,
});

// Subconscious (background work):
QueueSql.enqueue(context.sql, payload, {
  priority: Queue.PRIORITY_SUBCONSCIOUS,
});
```

Enqueue is synchronous. Alarm scheduling happens in the fetch/alarm handler's `finally` block.
