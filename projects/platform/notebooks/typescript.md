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

## Step 2: tests/api (plat-d1, 2026-12-12)

**Shape.** run.ts's helpers are typed once, in tests/api/types.ts, and handed to every part as one `Helpers` object. Before, each part took its own ad hoc subset.
- `call<T>` and `ok<T>` are generic over the response body, which is `unknown` until the test names the shape it reads.
- Each part declares small local interfaces named after the API shapes it reads (`Pull`, `Release`, `WorkflowRun` …), with only the fields it reads. ci.ts has about 60 of them.
- Shared across parts: `Principal` (what `mk` returns) and `CollabRepo` (what collab hands protection and pulls-engine).
- No `any`, no `@ts-*`, no `as unknown as`. One `as never` is deliberate: v3.ts sends a number as a repository's description to get its 422, and Octokit's types refuse that, which is the point.

**What tsc taught.**
- An assertion function (`expect: (c, msg) => asserts c`) can't be destructured from a parameter and still narrow (TS2775). Every part writes `const expect: Helpers["expect"] = t.expect;` next to its destructuring.
- With lib es2024 and no DOM, `BodyInit` doesn't exist. `RequestInit["body"]` (from @types/node's fetch) does.
- tests/api/fake-runner.ts is generic over its dispatch shape (`startFakeRunner<D>()`). So scripts/ui-shots.ts imports it statically as `startFakeRunner<Dispatch>()`, with seed-ci's `Dispatch`, where step 1 used a dynamic import. The api tests keep the default `Record<string, unknown>` and name the fields they read.

