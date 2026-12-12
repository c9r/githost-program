# Plans, metering and enforcement: the mechanism

*(managed-plans, 2026-12-11; rewritten the same day after the owner's decisions on units, grace and "one product". githost branch `managed/plans`, rebased on main 94e1da76. The numbers are in costs.md, "Decided limits".)*

## Shape

- **One product, one switch.** githost.ai and a self-hosted instance run the same code. Plans exist only when `PLANS` is set; a self-hoster who wants quotas without billing sets plans with no Stripe prices. Every hook starts with `plansOn(env)`, a memoized parse of one var.
  - Without `PLANS`, no request makes an extra call, and the plan routes are 404.
  - The tables exist on every instance (migrations), empty. The owner prefers that to lazy tables-only-with-plans.
  - The UI's Plan page, the org Plan section, the repository header's line and the "Your account" notices box don't render. `/api/me` carries `plans: true` only with plans, so the UI knows without a call.
  - run.mjs's accounts part and tests/web check this.
- **Plans are data.** `PLANS` is JSON: `{default, grace?, plans: {name: {label, description?, price?, stripePrice?, limits: {ciMinutes?, storage?, repositories?, agents?}}}}`. A malformed value throws on every request, so an operator can't run without limits by accident. selfhost's setup will render it from `githost.config.jsonc`.
- **The aspect,** `apps/gateway/src/plans/`, an aspect of the Account DO:
  - `plans.ts`: types.
  - `plans-config.ts`: the var, grace, periods, idle times.
  - `plans-sql.ts`: queries; the tables are in `migrations/plans/account/0001-plans.sql`.
  - `plans-ops.ts`: logic. All of it is synchronous SQL, so each RPC is atomic in the DO.
  - `plans-ci.ts`: CI charges, kept in the Repo DO (`migrations/plans/repo/0001-ci-charges.sql`).
  - `plans-refusal.ts`: how refusals and warnings read.
  - `index.ts`: for billing and the API.
  - account.ts gains one-line RPCs (agreed with platform-lead) and `accountNotice`.
- **Who pays:** the repository's owner (a person or an org). An agent's Account DO forwards plan calls to its owner's. The built-in `acceptance` org has no plan.

## Units, warnings, refusals (the owner's decisions)

- **Limits:** `ciMinutes` (each job's own time, rounded up per job; the runner's tail is the operator's) and `storage`. Repositories and agents are counts, exact.
- **Pushes are never charged or refused for time,** only for storage. The engine minutes a push adds (min(gap since the repo's last push, ENGINE_IDLE_MS), ≥ 1) are recorded per account as the operator's figure (`GET /api/v3/admin/accounts/:login/plan`, `engine_minutes`), never shown to the account. **I chose to record them only with plans on:** doing it on every instance would add an Account DO call to every push.
- **Grace:** refusing starts at ⌊limit × grace⌋ (default 1.1). **Warnings** at 80% and 100%:
  - a `remote: githost: …` line on every push while over 80%;
  - `warnings` in the plan JSON and on the Plan page;
  - the repository header, for administrators, as one line and only from 100% (design-director);
  - an inbox notice per level: CI once a month (`plans_notices` key `ci:<level>:<period>`); storage once per crossing (`plans_account.storage_level`, which falls back only below 90% of a level, so hovering at a line sends no stream).
- **Refusals** carry a stable `code`, the numbers, and the fixes: the 3 largest repositories (names kept in `plans_repo_storage`), the plan page, or the UTC reset. The same text appears in git (discovery 403 text/plain, or report-status plus a `remote:` line), in the API (`plan_limit`), and in CI: a refused dispatch's run ends failed with a job "Not started: CI minutes used up" whose summary is the text; with no run yet, a failed check run `githost/ci-minutes` on the commit. Never silent.

## Where each limit is checked, and what it costs in subrequests

| Event | Check / meter | Worker calls added (only with PLANS) |
|---|---|---|
| Push discovery (`info/refs?service=git-receive-pack`) | storage past refused_at → 403 text/plain (`remote:` lines) | +1, in parallel with the advertisement |
| Push (`git-receive-pack`) | `admitPush`: storage refusal, or record engine minutes and return the room left plus warnings (→ `remote:` lines). After receive, a pack bigger than the room → every ref `storage limit`, pack discarded | +1, in parallel with packList (+1 more only on the oversize refusal) |
| Storage | The Repo DO reports its live pack bytes (absolute, DO-local seq) after flush, alarm and addPack when changed; the Account applies only newer seqs, sends a notice on a crossing, and returns warnings, which the Repo DO caches for its header | 0 Worker calls (the Repo DO makes them) |
| CI dispatch (`trySend`) | `admitCompute`: past refused_at → refusal, run ended or check run made | +1 per dispatch sent (the alarm sends ≤ 4) |
| CI run completion (`settle`) | one charge per run attempt: Σ per job of max(1, ⌈(end − start)/60 s⌉), in the Repo DO's `plans_ci_charges`. Sent after the operation and by the alarm; idempotent by key; returns warnings; notice on a crossing | 0 Worker calls; 1 Repo DO call |
| Repository creation | only if some plan limits repositories: the owner's limit (1 call); Registry counts `repos WHERE owner = ?` (index: Registry migration 2) | +1 |
| Agent creation | `addAgent` in the owner's DO | 0 |
| A notice | `accountNotice`: one NOTIFY_DELIVER sendBatch (≤ 100 recipients: a person, or an org's first 100 owners by login) | 0 Worker calls (the Account DO makes it) |
| Repository GET (`/api/repos/:r`) | `plan_warnings` for admins, from the same Repo DO call (`accessInfoWith`) | 0 |

No read path calls the owner's DO: clone, fetch and the API are untouched, and so are ownerView and authorize.

## Choices worth knowing

- **Storage refusals happen at discovery,** because that's where git shows a server's text and no pack has been sent yet. A refusal at the POST, after a race, is a plain 403 that git reports as "RPC failed". That's rare.
- **Concurrency:** every charge is one synchronous Account DO method, so the counters are exact. The storage *limit* is soft under concurrent pushes: each is admitted against the same room, so together they can pass refused_at by up to one pack per extra concurrent push, each at most the room left (≤ 100 MB on Free/Pro zones). docs/API.md says so. A reservation scheme would add a call and state to every push; storage costs $0.0185/GB-month.
- **Deletion:** the Repo DO tells the owner "0 bytes" *before* it emits its deleted event or wipes. If the owner can't be told, the delete answers 503 + Retry-After, nothing removed (API, legacy API, and the settings page say "nothing was removed; try again"). While a delete runs, storage reports hold off. If the event send then fails, the hold lifts and the next flush counts the repository again.
- **Months are UTC calendar months.** Usage rows are keyed by "YYYY-MM", so a rollover needs no job.
- **Forks** count their adopted packs again in the fork owner's storage: conservative.
- **Inbox notices** (platform-lead agreed): `Delivery.repo` is optional. A notice is a thread with `repo_name ''`, kept out of GitHub's list and count shape (`GET /notifications` lists repository threads only), and listed by githost's `GET /user/notices`. Dedupe is in the Inbox write: a notice's key is its event id, and an existing key is a no-op. Billing uses the same `accountNotice`.
- **CI concurrency** (managed-harden H5) is theirs: a general per-owner slot count. I suggested their RPC carry my plan check, so a dispatch makes one Account DO call once both land.

## Where the owner's backend conventions fit, and where they don't

- **Fits:** a contributing aspect in its own directory with -sql and -ops layers; capitalized namespace imports; SQL by concatenation with `?`, explicit columns, RETURNING on mutations, STRICT tables; fully qualified keys; numbered .sql migrations per aspect (selfhost's `migrate.ts`).
- **Doesn't:** githost has no ContextAccess, so ops take `(env, sql, account)`. The actor queue isn't needed: every op is one synchronous RPC, and the one async flow (CI charges, Repo → Account) is an outbox with idempotent keys, like the event outbox.
- Migration SQL uses `IF NOT EXISTS`. UPGRADING.md asks for plain CREATE TABLE, but migrate.test (until sh-durability's c25467b7 lands) replays every entry over "pre-version" state. Either works.

## Found on the way

- **workerd: an unread RETURNING cursor fails the DO's commit** with "internal error; reference = …", naming no statement. Every cursor is consumed. (managed-stripe told.)
- A clamp written into an upsert's VALUES (`MAX(0, ?)`) also clamps `excluded.*`, so negative deltas became 0. Caught by the unit test.
- My "plans off" check in run.mjs created `pat-<R>`, which a later check also creates (409 on api/1). Renamed.

## Tests

- `apps/gateway/test/plans.test.ts` (unit, real Account DO SQLite):
  - config, including grace;
  - engine minutes recorded, never charged;
  - CI per-key idempotence, notices at 80%/100% once, refused only at 110%;
  - storage warnings, refusal text with the largest repositories, hysteresis;
  - month rollover; plan changes;
  - nothing written without PLANS.
- `tests/api/plans.mjs` (test:api part `plans`, its own host with tiny plans, the dev clock, a 2-minute idle, a fake runner), 10 checks:
  - the plan JSON;
  - org visibility;
  - repository and agent counts with `plan_limit.code`;
  - pushes never charged or refused for time (admin's `engine_minutes` exact);
  - storage: quiet under 80%; oversize pack refused whole in git's words; the `remote:` warning; one inbox notice, not in GitHub's list; the header's `plan_warnings`; discovery refusal; delete frees it;
  - concurrent pushes exact;
  - CI: per-job rounding, 80%/100% notices, refused at 110% with a failed check run's text, a new month and an upgrade run again;
  - the subrequest audit.
- run.mjs part `accounts`: without PLANS the plan routes are 404s and creating a repository makes no extra call. tests/web: without plans, no Plan entry and /settings/plan is 404. Web ceilings note the +1 calls with plans.

## Touched outside the aspect (owners told)

- **platform:**
  - account.ts: RPCs, `accountNotice`, addAgent;
  - create.ts; registry.ts (`max`, migration 2);
  - api/agents.ts, api/v3-orgs.ts refusals; api/plan.ts (new);
  - `/api/me` `plans`;
  - events: inbox.ts (`repo` optional), notify.ts (`notifyAccount`), notifications.ts (`/user/notices`), emit.ts (the AccountNotice type);
  - tests/api/budget.mjs.
- **code:**
  - git.ts: discovery, admitPush, warning lines;
  - repo.ts: reportStorage, warnings cache, `accessInfoWith`, deleteRepo order;
  - api.ts: repo GET `plan_warnings`; delete 503 text;
  - container.ts (ENGINE_IDLE_MS); forks/routes.ts refusal;
  - devclock.ts (`/api/dev/r2` sizes).
- **ci (stream stopped; touched carefully):**
  - runner.ts: `trySend` may return `{refused}`; `RUNNER_IDLE_MS`;
  - store.ts: `dispatchRefused` (a check run when there's no run); `settle` records the charge.
- **web** (design-director reviewed 2026-12-11):
  - PlanUsage; the Plan page; the org settings Plan section; the settings nav entry;
  - RepoHeader's one line from 100%;
  - the notifications page's "Your account" box;
  - the repository delete's 503 text.

## M6: one storage figure (managed-plans, 2026-12-11; githost branch `managed/storage`, on `managed/plans`)

- **The figure:** each Repo DO reports `storedBytes()` = live packs + release assets (any state: a reservation counts at its declared size) + CI artifacts and cache entries in `uploading` or `ready`. CI logs aren't counted, because retention bounds them. It's one SQL read of four sums over the repo's own rows, run only with plans, at flush and alarm. Deletes, artifact expiry and cache eviction show up on the next report, with no bookkeeping of their own.
- **The check:** at reservation, at the declared size, `Account.storageRoom(bytes, use)` refuses if used + bytes > refused_at, under the same grace, warnings and words as a push ("This release asset upload would add …"). It's made by the Repo DO, only with plans:
  - release assets: `Repo.reserveAsset` (now async), on the first reservation only, not the multipart re-record, then `reportStorage()` so the reservation counts at once. The route answers 403 with `plan_limit`;
  - artifacts: inside `artifactCreate`; caches: inside `cacheReserve` (`cacheOp` is now async). Both return `err(403, text)`, which the runner shows.
  - managed-harden asked for the checks to sit inside the ops so they rebase onto harden-2's `dispatchScope()`.
- Worker subrequests are unchanged: the call is the Repo DO's.
- **Soft under concurrency** like pushes: concurrent reservations are each checked against the same figure until the repo reports.
- **Conservative for caches:** a cache entry is checked at its full size, even when it would evict within the repo's own cap.
- **Not covered:** abandoned imports, which R2's 7-day abort rule bounds.
- **Tests:** plans.test.ts (`storageRoom`); tests/api/plans.mjs check "storage is one figure for everything kept (M6)": asset counts, an over-limit asset is refused, an artifact counts at once, cache and artifact are refused past 110%, and deleting the asset frees room.
- **State (2026-12-11):** `managed/storage` 696d6258, rebased onto the plans landing (`managed/land-plans` 6b20abbc, registry migration v3 after search's v2). plans.mjs alone: 11/11. Full gate: all 13 suites passed (1662 s). With managed-lead for review; plans itself lands after the exclusive platform landings (plat-d1, collab/names, collab/queue).
- **On the plans landing (lead's rebase onto push-perf):** a storage refusal deletes only the R2 object (the engine sweeps unadopted staged packs); `ENGINE_IDLE_MS` defaults to 30 min; prewarm fires only for a push the plan admits (6745c08d); engine minutes documented as pushes only, not the whole engine bill (c7782c4a); discovery's budget ceiling is 5 base + 1 with plans.
- **Gate note:** moving `target/` to `cache/target-managed-plans` left the runner's e2e test binary with a stale `CARGO_BIN_EXE` path (NotFound). `cargo clean -p githost-runner` before the next gate.

