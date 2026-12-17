# Inventory: GitHub and MCP shapes inside core code (architect, 2026-12-14)

Read on githost main (`144923edf`) by a reader agent and checked in summary. Paths are relative to
`apps/gateway/src`. "Core" means the Repo, Account, Registry, Tenant, Inbox, RunnerQueue, Runner and
Engine DOs, the modules they run, and the queue consumers. This is the owner's reason api and mcp are
their own Workers: the port separates every item below.

## What to separate, ranked

1. **CI's API is the v3 response body.**
   - **Where:** `ci/store.ts:51-73` imports `ci/shape.ts`, so every read returns v3 JSON:
     `workflow_runs`, `{total_count, jobs}`, combined status with `commit_url`/`url`/`repository`,
     `check_runs`, `check_suites`, and `node_id`/`archive_download_url` in artifacts. URLs are
     built from `PUBLIC_ORIGIN` in the DO (`:408`).
   - **ETags inside the DO:** `ciOp` takes `$cond:{who,url,inm}` (`:3589-3625`).
   - **A stringly typed RPC:** `Repo.ci(op,args)` returns `CiError{$error: httpStatus}`.
   - **v3 objects in events:** `ci_events` and the outbox store them.
   - **Leaks into pulls:** `pullView.headChecks` carries v3 checks and status
     (`repo.ts:5967-5978`).
   - **Target:** core exposes `Ci.Run`/`Job`/`CheckRun`/`Suite`/`Status`/`Artifact` values (epoch
     ms, ids, no URLs), `{version, value}` reads, typed client methods, domain error kinds, and
     `CiEvent{kind,id,action}`. `ci/shape.ts` moves wholesale into api.
   - **Stays in core** (Actions compatibility): `RUNNER_APP_ID` (move it out of `ci/shape.ts`), the
     `github-actions` actor, `gh-readonly-queue` refs, sealed-box secrets.
2. **The event envelope is GitHub's webhook model** (`events/emit.ts:147-160`).
   - **Emitters:** `repo.ts:4382-4449` (push/create/delete), `:7193` (release),
     `pulls/queue.ts:202,452,1036` (merge_group), and `accounts/account.ts:3266,3574,3673` (org,
     team, member).
   - **Internal consumers parse GitHub payloads:** `ci/trigger.ts:76-260`, `tenant.ts:3231-3300`
     (the access index), `events/queue.ts`.
   - **Target:** typed domain events per Domain (`RefMoved`, `PullOpened`, `CheckCompleted`,
     `MemberAdded`, …), with ids only. Internal consumers read these directly. A webhooks module in
     or beside api renders GitHub payloads at delivery.
3. **Webhook bodies are rendered in the Repo DO.**
   - **Where:** `repo.ts:7605-7665` `prepareDelivery`, and `hooks/store.ts:432-495`
     `deliveryBody`/`repositoryObject`. `hooks/conversation.ts` imports api's `issues/shape` and
     `pulls/shape`.
   - **A bug:** `deliveryBody` spreads the internal push payload (`provenance`, `outgoing_pulls`,
     `has_workflows`, …) to external URLs.
   - **Inconsistent payloads:** `issues` and `pull_request` webhooks are slim, not GitHub-shaped.
   - **Cost of the fix:** rendering at delivery adds one RepoService read per delivery.
   - Depends on #2.
4. **mcp is a client of the api and web routes, not of core.**
   - **Where:** 26 tools call `/api/v3/*` and 28 call web `/api/*` in-process (`mcp/tools.ts`,
     `mcp/supervise.ts`), then parse v3 JSON and Link headers (`:322`, `:1227`, `:3590`).
   - **Clean:** there is no MCP protocol in core. The session is sealed, not stored.
   - **To decide:** mcp is rewritten against RepoService's typed clients (the owner's direction: MCP
     doesn't go through the API). Until it is, the mcp Worker depends on api.
5. **Notification `subject.url` is a v3 API path, and the Inbox's thread key.**
   - **Written at:** `repo.ts:1636-1642,7212`, `repo/decisions.ts:679`, `search/involve.ts:67`,
     `watches/store.ts:425`, `overlap/store.ts:851,930`.
   - **The key:** `events/slots.ts:190-201` uses it.
   - **Target:** `Subject{kind, repoId, number|sha|releaseId|runId|path}`, with the URL made in
     `events/notifications.ts` `threadOut`.
6. **HTTP status as the core error type, and offset paging.**
   - **Status codes:** `StoreError(status,…)` has 24 refusals in `issues/store.ts`, 21 in
     `pulls/store.ts` and 13 in `pending.ts`, plus `CiError` and `Result{status}`.
   - **Offset paging:** about 40 RPC sites take `page`/`perPage`, and 22 queries use
     `LIMIT ? OFFSET ?`. OFFSET scans grow with the page number, so this is also a scale issue.
   - **Target:** domain error kinds, plus `after` cursor and limit.
7. **GitHub's rate-limit model in the Account and Repo DOs** (`accounts/ratelimit.ts`,
   `account.ts:1250-1290`, `repo.ts:885-910`, `search/repo.ts:28-36`). Core keeps a generic meter,
   `charge(bucket, cost)`. api owns the buckets, the costs and the `X-RateLimit-*` headers, and mcp
   gets its own bucket.
8. **Small items:**
   - `pulls/protection.ts` mixes SQL, v3 JSON and routes (`:509-560`, `:851`, `:925`).
   - `autoMergeJson` and `mergeGroupJson` are defined in core.
   - `saveRelease` takes `ShapeBase` across the RPC (`repo.ts:7141-7238`).
   - `auth/strangers.ts:11-40` strips private fields by v3 field name. It should become a core read
     rule for anonymous readers.

## Already clean
- **Shapes:** `issues/shape.ts`, `pulls/shape.ts`, `releases/shape.ts`, `provenance/shape.ts` and
  `api/shapes.ts` map rows to v3 in the routes. Link and `per_page` handling, and GitHub error
  bodies, live only in route files.
- **Search:** the query grammar stays in `search/metaapi.ts` and `scoped.ts`.
- **No v3 shapes:** code/contents, Tenant, Registry, the runner DOs, Engine, `conversations/read.ts`
  and `repo/record*.ts`.
- **Misplaced but mechanical:** v3 route files sit inside the Domain folders (`issues/routes.ts`,
  `ci/api.ts`, `hooks/api.ts`), but they are adapters, so moving them is mechanical.
