# Strict TypeScript: the plan (platform-lead, 2026-12-12)

The owner's ask, by way of lead: githost's TypeScript at the standard agent-programs is moving to.
- The latest TypeScript.
- oxlint and oxfmt in the gate.
- Strict settings, including `noUncheckedIndexedAccess`.
- No untyped `any`, no ignore or disable comments, and no lazy double casts: proper types instead.

## The standard (lead, from the owner's side; "verbatim" corrected by lead)

githost adopts the owner's standard configuration as its standard, with judgment where githost genuinely differs (its workspace layout, Workers types and the like), and learns freely from vizmode and agent-programs where they do something better. The aim is exceedingly high standards held by judgment, not a copy. The files: `.oxlintrc.json`, `.oxfmtrc.json` and the base tsconfig in agent-programs' repository root. Lead is getting a copy. Until it arrives, work from these settings:
- **oxlint:** `typeAware: true`, the typescript and oxc plugins, and strict type-aware rules (no-explicit-any, no-unsafe-*, strict-boolean-expressions, no-floating-promises, consistent-type-imports, …).
- **oxfmt:** printWidth 80, double quotes, trailing commas everywhere, semicolons.
- **tsconfig:**
  - the existing `strict`, `module nodenext`, `target esnext`, `verbatimModuleSyntax` and `erasableSyntaxOnly`;
  - plus `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noUncheckedIndexedAccess` and `noUnusedLocals`.

Beyond the toolchain, githost is held to the owner's project conventions generally, as agent-programs adopts them (lead, 2026-12-12). githost began as an eval meant to be thrown away, so its conventions were never pressed. When lead sends agent-programs' adopted files and its notebooks/design.md note "Following vizmode", what applies to githost gets folded in here.

Below is only how the code is brought up to that standard, and in what order. The pieces' "configs" are these files, not choices.

## Where githost stands (main, 2026-12-12)

- **TypeScript:** 7.0.2, which is the latest on npm today. `strict` is on in the three projects: the root (scripts and tests), `apps/gateway` and `apps/web`.
- **Versions on npm today:** oxlint 1.97.0 and oxfmt 0.82.0. Neither runs in githost yet.
- **Not yet clean:**
  - `noUncheckedIndexedAccess` is off.
  - `any` appears in 17 files.
  - There are 159 `as unknown as` casts.
  - There is one disable comment, `apps/web/test/ui.test.ts`.
  - Four `tests/ui` `.mjs` files remain. design-system converts them after its /8.

## Principles

- **Main keeps building and serving.** Every piece lands quick: none needs main to hold still.
- **A rule turns on in the gate only once main passes it.** Before a rule or the reformat lands, the leads whose open branches it would fail are told, along with the one command that rebases a branch. It lands once main passes. There is no waiting period: the program moves in hours (lead).
- **Real types, not quieter casts.**
  - Index access narrows with a check.
  - Boundaries (JSON, DO RPC, `env`) get one typed parse each.
  - A double cast is replaced by the type it was hiding, or by a guard.
- **No suppressions.** A rule that is wrong for githost is turned off in the config, with the reason written there, rather than disabled line by line.

## Pieces, in order

1. **The tooling, off by default.**
   - oxlint and oxfmt are added as pinned dev dependencies, with configs, and with `pnpm lint` and `pnpm fmt:check`.
   - The gate doesn't run them yet.
   - **Measure:** violations per rule, and the size of the format diff.
2. **The formatter, in one mechanical commit.**
   - oxfmt (printWidth 80) reformats the whole tree in a single commit, listed in `.git-blame-ignore-revs`.
   - That commit touches every file. So:
     - leads get notice;
     - its moment is picked by the landing queue (right after whatever is landing then), not by waiting for quiet;
     - `scripts/fmt-rebase.ts` (or one documented command) rebases an open branch by reformatting it rather than hand-merging.
   - `fmt:check` turns on in the gate the same day.
3. **oxlint's correctness rules in the gate.** Main is fixed first, then they turn on.
4. **The tsconfig flags, one project at a time:** root, then web, then gateway, each with the base tsconfig's flags. That's `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` (the two big ones), plus `noImplicitOverride`, `noImplicitReturns` and `noUnusedLocals`. Each project is fixed with real narrowing and real optional types, then switched on. The apps' and root's tsconfig extend the base.
5. **`any` and double casts, by area:** gateway, web, then scripts and tests. Each area lands on its own.
6. **The bans turn on** once main has none:
   - oxlint's full type-aware rule set from the given config;
   - a gate check that refuses `as unknown as`, and every `eslint-disable`, `oxlint-disable`, `@ts-ignore`, `@ts-expect-error` and `@ts-nocheck`.

   The same check that refuses JavaScript (`scripts/sources.ts`) holds these, with no list.
7. **`tests/ui`:** design-system converts these after its /8. Then plat-retire's no-JS change (approved) lands, and every check is on.

## Staffing

- **plat-retire** owns the tooling and the rules, pieces 1–3 and 6. It did the three TypeScript steps.
- **plat-d1** owns the gateway's index access, `any` and casts, pieces 4–5, once its binary cache lands.
- **Pieces in other projects' code** are done by platform's workers. Each lead is told which of their files changed, so open branches rebase knowingly.

## Measurements

### Piece 1: tooling and first counts (plat-retire, 2026-12-12)

Measured on githost main 14a34718 plus proposal/plat-retire/ox-1. The pins are oxlint 1.97.0, oxlint-tsgolint 7.0.2009 (the type-aware backend) and oxfmt 0.82.0, all exact.

