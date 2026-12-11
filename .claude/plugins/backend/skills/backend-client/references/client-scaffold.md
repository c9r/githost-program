# Client Function Scaffold

## Types in `<aspect>.ts`

Everything the client functions take or return is declared in the aspect's type file, not in `-client.ts`. The access shape, the Ref/Def/Val, and any client-specific param types all live alongside each other.

```typescript
// <aspect>.ts
interface <Aspect>Ref {
  readonly <aspect>Id: string;
}

interface <Aspect>Def extends <Aspect>Ref {
  readonly name: string;
  // ... defining fields
}

interface <Aspect>Val extends <Aspect>Def {
  readonly createdAt: number;
  readonly updatedAt: number;
}

interface <Aspect>DomainAccess {
  readonly <Aspect>Domain: DurableObjectNamespace;
  readonly token: string | undefined;
}

interface <Aspect>SendParams {
  readonly author: string;
  readonly messages: readonly unknown[];
}

export type {
  <Aspect>Ref as Ref,
  <Aspect>Def as Def,
  <Aspect>Val as Val,
  <Aspect>DomainAccess as DomainAccess,
  <Aspect>SendParams as SendParams,
};
```

## Complete Client File (`<aspect>-client.ts`)

```typescript
import { fromHttpErrorResponse, formatAuthorization } from "@mypackage/util";

import type * as <Aspect> from "./<aspect>.ts";

// Create
async function create<Aspect>(
  access: <Aspect>.DomainAccess,
  params: <Aspect>.Def & Partial<<Aspect>.Val>,
): Promise<<Aspect>.Val> {
  const domain = access.<Aspect>Domain.getByName(params.<aspect>Id);
  const response = await domain.fetch("https://<aspect>.local/", {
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
  return await response.json<<Aspect>.Val>();
}

// Delete
async function delete<Aspect>(
  access: <Aspect>.DomainAccess,
  ref: <Aspect>.Ref,
): Promise<void> {
  const domain = access.<Aspect>Domain.getByName(ref.<aspect>Id);
  const response = await domain.fetch("https://<aspect>.local/", {
    method: "DELETE",
    headers: { ...formatAuthorization(access.token) },
  });
  if (!response.ok) {
    throw await fromHttpErrorResponse(response);
  }
}

// Sub-resource operation (e.g., send message to a specific entity)
async function send<Aspect>Message(
  access: <Aspect>.DomainAccess,
  ref: <Aspect>.Ref,
  params: <Aspect>.SendParams,
): Promise<void> {
  const domain = access.<Aspect>Domain.getByName(ref.<aspect>Id);
  const response = await domain.fetch("https://<aspect>.local/messages", {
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
}

export {
  create<Aspect> as create,
  delete<Aspect> as delete,
  send<Aspect>Message as send,
};
```

## Key Patterns

**Access shape first:** `access: <Aspect>.DomainAccess` carries the namespace binding + token. Defined in `<aspect>.ts`.

**Addressing:** `access.<Aspect>Domain.getByName(ref.<aspect>Id)` returns the DO stub.

**Hostname:** `https://<aspect>.local/` is a placeholder — DO stubs don't use DNS. Use `encodeURIComponent` on dynamic path segments; use `new URL(...)` + `url.searchParams.set(...)` for query strings.

**Auth:** Spread `formatAuthorization(access.token)` directly into the headers object. It returns `{}` when the token is undefined.

**Errors:** Check `response.ok`, throw `await fromHttpErrorResponse(response)`.

**Exports:** Aspect-prefixed internal names, renamed to short names. The `delete` export uses the bare short name.

**Types live in `<aspect>.ts`:** Param types and access shapes are defined there alongside Ref/Def/Val, not in `-client.ts`. The client file only imports types.
