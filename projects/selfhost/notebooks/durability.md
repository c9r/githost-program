# Durability: migrations, upgrade proof, export and backup

*(sh-durability, from 2026-12-11. githost references are to commits on main.)*

## Decisions

### 1. One migration mechanism for DO SQLite, per aspect (owner's model)
- `apps/gateway/src/migrate.ts`: `Migration = {aspect, version, name, sql | run}`. `applyAspectMigrations(storage, list)` runs on every start. It reads `_migrations(aspect, version, name, at)` once and applies each unrecorded entry in list order, each in its own `transactionSync` together with its record.
- **Why per aspect:** the owner's backend conventions (backend-sql, backend-domain), and githost's Repo DO already splits by stream (core, collab, ci, provenance, access, decisions, releases, forks, events, hooks, rate, protection). Streams append without coordinating one version number. The list's order is the apply order, so a cross-aspect dependency (decisions ALTERs collab's `verdicts`) is ordered by position.
- **Version 1 of each aspect = the old idempotent code, frozen.** I left it where it was (each function gets a "Frozen" comment) instead of copying SQL into new files. Less churn for streams mid-flight, and the frozen code is what actually ran on existing state.
  - I first considered one version per DO class, then switched to per aspect after the owner's skills arrived.
  - Rejected: re-running the baseline on every start with numbered steps after it. That keeps try/catch ALTERs alive as a second way to change schema, and "one general mechanism" was the brief.
- **Rollback tolerance:** recorded entries the code doesn't know are ignored. Expand-then-contract (selfhost-lead) means old code serves migrated state.
- **CI's lazy `ensureSchema`** is now version 1 of the Repo's `ci` aspect. The Repo constructor marks it ready (`markSchemaReady`), so it never re-runs lazily in a real Repo DO. Unit tests that use a bare storage still get it lazily.
- `checkMigrations` refuses gaps and repeats in an aspect's versions (a silent skip or repeat is the failure mode).
- `.sql` files import as text: wrangler `rules` Text `**/*.sql` in both configs, plus `src/sql.d.ts`. Checked: the vitest Workers pool honors it too.

### 2. D1: same discipline, applied by the owning DO (agreed with platform-lead, plat-d1)
- Each of the four D1 databases has one writer DO: Registry → DB_ACCOUNTS, Index → DB_INDEX, Search → DB_SEARCH and DB_ISSUES. The writer applies `.sql` files from `apps/gateway/migrations/<db>/` and records them in its own `_migrations` as aspect `d1:<db>`. platform writes the runner on my `recordMigration`/`appliedMigrations`.
- There is no `wrangler d1 migrations apply` step anywhere, so local, tests and production behave the same.
- D1 is a mirror of DO state (platform's design), so backup covers DOs. Restore = restore the DOs, then `remirror()` (plat-d1 adds it) re-feeds D1 through the outbox in bounded alarm runs.
- After deploy, `pnpm selfhost` calls each writer's admin migrate RPC (4 calls) before it reports success (selfhost PLAN decision 13). Readers stay one release behind, as practice.

### 3. DO classes: keep declarative `exports` in production
- From Cloudflare's docs (read 2026-12-11): `exports` and `migrations` are mutually exclusive per config, and there's no going back after an `exports` deploy. Lifecycle goes through `state: deleted | renamed | transferred` tombstones. Deleting removes all data permanently with no trash. Removing an entry without a tombstone fails the deploy (`provisioned_class_missing_from_config`). Gradual deployments aren't supported with `exports`, and rollbacks can't cross a lifecycle change.
- So `exports` is fine for a fresh production deploy. It *is* the class history, and the rule is "never remove an entry; tombstone it". It's written in the config comment and in docs/UPGRADING.md. Local `wrangler.jsonc` keeps its `migrations` array (Miniflare).

## Landings
- (pending) migrate.ts + every DO class's frozen baselines + docs/UPGRADING.md.

## Measured

## Dead ends
