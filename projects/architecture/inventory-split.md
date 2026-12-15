# Inventory for the Worker split: routes, secrets, classes (architect, 2026-12-14)

Read on githost main `144923edf` by two reader agents, checked against the code in summary. Paths are
relative to `apps/gateway/src`. Secrets are named, never shown. The target this maps onto is
`projects/platform/notebooks/system-design.md` (project/platform). Its Paths and Flows sections are
built from this page. The GitHub/MCP shapes inside core are a separate page, `inventory-shapes.md`.

## What every request does today (`index.ts:573-626`)

- **A budgeted env and a lazy D1 session** with a bookmark header.
- **`answerStranger` → `credential()`:** a timing-safe compare against `ACCEPTANCE_TOKEN` on every
  request.
- **`limited()`:** charges the rate meter inside the Account DO's `verify`, so rate limiting is
  coupled to credential checks.
- **No `scheduled` handler and no cron.** All periodic work is DO alarms: Repo, Registry, Account,
  Tenant, Inbox, RunnerQueue.
- **No LFS anywhere.**

## Routes by target Worker

| Target | Routes today | What they touch | Secrets read today |
|---|---|---|---|
| router | `/healthz`, the dispatch | — | `ACCEPTANCE_TOKEN` (through answerStranger) |
| auth | the OAuth server (`oauth/oauth.ts`); the sign-in flow `/signin/*` (`signin/flow.ts`); `/api/session`; `/api/signin`, `/api/instance`, `/api/me/identities*`, `/api/admin/{signin,instance}*`; v3 tokens; legacy principals and tokens; the billing webhook and `/api/billing/*` | ACCOUNT, REGISTRY, D1, AnonLimiter, outbound to the providers and Stripe; **WebService** for the busy page (`flow.ts:516`) | `AUTH_SECRET`, `AUTH_*_CLIENT_SECRET`, `ADMIN_CLAIM`, `STRIPE_*` |
| repo | `/internal/{packs,search,imports}`, `/internal/ci/*`, `/internal/mirror/sync`; the consumers below | R2, REPO, REGISTRY, ENGINE | `INTERNAL_SECRET` (egress, dispatch, artifact and cache MACs) |
| git | `GIT_PATH`: info/refs, upload-pack, receive-pack (`git.ts`) | AUTHZ, REPO, ACCOUNT (plans), R2 stream, ENGINE, HookLoader | `ACCEPTANCE_TOKEN`, `JOB_TOKEN_KEYS`, `INTERNAL_SECRET` |
| api | `/api/v3/*` (`api/v3.ts`), `/api/graphql`, legacy `/api/*`, `/acceptance/*`, admin | everything, including ENGINE from about 20 modules and R2 directly | `INTERNAL_SECRET` (each engine call), `VAPID_KEYS` (to return the public key), `STRIPE_*` (presence) |
| mcp | `/mcp`, with tools running `route()` in-process | whatever each inner route touches | `AUTH_SECRET` (session id and view bindings) |
| web | the fallthrough to WebService; `/-/img/`; `UiApi` (the whole route table, re-entered); release download, matched by substring before anything else (`index.ts:362`) | everything through UiApi | `INTERNAL_SECRET` (image MAC) |
| operator | `/-/setup/*`, `/api/dev/clock`, `/api/dev/r2` | REGISTRY, R2 | `SETUP_TOKEN`, `ACCEPTANCE_TOKEN` |

**Queue consumers:**
- **events** routes messages to index, ci, collab, notify, hooks, pushed and search.
- **collab** and **pushed** call `authorizeAs` (ACCOUNT plus REPO): a repo → auth edge.
- **notify** and **notify-deliver** touch D1, TENANT and INBOX.
- **hook-deliveries** signs with each hook's secret, taken from the Repo DO.
- **wake** touches ACCOUNT and RUNNER_QUEUE.
- **dead** calls TENANT `noteLost`.
- **Gaps:** `githost-search-dlq` has no consumer, and `wake` has no DLQ.

## Secrets: who mints, who verifies