The configs are the notebook's settings until lead's copies arrive.
- `.oxlintrc.json`:
  - plugins typescript and oxc, `correctness` as error, `options.typeAware`;
  - as errors: no-explicit-any, no-unsafe-{argument,assignment,call,member-access,return}, strict-boolean-expressions, no-floating-promises, no-misused-promises, await-thenable, consistent-type-imports and no-unnecessary-type-assertion;
  - ignored: dist, .astro, gateway build, target and .wrangler.
- `.oxfmtrc.json`: printWidth 80, double quotes, trailing commas `all`, semicolons. oxfmt honors .gitignore and skips lockfiles.

oxlint type-aware finds each file's nearest tsconfig on its own. A full run over 554 files takes about 4 s.

**Lint, the full set: 8,618 diagnostics.**
- By area: apps/gateway 6,758, tests/ui (still .mjs) 820, apps/web 301, tests/api 249, the rest under 70 each.
- By rule:

| rule | count |
|---|---|
| no-unsafe-member-access | 2,667 |
| strict-boolean-expressions | 1,951 |
| no-unsafe-call | 1,561 |
| no-unsafe-assignment | 944 |
| no-unsafe-argument | 411 |
| no-unsafe-return | 349 |
| no-unnecessary-type-assertion | 266 |
| (correctness, below) | 383 |
| no-explicit-any | 57 |
| no-misused-promises | 16 |
| consistent-type-imports | 13 |

**Lint, `correctness` only (piece 3): 383 diagnostics.**
- By rule:
  - eslint no-unused-expressions 96;
  - no-base-to-string 60;
  - restrict-template-expressions 51;
  - no-floating-promises 50;
  - eslint no-unused-vars 39;
  - await-thenable 23;
  - unbound-method 18;
  - require-array-sort-compare 13;
  - no-useless-escape 10;
  - no-redundant-type-constituents 9;
  - no-control-regex 8;
  - six others, 1 to 2 each.
- Of these, tests/ui has 2. The rest are on main's TypeScript.
- One is a parse error, TS(2499), in apps/gateway/test/env.d.ts: `interface Env extends import("../src/env").Env {}`. tsc accepts it, but oxc's parser and oxfmt refuse it, so oxfmt can't format that file until it's rewritten (an `import type` and a named extend).

**Format: what printWidth 80 does.**
- `oxfmt --list-different`: 448 of the tree's files.
- `oxfmt` over the tree: 439 files, +106,177 / −27,268 lines. Most of it rewraps lines that were written about 150 wide.

| kind | files | + / − |
|---|---|---|
| .ts | 393 | +102,461 / −25,706 |
| .tsx | 2 | +561 / −81 |
| .md | 14 | +925 / −674 (tables realigned, lists) |
| .css | 12 | +748 / −156 |
| .json / .jsonc | 11 | +365 / −302 |
| .toml | 3 | +47 / −9 |
| tests/ui .mjs | 4 | +1,070 / −340 |

- oxfmt doesn't format .astro (140 files); rustfmt has the .rs.
- The reformat roughly quadruples the TypeScript's line count. That's the owner's printWidth, so it stands.
- What it means for piece 2: one commit, about 100k lines. Every open branch conflicts on nearly every TypeScript file it touches, so the one-command rebase (reformat each commit of the branch, then rebase) carries piece 2.

**`pnpm lint` and `pnpm fmt:check`** both run and both fail on main today. The gate runs neither.

### Pieces 4–5 baseline (plat-d1, 2026-12-12, githost main after TS step 2, tsc 7.0.2)

Errors each flag adds alone, per project (`tsc --noEmit -p <project> --<flag>`):

| project | noUncheckedIndexedAccess | exactOptionalPropertyTypes | noImplicitOverride | noImplicitReturns | noUnusedLocals |
|---|---|---|---|---|---|
| root (scripts, tests) | 587 | 25 | 0 | 7 | 8 |
| apps/web | 48 | 10 | 0 | 0 | 0 |
| apps/gateway | 422 | 76 | 10 | 0 | 27 |

Casts: 15 untyped `any` (`: any`, `<any>`, `as any`, `any[]`), and 157 `as unknown as` (155 in apps/gateway, 1 in scripts/backup.ts, 1 in apps/web).

Order: apps/web first (smallest, proves the base config), then the gateway, then the root. Each project lands on its own after plat-retire's reformat is on main, so the fixes don't conflict with it.

The base config follows the owner's files as the standard, with judgment where githost genuinely differs (workspace layout, Workers types, generated files), and borrowing from vizmode and agent-programs where they do better (lead, 2026-12-12). Each deviation and its reason is listed here as piece 4 lands.

### Piece 2: the reformat (plat-retire, 2026-12-12)

githost proposal/plat-retire/fmt-1 is three commits on main b6a5cd1e (piece 1):
- the scope, plus the one file oxc couldn't parse;
- the reformat;
- the gate suite, .git-blame-ignore-revs and the rebase tool.

**Where githost departs from the settings, and why** (lead: judgment over a copy):
- **Code only: .ts and .tsx, and tests/ui's .mjs until it converts.** `pnpm fmt` and `fmt:check` name these globs, so the owner's .oxfmtrc can be dropped in unchanged.
  - Prose (.md), JSON, CSS and TOML stay as written, on platform-lead's call: prose is wrapped by its authors.
  - **.astro stays out.** oxfmt can format it, through prettier-plugin-astro, given `@astrojs/compiler-rs`. I tried it, and the markup changes moved rendered text: 8 of the ui suite's 48 shots differed (the people page, 390–490 px each), and a web check that reads a sentence failed. Whitespace in markup is content, so formatting it needs its own pass with new baselines, decided by design-system. It is not part of a mechanical reformat.
