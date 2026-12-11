---
name: backend-integration-test
description: "When writing integration tests that need the Cloudflare Workers runtime — Durable Objects, worker bindings, workerd. Use when creating tests in a tests/ directory with vitest and @cloudflare/vitest-pool-workers, writing fixtures via test.extend with a domain-named extension, using runInDurableObject, or mocking external services with vi.mock. For unit tests co-located with source (node:test), use backend-unit-test instead."
---

# Writing Integration Tests

Anything that needs the Cloudflare runtime — DO instances, alarm handlers, bindings, Queues, WebSockets — has to run inside workerd. `@cloudflare/vitest-pool-workers` is the Vitest pool Cloudflare ships for this. There is no equivalent for node:test, which is why integration tests use Vitest even though unit tests don't.

Read existing integration tests and `vitest.config.ts` before writing new ones — fixture conventions and mock placement vary with what's being tested.

## Location

Integration tests live in `tests/` at the package root. Unit tests stay co-located with source. The separation exists because Vitest and node:test are different runtimes.

## Configuration

```typescript
// vitest.config.ts
import { defineWorkersConfig } from "@cloudflare/vitest-pool-workers/config";

export default defineWorkersConfig({
  test: {
    poolOptions: {
      workers: {
        wrangler: { configPath: "./wrangler.jsonc" },
        miniflare: {
          bindings: {
            CLOUDFLARE_ACCOUNT_ID: "test-account",
            CLOUDFLARE_API_TOKEN: "test-token",
          },
        },
      },
    },
  },
});
```

```typescript
// tests/env.d.ts
/// <reference types="@cloudflare/vitest-pool-workers/types" />
import type { Env } from "../src/cloudflare.ts";

declare module "cloudflare:workers" {
  interface CloudflareEnv extends Env {}
}
```

## Imports

Assertions use `node:assert/strict` even in Vitest — consistency with unit tests:

```typescript
import assert from "node:assert/strict";

import { env } from "cloudflare:workers";
import { runInDurableObject } from "cloudflare:test";
import { test, vi } from "vitest";
```

## Fixtures

`test.extend` produces a new test function with extra fixtures. Give the extended function a domain-meaningful name rather than shadowing `test`:

```typescript
interface AccountFixture {
  readonly stub: DurableObjectStub<AccountDomain>;
  readonly accountId: string;
  readonly accountHandle: string;
}

const accountTest = test.extend<{ account: AccountFixture }>({
  account: async ({}, use): Promise<void> => {
    const accountId = crypto.randomUUID();
    const accountHandle = "acme";
    await Account.create(
      { AccountDomain: env.AccountDomain, token: undefined },
      { accountId, accountHandle },
    );
    const stub = env.AccountDomain.getByName(accountId) as DurableObjectStub<AccountDomain>;
    await use({ stub, accountId, accountHandle });
  },
});

accountTest("Account.create writes an Account row", async ({ account }) => {
  // account.stub, account.accountId, account.accountHandle available
});
```

Naming the extension keeps multiple suites distinguishable and makes capabilities legible at every call site. Tests destructure fixtures on the same line as the arrow: `async ({ account }) =>`.

## runInDurableObject

Executes a callback inside a DO instance with direct access to internal state — for verifying SQL rows, queue contents, or other state not exposed through HTTP:

```typescript
const entity = await runInDurableObject(
  account.stub,
  (instance: AccountDomain) => AccountSql.select(instance.ctx.storage.sql),
);
assert.deepEqual(entity, {
  accountId: account.accountId,
  accountHandle: account.accountHandle,
  createdAt: entity!.createdAt,
  updatedAt: entity!.createdAt,
});
```

## Mocking

Mock external dependencies at the module level. `vi.hoisted` creates module-level state for capturing calls; `vi.mock` replaces the module:

```typescript
interface StripeCall {
  readonly email: string;
  readonly name: string;
}

const { stripeCalls } = vi.hoisted(() => ({
  stripeCalls: [] as StripeCall[],
}));

vi.mock("../src/billing/billing-ops.ts", () => ({
  createCustomer: vi.fn().mockResolvedValue({ id: "cus_test" }),
  deleteCustomer: vi.fn().mockResolvedValue(undefined),
}));
```

The capture array uses a named interface, not an inline shape.

## Testing actor queue messages

Call the receive function directly inside `runInDurableObject`, bypassing the alarm loop:

```typescript
await runInDurableObject(account.stub, async (instance: AccountDomain) => {
  await AccountActor.receive(
    { context: instance.context! },
    { type: "session/create", accountId: account.accountId, provider: "github" },
  );
});
```

This tests the message handler's state changes without the queue/alarm machinery.
