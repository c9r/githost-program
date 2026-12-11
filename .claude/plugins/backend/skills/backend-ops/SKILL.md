---
name: backend-ops
description: "When writing business logic in *-ops.ts files — the layer between request entry (routes, queue handlers, alarm receivers) and storage. Use when adding or modifying ops functions, composing calls across DO SQL, D1, KV, Vectorize, and external services, factoring orchestration out of route handlers, or designing the ContextAccess flow into a new aspect's ops. Also use when deciding whether a function belongs in ops vs. in the route handler vs. in the storage layer."
---

# Writing Ops Functions

Ops is where each aspect's domain-level work happens. Route handlers parse requests and format responses; the storage layer speaks SQL. Between them, ops orchestrates — composing calls across storage tiers and external services, making domain-level decisions, enforcing ordering constraints. The ops layer earns its existence only when there's genuine orchestration; a single-line delegation to a storage function does not belong here.

## Domain verbs, not SQL verbs

Ops function names describe what the operation means in the domain, not what storage primitive it uses. `registerAccount`, `rotateGrant`, `compose`, `consume` — not `selectSession` or `insertWidget`. The storage layer already owns the SQL-verb names (`SessionSql.select`, `WidgetSql.insert`); ops names sit one level up.

Some ops functions have names that overlap with a SQL verb — that's fine when the function does substantive work beyond the SQL call: minting an ID, writing multiple rows, updating an index structure. The name describes the domain operation, and that operation happens to involve an insert. When the function would be a one-line wrapper around a single SQL call, delete it — the route handler can call the storage layer directly.

## Function signatures

Every ops function takes an access shape as its first parameter and domain-typed params as the second:

```typescript
export function createSession(
  access: Account.ContextAccess,
  params: Session.Def & Partial<Session.Val>,
): Session.Val {
  // ...
}
```

Named types only — never inline object types in a signature. The access shape's type depends on which Domain the aspect lives inside. The first parameter is the seam that lets future auth changes propagate without touching every signature.

## Composition over abstraction

When an ops function touches several storage tiers or external services, prefer a flat sequence of calls over nested helpers. The sequence is the documentation — a reader hunting an orphaned Stripe customer has to be able to read the ordering off the function body:

```typescript
export async function registerAccount(
  access: Account.ContextAccess,
  params: Account.Def & Partial<Account.Val>,
): Promise<Account.Val> {
  const stripeCustomer = await stripe.customers.create(
    { apiKey: access.context.env.STRIPE_API_KEY },
    { email: params.ownerEmail, name: params.ownerName },
  );

  await AccountStore.register(access.context.env, {
    ...params,
    stripeId: stripeCustomer.id,
  });

  const account = AccountSql.insert(access.context.sql, {
    ...params,
    stripeId: stripeCustomer.id,
  });

  ResourceSql.insert(access.context.sql, {
    accountId: account.accountId,
    resourceId: account.accountId,
    resourceHandle: "",
    resourceType: "owner",
    createdAt: account.createdAt,
  });

  access.context.entity = account;
  return account;
}
```

## Errors are HttpError

Ops functions throw `HttpError({ status, type?, message })` for client-facing failures — validation, not-found, permission denied. The route handler's catch block converts to a response via `toHttpErrorResponse`; client functions reconstruct via `fromHttpErrorResponse`. The error round-trips cleanly.

## Mutating context.entity

The composing aspect's `entity` field on Context is the only mutable field. After a write that changes the entity row, reassign it so later reads in the same request see the update:

```typescript
const updated = AccountSql.update(access.context.sql, {
  ...access.context.entity,
  accountHandle,
});
access.context.entity = updated;
return updated;
```

Without this, subsequent ops in the same request observe the pre-write entity from cache.

## What stays out of ops

HTTP parsing and response formatting belong in the route handler. Raw SQL belongs in the storage layer. Direct construction of Refs from URL path segments belongs in the route handler. Lifecycle functions (construction and deletion of the Domain itself) belong in `*-domain.ts` alongside the DO class, not in ops. If an ops function is mostly parsing or mostly SQL, it's in the wrong layer.