- **`INTERNAL_SECRET` is the root of six keys across four trust boundaries:**
  - the engine inbound bearer;
  - egress tokens and grants;
  - the image-proxy MAC;
  - dispatch tokens;
  - the runner inbound key;
  - the artifact and cache upload MACs. These two use the raw secret as the HMAC key, with no
    derivation (`ci/artifacts.ts:103`, `ci/cache.ts:574`).
- **What reads `INTERNAL_SECRET`:** the Repo DO, the Engine and Runner DOs, both egress entrypoints,
  three consumers and about 12 routes. Every `engineFetch` mints an egress token
  (`budget.ts:96,103`).
- **`JOB_TOKEN_KEYS`:** minted in the Repo DO (`ci/store.ts:3661`), verified on every authenticated
  request.
- **`AUTH_SECRET`:** seals sign-in, OAuth and MCP state, so mcp holds the sign-in key.
- **`STRIPE_SECRET_KEY`:** read in Account DO methods and the Account alarm.
- **`VAPID_KEYS`:** signs in the Inbox alarm.
- **Stored in plaintext in the Repo DO's SQL:** CI secrets, beside their sealed-box private key
  (`ci/store.ts:239,2255-2290`), and webhook secrets.
- **Tokens are hashed with sha256 and no pepper.**
- **The production wrangler comment is stale:** it lists 2 of the 12 secrets.

All of this is settled in plat-d1's `design/secrets.md`: one key per purpose, keyrings, asymmetric
keys where signer and verifier differ, data wrapped at rest, `INTERNAL_SECRET` and `AUTH_SECRET`
retired.

## DO classes and their call edges today

| Class | Calls |
|---|---|
| Repo | Repo, Account (7 sites), Engine, Runner; HookLoader |
| Account | Account, Inbox, Tenant, Repo (narrow, retire) |
| Tenant | Registry, Tenant, Repo, Account |
| Inbox | Tenant |
| RunnerQueue | Account |
| Engine, Runner | their egress entrypoints |
| EngineEgress, RunnerEgress | Repo (`ci()`), Registry, R2 |

**Synchronous cycles today:**
- Repo ↔ Account;
- Account ↔ Tenant;
- Account → Tenant → Repo → Account;
- Account → Inbox → Tenant → Account;
- the Runner callback: Repo → Runner → RunnerEgress → `Repo.ci()`.

**How the target breaks them** (platform-lead, system-design.md):
- auth → repo is the only direction;
- Repo's push admission becomes Tenant `usage/reserve`, in repo;
- what repo must tell auth goes by queue;
- the engine binds nothing: job reports come by queue, and the runner reports through the public api
  with its job token.

## What the port must not carry over

Each item below is in the code today and is a defect or a coupling the target removes. The port owner
of the Worker in brackets handles it.

1. **`UiApi` re-enters the whole route table** (`index.ts:701-740`), including `/acceptance`,
   `/-/setup` and `/internal` when `EngineDomain` is unset. Its calls carry no `CF-Connecting-IP`, so
   anonymous limiting doesn't apply. [web]
2. **mcp and GraphQL re-dispatch routes in-process** (`index.ts:377`, `graphql/dispatch.ts:137`).
   [mcp, api]
3. **`git.ts:35` imports `commitSubjects` from the 2,000-line legacy `api.ts`.** [git]
4. **Release download is matched by substring before every route**, unmetered. [web or api: decide
   in the port]
5. **The runner protocol mints agent session tokens outside auth** (`runner-api.ts:277`). [auth,
   repo]
6. **`pushhooks/pushed.ts:92` and `pushhooks/write.ts:156` write the raw `INTERNAL_SECRET` into a
   header**, which `budget.ts:96` overwrites. [repo]
7. **`internal()` is one door for three kinds of credential** (`internal.ts:59-85`). [engine]
8. **`GET /api/v3/user/push` parses the VAPID private key to return the public key.** [api]
9. **`SEARCH_INDEX` is missing from `Env`** (`bindings.ts:28` only). [repo]
10. **`Inbox` imports all of `tenant.ts` for one constant.** [repo]
11. **The search DLQ has no consumer, and `wake` has no DLQ.** [repo, auth]
