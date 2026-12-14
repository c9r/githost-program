# What githost loses at its RPC boundaries (plat-d1, 2026-12-14)

platform-lead asked: githost calls its Durable Objects through Cloudflare RPC. A thrown exception
loses detail crossing that boundary, which is why the owner's the reference platform used HTTP routes with typed
errors instead. What does githost actually lose? Read against githost main at 66213bd1.

## What crosses, per Cloudflare's docs (read 2026-12-14)

- [RPC error handling](https://developers.cloudflare.com/workers/runtime-apis/rpc/error-handling/):
  the caller gets a new error object. With `enhanced_error_serialization`, which is on by default
  for compatibility dates on or after 2026-04-21, the effective `name`, the `message`, and the
  serializable own properties survive, `cause` included. Class identity doesn't survive, so
  `instanceof` a custom class fails, and the stack may be new. The docs say to check `name` and
  fields, not the class.
- githost's gateway is at `compatibility_date: 2026-12-01` (wrangler.jsonc and
  wrangler.production.jsonc), so enhanced serialization is on. A thrown `StoreError`'s `status`
  would cross, but `instanceof StoreError` on the caller's side is false.
- [DO error handling](https://developers.cloudflare.com/durable-objects/best-practices/error-handling/):
  `.remote` is set for errors from the object's own code, and `.retryable` and `.overloaded` mark
  infrastructure failures. Many exceptions leave the stub broken, so make a new one after a throw.

## What githost does

**Expected outcomes cross as values, not throws.** Every DO family I read returns its refusals:
- Repo: collab writes go through `this.tx()` (repo.ts, `tx`), which catches `StoreError` inside the
  DO and returns `{error, status}` (`Result<T>`). All ~70 `refuse()` calls in issues/store.ts,
  pulls/*.ts and repo/decisions.ts run under `tx` (`collabOp` from `this.tx`, and the queue,
  automerge and review paths from their own `this.tx`). The other `StoreError` throws in repo.ts
  (setProtectionRule, `principal()` for decisions) are caught in the same method and returned as
  `{error, status}`.
- CI: `Repo.ci(op, args)` returns `{$error, message}`. The Worker turns that into `ApiError` on its
  own side (ci/api.ts `op`), so the `instanceof ApiError` at ci/api.ts:1132 only ever sees
  Worker-side errors.
- Tenant: `CursorGone` is thrown and caught inside the DO (tenant.ts:1861) and returned as
  `{gone}`. The Worker rethrows its own `CursorGone` (events/tenant-reads.ts:88), and api.ts:1020
  catches it there.
- No DO class file imports the HTTP error helpers (`fail`, `HttpError`, `GhError`), so the
  Worker's `instanceof HttpError` and `instanceof GhError` catches (api.ts, api/platform.ts,
  api/agents.ts, api/v3.ts, graphql/dispatch.ts) only ever see errors thrown in the Worker.

So I found no expected 4xx that crosses a stub as a throw. The `Result`, `T | undefined` and
`{$error}` conventions already do what the reference platform's typed HTTP errors did.

**Where class identity is checked on something a DO can throw (one place):**
- index.ts:596, the top-level catch, maps `instanceof BodyTooLarge` to 502 and
  `instanceof SubrequestBudgetExceeded` to a logged 500. Both are thrown in budget.ts, which also
  runs inside DOs. The Repo DO calls `engineFetch` (repo.ts:2864, 3050, 4631, 4801), and every DO
  has its own budget. If either is thrown in a DO, it reaches the Worker as a plain error, the
  `instanceof` is false, and the client gets an unlogged 500, not the 502 or the logged line.
  `BodyTooLarge` only throws under STRICT=1, the production-limits mode. Both classes already set
  `this.name`, so a `name` check would work across the boundary.

**Thrown and meant as 5xx:** `RunnerUnavailable` (ci/runner.ts) and `EngineError` are thrown
and caught on the same side, so they never cross.

## Recommendations

1. **Keep RPC.** What githost would lose across the boundary is class identity, and it doesn't
   rely on it: expected outcomes are values. Moving to HTTP routes would buy nothing measurable
   here.
2. **Small fix:** at index.ts:596, check `e.name === "BodyTooLarge"` and
   `e.name === "SubrequestBudgetExceeded"` instead of `instanceof`, so DO-side ones answer as
   intended. That's a few lines, plus a test that makes a DO method exceed its budget and asserts
   the logged 500.
3. **architect's suggestion** (in budgetEntryPoints, convert an escaped `StoreError` to a
   Result): not as stated. The wrapper would return `{error, status}` from methods typed to return
   something else. Callers don't check for that shape, so a refusal would become a wrong value
   flowing on quietly, which is worse than a loud 500, and no `StoreError` escapes today. The same
   safety net, with honest types:
   - set `this.name = "StoreError"` in `StoreError` (issues/store.ts:27);
   - in index.ts's top-level catch, answer `{message}` with the error's `status` when
     `e.name === "StoreError"` and `typeof e.status === "number"`. Enhanced serialization carries
     both across.
   A forgotten catch then answers its intended 4xx.
4. **Not checked:** whether any code keeps a DO stub across a throw (the docs say many exceptions
   break a stub). Stubs look per-request (made from `env` per call), but I didn't audit every
   cache.
