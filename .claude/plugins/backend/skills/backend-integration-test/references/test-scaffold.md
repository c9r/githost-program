# Integration Test Scaffold

## `vitest.config.ts`

```typescript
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
            // Add other test-only binding overrides here.
          },
        },
      },
    },
  },
});
```

## `tests/env.d.ts`

```typescript
/// <reference types="@cloudflare/vitest-pool-workers/types" />

import type { Env } from "../src/cloudflare.ts";

declare module "cloudflare:workers" {
  interface CloudflareEnv extends Env {}
}
```

## `tests/<aspect>-<scenario>.test.ts` — Test File Pattern

```typescript
import assert from "node:assert/strict";

import { env } from "cloudflare:workers";
import { runInDurableObject } from "cloudflare:test";
import { test, vi } from "vitest";

import * as Account from "../src/account/account-client.ts";
import type { AccountDomain } from "../src/account/account-domain.ts";
import * as AccountActor from "../src/account/account-actor.ts";
import * as AccountSql from "../src/account/account-sql.ts";

// --- Mocking ---

interface ExternalCall {
  readonly action: string;
  readonly params: unknown;
}

const { externalCalls } = vi.hoisted(() => ({
  externalCalls: [] as ExternalCall[],
}));

vi.mock("../src/external/external-service.ts", () => ({
  callExternal: vi.fn(
    async (action: string, params: unknown): Promise<void> => {
      externalCalls.push({ action, params });
    },
  ),
}));

// --- Fixtures ---

interface AccountFixture {
  readonly stub: DurableObjectStub<AccountDomain>;
  readonly accountId: string;
  readonly accountHandle: string;
}

interface ExternalFixture {
  readonly calls: ReadonlyArray<ExternalCall>;
}

const accountTest = test.extend<{
  account: AccountFixture;
  external: ExternalFixture;
}>({
  external: async ({}, use): Promise<void> => {
    externalCalls.length = 0;
    await use({ calls: externalCalls });
  },
  account: async ({}, use): Promise<void> => {
    const accountId = crypto.randomUUID();
    const accountHandle = "test-user";
    await Account.create(
      { AccountDomain: env.AccountDomain, token: undefined },
      { accountId, accountHandle },
    );
    const stub = env.AccountDomain.getByName(accountId) as DurableObjectStub<AccountDomain>;
    await use({ stub, accountId, accountHandle });
  },
});

// --- Tests ---

accountTest("Account.create writes an entity row with matching fields", async ({ account }) => {
  const entity = await runInDurableObject(account.stub, (instance: AccountDomain) =>
    AccountSql.select(instance.ctx.storage.sql),
  );
  assert.deepEqual(entity, {
    accountId: account.accountId,
    accountHandle: account.accountHandle,
    createdAt: entity!.createdAt,
    updatedAt: entity!.createdAt,
  });
});

accountTest("actor message handler updates state correctly", async ({ account, external }) => {
  const snapshot = await runInDurableObject(account.stub, async (instance: AccountDomain) => {
    const context = instance.context!;
    await AccountActor.receive(
      { context },
      { type: "account/process", accountId: account.accountId },
    );
    return AccountSql.select(context.sql);
  });

  assert.ok(snapshot !== undefined);
  assert.deepEqual(external.calls, [
    { action: "process", params: { accountId: account.accountId } },
  ]);
});
```

## Key patterns

**Name the extension, don't shadow `test`.** `test.extend<{...}>({...})` returns a new function — give it a domain-meaningful name (`accountTest`, `agentTest`). Don't rename the import to `baseTest` and shadow the original `test` variable.

**Assertions:** `node:assert/strict`, always — including in vitest tests. Consistent with unit tests.

**Fixture shape:** Setup runs before each test. `use(value)` provides the fixture to the test body. Code after `use()` runs as cleanup.

**runInDurableObject:** Executes inside the DO instance. Access `instance.ctx.storage.sql` for direct SQL or `instance.context` for cached state.

**Mocking:** `vi.hoisted` for shared capture state (declared with a named interface, not an inline shape). `vi.mock` for module replacement. Both at module scope, before tests.

**Test signatures on one line:** The destructure of the test args goes on the same line as the arrow — `async ({ account }) =>` — not split across lines.
