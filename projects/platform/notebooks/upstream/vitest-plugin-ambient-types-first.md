# Upstream: @cloudflare/vitest-plugin's types assume ambient Workers types

plat-actors, 2026-12-14. Written up for platform-lead, not filed. Filing is publishing outside this
machine, a reserved call.

## What happens

`@cloudflare/vitest-plugin` 1.11.3 declares `cloudflare:test` in `types/cloudflare-test.d.ts`. The
file has no imports. It names `DurableObjectStub`, `DurableObjectState`, `DurableObject`, `Fetcher`,
`D1Database`, `ExecutionContext`, `Rpc` and `Cloudflare.Env` as globals, so it type-checks only when
`@cloudflare/workers-types` is ambient (in `compilerOptions.types`, or as the generated
`worker-configuration.d.ts`).

githost keeps Workers types non-ambient (the owner, 2026-12-14). Code imports what it uses from
`@cloudflare/workers-types`. Under that setting every name above is unresolved, and the whole
module's exports come out as `error`-typed. tsc in the test project doesn't surface it, because
`skipLibCheck` skips the d.ts. The root oxlint does surface it: `env`, `runInDurableObject`'s `state`
and every stub read as `error`, and the type-aware rules then fail (`no-unsafe-call` and
`no-unsafe-member-access`).

## What we do

Each Worker's tests carry two shims, first written for the gateway and copied to `apps/repo/test`:
- `test/vitest-globals.d.ts` declares exactly the names the plugin's file uses as globals, aliased
  from the package's module exports.
- `test/env.d.ts` merges the Worker's own `Env` into `Cloudflare.Env`, the plugin's documented way.

platform-lead's decision (2026-12-14): the globals shim moves into `@githost/lib` once, beside
`runtime.d.ts` and the globals test. plat-record takes it in lib-2 or the pass after.

## What upstream could do

The plugin's d.ts could import its types, `import type { DurableObjectStub, … } from
"@cloudflare/workers-types"`, or take them from `cloudflare:workers`'s own declarations, so it works
with or without ambient types. The ambient case still resolves the same names. A test in the plugin's
repository could type-check the file with `"types": []` to keep it that way.

## Related, for us

The same file marks `cloudflare:test`'s `env` and `SELF` deprecated in favor of
`import { env, exports } from "cloudflare:workers"`. githost's tests should move to those as each
Worker's tests are touched. `apps/repo`'s will move with the next change there.
