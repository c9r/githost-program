---
state: todo
assignees: [selfhost-lead]
labels: [githost, gate]
---

# `pnpm typecheck` never checks `.astro` frontmatter

design-head noticed that the tsc suite never sees `.astro` files, so a type error in a page's frontmatter only shows up at build time, or never. Their suggestion was to put `astro check` in the tsc suite.

## Why not now (selfhost-lead, 2026-12-14)

- `astro check` (`@astrojs/check` 0.9.12) refuses TypeScript 7.0. githost uses 7.0.2. Astro says `astro check` will be deprecated.
- The replacement is `@astrojs/ts-content-mapper` (0.2.1). It's a TypeScript content mapper, so plain `tsc --noEmit --runExternalCode` checks `.astro` files once it's registered under `contentMappers` in a tsconfig. It needs TypeScript 7.1 or later.
- TypeScript 7.1 is at `7.1.1-rc`, and `latest` is still 7.0.2.
- Going back to TypeScript 6 just to run a checker Astro is deprecating would take the whole repository backwards. Not worth it.

## When TypeScript 7.1 is released

Bump TypeScript. In `apps/web`, add `@astrojs/ts-content-mapper` and register it for `.astro` in the tsconfig `pnpm typecheck` uses. Pass `--runExternalCode` in the typecheck script. Fix whatever it finds. Then `apps/web/**/*.astro` should reach the tsc suite in `scripts/gate-reach.ts`.
