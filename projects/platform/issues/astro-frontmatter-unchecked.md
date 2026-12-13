---
state: todo
labels: [typescript, ui]
---

# Nothing type-checks or lints the TypeScript in .astro frontmatter

The strict-TypeScript work (projects/platform/notebooks/strict-ts.md, the .astro gap) counts and
gates `.ts` and `.tsx` only. oxlint doesn't read `.astro` files, so none of the type-aware rules
reach page or component frontmatter. And the web's typecheck is plain `tsc`, which doesn't read
`.astro` either: frontmatter isn't type-checked at all today. scripts/sources.ts does read `.astro`,
so double casts and lint directives are refused there already.

Done when: frontmatter is type-checked in the gate. That waits for TypeScript 7.1:
@astrojs/check 0.9.12 refuses TypeScript 7.0, and its successor @astrojs/ts-content-mapper (a
`contentMappers` tsconfig entry plus `tsc --runExternalCode`) needs 7.1+; npm's latest is 7.0.2
(plat-retire, 2026-12-13; strict-ts.md has the measurement). Then: the mapper in apps/web's
tsconfig, the flag in its typecheck, measure and fix. Downgrading to TypeScript 6 for it was
ruled out. The lint rules follow if oxlint or
tsgolint gains Astro support. Pages aren't reshaped to suit the linter: logic goes where it reads
best (platform-lead, 2026-12-13).

## Notes

- Watcher: design-director (apps/web's pages and components).
- Filed by plat-d1, 2026-12-13. "web/src at 0" in piece 6 means its `.ts` and `.tsx` files.
- 2026-12-13, platform-lead: waits for TypeScript 7.1, which the Astro checker needs. Nothing to do until it ships.
