---
name: backend-client
description: "When writing typed HTTP client functions for inter-worker or inter-Domain communication. Use when creating a *-client.ts file, adding functions that call into a Durable Object via its namespace binding, or wrapping HTTP calls to another worker's routes in typed functions."
---

# Writing Client Functions

Calls between workers go through typed client functions. The client is the typed API surface for a route — if the route changes, the client signature changes, and the compiler catches every caller.

Each function takes a DomainAccess first parameter (namespace binding + raw token), addresses the DO via `namespace.getByName(...)`, formats auth headers, and converts non-2xx responses to thrown HttpError. The aspect's `index.ts` composes these with the types from `<aspect>.ts` into the namespace external packages import.

## Structure

Every client function follows this shape:

```typescript
import { fromHttpErrorResponse, formatAuthorization } from "@mypackage/util";

import type * as Account from "./account.ts";

async function createAccount(
  access: Account.DomainAccess,
  params: Account.Def & Partial<Account.Val>,
): Promise<Account.Val> {
  const domain = access.AccountDomain.getByName(params.accountId);
  const response = await domain.fetch("https://account.local/", {
    method: "POST",
    headers: {
      ...formatAuthorization(access.token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    throw await fromHttpErrorResponse(response);
  }
  return await response.json<Account.Val>();
}

export { createAccount as create };
```

**Access shape first.** The first parameter is always a DomainAccess — a namespace binding and a raw token. The access shape is defined in `<aspect>.ts`, not in `-client.ts`. Callers compose it from what they have: `{ ...env, token }` spreads the environment bindings and adds the token.

**Addressing from domain fields.** Get the DO stub from the Ref fields on the params, not from a separate parameter — the compiler prevents addressing one Domain while writing parameters for another.

**Hostname convention.** Fetches use `https://<domain>.local/` as the base URL — a placeholder, since DO stubs don't use real DNS. Dynamic segments use `encodeURIComponent`:

```typescript
"https://account.local/sessions/" + encodeURIComponent(sessionId) + "/tokens"
```

**Authorization.** Spread `formatAuthorization(access.token)` directly into the headers object. `formatAuthorization` returns `{ Authorization: "Bearer <token>" }` when the token is present and `{}` when undefined, so spreading never produces a bad header.

**Error handling.** Check `response.ok`, throw via `fromHttpErrorResponse`. The Domain's fetch handler converted exceptions via `toHttpErrorResponse`; the client converts them back.

**Exports.** Aspect-prefixed internal names, renamed to short names — including `delete`, which works because the call site (`AccountClient.delete(access, ref)`) is property access:

```typescript
export {
  createAccount as create,
  deleteAccount as delete,
  getAccountRollups as rollups,
};
```

## Types live in `<aspect>.ts`

Every type a client function takes or returns — Ref, Def, Val, DomainAccess, and any client-specific param interfaces — is defined in `<aspect>.ts`. The `-client.ts` file imports them.

## The index.ts composition

The aspect's `index.ts` composes types and clients into one namespace for external consumers:

```typescript
export type { Ref, Def, Val, DomainAccess } from "./account.ts";
export { create, delete, rollups } from "./account-client.ts";
```

External consumers get both types and operations through a single namespace: `Account.Ref`, `Account.create(access, params)`.