- **`embeddedLanguageFormatting: "off"`.** oxfmt reformats template literals tagged by a comment. The GraphQL SDL (`/* GraphQL */` in api/graphql/schema.ts) grew by 2.6 kB, which changes a runtime string. A formatter changes layout, not strings.

**Proof the reformat changes no behavior.** Every changed file was minified by esbuild before and after the reformat, and the outputs compared:
- 397 of the 398 files are identical.
- The exception is islands/ActivityFeed.tsx: a JSX text "was " became "was", " ", which renders the same.

**Two passes.** oxfmt 0.82 isn't idempotent on a few long signatures with object return types: 7 files change on a second pass, then settle. The reformat ran it twice, and fmt-rebase formats twice.

**apps/gateway/test/env.d.ts:** `interface Env extends import("../src/env").Env {}` became a named `import type` inside `declare global`. tsc took the old form, but oxc refuses it. No tsc program includes the file (gateway's tsconfig includes `src` only), and vitest reads it for types alone.

**The rebase command**, for a branch that predates the reformat, run in its checkout with a clean tree:

    git fetch && git show origin/main:scripts/fmt-rebase.ts > "${TMPDIR:-/tmp}/fmt-rebase.ts" && node "${TMPDIR:-/tmp}/fmt-rebase.ts"

It works in three steps:
1. It plain-rebases onto the reformat's parent. A conflict there is a real one.
2. It replays each commit onto the reformat, taking the files that commit changed and formatting them. The reformat is the same formatting of the same parent, so the replay can't conflict.
3. It then says to `git rebase origin/main` as usual.

It installs oxfmt (`--ignore-scripts`) if the branch predates it. Tested on a scratch branch with an edit, an added long line, a deleted .ts and a new .md: two commits were replayed, the result passes `fmt:check`, and the diff against the reformat is exactly the branch's change.

**Size:** 398 files, +103,133 / −25,601 lines.

### Piece 4 as built (plat-d1, 2026-12-12; local until the reformat lands)

`tsconfig.base.json` at githost's root holds only what every project shares: `strict`, the five flags, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, `isolatedModules`, `skipLibCheck`. Deviations from the owner's base, and why:
- **No module, target or lib in the base.** githost's projects genuinely differ: the root runs under Node (nodenext, `.ts` imports, erasable syntax), the gateway is a Worker (bundler resolution, workers types), apps/web extends Astro's strict config (an `extends` array: Astro's, then the base). Each project keeps its own.
- **`noFallthroughCasesInSwitch` added:** free (no errors anywhere) and in the spirit of the standard.

Progress: apps/web and its tests pass (58 + 34 errors fixed). apps/gateway passes (535 fixed, its 426 tests green). The root (scripts, tests) has 812 to fix, more than the baseline's 627 because TypeScript step 3 brought more tests in.

Found on the way:
- **apps/gateway/test is type-checked by nothing:** the gateway's tsconfig includes only `src`, and vitest strips types. Under the base it has 367 errors (159 of them one Env mismatch). It gets its own tsconfig and joins `pnpm typecheck` as the next step of piece 4.
- **Type-only imports must say `import type`:** under `verbatimModuleSyntax`, `import { type A, type B }` still loads the module at runtime. Written into a cycle (pulls/protection → api/v3 → issues → pulls), it broke 56 test files. oxlint's consistent-type-imports should hold this once plat-retire turns it on.
- **Route parameters:** one leaf helper, `apps/gateway/src/api/param.ts` (no imports, so any route table can use it without joining the cycle through api/v3); a missing parameter is a routing bug and throws.

**Found by the full gate, fixed before the reformat** (in the scope commit, so the reformat stays pure layout):
- **JSX text that runs into an element** (`opened <a>`, ` in <a>`, `was <span>`, seven places in islands/ActivityFeed.tsx). When oxfmt wraps such a line, it splits the text into `opened{" "}` plus a newline: two text nodes, so the server renders `opened<!-- --> <a`, and tests/web's markup check failed. Written as `{"opened "}`, the text stays one node, and the minified output equals the original. oxfmt keeps a string child whole.
- **apps/web/test/routes.test.ts** read nav.ts's `TOP_LEVEL` array literal with `JSON.parse`, and the reformat adds a trailing comma. The test now strips it.
- **The ui suite's date failures were the clock, not the reformat.** Invitation expiry dates and commit day groups moved a day when UTC passed midnight. main's later baselines fixed it, and ui passed on the rebuilt branch.

**The gate on the rebuilt branch** (on main 2f3ff8bf, GITHOST_BIN_CACHE set): every suite green. signin went red once on a tampered-state timing check and passed alone. The minified comparison shows 402 files, 0 differences.

### Piece 4 landed (plat-d1, 2026-12-12)

githost main 48741be5 (8f9a1227..48741be5), after the reformat via fmt-rebase. In it: web, the gateway's src, the root, the gateway's test (now type-checked, 367 errors, 178 of them from an Env augmentation that never took effect), the selfhost stand-in's lifecycle fix with a test, and main's new MCP files. Full gate green except ui, which failed on clock text only: /-/ui's Date.now() day groups, and the Overview's "just now" against "1 min ago". Both are recorded in LANDING.

How it was done: four parallel agents per project, each on a disjoint file set, under one written brief (no casts, `!`, `any` or suppressions; no I/O; tests never weaker), with my review of every diff. Two things review caught:
- A runtime import cycle. Agents wrote `import { type A, type B }`, which under verbatimModuleSyntax still loads the module, and it closed a cycle that broke 56 test files.
- Three copies of the same route-param helper. They are now one leaf module, api/param.ts.

### Piece 5 baseline (after piece 4)

155 `as unknown as` (150 in apps/gateway, about 125 of them in its tests) and 21 explicit `any` (GraphQL resolvers and dispatch, pulls/gate.ts, tests/api/mcp.ts). The src classes:
- DO SQL rows: `.toArray() as unknown as Row[]`, where `sql.exec<Row>` is the typed API.
- wasm `Instance.exports` and `ctx.exports`: a guard checks the functions are there.
- `env` looked up by binding name, the queue consumers' batch types, and D1's `Rows<Q>` plumbing.
- OIDC discovery JSON, which needs a parse.
- `RepoEvent` over DO RPC: its `Record<string, unknown>` payload isn't Serializable, so the stub types it `never`.

### Piece 5, source half, landed (plat-d1, 2026-12-12)

githost main 50f57aaf. Outside apps/gateway/test there is no explicit `any` and no `as unknown as` left. 63 casts removed, 3 added. Decisions worth knowing:
- **D1 `batch()`** is a typed overload over a looser implementation. A mixed tuple of query results can't be typed without either a cast or an overload, and the overload is documented in place, the way `Promise.all` is typed.
- **Queue bodies that aren't QueueBody** are checked per message. A malformed one is retried alone and logged, so it can't hold its batch back. The agent's first version failed the whole batch, which a poison message would have blocked until it reached the dead-letter queue.
- **RPC stubs type a non-Serializable return as `never`**, which is where most of the old double casts came from. The cure is a serializable type: event payloads are `Json` (src/json.ts; interfaces, because a recursive alias trips TS2589 in Serializable<T>), and decisions are `DecisionJson`.
- **SEARCH_INDEX** is `Queue<SearchMessage | QueueBody>`, because the router really sends both.

Left for the tests half: 112 `as unknown as` and 4 `any` in apps/gateway/test, and a serializable result for `Repo.ci`/`ciOp`, which lets plat-retire's `repoCi` wrapper go. It builds on plat-retire's lint fixes.
### Piece 3: the fixes landed (plat-retire, 2026-12-12)

The correctness fixes landed on main at ba15a6cb. Main now passes `oxlint -A all -D correctness`, with two exceptions. tests/ui is fixed by design-system's ts-ui conversion. `apps/web/src/lib/critters/colony.ts` is vendored and kept unchanged, so the lint-suite commit adds it to ignorePatterns. The `lint` gate suite lands after ts-ui.

### Piece 5, tests half (plat-retire, 2026-12-12)

This came over from plat-d1. apps/gateway/test now has no `as unknown as` and no explicit `any`; there were 112 and 4. The `as never` casts that leaned on them went too. What worked, for whoever does piece 6:
- **`Repo.ci` answers `Json`.** Its results were already JSON in practice, and only four types stood in the way: CiError, Dispatch, Held and Notify were interfaces. An interface has no implicit index signature, so it isn't assignable to `JsonObject`; the same fields written as a type alias are. A dispatch's `inputs` became a `JsonObject`. With that, the RPC stub types `ci` honestly and `repoCi` is gone.
- **The pool's `env` is already the gateway's `Env`** (test/env.d.ts), so 29 casts were deleted outright.
- **Fake queue batches** come from test/batch.ts, typed `MessageBatch<T>`, with `metadata` included.
- **Queue bodies** are built by builders that return `RepoEvent`, `OrgEvent` or `StateMessage`. Several bodies turned out to be missing fields the type requires, such as a state message's `id` and a subject's `url`.
- **Private members** are reached by element access (`r["facts"]`). TypeScript allows it and keeps it typed.
- **test/env-with.ts** swaps a few bindings for fakes that have only what the code under test calls. `Fakes<F>` checks each fake against its binding. What it can't check is that the code calls nothing more: a generic spread is typed as an intersection. That is the one place where the types promise more than they check, and the file says so. A call the fake leaves out fails the test at run time.
- **Single `as` remaining:** narrowing a `Json` answer to a test's expected shape (`stub.ci(...)`, `r.json()`), and `MessageBatch<QueueBody>` in queue-budget's `count()`, which mirrors src/index.ts's own dispatch. The `Consumer` type could take `MessageBatch<unknown>`; that is a src change for piece 6.
- **Not yet:** `!` assertions remain in several gateway tests, and a `Reflect.get` in search-walk's counting proxy. Piece 6's rules will name them.

## Piece 6: the owner's conventions for absence (plat-retire, 2026-12-13)

**The owner's decision** (via lead, 2026-12-13): strict-boolean-expressions with every allow option false. No implicit truthiness for strings, numbers, nullable objects, nullable booleans or any: "Not a fan of implicit boolean conversions. Needlessly unclear. They mask intent. And are susceptible to sneaky bugs." This replaces platform-lead's earlier call. Then, on how to fix the sites: "Be extremely deliberate with your types. Don't just go bloating the code with excess variant checks. Change interfaces if you need to. And never use `?:` as a shorthand for `| undefined`." Measured on main 2238da39: 4,838 sites (apps/gateway/src 3,513), 1,318 `?:` declarations in apps/ (10 of them paired with `| undefined`), and about 2,400 `| null` annotations.

**The conventions githost holds.** Each state has one representation, so a check exists only where a value can really be absent.

**The rule in one sentence** (platform-lead, 2026-12-13, for every family): null on any JSON wire (githost's own API, GitHub's, the engine's) and in SQL rows; undefined everywhere inside. Wire types say `| null`, and conversion happens at the boundary.
1. **Inside githost, absence is `undefined`.** This covers scalars (`boolean | undefined`, `number | undefined`, `string | undefined`), objects (a lookup that finds nothing answers `undefined`, as `Map.get` and `Array.find` do) and generics. `null` isn't a second spelling of "not there".
2. **Two boundaries keep `null`, because the other side spells it that way.**
   - **SQL rows** (DO SQLite, D1). A nullable column arrives as `null`, and its `*Row` type says `T | null`. The function that turns a row into the domain type converts once.
   - **Wire shapes** (GitHub's REST, GraphQL and webhook JSON that githost emits or reads). `null` goes exactly where GitHub sends `null`; the charter keeps GitHub's wire values as GitHub spells them. These types are built at the edge from domain values, and nothing inside branches on them.
   - **githost's own JSON APIs and the engine's JSON** (`/api` shapes such as RecordSummary, Board and Decision; the Rust engine's serde output). These are documented wire formats that web, MCP and agents read, and JSON has no undefined, so absence stays `null` there and a condition on them says `=== null`. Changing one to omit keys is an API change, not a typing fix (plat-record's call, agreed by plat-retire, 2026-12-13). Watch JSON.stringify: an internal `undefined` dropped into one of these shapes silently removes a key that was `null`, so convert at the response boundary (`x ?? null`).
3. **`?:` is paired with `| undefined`:** `x?: T | undefined` (absent or explicitly undefined), the default for option bags and partial inputs. A bare `x?: T` (absent, never undefined) is kept only where the property is read with `in` or `Object.hasOwn`, as a patch where "present" means "set". The declaration says so in a comment.
4. **Required where always present.** A field that every producer sets is required. A row type's columns are all required: `SELECT` always returns the column, and a nullable one is `T | null`, never `?:`.
5. **Absence is defaulted once, at the boundary.** A query parameter, header, form field or env var that is empty or missing becomes `undefined` (or its default) where it's parsed, when "empty" and "missing" mean the same there. Code past the boundary doesn't test for `""`.
6. **Then the checks say what they test:** `x !== undefined`, `count > 0`, `flag === true`, `s !== ""` only where an empty string is a real value distinct from absence. If a site would need two or three guards, the type is fixed upstream instead.

**How it lands.** In reviewable pieces by type family, each with its sites fixed: CI store types, records and summaries (pulls, issues, repo), accounts and registry, events and notifications, search, API/v3 shapes, DO RPC results, web lib types, then scripts and tests. The rule turns on at the gate with the last piece. platform-lead reads the first piece's diff before it lands.

### Piece 6: the family map (who has what)

The first map's areas are done for strict-boolean: api, auth, ci, accounts, events, pulls, issues, repo, search, tenant, tests and scripts (plat-retire, plat-record, plat-git, plat-d1).

**What's left, measured on main a79cd53a** (plat-retire, 2026-12-13). The full rule set is .oxlintrc's rules with every strict-boolean allowance false, plus no-unnecessary-condition, over every file. It gives 1,793 findings:
- **By rule:** strict-boolean-expressions 1,036; no-unnecessary-condition 274; no-unsafe-* 375; no-unnecessary-type-assertion 76; consistent-type-imports 16; no-misused-promises 15.
- **Why so many:** the first map missed whole directories, and the families counted strict-boolean only.

**The map from here** (platform-lead, 2026-12-13). Each owner fixes every rule in their directories, types first:
- **plat-retire:** gateway/src root files (git.ts 47, index.ts 20, imports, mirror, d1, internal, treemirror, retention, budget, packstore, wire), code/ (97), hooks/ (36), forks/ (23), and the gate.
- **plat-record:** releases/ (101), provenance/ (37), overlap/ (44), plans/ (49), and gateway/test's other rules (about 226).
- **plat-d1:** signin/ (95), billing/ (46), web/src (lib 239, islands 42, the rest; tell design-director and pr-type before starting), tests/api's other rules (228), and scripts and the other suites (about 100).
- **plat-git:** mcp/ (66 and the rest), after step 5.

**The gate:** each rule turns on the moment main reaches 0 for it, so progress locks in. consistent-type-imports and no-misused-promises are likely first. The scripts/sources.ts check (as unknown as, lint and compiler directives, no list) goes on first: main had two sites, and its branch removes both.

**consistent-type-imports in ambient files** (platform-lead, 2026-12-13): `**/*.d.ts` gets an override that sets `disallowTypeAnnotations: false`. An ambient declaration file can't name a module's type any other way without becoming a module itself. apps/web/src/env.d.ts's `declare module "virtual:docs-search"` can't import a relative path either (TS2439). Splitting the file would add one to work around the rule, with no reader better off. Everywhere else, `import("…").T` annotations stay refused.

**.astro files are unchecked** (plat-retire, 2026-12-13; issue astro-frontmatter-unchecked.md). Today nothing type-checks or lints the frontmatter and scripts of .astro pages and components. The web typecheck is plain `tsc`, which doesn't read .astro, and oxlint doesn't either. So "web/src at 0" means its .ts and .tsx files. The one check that does read .astro is scripts/sources.ts (double casts and directives).
- **Type checking is blocked on TypeScript 7.1.** `astro check` (@astrojs/check 0.9.12) refuses TypeScript 7.0 and asks for 6. Its successor, @astrojs/ts-content-mapper, lets `tsc --noEmit --runExternalCode` check .astro through a `contentMappers` entry in tsconfig, but it needs TypeScript 7.1+. npm's latest is 7.0.2. When 7.1 ships, add the mapper to apps/web's tsconfig and the flag to its typecheck, measure, and fix.
- **Lint rules:** none until oxlint or tsgolint reads .astro.
- **Not done:** moving logic out of frontmatter for the tools' sake (platform-lead: logic goes where it reads best).

To measure: add `"typescript/no-unnecessary-condition": "error"` to .oxlintrc.json, set the strict-boolean allowances to false, then run `npx oxlint -f json > x.json` and group by `filename` and `code`.

**Deferred across families, so they don't fall between them** (2026-12-13):
- From events (plat-git): Reader, RepoSummaryRow, RepoListItem, IndexedReview and OutEvent (events/feed.ts), and tenant-reads' `number | null` lookups. These belong with tenant and search, which go to plat-retire with accounts unless reassigned.
- From CI (plat-retire): `Who` (ci/store.ts), which repo/decisions.ts takes structurally (plat-record, with decisions); the retention protocol's `number | null` returns (src/retention.ts, with its test); and `CiEvent.action: string | null`, which follows emitRepoEvent (plat-git, with events).
- From accounts and registry (plat-retire): `parseRepo`'s `RepoName | null` (accounts/names.ts, 41 callers in pulls, search, api and auth: whoever converts the most callers takes it), `tenantsOfLogins` (`Map | null`, read by events/queue.ts and tenant-reads), `Written.bookmark` (d1.ts's `wrote`), `billingAccess` and `stripeConfig` (billing), the Account DO's public RPC answers (still `null`: the DO-RPC pass), and the wire- or row-shaped AccountInfo, AccountRef (its `ownerType?` should be a required column) and AccountItem.
- From api (plat-d1): Subject.chain and actor.chain become a required ChainLink[], RepoPolicy.ownerId and botOwner undefined-only, currentMeter() and RateState undefined (auth: plat-retire); OutEvent.agent_id (with events' feed types: plat-retire); AccountLike and RepoLike (api/shapes.ts) move to `id: number | undefined` with 0 no longer "no id" (simpleUser and repoShape become `id ?? provisionalId(...)`), and their other optionals narrow as their feeders convert (plat-retire, handed over by plat-d1).
- From code, hooks and forks (plat-record, 2026-12-13): `V3Ctx.full` (`RepoName | null`) and `V3Ctx.key` (`string | null`) are internal and should be undefined; better still, a repository route's context should carry them as required fields, so the check isn't needed at all. Today `routeRepo(c)` (api/v3.ts) checks it in one place. 30 `c.full!` sites outside code/ and hooks/ still assert it instead (owners: api/, pulls/, issues/, ci/ and others). The internal hook lookups, resolveRef and Adopted.pack answer undefined as of githost main 574cf3c4.
- From events, for platform-lead's two points: the repo and org `id` sentinel (0 for "no id") becomes `id: number | undefined`; and whether a stored tenant 0 meant "no tenant" (plat-git).

**Settled in tenant and search** (plat-retire, 2026-12-13):
- Events' deferred types: Reader's limits are required, `repos: string[] | "all"` and `grant: number[] | "all"` (platform-lead's call: in an authorization type, "absent means unlimited" widens the day someone forgets the field; "all" names it). `home` is `number | undefined`. Search.readable and directoryRepoPage's `only` follow the same shape. OutEvent.agent_id is required `number | null`. RepoSummaryRow, RepoListItem and IndexedReview are wire shapes (the summary queue, /api/repos), so their nulls stay. tenant-reads' lookups answer `number | undefined`, and so does Subject.ownerId.
- Search's parsed queries (MetaQuery, Range, ParsedQuery, Page) use undefined. The code index's manifest is undefined when absent. RepoSearchRes keeps its optional per-kind fields: splitting it by kind belongs to the DO-RPC pass.
- Still deferred: the Repo/Tenant DO RPC answers that use null (`principals`, `people`, `roles`, CommitWalk), and `parseRepo`'s `RepoName | null`.

**A guard tsc doesn't give** (plat-retire, 2026-12-13): after a field moves from `T | null` to `T | undefined`, TypeScript still accepts `x !== null`, which is now always true. In search it would have pushed `undefined` into SQL arguments. tsgolint's `typescript/no-unnecessary-condition` reports it ("types have no overlap"). Run it on each piece's files, for example `npx oxlint --type-aware -A all -D typescript/no-unnecessary-condition <paths> | grep 'no overlap'`. Main has 14 such sites before piece 6's remaining families, all defensive checks on non-null types (ci/, can.ts, emit.ts, graphql/plan.ts), with no stale conversion among them. I recommend the full rule set include no-unnecessary-condition, or at least that its overlap check run in the gate.

**Landed** (plat-retire, 2026-12-13): tenant and search on githost main at 7aa0d8a7; the guards at 17c9c20c.

**Own keys only** (plat-retire, 2026-12-13): a record indexed by an outside string finds Object.prototype's members. `ACTIONS["constructor"]` was a function, not undefined, and `SORT["constructor"]` made the search and CI sort tables answer 500. The guards landing reads such tables through `ownValue()` (src/own.ts) or `Object.hasOwn`, and parses dispatch-token claims as unknown. plat-record made a repository's collaborators a Map (9b44fde7). Where you index a Record by a string from outside (a query, a path, a login), use ownValue or a Map.

### Piece 6, api family, landed (plat-d1, 2026-12-13)

Landed on githost main as fcbe13fc. apps/gateway/src/api/*.ts (253 sites), api/graphql/ (165) and api.ts (87) went from 505 to 0 under all-false strict-boolean-expressions. Three subagents worked in separate clones (REST, graphql, api.ts), and I reviewed each diff before combining. platform-lead and plat-retire read the REST and api.ts half first.

- **Where absence is decided:**
  - http.ts `header()` treats missing and empty as unset.
  - Query parameters go through issues/http `query()`.
  - Path segments: "" becomes undefined where the path is split (orgs.ts, api.ts repoRoutes, v3's matcher).
  - A decision's question: missing, null and "" are all none, at the body parse.
  - GraphQL client arguments: `given()` once at each resolver's argument read, because a client can send "" for a String, ID, DateTime or GitObjectID.
- **The wire:** githost's own wire values (merged_at, commit_id, shas, default_branch) are never "", so they're tested `!== null`. Wire texts go out through shapes.ts `textOrNull`, where "" becomes GitHub's null.
- **Pitfall, the first graphql pass:** it kept truthiness alive through a `nonEmpty()` helper at 32 sites. The refinement split those sites into our own values (`!== null`) and client arguments (one boundary each).
- **Kept on purpose, each with a comment:** 0 as "no id" in simpleUser/repoShape (plat-retire takes it with AccountLike's feeders: `a.id ?? provisionalId(…)`); `limit=0` as the default; a provisional id hash of 0 becomes 1.
- **Rebased onto the auth piece:** at my sites, botOwner, the meter and Subject.chain are undefined-only.
- **Left for other families:** AccountLike's optionals take null and undefined (rows and domain types both feed them); `parseRepo` still answers null; repo/decisions' question is still null.

### Piece 6, scripts and tests, landed (plat-d1, 2026-12-13)

On githost main in two landings: scripts, tests/web, tests/ui and apps/web/test, then tests/api (294 sites) and every other suite (battery, billing, gh, selfhost, serve, signin, upgrade and tests/port.ts: 234 sites), ending at a79cd53a. The strict-boolean count over tests/, scripts/ and apps/web/test is 0. apps/gateway/test is plat-record's and landed separately. All the touched suites passed on the landed tree's parent, and after the last rebase I reran fmt, tsc and lint.

- **Assertions take a boolean** (`expect(c: boolean, msg)`, `assert(cond: boolean)`): each says what it compares. `asserts c` still narrows captured values.
- **Environment variables** have one form per suite: scripts/env.ts `env(name)` (empty is unset) for scripts, and `envOr(k, fallback)` in the suites. Optional config goes into serve.ts through `varIfSet`.
- **Meaning changes, deliberate:** selfhost's queue-name check now fails an empty `dead_letter_queue`, because an empty name is a misconfiguration, not an absence. In battery, `errMsg` prints a thrown `""` or `0` as itself. Everywhere else the old truthiness was kept exactly (NaN pids as 0, CLI `= ""` defaults so an empty argument is still a usage error), or the "" and 0 cases were shown not to occur.
- **Lesson: clones that share a `CARGO_TARGET_DIR` break each other's gates.** One clone's build replaced the engine binary under another clone's gate ("githost-engine built from other sources"), and five suites failed at serve startup. Give each clone its own target dir.
- **Lesson: a check added after its family's piece lands comes back as a site.** One arrived in tests/web from main's board check between my two landings. Nothing stops that yet: the gate's lint runs correctness rules only, and .oxlintrc.json's strict-boolean-expressions still allows strings and nullable objects. Once every family reaches 0, I recommend switching .oxlintrc.json to all-false and having the gate run it, so a new site fails lint instead of waiting for the next count.

### web/src: what "at 0" covers (plat-d1, 2026-12-13)

- **Only .ts and .tsx.** oxlint doesn't read .astro, and frontmatter isn't type-checked yet (issue astro-frontmatter-unchecked).
- **colony.ts counts.** It's vendored from brand's kit. brand-lead fixed the kit's 31 findings, checked that 243,242 renders were byte-identical, re-vendored it unchanged and took it off ignorePatterns (githost e571c114). The copy is never edited; fixes go to the kit.
- **The guard working:** web's strict pass first rewrote `a.on_behalf_of` truthiness as `!== null`. A stranger's pull request has no `on_behalf_of` at all, because auth/strangers.ts removes it, so the signed-out pull request page would have answered 500. The web suite caught it before anything landed. The wire type now says the field can be absent (`?: … | null | undefined`).

### Piece 6, plat-d1's share at 0 (plat-d1, 2026-12-13)

On githost main at 80de5084, with every rule strict, these have 0 findings: signin/, billing/, apps/web/src (.ts and .tsx, colony.ts included), apps/web/test, tests/ and scripts/. The only exception is env.d.ts's three `import()` annotations, which the `*.d.ts` override covers.

The landings, in order:
- own-key lookups in the API (d1f836c4)
- no-misused-promises (abc84c3d; the first rule turned on at the gate)
- web/src (f0f3f241)
- signin and billing with the seal fix (4d0cecc9)
- CI upload MACs (000b9705)
- tests and scripts (80de5084)

**Found on the way:**
- **Security:** `unseal` accepted the empty secret, so with AUTH_SECRET unset OAuth consent would have trusted forged requests. An empty secret now verifies and seals nothing, with a forgery test. The CI upload MACs fail closed the same way, through `internalSecret()`.
- **A permission named `constructor`** made an invitation that granted nothing. It now gets 422, through `ownValue`.
- **A one-in-64 flake** in signin's "tampered state" check.
- **A ui shot expecting 200 from a private repository signed out.** critter-preview's; fixed as 404.

**Lessons:**
- **Run at most two gates at once.** Four concurrent gates made gateway unit tests fail with "Network connection lost", and api/2's overlap check flaked.
- **The gate skips ui when nothing under apps/web or tests/ui changed.** To check main's own ui, run `node tests/ui/run.ts --serve --rule all --every-page`.
- **A flag set inside a `replace()` callback reads as always false to TypeScript.** Compare the text before and after instead of casting.
- **tests/api's `call<T>` types `json` as T, but it's null for a non-JSON body.** toolCall refuses that at its boundary. Elsewhere, a failing check on a non-JSON answer throws a TypeError instead of printing its message. A follow-up, if anyone wants clearer failures: `json: T | null`, with each read narrowing.

### Piece 6 done: main at 0, the gate runs the whole config (plat-retire, 2026-12-13)

githost main at 54d15cb8: `pnpm lint` (the whole .oxlintrc.json) finds 0 in 644 files under 109 rules, and the gate's lint suite runs it. The config now has every strict-boolean allowance false and no-unnecessary-condition. A `**/*.d.ts` override allows `import()` type annotations (`disallowTypeAnnotations: false`), with a one-line note. `lint:correctness` and `lint:gate` are gone. The sources check (scripts/sources.ts, in paths) refuses `as unknown as`, eslint-/oxlint-disable and `@ts-ignore`/`-expect-error`/`-nocheck` in every .ts, .tsx and .astro file, with no list.

My landings, in order:
- gateway/src root files plus ci/, search, auth, accounts and setup (976b6218)
- pulls, repo, events, oauth and issues (dd2dd9ba)
- the gate (54d15cb8)

The first two each passed unit, api/1, api/2, serve and battery before their final rebase. The first also passed upgrade, signin and gh. After the rebase, fmt, paths, lint and tsc passed on each landed tree.

**Found on the way, each now refused at the boundary, most with a red-then-green test:**
- An empty push option `-o title=` made a pull request titled "".
- An import's `complete` with a null body or a bad `old` answered 500.
- A restore manifest of the right format but the wrong shape threw. It's now 422, and the stored manifest keeps only what restore reads (`RestoreManifest`).
- OAuth consent with a `null` body answered 500. It's now 400.
- A multipart `complete` passed the client's parts to R2 unchecked (no test: it needs a real multipart upload).
- A Repo DO's alarm ran CI's step without the repository's name (355cfc4d).

**Still unchecked:** .astro frontmatter. oxlint doesn't read .astro, and `astro check` refuses TS 7.0 (issue astro-frontmatter-unchecked).

### The leftovers settled (plat-record, 2026-12-14; landed on githost main at 3ea4a2e0)

This settles the "Deferred across families" list above. Each item is converted, recorded as a boundary, or covered by the objects convention. One item is left.

- **The gateway's tests** are type-checked in the gate: the gateway's typecheck runs `tsc --noEmit -p test`.
- **`c.full!`, 35 sites:** each reads `routeRepo(c)`, which throws, naming the misrouting, where `!` would crash on it. `V3Ctx.full` and `.key` are `undefined` off repository routes. routeRepo lives in api/route-repo.ts, not api/v3.ts: a value import of api/v3 from a module api/v3 itself loads (pulls/protection.ts) is an import cycle, and it left `v3Routes` undefined at load.
- **`parseRepo`** answers `RepoName | undefined`. The overlap lint caught the stale null checks, one of them in search/seam.ts.
- **DO RPC answers, the convention** (platform-lead, 2026-12-14):
  - **Objects:** a DO RPC answer that is an object is `T | null`. That's about 60 methods (Account 29, Repo 25, Tenant 3, runner-queue 3, registry 1, inbox 1). The owner's rule lets objects go either way if the choice is deliberate and consistent, and every caller is made to handle the null by strict null checks. `tenantsOfLogins`' `Map | null` falls under the same convention.
  - **Scalars:** these are `T | undefined`, as the owner was explicit. pushHookBundle, storageKeyHere, sessionAgent and the registry's deleteRepo value were converted.
- **Boundaries that keep null:**
  - `Written.bookmark`: D1's `getBookmark()` spells it `string | null`.
  - `CiEvent.action`: the events' wire shape.
- **The retention protocol speaks `undefined`** (githost main d394d38a). That's 25 `retain()` passes and about 30 functions across 6 DOs. platform-lead's call: `storage.getAlarm()` is the boundary and keeps Cloudflare's `null` at that call. The list is now empty.
  - **A trap the guards miss:** a type-guard filter, `(t): t is number => t !== null`, kept the new `undefined`s, because its predicate type silences both tsc and the overlap lint, and `Math.min` answered NaN. The unit tests caught it (pruneOutbox). After a null-to-undefined change, grep for `is number =>` and similar guards.
