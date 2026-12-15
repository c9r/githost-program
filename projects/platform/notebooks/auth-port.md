# The auth Worker port (plat-retire)

Goal (platform-lead, 2026-12-14): `apps/auth` on githost's `project/platform` branch, ported per system-design.md and design/account.md. Its routes and typed clients come first, with fixtures. It holds the only principal key. Its unit and contract suites pass, and it passes assembly with repo and a front on the one-Miniflare serve.

## Plan

1. **Contract (now, before the library lands).** Each piece compiles with nothing but `@cloudflare/workers-types`. Callers code against it.
   - `apps/auth/src/<aspect>/<aspect>.ts`: each route's request and response types.
   - `apps/auth/src/routes.ts`: the route table (method, path, aspect, accepted claims, subrequest bound). worker-config's limits and the bound tests read it.
   - `apps/auth/src/inbound/inbound.ts`: the `githost-wake` and `githost-session-moved` messages, which repo produces.
   - `apps/auth/test/fixtures/*.ts`: typed fixtures, one per route and case. The callee's tests replay them, and so do the callers' client tests.
   - Groups in order of who needs them: (a) account, credential, ratelimit, agent resolution, inbound queues; (b) tokens, connector, sign-in and OAuth service routes; (c) tree, agents, runner; (d) session, usage, budget, transcript; (e) plan, billing, notice.
2. **After `@githost/lib` lands (plat-record):** the clients (`<aspect>-client.ts`, using `fetchDomain`); step 1 moved in from `proposal/plat-retire/account-domain-8`, with the claims stand-in replaced by lib's claims and auth's minting.
3. **Bodies,** aspect by aspect, with logic copied from the gateway as is, and the owner's rulings applied: per-aspect .sql migrations, no subrequest proxy, no test switches, no ambient types, no SYSTEM defaults, no RPC.
4. **Service scope:** sign-in (GitHub, Google, OIDC client side), the OAuth authorization server, the Stripe webhook, the session exchange (cookie → seal), and the queue consumers.
5. **Config** per worker-config.md; the binding and DAG check.
6. **Assembly** with repo and a front on the one-Miniflare serve.

## Settled with others
- plat-fetch: the Account row's siteAdmin is the authority. `signin.admins` is an index plus the first-claim lock: the row is written first, then the index as a must-not-be-lost step. Object names are `a<id>`. auth imports `directory/accounts-d1` and `signin/signin-d1`.
- The inbound queues are `githost-wake` and `githost-session-moved` (worker-config.md).

## Status
- 2026-12-14: branch `proposal/plat-retire/auth-1` from githost `project/platform`; contract group (a) in progress.
