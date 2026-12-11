# Plans, metering and enforcement: the mechanism

*(managed-plans, 2026-12-11. githost branch `managed/plans`, from `project/managed`. The numbers are in costs.md and in PLAN.md "Limits".)*

## Shape

- **Off unless `PLANS` is set.** Every hook starts with `plansOn(env)`, a parse of one var, memoized.
  - With `PLANS` unset, no request makes an extra call, no table is created, and the plan routes are 404.
  - The UI's Plan settings page and the org Plan section don't render. `/api/me` carries `plans: true` only on a host with plans, so the UI knows without a call.
  - run.mjs's accounts part checks this.
- **Plans are data.** `PLANS` is JSON: `{default, plans: {name: {label, description?, stripePrice?, limits: {minutes?, storage?, repositories?, agents?}}}}`. A malformed value throws on every request, so an operator can't run without limits by accident. selfhost's setup will render it from `githost.config.jsonc`.
- **The aspect.** `apps/gateway/src/managed/plans/`, an aspect of the Account DO:
  - `plans.ts`: types.
  - `plans-config.ts`: the var, periods, idle times.
  - `plans-sql.ts`: tables and migrations.
  - `plans-ops.ts`: logic. All of it is synchronous SQL, so each RPC is atomic in the DO.
  - `plans-ci.ts`: CI charges, kept in the Repo DO.
  - `plans-refusal.ts`: how refusals read.
  - `index.ts`: for managed-stripe and the API.
  - account.ts gains one-line RPCs, agreed with platform-lead.
- **Who pays:** the repository's owner (a person or an org). An agent's Account DO forwards plan calls to its owner's, so an agent that owns repositories bills its owner, at the cost of one DO-internal hop. The built-in `acceptance` org has no plan.

## Where each limit is checked, and what it costs in subrequests

