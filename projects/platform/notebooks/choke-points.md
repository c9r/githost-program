# Choke points: what requests for different repositories or tenants wait on

plat-limits2, 2026-12-15. Started after the engine's process-wide `fill` lock (crates/engine
main.rs:84) got through every review. The question is the same for every piece: does traffic
from many repositories or tenants funnel through one thing, at a rate that grows with use? A
choke point that can be sharded later, as a D1 database's size can, is acceptable. One the
architecture funnels traffic through is not.

Audited: githost main at da83cc6fb (gateway, web, crates) and project/platform at 72a281e69
(api, auth, engine, gateway, git, hooks, mcp, repo, web; packages; crates). In the crates, main
and platform match for every lock and counter below.

The deployment facts that decide severity:
- Production runs one engine Container per repository (`getByName(repo)`) and one runner
  Container per CI dispatch. A process-wide lock in the engine or runner therefore spans
  repositories only when one process serves several: native or local mode, a search that covers
  several repositories, and githostd.
- None of the Rust servers uses an async runtime (tiny_http, a thread per request), so no
  blocking call can stall a shared executor.

## Found

| # | Where | What waits on it | Grows with use? | Where it lives | Fix | Status |
|---|---|---|---|---|---|---|
| 0 | engine `fill` Mutex, main.rs:84 (taken in ensure_packs and reclaim.rs:61 `forget`) | every request needing a fill, in one engine process | in native/local mode, and in multi-repo search (#1) | both | per repo | plat-pack, in progress. The fix must cover reclaim.rs's `forget` too |
| 1 | gateway search/api.ts:137 `manifests[0]?.key ?? "r0"`; search/metaapi.ts:318 `first.key` | **every code search with no indexed repo, from every tenant, goes to one Container `r0`.** Multi-repo code and commit searches run on the first repo's Container, which loads up to 100 other repos' segments (or 5 repos' packs, under that Container's fill lock) | **yes**: search volume across tenants | main (production) and platform's gateway | answer an unindexed search in the Worker with no engine call; run commit search on each repo's own Container | **fixed on main, 3c5c8f768** (proposal/plat-limits2/7): unindexed searches ask no engine, counted in tests/api search (2 subrequests). Multi-repo searches stay on the first named repo's Container: its load follows traffic that names that repo (≤ 100 repos, each read-checked), as single-repo searches do, and the fill lock it shares becomes per-repo with plat-pack's fix |
| 2 | apps/repo can.ts:189 `tenant.role(...)` on every request by a signed-in non-owner (plus a home-tenant call for agents, tenant-auth.ts:157); merged reads, and reserve/settle per push | one org's Tenant DO is hit by every other tenant's signed-in traffic to its repos, public reads included | yes, with traffic to that org | platform | skip the call when `floor` already grants the action; cache reach in the Repo DO per (account, chain, tenant epoch) ~60 s, as the gateway's `ownerFacts` does | **fixed on project/platform, merge 98d290264** (proposal/plat-limits2/8 @ 48f86d4e1, reviewed by plat-actors). `allows()`: where the floor gives what a read needs, no Tenant call (an agent reads its grant at its own home); the 38 read routes that dropped can()'s answer use it. can() stays exact and holds the Tenant's answer per Repo DO for 60 s for reads only (cache over a Tenant push: simpler, and every write asks, so revocation holds from the next write). Counted in can.test. Left: a public repo's view (`permission`) still asks once per signed-in viewer per minute. 2026-12-15: a change of access now has the Repos forget what they hold (access-answers.md), plat-d1 |
| 3 | githostd runner.rs:98 `ops: Mutex<()>`, held across git clone (no timeout), claude start, ended::keep pushes (600 s timeout), sweeps and transcript uploads; one job loop, :1467 | every start, resume, wake, stop and retire of every agent on that runner, and the reconcile tick | yes, with agents per runner | both | lock per session; jobs on a pool; I/O outside the lock | plat-d1 |
| 3a | githostd runner.rs:229 `with_state` writes state.json while holding the lock | `lookup`, which the credential helper calls on every git operation of every session | yes | both | copy under the lock, write after it | plat-d1, with #3 |
| 4 | engine search.rs:981 `static ONE: Mutex<()>`, held across a whole index build and its R2 upload | every search/index for any repo in one process | production: per Container, so one repo's own runs; local: everything | both | per repo, or a semaphore of N; don't block the caller | fine for now: in production each repo has its own Container, so it serializes only one repo's own index runs (by design, to bound CPU); local only otherwise |
| 5 | runner dispatch.rs:19 `Slots`, sized 1–4 per process, no fairness | every job of every dispatch in one runner process | native or self-hosted runner only | both | round-robin across repos | fine for now: production runs one runner Container per dispatch, so Slots never spans repos there |
| 6 | gateway budget.ts:123 `idFromName(named ?? "default")` (and `""` passes through) | nothing today (all ~24 callers name a repo) | latent | both | throw instead of falling back | fixed on main, 3c5c8f768: engineFetch throws when no repo is named |
| 7 | shared limiter fallbacks: gateway signin/flow.ts:613 `?? "local"`; platform packages/lib client-ip.ts `anon:unknown` | every anonymous caller without CF-Connecting-IP would share one bucket | latent (every external request carries it) | both | skip or refuse with no address, as oauth.ts:88 and authorize.ts:196 do | fine: every request from outside carries CF-Connecting-IP (Cloudflare sets it); the shared key is reachable only by an internal caller, and the fronts' internal calls go by binding without the limiter |
| 8 | directory D1: facts written by the index consumer (events/queue.ts:377 → facts-d1.ts:174), six statements a batch; the `repos_fts_au AFTER UPDATE` trigger fires on every hourly `pushed_at` bump | one D1 primary for all tenants | yes, with repos active per hour | main | `AFTER UPDATE OF name, description`; batch more; facts in their own D1 (planned) | trigger narrowed on main, 3c5c8f768 (accounts 0013; d1.test shows a pushed_at bump leaves the FTS row alone, and fails without 0013). The one primary itself is the shardable kind: facts move to their own D1 as planned |
| 9 | Containers under `scheduling_policy: "durable_object"`: no `max_instances`, so every repo's engine and every CI runner counts against one account-wide limit | every container start | yes | both | see "Decided: Container limits" below | decided (below); 503 on main, 3c5c8f768 |
| 10 | fork-network ledger `@network/<n>` (forks/store.ts:15) | fork creation, each fork's pack GC | with forks × repacks of one network; background | both | shard pack_holders by key if needed | fine for now: background only (fork creation and pack GC), and load is one network's own forks, not every tenant's |
| 11 | crons with fixed capacity: gateway sweep 12 calls / 5 min; auth sign-in sweep 100 / min | the backlog of half-done creates/deletes and sign-ins | backlog grows with failures | both | continue while rows remain, or fan out | fine for now: off the request path; they clear failures, whose rate is small; raise the batch if a backlog shows |
| 12 | engine main.rs:871 `static M: Mutex<HashMap<PathBuf, InUse>>` | every ensure_packs (map work only, no I/O) | in a shared process | both | stripe by repo dir | fine for now |

## Decided: Container limits (lead, through platform-lead, 2026-12-15)

This replaces an earlier decision that every Container class set an explicit `max_instances`.
Cloudflare's docs say the `durable_object` scheduling policy doesn't support `max_instances`, and
a fixed service-wide cap on engines would be a ceiling on scale.

- No instance cap of our own anywhere, in config or in code. A count of our own across all
  repositories would need one shared counter, which is itself a choke point.
- Every Container class uses `scheduling_policy: "durable_object"`, so running instances count
  only against the account's limits, which can be raised. platform-lead checked both branches:
  there is no `max_instances` anywhere, and both Containers are `durable_object` (main's
  wrangler.production.jsonc, project/platform's config/worker-config.ts).
- When the account limit is actually hit, a refused start answers 503 with Retry-After, never a
  hang, a 500 or a silent drop. This landed on main as 3c5c8f768 (proposal/plat-limits2/7):
  - `readyOrRefused` (container-start.ts) in the Engine and Runner objects;
  - engineFetch turns the Engine's 503 into EngineNotUp, which every front answers as 503 plus
    Retry-After;
  - trySend retries a refused Runner start, so the run stays queued.
- A per-tenant CI count is acceptable only as a limit on that tenant's own plan, never as a
  share that one tenant's use takes from another's. Main counts CI concurrency per repository
  (ci/store.ts), which is not a cross-tenant funnel, and main is replaced at the switch. The system
  admits dispatches at the payer's own Tenant (plat-actors' ci-dispatch).

## Checked and fine

- **Durable Objects:**
  - all keyed per repo, tenant, account, inbox, session, runner, dispatch or repo key;
  - Registry, Index, Search and Feed are deleted;
  - the acceptance org (id 1) is test-only;
  - blockConcurrencyWhile appears only in per-object DOs.
- **Rate limits:**
  - AnonLimiter is keyed per IP or /64, and CredentialLimiter per credential;
  - per-account buckets live in the caller's own Account DO.
- **Egress and bin tokens:** HMAC, checked with no call (apps/engine egress-auth.ts); nothing shared.
- **Hooks:**
  - one Worker Loader isolate per repo key, bundle and runtime;
  - CI concurrency is counted per repo.
- **D1 on the read path:**
  - reads only, through sessions; the `x-githost-directory-writes` audit enforces it;
  - no global counter or sequence row (AUTOINCREMENT touches sqlite_sequence only on create).
- **Queues:** no `max_concurrency` is set, so consumers autoscale; each message goes to its own object.
- **Module-level state:** per-isolate caches only; no promise chains or locks.
- **Engine:**
  - the accept loop is a thread per request, with no admission limit;
  - MemCache locks only for map get and set;
  - OnceLock inits and atomics are plain counters;
  - the tmp and highlight caches use unique names.

## Gaps noticed along the way (not choke points)

- platform config/workers.ts: 11 of repo's queues are `unconsumed: PORT` (githost-hooks among
  them), and the repo Worker has no `scheduled` handler, so the pending/deleting sweep doesn't
  run outside the gateway.
