# Factoring githost's Durable Objects (architect, 2026-12-14)

Lead's ask, after the owner asked whether githost's DOs are monolithic: factor them so each concern can
be understood, changed and tested on its own. Do it as part of the coming work (the task table,
direct replication, the event bus coming out), touching each class as it's reworked, not as a
separate rewrite. Read on githost main (`repo.ts` 7,871 lines, `accounts/account.ts` 4,731,
`tenant.ts` 3,397).

## Correcting my earlier judgment

I called class size a maintainability cost, not an architectural fault. Lead is right that this was
too easy. A class nobody can hold in mind is where unwritten rules go unchecked: the re-validations
after awaits, the alarm's unisolated passes, the bus's repair machinery growing inside `tenant.ts`.
plat-actors' refinement still stands, and it's the definition this plan uses: **a split helps only where
a concern owns its state and every write to it.** Moving methods into other files without ownership
would have prevented none of the bugs found.

## Where each class stands

- **Repo** is already half-factored by data. Its migrations come in 13 aspects (core, access, ci,
  collab, decisions, overlap, plans, provenance, queue, record, retention, search, tree), and several
  concerns live in modules (`ci/store.ts`, `issues/`, `pulls/`, `repo/`, overlap, watches). What's
  monolithic is the composition: every RPC method is written out in the class, and the alarm
  hand-orders about 15 concerns.
- **Account** has three real aspects (billing, runners, queue). Everything else is one `account`
  aspect with 12 migrations: tokens, sessions, the agent tree, org membership and teams, connector
  grants.
- **Tenant** is one aspect with 14 migrations and very long methods. It mixes ingest, feed, fed views
  and readers, resync and repair, repository search, principals, facts and reach. Its largest parts
  are about to be rewritten or deleted (fed views, the repair machinery).

## The shape

**An aspect is a concern that owns tables.** It is the only code that writes them. Each aspect is a
directory or module that contributes five things to its DO:
1. **Migrations,** as today (`applyAspectMigrations`, per-aspect versions).
2. **Its operations,** as plain functions over a context (`sql`, `storage`, `env`, the DO's identity).
   The DO class keeps one-line RPC delegates, because the class's method list is the budget surface
   (`budgetEntryPoints` counts per method) and the typed RPC interface. A delegate is cheap, and a
   hidden method is not.
3. **Its tasks,** registered with the DO's task table (plat-actors' design): a kind, a handler, a
   declared subrequest cost and a backoff policy. The alarm is the scheduler, which knows no concern.
4. **Its events,** through the shared `emit()`, in the writing transaction, as today.
5. **Its tests,** against the aspect's functions with a real DO SQL context (the Workers pool), without
   the rest of the class.

**The composing class holds only composition:** the constructor, the migrations list, the task
registrations and the RPC delegates. As a measurable target, each class file falls under about 1,000
lines, and each aspect is readable alone.

**Ownership is checked, not hoped for.** A static test, like `account-key.test.ts`, maps each DO table
to its owning aspect and refuses `INSERT`, `UPDATE` or `DELETE` on a table outside its owner's files.
Reads across aspects go through the owner's read functions. A short allowlist of named read-only
joins covers access checks that run before a read, as plat-pack's invariant 2 already requires for the
busy-repository split. It lands first with today's violations as an allowlist that may only shrink: a
ratchet, so every change that touches a concern leaves it better and the number shows progress.

**What I take from the owner's aspect structure, and what not:**
- **Take** the directory per concern, the context passed to plain functions, per-aspect migrations
  (githost already has them), each aspect contributing its async work to the composer, and the
  composer as the only class.
- **Don't take** the actor queue as the serialization point (drain one message at a time). githost's
  model is optimistic: re-validate in `transactionSync` after awaits. The task table is keyed and
  coalesced tasks, not a message log, and engine-length awaits must not serialize a DO.
- **Don't take** HTTP routing inside DOs. githost's RPC keeps typed signatures end to end, and errors
  cross by name (00ad02d9).

## The order, folded into the work already planned

| Step | The work that's happening anyway | The factoring it carries |
|---|---|---|
| 0 | none (cheap, first) | the table-ownership test, with today's violations as a shrinking allowlist |
| 1 | **the task table** (plat-actors), first in Repo | a shared `tasks/` module. Each of the Repo alarm's ~15 steps moves into its owning aspect as a registered task (search, CI, record, packs, retention, outbox, merge queue, overlap and watches, tree mirror, billing). The alarm becomes the scheduler, and every concern is touched once. Then Account, Tenant and Inbox register theirs. |
| 2 | **direct replication** (event path step 2) | a `replication` module shared by Repo and Account (per-stream delivery task, ack cursor, retention guard), and an `ingest` aspect in Tenant (apply, rejected, notify at ingest). Tenant's gap, mark, resync and quiet-loss code is **deleted**, not factored. |
| 3 | **fed views** (plat-git, in flight) | Tenant's `views` aspect (sources, signatures, pushed direct grants, pull) and the generated `access-rule` module, each with its own tests, written in their own files as they're rewritten. |
| 4 | **own work as tasks** (event path step 3) | CI, search, push hooks and collab's same-repository steps move from queue consumers into their Repo aspects' tasks. Each concern's RPC methods move into its aspect when it's touched. |
| 5 | **runner unification** (after runner step 2) | CI's dispatch becomes the runners protocol. The CI aspect's methods leave `repo.ts`. |
| 6 | **scoped agents phase 2, piece 4** (id addressing) | Account's one aspect splits along what piece 4 touches: tokens and sessions, the agent tree, org membership and teams. |
| 7 | whatever's left | Tenant's remainder (repository search, principals, facts and reach) moves to its own files, a file move only. Then each class is composition only, and the allowlist is empty. |

Each step lands alone, behind the gate, under its own reviewer. No step is a rewrite: a concern moves
when its work touches it, and code that's being deleted (the repair machinery, the router) is never
factored first.

**How done is measured:** each class file is composition only (under about 1,000 lines), the ownership
allowlist is empty, each aspect has tests that run without the rest of the class, and ARCHITECTURE.md's
Durable Objects section lists each class's aspects and the tables they own.

## Who

The work carries its own factoring, so the owners are the workers already on each piece: plat-actors
(task table), plat-git (replication, fed views), platform for CI's own tasks and runners, and plat-retire
for Account at piece 4. Step 0, the ownership test, is small. platform-lead should give it to whoever
starts first, ideally plat-actors, since the task table depends on knowing which aspect owns what.
