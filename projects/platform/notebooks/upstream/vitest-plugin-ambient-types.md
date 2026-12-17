# Upstream issue, written up and not filed: `cloudflare:test` assumes ambient Workers types

*plat-record, 2026-12-14, at platform-lead's request. This is for lead to file, or not. Filing it means
publishing, so it's lead's or the owner's call.*

**Package:** `@cloudflare/vitest-plugin` 1.11.3 (also 1.10.4), file `types/cloudflare-test.d.ts`.

**What happens.** The file declares `module "cloudflare:test"` with no imports. Its declarations use Workers
type names as globals:
- `Fetcher` (`SELF`), `DurableObjectStub` and `DurableObjectState` (`runInDurableObject`);
- `ExecutionContext`, `MessageBatch`, `ScheduledController`, `D1Database`, `EventContext` and
  `PagesFunction`;
- the `Cloudflare` namespace (`env: Cloudflare.Env`) and `Rpc`.

They resolve only when `@cloudflare/workers-types` is loaded as ambient globals, through `types` in
tsconfig or a `wrangler types` output. A project that imports Workers types explicitly gets unresolved
names in the plugin's own declarations. With `skipLibCheck` those silently become `any`, so `SELF.fetch`
and `runInDurableObject`'s stub and state lose their types in tests. Without `skipLibCheck` the plugin
fails to compile.

**Why a project would import explicitly.** Ambient workers-types puts hundreds of names in every file's
scope. Some of them clash with the DOM and Node types a monorepo's other packages need (`Request`,
`Response`, `crypto`, `CryptoKey`). The ambient names also hide which module a file depends on.
@cloudflare/workers-types exports every type as a module, so explicit imports are supported. Only this
file assumes otherwise.

**Workaround in githost.** A test-only `vitest-globals.d.ts` declares exactly the names the plugin's file
uses as globals, each aliased from `@cloudflare/workers-types`' module exports. It's moving to
`@githost/lib` as one copy.

**Suggested fix.** Add `import type { … } from "@cloudflare/workers-types"` at the top of
`cloudflare-test.d.ts`, inside the `declare module` block. A type import in an ambient module declaration
doesn't make the file a module. It then works in both setups: ambient projects are unaffected, and
explicit projects get real types. `Cloudflare.Env` is the one name that needs a different approach,
because it's meant to be augmented. It could stay global, with that documented, or the plugin could
declare its own augmentable `interface ProvidedEnv`.

**Repro.** A tsconfig without `"types": ["@cloudflare/workers-types"]` and with `skipLibCheck: false`,
plus a test that has `import { SELF } from "cloudflare:test"`. tsc reports "Cannot find name 'Fetcher'" and
the like, in `cloudflare-test.d.ts`.