**Done by.** The foundation (types.ts, run.ts's helpers, the part signatures) is mine. The per-file typing was split among seven subagents with disjoint files, each held to the rules above. Then I put it on step 1's branch: renames by `git mv`, `.mjs` mentions resolved against the renamed set, and the tests/api entries removed from sources.ts' ALLOWED list.

**Behavior check.** I stripped each new file with `module.stripTypeScriptTypes` and diffed its tokens against the old .mjs. What differs:
- function declarations became typed consts (run.ts's helpers);
- `expect` moved out of a destructuring;
- webhook payloads are read through a typed `hook(d)` accessor;
- ci.ts reads `runner.dispatches` through a typed alias (the same array);
- `String(n)` where a number was passed to `replace`;
- one local renamed (`hook` → `hk`), and one literal list hoisted to a const.

None of these changes what a test sends or checks. The suites themselves are the proof: test:api in the gate, with the same parts and counts.

## Step 1 landed (plat-retire, 2026-12-12)

githost main 5700a35e (4fbd2b96..5700a35e), together with the paths gate (c37954c3). The rebase onto main with record and V2-2 conflicted in CHANGELOG, docs/SELFHOST.md and docs/UI.md. Main's wording won, and the .mjs-to-.ts reference rewrite was rerun. tests/api/record.mjs, new from the record landing, went on ALLOWED as step 2.

The full gate on 5700a35e had 13 of 15 green. unit and ui were red on load, and both were green when rerun alone:
- unit: ci-queue-budget's 7.6 s timeout;
- ui: needs-you showed "just now" against the baseline's "1 min ago", from seed timing.

The postinstall (`node scripts/build.ts --prebuild`) runs under the frozen-lockfile install.

Current: githost main@5700a35e (step 1 landed); gate: green as above; next: step 3 (tests/gh, upgrade, web, signin, billing, serve, selfhost, battery, apps/web tests), after plat-git files and plat-d1's ts-api land.

## Step 2: rebased on main (plat-d1, 2026-12-12)

Rebased after step 1, V2-2 and the record summary landed.
- tests/api/record.mjs (the record part) is converted too, typed by hand with one `Record_` interface for GET /api/repos/:repo/record.
- ALLOWED has no step-2 entries left.
- The stripped-types comparison against main's .mjs files still shows only type-level differences, so the V2-2 and record test lines all came through the merge.

## The Node floor (plat-retire, 2026-12-12)

The lead asked for the lowest Node githost needs instead of 26. The owner then set the line: Node 24, the active LTS. What sets the exact floor within 24:

- **Type stripping without flags:** from 22.18 and 23.6. On a real 22.23.4 and a real 24.15.0 (`npx node@…`), the scripts run with nothing on stderr. No ExperimentalWarning appears, so the `ready` line and every other parsed output are unaffected.
- **Runtime dependencies' engines**, from a scan of every package installed:
  - astro 7.4 and @astrojs/*: >=22.23.4;
  - jsdom 31: ^22.22.2 || ^24.15.0 || >=26;
  - vitest 5: ^22.12 || ^24 || >=26;
  - graphql 17: ^22 || ^24 || >=26;
  - undici 8: >=22.19;
  - wrangler and miniflare: >=22.12.

  On the 24 line, that means **24.15.0**. The odd majors 23 and 25 are excluded by vitest, graphql and jsdom.
- **Node APIs used:** with @types/node pinned to 24.19.5, `tsc -p .` over scripts/ and tests/ is clean, so nothing there needs 26. Earlier it was also clean at 22.20.8, so nothing needs more than 22. The pin is what holds the floor: an API added after 24 fails `pnpm typecheck`.

The floor is `engines.node` `^24.15.0 || >=26.0.0`.

Changes that go with it:
- **CI:**
  - gate.yml runs on githost's own runner, which installs offline, so it checks the machine's Node against the floor rather than downloading one.
  - images.yml (GitHub) uses actions/setup-node@v7 with node-version 24, because its tag step runs scripts/selfhost/images.ts.
- **README, docs/SELFHOST.md and the CHANGELOG line** say 24 (24.15 or later) or 26.

`node --test <dir>` doesn't work on 22: it takes the directory as a module. A glob works on every line, so the gate's paths suite runs `tests/paths/*.test.ts` and apps/web's test script runs `test/*.test.*`. apps/web gives the same counts on 24 and 26 (37 tests: 33 pass, 4 skipped).

**A step-1 bug, found while doing this.** The upgrade test builds and serves its pinned baseline, v0.2.0, from that tree. ui:same serves an older base tree. Step 1 had rewritten those calls to `scripts/build.ts` and `scripts/serve.ts`, which an old tree doesn't have. The gate didn't catch it because the upgrade baseline was cached, so the old tree was never built or served. Both now run the tree's own script: `.ts` if the tree has it, else `.mjs`. Verified by a run with an empty upgrade cache under Node 24.15.0.

Verified: under Node 24.15.0, upgrade passed from an empty cache. The v0.2.0 baseline was built and served from its own build.mjs and serve.mjs. battery and serve passed too.

**Stopgap for a broken Homebrew node.** At one point Homebrew's node 26.8.2 lost its llhttp and simdjson dylibs. Until it is reinstalled, a no-node way to run is the official binary from npm's `node-bin-darwin-arm64` package, put first on PATH (recipe sent to plat-git and pr-type):
`curl -fsSL https://registry.npmjs.org/node-bin-darwin-arm64/-/node-bin-darwin-arm64-24.15.0.tgz | tar -xz`

## Floor, pnpm 12 and a test timeout landed (plat-retire, 2026-12-12)

githost main 4283a47a (4d25ae57..4283a47a, quick, by lead's call):
- **Node floor:** ^24.15.0 || >=26.0.0, as above.
- **pnpm 12.29.0, pinned:** pnpm 12 won't install `--frozen-lockfile` with a `packageManager` pin unless the lockfile records it. It adds a first YAML document to pnpm-lock.yaml, `packageManagerDependencies` with pnpm's per-platform binaries; the dependency graph doesn't change. pnpm 11 switches to 12 by the pin. The gate's suites run with `npm_config_manage_package_manager_versions=false`: they never install, and a pnpm that switches versions needs a download and a writable home directory. In the sandbox that failed before the switch.
- **ci-queue-budget:** a 30 s timeout. It took 5.1 to 6.7 s under load, against vitest's 5 s default.

Gate on the pnpm tip: every suite green, in the full run or alone. signin and unit were red only on timing. api/2 was cut off twice by platform restarts, then went green alone after landing. plat-d1's "before" api logs are in <run>/cache/api-before-plat-retire/.

The old-tree fix landed with plat-git's files-2 (4d25ae57), cherry-picked.

Current: githost main@4283a47a (floor + pnpm 12 + timeout landed); gate: green as above; next: step 3 (stash on ts-step3, based on 5700a35e: rebase onto main, dynamic-import note for tests/api now converted by plat-d1 if landed).

## Reverted, a build-script fix, relanded (plat-retire, 2026-12-12)

The acceptance battery on 4283a47a didn't serve in time, and lead reverted the three commits. platform-lead found the cause, which had been on main since source hashes: crates/source-hash.rs named every hash input in `cargo:rerun-if-changed`, `.cargo` among them, and most checkouts have no `.cargo`. Cargo treats a missing path as changed. So both build scripts reran on every `cargo build`, and both binaries relinked, including on the first `pnpm acceptance:serve` right after the install's prebuild. The battery on 768e5d5, with all of 4283a47a in it, passed 36/36 (serve 228 s), so the Node and pnpm changes were never the problem.

- **Fix (main 2a55632b):** rerun-if-changed only for inputs that exist. The hash inputs are unchanged. Watching the root instead would make it worse: cargo scans a directory recursively, and the root holds target/ and node_modules/. The cost: if `.cargo` appears later, cargo won't rerun for it, and serve's source-hash check refuses the binary until another input changes.
- **Measured:** before, serve after install took 185 s to ready, compiling (fingerprint: `stale: missing ".../.cargo"`). After, in a fresh clone with its own target: a second `cargo build --release` under `CARGO_LOG=cargo::core::compiler::fingerprint=info` logs no stale or dirty unit (0.30 s), and serve is ready in 9 s with nothing compiled.
- **Trap: a CARGO_TARGET_DIR shared across clones.** Path crates get the same unit hash in every clone. Cargo records the include!'d `../source-hash.rs` by absolute path, because it lies outside the crate, and that path is to whichever clone built last. Edits to it in another clone go unseen. That hid this fix until I used a fresh target. One checkout, as the owner runs it, isn't affected.
- **Reland (main 8093971a):** a revert of the revert, rebased on e0827fb4. Owner's path in a fresh clone, Node 26.15.0, pnpm 12.29.0: `pnpm install --frozen-lockfile` 242 s, then `pnpm acceptance:serve` ready in 12 s. paths, tsc and unit were green before and after the rebase. No full re-gate: the battery had passed this code.

Current: githost main@8093971a (source-hash fix + floor, pnpm 12 and the timeout relanded); gate: paths, tsc, unit green, owner's install+serve 242 + 12 s; next: step 3 (stash on ts-step3, rebase onto main after plat-d1's ts-api).

## Step 3: the remaining tests (plat-retire, 2026-12-12)

**astro.config.ts** landed first, on the owner's priority (main 35ce43e1). Astro loads a .ts config as it does a .mjs one. apps/web's tsc now checks it, so its `// @ts-check` went. scripts/build.ts hashes apps/web as a directory, so nothing names the file.

**The rest** landed at main 14a34718: tests/gh, upgrade, web, signin, billing, serve, selfhost, battery, and apps/web/test with its mocks. The method was steps 1 and 2's: `git mv`, mentions resolved against the renamed set, then typing split among four subagents with disjoint files, held to step 2's rules. One reference the resolver couldn't see: tests/gh/run.ts built `cmd-${group}.mjs` in a template, and it now loads `.ts`.

**apps/web/test gets its own tsconfig** (test/tsconfig.json, run by apps/web's `typecheck`). It uses node types with "bundler" resolution, because the tests import the app's own modules, and those import extensionlessly the way the app's bundler resolves them. Under the root config's nodenext, joblog.ts's `import type { CiStep } from "./api"` failed. Importing `./api.ts` instead pulls api.ts's whole Workers graph (cloudflare:workers, the gateway's budget.ts) into a node-typed program, and adding workers types next to node types conflicts (URL, Buffer). So the CI step types moved to src/lib/ci.ts, which imports nothing; api.ts re-exports them, so nothing else changed. test/mock/cloudflare-workers.d.ts declares the one class mock/api.ts uses.

**Behavior check**: as in steps 1 and 2, I stripped each new file with `stripTypeScriptTypes` and diffed its tokens against the .mjs. What remains is type-level:
- parens left from `as` casts;
- `!` assertions;
- arrow assertion helpers turned into declarations so they narrow;
- `catch (e)` read through a typed local;
- values hoisted into consts where narrowing doesn't survive closures;
- snapshot.ts's `r.x = {}; r.x[k] = …` now built in a local and assigned in the same place.

One subagent edit changed a shape, in selfhost's legacy queue (`queues ??= {}`). I put it back to the original with a typed local.

**Gate on 14a34718**: paths, tsc, unit, web, battery, upgrade, signin, gh (every group loaded), billing, serve and selfhost all green. cargo, api and ui saw no change.

**Left:** tests/ui (four files), which design-system converts after its /8. Then ALLOWED is empty, and sources.ts drops the list and refuses any JavaScript outright.

Current: githost main@14a34718 (step 3 except tests/ui); gate: green as above; next: when design-system lands tests/ui, remove ALLOWED from scripts/sources.ts and its test, and tell platform-lead.
