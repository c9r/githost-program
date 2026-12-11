---
name: backend-review
description: "When reviewing backend TypeScript code changes for convention adherence. Use after writing or modifying backend code, before committing, or when asked to review a diff or PR. Also use when the user asks to check their code against the project's conventions or to catch drift."
---

# Reviewing Backend Code

## Layers of finding

**Structural.** Wrong storage tier — DO SQL holds data that should be in D1, or a blob in SQL that should be in KV. Wrong composition — an aspect mutating another aspect's tables directly. Wrong lifecycle ordering — external resource provisioned after DO state, so partial failure orphans it. Hardest to fix after the fact because data has already moved.

**Convention-level.** SQL style (template literals, `SELECT *`, missing RETURNING, COALESCE in dynamic updates). Type style (Ref not fully qualified, Def extending Ref with autoincrement). Import style (named imports from layer files, mixed inline `type` annotations, imports through `index.ts`). Naming (functions not aspect-prefixed before the export rename; exports not renamed to short names).

**Style.** Spacing, comment density, variable names. Mention but don't gate.

Walk the diff once through each layer rather than mixing them — a structural problem next to a style nit reads as equally weighted, which it isn't.

## Why each convention exists

- **String concatenation with `?` placeholders, not template literals.** Template literals make injection visually indistinguishable from parameterization. A grep for `${` inside SQL strings is meaningless under template literals; under concatenation it catches every risk.

- **Explicit column lists, no `SELECT *`.** `SELECT *` breaks silently when columns are added. Explicit lists break loudly when code references a not-yet-selected column.

- **RETURNING on every mutation.** Two round-trips collapse into one; the result reflects exactly what the database wrote.

- **Dynamic UPDATE with field-by-field checks, not COALESCE.** SQLite validates NOT NULL on the INSERT row before the conflict clause runs. The dynamic-columns pattern only sets fields the caller actually provided.

- **Capitalized namespace imports.** Stack traces show `selectAccount`; call sites read `AccountSql.select(sql, ref)`. Named imports force fused names that conflate what a function does with where it lives.

- **Fully qualified Refs.** A Ref carrying every PK column mirrors the SQL schema and passes through every layer without translation.

- **Lifecycle ordering: external resources first.** A failure before external cleanup leaves a recoverable state; a failure after orphans paid resources.

When the diff applies an unfamiliar pattern correctly, say so — confirming non-obvious right choices reinforces understanding.

## Where conventions tend to slip

| Surface | What slips |
|---|---|
| `*-sql.ts` | template-literal SQL; `SELECT *`; missing RETURNING; COALESCE upserts; missing aspect-prefix-then-rename; inline object types; `Pick`/`Omit` |
| `*-d1.ts` | inline SQL not extracted into `*Query` functions; missing `Query<T>` parameter; N+1 round-trips that should be one `d1.batch` |
| `*-ops.ts` | first parameter not ContextAccess; orchestration in the route handler instead of ops; thin wrappers around single SQL calls |
| `*-domain.ts` | fetch handler missing body-drain or alarm-schedule finally; lifecycle gate skipped; delete ordering wrong |
| `*-actor.ts` | discriminator not `<aspect>/<action>`; receiver missing ContextAccess; new aspect's union not added to composing dispatch |
| `*-client.ts` | missing `response.ok` check; bare `"Bearer " + token` instead of spreading `formatAuthorization`; types defined here instead of `<aspect>.ts` |
| `*.test.ts` | shared mutable state across tests; assertions from `expect` instead of `node:assert/strict`; spot-checking fields instead of full deep equality |
| `index.ts` | re-exporting internal implementation files |
| migration `.sql` | SQL embedded in TypeScript strings instead of `.sql` files; missing STRICT; missing fully-qualified composite PKs |

## What not to flag

- Style preferences the diff didn't introduce.
- Conventions the codebase deliberately violates with a documented reason.
- Things a linter will catch in the next pass.
- Anything that would be more constructive as a separate refactor PR.

Review the diff in front of you, at the resolution that diff invited.
