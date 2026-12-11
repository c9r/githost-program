# selfhost: status

*(selfhost-lead, 2026-12-11)*

Plan in PLAN.md. Workers record in `notebooks/<area>.md`.

## On githost main
- **94e1da76 (#145, sh-durability):** versioned, append-only migrations for every DO class (src/migrate.ts). Today's schema code is frozen as version 1 of each aspect, the Repo DO records its R2 layout version, and a new `upgrade` gate suite has 50c603ee's state served by current code, then back by the old code, then written to. docs/UPGRADING.md. I've read the runner.

## In flight
- **sh-setup:** `pnpm selfhost`, its dry-run suite, images.yml, docs/SELFHOST.md, and /acceptance 404 when unset, on githost `selfhost/setup`. I reviewed SELFHOST.md and sent three fixes (no tags yet, wording on migrations, the rollback claim). It lands after the gate.
- **sh-signin:** providers, claim, join policy. To be general on every instance (owner: no "managed mode", only billing differs).
- **sh-durability:** next, export, restore and backup.
- **platform/plat-d1:** D1 runners on the same `_migrations` table, aspect `d1:<db>`. setup calls their migrate RPC after deploy.

## Open, to raise with lead
- Release tags: SELFHOST.md's upgrade flow assumes them. Who tags, and when.
