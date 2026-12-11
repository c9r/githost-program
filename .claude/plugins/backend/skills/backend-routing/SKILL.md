---
name: backend-routing
description: "When adding or modifying HTTP routes inside a Durable Object Domain — both the dispatch tree that walks URL path segments and the endpoint handlers that produce responses. Use when adding new paths, new methods on existing paths, or new contributing aspects' endpoints; when restructuring an existing dispatch tree as it grows; or when reading an existing tree to understand a Domain's route surface. For service-scope routing (WorkerEntrypoint, OAuth callbacks, cross-Domain lookups that don't enter a specific Domain), use backend-service instead. For setting up an entire Domain from scratch, see backend-domain."
---

# Domain Routing

Routing inside a Domain is plain function calls walking URL path segments. There is no router library, no middleware stack, no registration step. The call stack *is* the route tree — and a stack trace from any handler reads as a sitemap.

The tree is built from two kinds of function, and the distinction is load-bearing:

**Dispatch functions** walk segments and branch. Their body is a `nextPathSegment` call followed by a `switch` that calls deeper. They never produce a Response. They live in the composing aspect's `*-domain.ts`. Names start with `route` and carry the aspect-prefixed name: `routeAccountDomain`, `routeAccountSessions`, `routeAccountSession`.

**Endpoint handlers** produce a Response. The dispatch tree calls them at the leaf, after every path segment has been consumed. They parse bodies, call into ops or storage, and format the response. Names start with the lowercase HTTP method: `getAccountSession`, `postAccountSessions`, `deleteAccount`.

## The dispatch pattern

Each dispatch function takes the Domain's Context and a Routing object. It peels one segment, switches on the result, and either dispatches deeper or — at the leaf — switches on `request.method`:

```typescript
/**
 * @route /sessions
 */
async function routeAccountSessions(
  context: Account.Context,
  routing: Routing,
): Promise<Response> {
  const [sessionId, path] = nextPathSegment(routing.path);
  if (sessionId === undefined) {
    throw new HttpError({ status: 404, message: "Not found" });
  }
  return await routeAccountSession(context, { ...routing, path, sessionId });
}

/**
 * @route /sessions/:sessionId
 */
async function routeAccountSession(
  context: Account.Context,
  routing: Routing & { sessionId: string },
): Promise<Response> {
  const [segment, path] = nextPathSegment(routing.path);
  switch (segment) {
    case "tokens":
      return await routeAccountSessionTokens(context, { ...routing, path });
    default:
      throw new HttpError({ status: 404, message: "Not found" });
  }
}
```

Read those two functions as a path expression: `/sessions` requires a segment after it; the segment becomes `sessionId`; the only thing valid after that is `tokens`.

## Path parameter accumulation

The Routing type starts minimal:

```typescript
interface Routing {
  readonly env: Env;
  readonly url: URL;
  readonly path: string;
  readonly request: Request;
}
```

Each level peels a segment and passes the remaining path plus any extracted value via spread. The next function's signature names what it's guaranteed to have:

```typescript
routing: Routing                                              // top of tree
routing: Routing & { sessionId: string }                      // after /sessions/:sessionId
routing: Routing & { sessionId: string; tokenId: string }     // after .../tokens/:tokenId
```

This is the type system threading routing state through the call stack. An endpoint handler that declares `Routing & { sessionId: string }` cannot be called from a level that hasn't extracted `sessionId` — the compiler refuses. The leaf handler's signature is the contract.

## Method dispatch at the leaf

When a dispatch function has no further nesting, it asserts the remaining path is empty, then switches on the HTTP method:

```typescript
/**
 * @route /sessions/:sessionId/tokens
 */
async function routeAccountSessionTokens(
  context: Account.Context,
  routing: Routing & { sessionId: string },
): Promise<Response> {
  if (routing.path.length !== 0 && routing.path !== "/") {
    throw new HttpError({ status: 404, message: "Not found" });
  }
  switch (routing.request.method) {
    case "GET":
      return await getAccountSessionTokens(context, routing);
    default:
      throw new HttpError({ status: 405, message: "Method not allowed" });
  }
}
```

The path assertion is critical — without it, `/tokens/garbage` would silently match `/tokens`.

## Endpoint handlers

Endpoint handlers are thin adapters: extract auth claims, parse the body if needed, call into the ops layer (or storage directly for plain reads, or enqueue an actor message when the work is trivial), format the response.

```typescript
/**
 * @route GET /sessions/:sessionId
 */
async function getAccountSession(
  context: Account.Context,
  routing: Routing & { sessionId: string },
): Promise<Response> {
  const claims = await getAuthClaims(context.env, routing.request);
  const session = SessionSql.select(context.sql, {
    sessionId: routing.sessionId,
  });
  if (session === undefined) {
    throw new HttpError({ status: 404, message: "Session not found" });
  }
  return new Response(JSON.stringify(session), {
    headers: { "Content-Type": "application/json" },
  });
}
```

The handler never contains business logic; if it would, that logic belongs in ops. Plain reads can call the storage layer directly.

Endpoints that just enqueue work to the actor queue skip ops entirely:

```typescript
/**
 * @route POST /sessions
 */
async function postAccountSessions(
  context: Account.Context,
  routing: Routing,
): Promise<Response> {
  const params = await routing.request.json<Session.Def>();
  QueueSql.enqueue(context.sql, {
    type: "session/create",
    accountId: params.accountId,
    provider: params.provider,
  } satisfies SessionActor.CreateMessage, {
    priority: Queue.PRIORITY_FOREGROUND,
  });
  return new Response(null, { status: 202 });
}
```

## Errors throw HttpError

Every non-2xx outcome throws `HttpError({ status, type?, message })`. The DO's fetch handler catches and converts via `toHttpErrorResponse`; client functions reconstruct via `fromHttpErrorResponse`. The error round-trips cleanly. Never construct a non-2xx Response inline — the structured error pipeline and the fetch handler's logging policy only work through thrown HttpErrors.

## Lifecycle gate

The top-level dispatch function gates on whether the Domain has been constructed. POST `/` is the construction endpoint and the only thing that proceeds on an unconstructed Domain. Everything else 404s on `context === undefined`. POST on an already-constructed Domain is 409. Past the gate, every function takes `<Domain>.Context`, never `<Domain>.Context | undefined` — the type system carries the guarantee. See `backend-domain` for the full gate shape.

## JSDoc `@route` annotations

Every dispatch and endpoint function carries an `@route` annotation. Intermediate dispatchers get the path only (`@route /sessions/:sessionId`). Endpoints get the method and path (`@route GET /sessions/:sessionId`). The annotation reflects the path this function owns relative to the Domain root.

## Where handlers live as a Domain grows

A small Domain has all routing in the composing aspect's `*-domain.ts`. A larger Domain breaks endpoint handlers out to contributing aspects' own `*-domain.ts` files — the composing aspect's dispatch tree forwards into them via namespace imports. The structure is identical; only the file boundary moves.
