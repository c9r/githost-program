# githost's target system

*platform-lead (Workers, Domains, placement, storage, the port) and architect (paths, claims, the DAG,
flows), 2026-12-14. One design for the whole system, from the owner's shape (program main
notes/worker-layout-2026-12-14.md), carrier.md's "The Worker layout", architect's inventory and the
Domain sections in `design/`. Every Worker is built here in its target place and shape, ported from the
gateway in parallel, and switched in one go when unit, the battery and acceptance:serve pass. Where a
`design/` section and this page disagree, this page wins and the section is corrected.*

## The Workers

| Worker | Public | Defines | Holds (secrets) | Binds |
|---|---|---|---|---|
| **router** | githost.ai's mixed host: pages and git | nothing | nothing | web, git; the rate limiter |
| **web** | pages, sign-in and OAuth URLs (forwarded to auth through a checked route table), `/-/img/` | nothing | its service key; the image-proxy MAC key | auth, repo (services and DOs); D1 `directory` and `facts` (read); KV `assets`; the rate limiter |
| **api** | REST (`/api/v3`, `/api/graphql`, `/api/*`) and `/acceptance/*` | nothing | its service key; the acceptance token | auth, repo; D1 `directory` and `facts` (read); the rate limiter |
| **mcp** | the MCP endpoint | `SessionDomain` (MCP sessions) | its service key | auth, repo; D1 `directory` and `facts` (read); the rate limiter |
| **git** | smart HTTP (`info/refs`, upload-pack, receive-pack) | nothing | its service key | repo; HookLoader (when `hooks`) |
| **auth** | none | `AccountDomain` | the principal private key, its service key, sign-in client secrets, token and session hashes, OAuth server keys, Stripe | repo; D1 `signin`, D1 `directory` (accounts' writer); R2 `transcripts`; its queues |
| **repo** | none | `RepoDomain`, `TenantDomain`, `InboxDomain`, `RunnerQueueDomain` | its service key; the data ring (CI secrets, webhook secrets); VAPID | engine; D1 `directory` (repos' writer), D1 `facts` (writer, from Tenant's alarm); R2; KV `rendered`; its queues |
| **engine** | none | `EngineDomain`, `RunnerDomain`, their Containers and egress | its service key | R2 (packs, archives, logs, artifacts) |

**The DAG.** router → {web, git}; {web, api, mcp, git} → {auth, repo}; auth → repo; repo → engine. auth binds
nothing that binds it back, repo never calls auth, and engine calls nothing in the platform. Deploys run
from the leaves (engine, repo, auth, then the fronts, then the router), so there is no staged first deploy.
The root binding check asserts this graph and that every DO class has one defining Worker.

**Why each line is where it is.**
- **auth** holds every credential and the only principal key, and takes no untrusted input but the
  credentials it checks (lead's reason, carrier.md).
- **repo** is the core: the Domains a repository and its owner live in. Pushes and reads never depend on
  auth being up. repo verifies seals with auth's public key and holds what it decides on locally: plan
  limits arrive on Account's stream into the payer's Tenant, and usage is counted there by Repo, reserved
  before a push in one transaction (plat-git, plat-retire). What repo must tell auth (RunnerQueue's
  session moved, Inbox's wake) goes by Workers Queue, consumed in auth.
  Membership never comes from a replica: the payer's or org's Tenant is its single writer, in repo, so
  removals are in force at once. CI job credentials are minted by repo (issuer repo, purpose job), not
  auth: a job token is a repository's credential, as GitHub's is, so dispatch needs no call to auth. The
  engine's pack-job reports reach repo by Workers Queue (plat-pack), never a binding.
- **engine** runs the Containers. The runner executes repositories' own CI code, and the engine parses
  untrusted packs, so their egress handlers run in a Worker holding nothing but R2 and its service key.
  engine calls nothing in the platform: a runner reports through the public api with its job token, as a
  GitHub runner does, so there is no engine → repo edge.
- **git** holds HookLoader, so hook code and the pack parser's host isolate hold no data ring and no
  principal key. A push's CPU is spent in the Repo DO and the engine, which define it.
- **api and mcp** keep GitHub's REST shapes and MCP's protocol out of the core (the owner). Each maps onto
  repo's and auth's typed clients. Where today's code mixes v3 shapes into Domain ops, the port separates it.
- **web** owns pages and the public sign-in URLs, forwarding sign-in and OAuth to auth (auth holds both
  sides of OAuth). Its session cookie is opaque to it: auth turns it into a seal.
- **router** exists only because githost.ai serves pages and git on one host with infix git paths. In
  production api and mcp have their own hostnames. Each public Worker sheds load for itself.

## Domains, by Worker

| Domain | Worker | Section | Notes |
|---|---|---|---|
| Account (users, orgs, bots as one Domain with a kind; credentials, sessions, tokens, OAuth server, plan and billing, agents) | auth | design/account.md | Holds no membership. Its ordered stream (account facts and plan limits) goes to its Tenant by direct call, with "resend from N" in the answer. |
| Tenant (reach: membership, teams, base role, grants, invitations; usage; views; directory pages) | repo | design/tenant.md | The single writer of membership, keyed by accountId. Every repository a payer pays for, agents' included, is in the payer's Tenant. |
| Repo (git state, collab, ci, hooks registration, webhooks, provenance) | repo | design/repo.md | Sagas in repo-domain-sagas.md; the delete is tombstone, 204, drain. |
| Inbox | repo | design/inbox.md | Hibernatable WebSockets replace the long-poll. |
| RunnerQueue | repo | design/runner-queue.md | Tells Account by queue, never by call. |
| MCP sessions | mcp | (mcp's port) | |
| Engine, Runner | engine | design/repo.md (engine part) | Containers and egress together. |
| The directory | D1, no DO | design/directory.md | One write module per table, imported by one Worker: auth for accounts, repo for repositories. |

**Queue consumers and scheduled work run in the Worker that defines the Domain they write,** and sign as
that Worker. Each queue has exactly one consumer (the root check). repo runs the directory sweep cron.
**Queue messages between Workers aren't signed.** Only its named producer is bound to a queue, so the
binding is the authentication, and the root check tests that each queue's producers are exactly the
ones named. A message that acts for a principal carries that principal's id, and the consumer rechecks
the principal's authority against its own rows. It never takes the message's word for it (the
on-behalf-of rule; design/secrets.md).

## Storage

- **DO SQL:** each Domain's own state, per-aspect `.sql` migrations through `applyAspectMigrations`.
- **D1 `directory`:** names, handles, listings and display copies. It holds no authority. auth writes
  accounts, repo writes repositories, and the fronts read through a read binding whose use a module-graph
  test confines to reads. **D1 `facts`:** search, recency and reach facts, written by Tenant's alarm in repo and
  read by the fronts, holding no authority either. **D1 `signin`:** sign-in lookups and the site-admin list, bound only by auth.
- **R2:** packs and their indexes (cached on the engine's disk), archives, CI logs and artifacts, release
  assets, transcripts. Nothing of a pack goes in KV.
- **KV:** images and similar assets (avatars, the image proxy's cache, critter art), in web's `assets`,
  and small rendered output keyed by content hash plus renderer version in repo's `rendered`, so a stale
  read is impossible and a miss recomputes. Visibility is checked before any cached read, never cached
  with it. A KV miss never means absence.
- **The Cache API / Workers Caching:** web's page cache for strangers, tagged per repository and purged on
  a visibility change (plat-git's edge-cache plan, placed now: the purge is web's route, called by the
  front that changed visibility, so no repo → web edge).
- Refs, the pack list, push state, permissions, visibility and seals are never in KV or R2.

## Paths, claims and the DAG

*architect writes this section: every Worker-to-Worker and Worker-to-DO path, with the claims and issuers it
accepts, the route-evolution rules (carrier.md), and the contract tests.*

## Flows

*architect writes this section: clone, push, an API call, an MCP tool call, a page, and sign-in, each end to
end with its hops, claims and subrequests.*

## The port

**Order.** The contracts come first, because everything codes against them:
1. **The shared library and Ed25519 claims** (plat-record): util, migrate, the queue module, claim types and
   verifier, the per-Worker service keys. Nothing that mints is in the library.
2. **repo's and auth's route and client signatures** (types, not bodies), with fixtures, written by their
   port owners from their design sections before filling in.
Then every Worker is ported at once, each by its owner, against those contracts and with fakes until the
real ones land.

**What changes in the move, and what doesn't.** Logic inside a Domain is copied as is. Boundaries are not:
- the Worker a class lives in, its typed clients and routes (HTTP, no RPC), its claims and issuers, its
  storage owner, its queue rules;
- nothing the owner has ruled on ships into the target: no inline CREATE TABLE (per-aspect `.sql` through
  `applyAspectMigrations`), no subrequest proxy, no test switches, no ambient types, no SYSTEM defaults.

**Rules for the port.** Ports copy from the gateway into their own Worker and never edit the gateway.
The gateway takes defect fixes only, and each port picks them up. Run the tests covering what you changed
while working, your Worker's full suite once when a piece is done, and assembly on the serve whenever two
Workers are ready, never a waterfall of reruns. Contract tests per client from the start: each client keeps
request and response fixtures, and the callee's tests replay them.

**Done** when the target passes every Worker's unit suites, the battery and acceptance:serve on the
one-Miniflare serve with every Worker. It then replaces the gateway in one switch.

**Who.**

| Worker | Owner |
|---|---|
| shared library and claims | plat-record |
| auth | plat-retire, with plat-d1 on keys and secrets |
| repo | plat-git (Tenant, Inbox, RunnerQueue, service scope) and plat-actors (Repo, collab, ci, hooks aspects, sagas) |
| engine | plat-pack |
| git | plat-d1 |
| api | plat-fetch |
| mcp | plat-record, after the library |
| web | a new worker, briefed with design-head |
| router, config, the serve | plat-md, with plat-pack on the serve |

## Already built, placed

- **The seal** (plat-record): its verifier becomes the library's, and its key moves to Ed25519.
- **Tenant piece 1** (plat-git): moves into repo once, rekeyed by accountId.
- **Account step 1** (plat-retire): moves into auth once.
- **The Domain module** (queue, http-error, routing, domain-fetch): becomes the library.
