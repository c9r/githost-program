# Strict TypeScript: the plan (platform-lead, 2026-12-12)

The owner's ask, by way of lead: githost's TypeScript at the standard agent-programs is moving to.
- The latest TypeScript.
- oxlint and oxfmt in the gate.
- Strict settings, including `noUncheckedIndexedAccess`.
- No untyped `any`, no ignore or disable comments, and no lazy double casts: proper types instead.

## The standard is given, not designed (lead, from the owner's side)

githost adopts the owner's standard configuration verbatim: `.oxlintrc.json`, `.oxfmtrc.json` and the base tsconfig in agent-programs' repository root. Lead is getting a copy. Until it arrives, work from these settings:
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

To be filled in by piece 1.

### Pieces 4–5 baseline (plat-d1, 2026-12-12, githost main after TS step 2, tsc 7.0.2)

Errors each flag adds alone, per project (`tsc --noEmit -p <project> --<flag>`):

| project | noUncheckedIndexedAccess | exactOptionalPropertyTypes | noImplicitOverride | noImplicitReturns | noUnusedLocals |
|---|---|---|---|---|---|
| root (scripts, tests) | 587 | 25 | 0 | 7 | 8 |
| apps/web | 48 | 10 | 0 | 0 | 0 |
| apps/gateway | 422 | 76 | 10 | 0 | 27 |

Casts: 15 untyped `any` (`: any`, `<any>`, `as any`, `any[]`), and 157 `as unknown as` (155 in apps/gateway, 1 in scripts/backup.ts, 1 in apps/web).

Order: apps/web first (smallest, proves the base config), then the gateway, then the root. Each project lands on its own after plat-retire's reformat is on main, so the fixes don't conflict with it.