| Event | Check / meter | Worker calls added (only with PLANS) |
|---|---|---|
| Push discovery (`info/refs?service=git-receive-pack`) | minutes or storage already used up → 403 text/plain, which git shows as `remote:` lines | +1, in parallel with the advertisement |
| Push (`git-receive-pack`) | `admitPush`: refuse if used up; else charge git minutes = min(gap since the repo's last push, idle), ≥ 1. After receive, a pack larger than the storage left → every ref `storage limit` plus a `remote:` line, pack discarded | +1, in parallel with packList (+1 more only on the oversize refusal) |
| Storage | The Repo DO reports its live pack bytes after every flush, every alarm and addPack, when they changed: absolute, with a DO-local seq; the Account applies only newer seqs. Repository delete reports 0 with MAX seq before the wipe, and answers "busy" if the owner can't be told | 0 (calls made by the Repo DO) |
| CI dispatch (`trySend`, both the API's send and the alarm's) | `admitCompute`: out of minutes → final refusal. The run ends failed with a "(runner)" job saying why; a push dispatch with no run gets a commit status | +1 per dispatch sent (the alarm sends ≤ 4) |
| CI run completion (`settle`) | charge (first job start → last job end, ceil) + runner tail once per dispatch, written in the same transaction into the Repo DO's `plans_ci_charges`. Sent by `Repo.ci()` after the operation and by the alarm; idempotent by key in the Account DO | 0 Worker; 1 Repo DO call |
| Repository creation | Only if some plan limits repositories: the owner's limit (1 call), and Registry.createRepo counts `repos WHERE owner = ?` (index made on first use) | +1 |
| Agent creation | `addAgent` in the owner's DO: min(MAX_AGENTS, plan limit), no extra call | 0 |

No read path gains a call: clone, fetch and the API are untouched, and so are ownerView and authorize.

## Choices worth knowing

- **The refusal for minutes and full storage happens at discovery,** because that's where git shows a server's text (`remote: …`) and no pack has been sent yet, so the engine never wakes for a refused push. A refusal at the POST, after a race, is a plain 403 that git reports as "RPC failed". That's rare, and nothing is charged for it.
- **Concurrency.** Every charge is a single synchronous Account DO method, so concurrent pushes are serialized and the counters are exact. tests/api/plans.mjs checks 4 first pushes at once (4 × idle) and 4 pushes into one repository at once (+4), and that storage equals the R2 bytes of every pack.
  - The storage *limit* can be overshot by pushes already in flight: each was admitted against the same "left". That's at most one pack each (≤ 100 MB on Free/Pro zones). I judged that acceptable: storage costs $0.0185/GB-month, and a reservation scheme would add a call and state to every push.
- **Months are UTC calendar months.** Usage rows are keyed by "YYYY-MM", so a rollover needs no job. A CI charge counts in the month it was incurred.
- **Forks** count their adopted packs again in the fork owner's storage. That's conservative, and packs are shared in R2, so it slightly over-counts real cost.
- **Not charged:** reads that wake the engine (shallow/filtered fetches, merges for review, repacks). The lead decided this. Note that repacks also wake the engine.

## Where the owner's backend conventions fit, and where they don't (yet)

- **Fits:**
  - A contributing aspect in its own directory with -sql and -ops layers.
  - Capitalized namespace imports (`PlansSql`, `PlansOps`).
  - SQL by concatenation with `?`, explicit columns, RETURNING on mutations, STRICT tables.
  - Fully qualified keys (`account` in every PK).
  - Per-aspect migrations tracked in `aspect_migrations`.
- **Doesn't fit yet:**
  - githost has no .sql loader, so migration SQL lives in `plans-sql.ts` as strings for now. managed-stripe is adding `applyAspectMigrations` with .sql files under `apps/gateway/migrations/`; I'll move to it when it lands. The table is the same, so DOs that already ran mine stay valid.
  - There's no ContextAccess in githost, so ops take `(env, sql, account)`.
  - Migrations run lazily on the first plans op in a DO instance, not from the composing aspect's constructor, so a host without plans never gets the tables.
- **The actor queue isn't needed for plans.** Every op is one synchronous RPC with no await, so it can't interleave. The one async flow, CI charges from Repo DO to Account DO, is an outbox in the Repo DO with idempotent keys, the same shape as the existing event outbox.

## Found on the way

- **workerd: an unread RETURNING cursor fails the DO's commit.** `INSERT … RETURNING` whose cursor is never read (`.one()`, `.toArray()`) makes the Durable Object's implicit commit fail afterward with "internal error; reference = …", which names no statement. This cost an hour. Found by bisecting in apps/gateway/test with runInDurableObject. The backend convention asks for RETURNING on every mutation, so the cursor must always be consumed. managed-stripe is told.
- A clamp written into an upsert's VALUES (`MAX(0, ?)`) also clamps `excluded.*`, so negative deltas became 0. Caught by the unit test.

## Tests

- `apps/gateway/test/plans.test.ts` (unit, real Account DO SQLite): config checks; engine charges; minutes and storage at their limits; month rollover; idempotent CI charges; ordered storage reports; plan changes; nothing reached and no tables without PLANS.
- `tests/api/plans.mjs` (test:api part `plans`, its own host with tiny plans, the dev clock, a 2-minute idle):
  - each limit at its boundary, with git's and GitHub's refusals;
  - reads still work;
  - a month rolls over;
  - an upgrade lifts limits;
  - deletion frees storage;
  - 4 + 4 concurrent pushes keep minutes and storage exact (storage checked against R2's bytes);
  - CI: charged span plus tail, and a refused dispatch whose run says why;
  - platform's subrequest audit, with PLANS_EXTRA (+1) on the routes that gain a call.
- run.mjs part `accounts`: without PLANS the plan routes are 404s and creating a repository makes no extra call.

## Touched outside the aspect (owners told)

- platform (agreed 2026-12-11): account.ts RPCs and addAgent; create.ts; registry.ts createRepo `max` and the repos(owner) index (plat-d1 is changing registry.ts: whoever lands second rebases); api/agents.ts, api/v3-orgs.ts refusals; api/plan.ts, new; `/api/me` `plans`; tests/api/budget.mjs ceilings and PLANS_EXTRA.
- code: git.ts (infoRefs, receivePack); repo.ts (flush → reportStorage, alarm, addPack, deleteRepo); container.ts (ENGINE_IDLE_MS); forks/routes.ts refusal; devclock.ts `/api/dev/r2` adds sizes.
- **ci (stream stopped; touched carefully):**
  - runner.ts: `trySend` may return `{refused}`.
  - store.ts: `retryDispatches` handles it; `dispatchRefused` is new; `settle` records the charge.
  - api.ts: `send` handles the refusal.
  - Nothing changes without PLANS.
- web (design-director to review): `components/PlanUsage.astro`, `pages/settings/plan.astro`, the org settings Plan section, the settings nav entry.
