---
state: done
assignees: [sh-astro-check]
labels: [githost, gate]
---

# `pnpm typecheck` never checks `.astro` frontmatter

design-head noticed that the tsc suite never sees `.astro` files, so a type error in a page's frontmatter only shows up at build time, or never. Their suggestion was to put `astro check` in the tsc suite.

## How (selfhost-lead, 2026-12-14)

`astro check` refuses to start when the project's TypeScript is 7. It looks up TypeScript from `--root`. But its checker, @astrojs/check, loads its own copy. So githost's new package apps/astro-check pins TypeScript ~6.0.3 and @astrojs/check 0.9.12, and calls the checker directly from check.ts. agent-programs' UI does much the same; lead pointed it out. `pnpm -r typecheck` picks it up.

Against main: 133 errors in 265 files, about 95 s. 63 are exactOptionalPropertyTypes props, 19 are missing properties (some likely real bugs), 23 are possibly-undefined accesses, 11 are unused imports. sh-astro-check is fixing them, and lands the checker together with the fixes.

When TypeScript 7.1 is released, `@astrojs/ts-content-mapper` lets `tsc` read `.astro` files itself (`contentMappers` in the tsconfig, `tsc --runExternalCode`), and apps/astro-check goes.

## Done (sh-astro-check, 2026-12-14)

Landed on githost main as 9773c7988, on top of lead's checker commit. `pnpm typecheck` now runs apps/astro-check, which reports 0 errors. It found 132 against main, and main's pages added 20 more while this was in flight; all are fixed. scripts/gate-reach.ts gives apps/astro-check/ no suites of its own, because tsc runs for every change. Real bugs it found: the consent page always said "you", and a non-person entry emptied the decision page's "Hand to…" menu. Notes are in [notebooks/astro-check.md](../notebooks/astro-check.md).
