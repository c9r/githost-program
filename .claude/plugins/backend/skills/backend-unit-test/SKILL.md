---
name: backend-unit-test
description: "When writing unit tests for a TypeScript codebase that uses node:test — the conventions for what makes a unit test trustworthy, not the mechanics of the test runner. Use when authoring *.test.ts files, deciding what to assert, structuring the cases for a function, or reviewing a test for completeness. For integration tests that need the Cloudflare Workers runtime (Durable Objects, bindings), use backend-integration-test instead."
---

# Writing Unit Tests

Runner: `node:test` + `node:assert/strict`, no other dependencies. For tests that need the Cloudflare runtime (DOs, bindings, alarms, workerd), see `backend-integration-test`.

## Full structural equality

When the value under test has structure, assert `assert.deepEqual(actual, expected)` against the entire expected shape. Spot-checking individual fields lets bugs hide in the unchecked ones — a function that returns four fields and starts returning five passes every spot-check that only knows about the original four.

```typescript
const session = createSession({ accountId: "a", userAgent: "ua" });
assert.deepEqual(session, {
  accountId: "a",
  sessionId: session.sessionId,
  userAgent: "ua",
  expiresAt: undefined,
  createdAt: session.createdAt,
  updatedAt: session.createdAt,
});
```

Server-generated fields (timestamps, UUIDs) pass through via the result variable so they participate in deep equality without being pinned. Narrow exceptions: primitive output of a pure function (`assert.equal(msPart(id), 1_700_000_000_000)`), or a dedicated invariant test on a single field (`assert.ok(id > last)`).

## No leaky tests

Each test constructs the state it needs and reads only values it produced itself. No module-level mutable state, no `before`/`after` hooks that mutate shared objects. The cost of repeated setup is worth knowing that a failure means what it looks like rather than pointing at test ordering.

## Coverage by case, not by line

Walk the input space:

- The canonical happy-path call.
- Each branch that produces a meaningfully different output.
- Each boundary value (empty input, single element, the cap, one past the cap).
- Each documented invariant (monotonicity, idempotence, ordering).
- Each external contract (return types, defaults, what undefined means).

Each case is its own `test(...)` with a sentence-shaped name.

## Test names describe observable behavior

Names are complete sentences in active voice:

```typescript
void test("chunkText returns no chunks for empty input", () => { ... });
void test("chunkText splits when the size cap is exceeded", () => { ... });
void test("counter saturation carries into the millisecond portion", () => { ... });
```

## Determinism

Tests don't depend on the wall clock, random number generators, the file system, or network. If the code under test uses any of those, inject a deterministic source. When the value really is `Date.now()`, bracket it: capture before and after around the call and assert the result falls in `[before, after]`.

## Async and exceptions

`await` async calls directly. For asserting throws: `assert.throws(() => fn())` for sync, `await assert.rejects(async () => fn())` for async. Both accept a matcher as second argument.

## Test file location

Tests live next to the code they test. `foo.ts` tests go in `foo.test.ts` in the same directory.
