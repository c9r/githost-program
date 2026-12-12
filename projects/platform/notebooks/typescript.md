# No JavaScript in githost

The owner's rule (2026-12-12): githost's code is TypeScript, never JavaScript. That covers scripts, tests, gates and tools as much as the application. Node 26 runs `.ts` directly by type stripping, so plain `.ts` is enough: never `.mts` or `.cts`. platform-lead split the conversion into three steps:

1. plat-retire:
   - scripts/;
   - tests/load, tests/port and tests/paths;
   - the root tsconfig;
   - the gate check.
2. plat-d1: tests/api.
3. Split two ways:
   - plat-retire: tests/gh, upgrade, web, signin, billing, serve, selfhost, battery and apps/web's tests (with its mocks and astro.config);
   - design-system: tests/ui.

## Step 1: design (plat-retire, 2026-12-12)

**One root `tsconfig.json`** covers scripts/ and tests/.
- Settings: strict, `erasableSyntaxOnly` (Node can only strip), `verbatimModuleSyntax`, `allowImportingTsExtensions`, `noEmit`, module and moduleResolution `nodenext`, types `["node"]`.
- `pnpm typecheck` is `tsc -p . && pnpm -r typecheck`, and the gate's tsc suite runs it.
- `pnpm -r` skips the workspace root, so the root needs its own tsc.
- Relative imports name the `.ts` file.

**@types/node 26.6.12**, pinned as a root devDependency. It is the newest 26.x, matching the Node 26.8 that runs everything here. Before this, only an 18.x came in transitively, through node-fetch. TypeScript 7.0.2 is the version the apps already use.

**Tests don't share a program with the gateway.** I tried an `import type` from apps/gateway/src in a node-typed program:
- It pulls the module's whole graph in: `cloudflare:workers` and the `.sql` and `.wasm` declarations.
- With both node and workers types loaded, the gateway's RPC stub types pick up `Disposable`, which breaks two of its own files.

So tests read API shapes as `unknown`, narrowed into local interfaces. They import gateway types only from modules that don't reach `cloudflare:workers`, and tsc says when one does. I told plat-d1 this for step 2.

**The gate check** is `scripts/sources.ts`, in the style of the machine-paths module. It is a preflight that refuses any tracked `.js`, `.mjs`, `.cjs`, `.jsx`, `.mts` or `.cts` outside node_modules. A temporary `ALLOWED` list holds the files not yet converted, each tagged "converting in step N".
- The list can only shrink. An entry whose file is gone fails the check too, so each conversion removes its own entries.
- `.mts` and `.cts` are refused even if listed.
- tests/paths/sources.test.ts checks that every entry names a step.
- No tool here needs JavaScript, so the list ends empty.

**Converting.**
- `git mv` keeps history.
- References were rewritten by resolving each `.mjs` mention against the renamed set: package.json, docs, workflows, comments, and the imports in files that are still `.mjs`. The CHANGELOG's past entries were left as they were.
- Typing:
  - no `any`;
  - JSON is cast once at the edge to a declared shape;
  - `(e as Error)` in catch blocks;
  - `!` only where the code already assumed a value.

  Behavior is unchanged, apart from four lines that rewrite a check with the same truth table: INTERNAL_SECRET's length test in serve.ts and the cargo target-name test in build.ts, for example.
- The mechanical typing of backup, seed-*, selfhost/* and ui-*, stripe-check and front was split among three subagents with disjoint files. I typed build, gate, serve, paths, deploy-dry-run and the tests.

## Step 1: review and state (plat-retire, 2026-12-12)

**Behavior check.** I stripped the types from each new .ts with `module.stripTypeScriptTypes` and diffed it token by token against the old .mjs. Every difference is a type-level edit, or a change that is the same at runtime:
- `return r.json()` became `return await r.json()`;
- `JSON.parse(buf)` became `JSON.parse(buf.toString())`;
- `server.close(r)` became `server.close(() => r())`;
- `opt("--only")` is read once into a const.

The only real change: scripts/ui-shots.ts now loads tests/api/fake-runner.mjs and tests/ui/shoot.mjs by dynamic import with a local shape, because tsc can't type a static import of an untyped .mjs. These become static imports when steps 2 and 3 convert those files. I pulled tests/billing/fetch-pinned forward from step 3 so stripe-check could import it statically.

**Why tests don't import gateway types** (platform-lead asked to keep this): an `import type` makes tsc check the imported module's whole graph inside the importing program. For the gateway, that graph means `cloudflare:workers`, its .sql and .wasm declarations, and its RPC stub types. Under node types plus workers types, two of the gateway's own files fail, so the two programs can't share a config cleanly.

**Review.** platform-lead approved ts-1 and asked for `engines.node` ">=26", the Node githost is tested on, since running .ts directly depends on it. That change is in ts-2, with the requirement stated in README and docs/SELFHOST.md.

Current: githost proposal/plat-retire/ts-2@65ac704e (step 1, approved); gate: running on ts-1 (same code; ts-2 only adds engines and docs); next: land paths-gate-2, then ts-2, after plat-record and plat-d1's V2-2 chain; then step 3.
