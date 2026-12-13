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

Done when: frontmatter is type-checked in the gate (plat-retire is measuring `astro check`, a
pinned @astrojs/check, on main before adding it to the tsc suite). The lint rules follow if oxlint or
tsgolint gains Astro support. Pages aren't reshaped to suit the linter: logic goes where it reads
best (platform-lead, 2026-12-13).

## Notes

- Watcher: design-director (apps/web's pages and components).
- Filed by plat-d1, 2026-12-13. "web/src at 0" in piece 6 means its `.ts` and `.tsx` files.
