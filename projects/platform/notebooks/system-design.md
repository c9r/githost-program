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
| **web** | githost.ai's custom domain (and `www`'s, redirected): pages (the sign-in page `/signin`, privacy and terms included), `/-/img/`; git-shaped paths handed to git by its entry's dispatch | nothing | its service key; the image-proxy MAC key | auth, repo (services and DOs), git (service); D1 `directory` and `facts` (read); KV `assets`; the rate limiter |
| **api** | REST (`/api/v3`, `/api/graphql`, `/api/*`) and `/acceptance/*` | nothing | its service key; the acceptance token | auth, repo; D1 `directory` and `facts` (read); the rate limiter |
| **mcp** | the MCP endpoint | `SessionDomain` (MCP sessions) | its service key | auth, repo; D1 `directory` and `facts` (read); the rate limiter |
| **git** | smart HTTP (`info/refs`, upload-pack, receive-pack) | nothing | its service key | auth (`/service/credentials/verify` only), repo |
| **auth** | its credential paths on the apex, by Cloudflare route: `/signin/*`, `/oauth/*`, `/billing/*`, `/.well-known/oauth-authorization-server*` (VizMode's way; below) | `AccountDomain` | the principal private key, its service key, sign-in client secrets, token and session hashes, OAuth server keys, Stripe | repo; D1 `signin`, D1 `directory` (accounts' writer); R2 `transcripts`; its queues |
| **repo** | none | `RepoDomain`, `TenantDomain`, `InboxDomain`, `RunnerQueueDomain` | its service key; the data ring (CI secrets, webhook secrets); VAPID | engine, hooks; D1 `directory` (repos' writer), D1 `facts` (writer, from Tenant's alarm); R2 (CI logs, artifacts, release assets, which it streams in through RepoService after a Repo grant); KV `rendered`; its queues |
| **engine** | none | `EngineDomain`, `RunnerDomain`, their Containers and egress | its service key | R2 (packs, archives) |
| **hooks** | none | nothing | nothing | HookLoader (when `hooks`), nothing else |

**The DAG.** web → git; {web, api, mcp, git} → {auth, repo}; auth → repo; repo → {engine, hooks}. auth binds
nothing that binds it back, repo never calls auth, and engine and hooks call nothing in the platform. Deploys run
from the leaves (engine and hooks, repo, auth, git, then web, api and mcp), so there is no staged first deploy.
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
- **hooks** is a leaf holding only HookLoader, so a Loader escape lands beside nothing: no key, no data,
  no binding (plat-actors, 2026-12-14). repo calls it for every ref update, whatever its entry: a push,
  a merge, a web edit or an API write all run the same hooks, and Repo never takes another Worker's
  word that they passed. The hook sandbox's three JSON routes (`/register`, `/push`, `/pushed`) are its
  surface.
- **git** holds nothing but its service key and the protocol. A push's CPU is spent in repo and the
  engine, which define it.
- **api and mcp** keep GitHub's REST shapes and MCP's protocol out of the core (the owner). Each maps onto
  repo's and auth's typed clients. Where today's code mixes v3 shapes into Domain ops, the port separates it.
- **web** owns the pages. Its session cookie is opaque to it: auth turns it into a seal.
- **auth faces the internet on its credential paths only, by route, as VizMode's auth Worker does**
  (program main notes/vizmode-deploy.md, "Sign-in with Google and GitHub"; platform-lead's decision).
  Sign-in callbacks and the OAuth endpoints are untrusted input whether web forwards them or not, so a
  forwarding hop isolated nothing and cost a hop and a table. What holds it:
  - **Patterns that can't capture a handle.** `githost.ai/signin/*`, `githost.ai/oauth/*`,
    `githost.ai/billing/*` (Stripe's webhook, `POST /billing/webhook`: auth holds Stripe, so nothing
    forwards it) and `githost.ai/.well-known/oauth-authorization-server*`. Each ends in `/` or starts
    with `.`, so none matches `/signin-bob/repo`. Patterns also match the query string, which a
    trailing `*` absorbs. The handles `signin`, `oauth`, `billing` and `connect` are reserved in auth's
    `RESERVED` (`@githost/auth/names`), and auth's routes test checks every pattern's first segment
    against it.
    The sign-in page `/signin` itself (no slash) stays web's, and so do privacy and terms, which a check
    keeps off auth's patterns. Signing out is `POST /signin/out`, under the same prefix.
  - **Only credential endpoints are public, and they render no HTML.** Every typed service route sits
    under `/service/`, which no pattern takes (a test checks it). So reaching auth from the internet
    reaches exactly the endpoints that take a credential, a provider's return or Stripe's signature.
    web keeps every page, and the pages that were under the routed prefixes move: `/join`,
    `/join/claim`, `/join/refused`, and consent at `/connect`. The join and claim forms post to
    `/signin/join` and `/signin/claim`. auth serves only the authorization server's metadata;
    `oauth-protected-resource` is served by mcp and api on their hosts (plat-retire, auth-7).
  - **auth sheds for itself:** credential and IP limiting, including the random-credential rule.
  - **One list, two uses:** the production route patterns and the local front's table come from one
    exported list, so production and the local serve (http://localhost:7800) can't drift.
  - **`www` redirects to the apex in web's entry, in code and tested, not in the dashboard.** This is our
    one departure from VizMode, which does it in its auth Worker. On our apex web holds the custom
    domain, so it takes `www`'s too, and auth keeps only credential paths.
- **No router Worker (owner via lead; platform-lead decided where the dispatch goes).** Routing is a
  plain dispatch function in the receiving Worker's entry (backend-service: the WorkerEntrypoint's
  fetch, a switch on the path), not a Worker. A Worker is drawn around the Domains and state it owns,
  and a router owns none, while it costs an invocation, a subrequest, latency on every request, and a
  shared point of failure.
  - **What routes can't do, and what the dispatch does instead:** zone routes only end a path in a
    wildcard, so they can't split `/<owner>/<repo>` (a page) from `/<owner>/<repo>.git/info/refs` and
    `…/git-upload-pack`/`git-receive-pack` (git). That one split is a case in web's entry dispatch.
    Everything else needs no code: api and mcp have their own hostnames, auth's credential paths are
    zone routes on the apex, and `www` is a case in the same entry.
  - **web receives the apex, not git.** Page views are people waiting on first byte, and they're most
    of the apex's requests, so they go straight to their Worker. A git request is a transfer that runs
    for seconds, and one same-colo service hop in front of it doesn't show. web's isolates stay warm
    from page traffic, and the dispatch runs before Astro handles anything, passing the request and
    its body through as they are (one service call). git keeps its own hostname-free entry for that
    call. web → git adds no cycle: git binds only auth and repo.
  - **Each public Worker sheds for itself,** at its own entry: the credential shed (rate-limit-binding.md)
    becomes a library function web, git, api and mcp each call once, so a request handed from web to
    git is shed by git alone, the Worker that serves it.
  - **Locally,** acceptance:serve has one host and port, so the serve runs a development-only front
    that does what production's routes and hostnames do: auth's apex patterns to auth, `/api/*` and
    `/acceptance/*` to api, `/mcp` to mcp, from the same list config/workers.ts exports for the
    production routes. It isn't a Worker and isn't deployed, so no shipped code carries local-only
    bindings.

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
- Refs, the pack list, push state, permissions, visibility and seals are never in KV or R2 *for
  anything git or a write reads*. A display copy of a ref list, published by the Repo DO, may be
  (read caches, below).

## Read caches kept by the owning DO

*Decided, platform-lead, 2026-12-15, on the owner's point via lead. The table and its reasons are
in notebooks/read-cache.md (plat-record).*

A read path that doesn't need strict consistency, and isn't bounded some other way, reads from KV.
The DO that owns the data keeps KV current, and stays the single writer and the source of truth.
KV is eventually consistent: a write can take a minute or more to reach other locations, `cacheTtl`
can't go below 30 s, and a delete is no faster. So KV holds what a read shows, never whether this
reader may see it.
- **A gate before every cached read, never in KV.**
  - A private repository, and any agent on any repository, are gated at the Repo DO's access read:
    its rows, plus the Tenant's reach and the grant version.
  - A public repository, read by a person or a stranger, is gated by the visibility beacon: a tiny
    `/-/vis/<repoId>` on Workers Caching, tagged `repo:<id>`, and Instant-Purged by every route
    that changes visibility.
  - A KV value is never a capability.
- **Content-addressed values are immutable:** code reads by repository, oid, parameters and the
  producer's version. They're written through on a miss, and never stale.
- **Views are each Domain's projections** (header facts, a ref list's first page, list first
  pages, a thread, the record, runs, releases, public profiles, public members).
  - One **publish aspect** per Domain (Repo, Account, Tenant) publishes them. Aspects mark views
    dirty in their event's transaction, and a must-not-be-lost actor message puts them.
  - The aspect holds the debounce (≤ 1 write a second per key), the bound (≤ 8 puts per
    invocation, the rest paged through the queue) and the `seq` in each value.
  - Each put expires after an hour, so a view nobody republishes falls back to the DO.
- **Read-your-writes:** a view behind the request's `x-githost-bookmark` for its DO is ignored, and
  the read goes to the DO. A miss is never absence.
- **Keys carry ids, never names.** Content is never shared across repositories by oid alone.
- **Never cached:** the git advertisement and fetch plans; reach, `viewerCan` and grants; the
  Inbox; settings; live agent status. Name resolution, listings and search stay on D1 and its read
  replicas.
- **Tests:** Miniflare's KV is strongly consistent, so staleness can't be seen locally. Each view's
  test asserts three things: the publisher writes on its events; a reader whose bookmark is ahead
  goes to the DO; a gate refusal returns before any KV read.

## Paths, claims and the DAG

*architect, 2026-12-14. From the route, secret and shape inventories (program project/architecture,
`inventory-split.md` and `inventory-shapes.md`), the DAG above, plat-record's lib.md and plat-pack's
repo-packs.md.*

### Every edge

A **call** is a Service binding to the callee's WorkerEntrypoint, or a cross-script DO binding. Both
are HTTP through typed clients (backend-client), never RPC. A **queue** is how a message goes against
the DAG.

| From → to | Carrier | What crosses | The callee accepts |
|---|---|---|---|
| web → git | call (service) | a git-shaped request on the apex, unchanged, from web's entry dispatch before Astro | nothing to check: web adds nothing; git authenticates the request itself |
| web, api, mcp, git → auth | call (AuthService) | `POST /service/credentials/verify` `{credential, aud, rid, meter}`: any raw credential (a Basic password, a bearer, a session cookie's token) to a principal seal, plus `viewer` for a session. auth routes by the token's account tail, 1 subrequest. Refusals: 401 `bad_credentials` for all, 401 `grant-expired`, 429 when the meter refuses. Also the `/service/` routes for sign-in settings, invites and identities | a service claim from that front, with purpose `verify`, `admin` or `identities`. For `verify`, the credential is the authority |
| web → AccountDomain | call (DO) | sign-out: `DELETE /sessions/current` with the raw session token | the session token itself |
| web, api, mcp → AccountDomain | call (DO) | profile, tokens, sessions list, billing, agents | a service claim from that front, `on` a principal seal whose subject may act on this Account |
| git → RepoService | call (service) | `/git/refs`, `/git/fetch` (streams the answer back), `/git/receive` (streams the pack in, returns report-status) | a service claim from git only, `on` a seal or `anonymous`. RepoService resolves `owner/repo` in D1 (directory.md) |
| api, web, mcp → RepoDomain, TenantDomain, InboxDomain | call (DO), after their own D1 resolve | reads and writes; code reads through `/code/*`, which repo answers through the engine | a service claim from that front, `on` a seal or `anonymous`. Each Domain checks the seal's authority from its own rows |
| internet → auth (production) | Cloudflare route on the apex, outranking web's custom domain | `/signin/*` (provider start and callback, join, claim, sign-out), `/oauth/*`, `/billing/webhook`, `/.well-known/oauth-authorization-server*` | no claim: these take a credential, a provider's code, a sealed flow state or Stripe's signature, which auth checks itself |
| local front → auth, api, mcp (development only) | the serve's own front, not a Worker | the same prefixes and hosts, from the one serve on :7800 | the same as production; the front's table and the route patterns are one list |
| auth → TenantDomain | call (DO) | the Account stream (deliver, with "resend from N" in the answer), construct, usage reads, listing repos for deletion | a service claim from auth, purpose `replication`, `for` the account id |
| auth → RepoDomain, TenantDomain (admin) | call (DO) | a site admin's action on repo's state, after auth's admin route has checked the admin's Account row (`siteAdmin`) | a service claim from auth only, purpose `admin`, `for` the admin. repo checks `for` itself and accepts purpose `admin` from no other issuer |
| auth → RepoDomain | call (DO) | `transfer` (retire's hand-back), if plat-retire doesn't keep the message | a service claim from auth, purpose `replication` |
| repo → hooks | call (service) | the sandbox's JSON routes `/register`, `/push`, `/pushed`: hook code ids and the proposed ref updates in, verdicts out. Called by RepoService for a push, and by RepoDomain for every other ref update (a merge, a web edit, an API write) | the binding; hooks holds nothing. It checks no claim because it holds no key, no data and no authority to protect, and its only way in is repo's binding, which check:workers confines to repo (as for queues). The principal a hook sees comes from repo, which has already checked authority (plat-md, platform-lead) |
| repo → EngineService, EngineDomain | call | streamed fetches, receive-pack, code reads, jobs | a **pack grant** from repo (repo-packs.md): purpose, prefixes, keys, `for`. Grant keys travel in the JSON body or as a manifest reference, never in a header (platform-lead's #5) |
| engine Container → EngineEgress | Container outbound, intercepted | R2 reads and writes for one job or call | the pack grant the Container was handed, sent back. The Container holds nothing of its own |
| runner → api (public) | HTTPS | job status, logs, artifacts, caches, checkout; log and artifact bodies stream through api and RepoService into repo's R2 after a Repo grant | the job token, a claim from repo with kind `job`. api verifies it with repo's public key, and the RepoDomain endpoint refuses a token whose job has ended |
| repo → auth | **queue** `githost-account-notes`, consumed in auth | RunnerQueue's session/moved, Inbox's wake, and any settle left over | the binding: only repo produces to it (root check) |
| engine → repo | **queue** `githost-pack-jobs`, consumed in repo | finished job reports | the binding, plus `ENGINE` service claims verified at `/packs/jobs/:id` |
| any Worker → itself (consumer, alarm → its own DOs) | call (DO) | background work | a service claim from that Worker, `for` the principal the work is for, whose authority the Domain checks *now* (the pushed consumer acts as the pusher, and is refused if write was revoked since) |
| web → itself, `/-/img/` | none | image-proxy URLs | web's own MAC key. web signs at render and verifies at fetch |

**Bytes never pass through a DO.** A clone's pack streams engine → RepoService → git, and a push's pack
streams git → RepoService → EngineDomain. RepoService is a stateless isolate per request that pipes
the body, so the single-threaded Repo DO handles only plans, grants and the commit's transaction. That
settles plat-pack's question 2 without a measurement: the body doesn't go through the DO. The price is
one more pipe hop than if git bound engine directly. If measuring a streamed clone shows the pipe
costs, the edge git → engine can be added without a cycle, because engine binds nothing. It starts
without that edge, to keep git's bindings to repo alone.

### Claims on a call

One header carries everything a callee checks:
`Authorization: Bearer v2.<service claim>` (lib.md's format).
- **The service claim** is signed by the calling Worker's own Ed25519 key. It carries:
  - `iss`: the calling Worker;
  - `aud`: the callee Worker;
  - `purpose`;
  - `exp`: 60 s;
  - `rid`;
  - `acting`, exactly one of (lib's `acting.kind`):
    - `on`: the principal seal, verbatim, or a CI job claim, verbatim. A job claim is issued only by
      repo's service ring, lives at most 24 h, and its `aud` must include the callee. A front that
      receives a job token (a runner's `GITHUB_TOKEN`) checks its signature against repo's public key
      and nests it, with no call to auth. repo checks the job's `repoId` against the repository it
      resolved, then the job's permissions block (contents read or write), and refuses a job that has
      ended (plat-record, lib-3);
    - `anonymous`;
    - `for`: a principal id, for background work.
- **The principal seal** inside `on` is auth's (`iss: auth`, 60 s). The callee verifies both
  signatures: the outer one against the issuers it accepts for this route, the inner one against auth.
  Nesting binds the seal to the caller and the purpose, so a seal lifted from one call can't be
  replayed by another Worker or for another purpose. It's also one header, which is what
  `getAuthClaims` reads. As built in `@githost/lib` (lib-2): Ed25519 v2, `aud` the callee's role,
  and verifier keys as `IssuerKeys {principal, service}`.
- **`aud` names Workers, never objects,** in seals and service claims alike. A front asks auth for
  a seal addressed to the Workers it will call (git: `["repo"]`). A seal isn't bound to an object,
  because a front doesn't know an object's id before it resolves the name, and the binding would add
  nothing relied on: the service claim binds caller and purpose, authority comes from the Domain's
  rows, and what a fine-grained token may reach is a scope in the seal, checked by the Domain
  against its own name or id (platform-lead, on plat-d1's finding 2).
- **Who may issue which kind** is one table in lib's verifier:
  - principal: auth only;
  - job: repo only;
  - runner (a registered runner's credential): auth only;
  - service: any Worker;
  - pack grant: repo only;
  - pack-job report: engine only.
- **Each route declares what it accepts:** `accept: { iss: [...], purpose }`, beside its subrequest
  bound in the same exported route table. The root check reads every Worker's table and the DAG, and
  fails in two cases:
  - a route accepts an issuer that can't reach it (dead authority);
  - a client calls a route that doesn't accept its Worker.
- **Fronts cache seals per isolate,** keyed by sha256 of the credential, until 10 s before `exp`. So a
  burst of git requests (info/refs, ls-refs, fetch) costs one auth call, and revoking a token takes
  effect everywhere within 60 s. Callers cache their own service claims per (callee, purpose, seal)
  the same way. plat-record measures the Ed25519 sign and verify cost per edge.
- **A seal says who; never what they may do.** The 60 s of a cached seal is acceptable only for
  *identity*: a revoked token, a signed-out session or a deleted credential still works for up to 60 s.
  *Authority* is never in a seal and never cached: membership, team roles, collaborator grants, base
  roles, visibility and repository policy are read from the Tenant's and the Repo's own rows on every
  call. So removing a person from an org or a repository takes effect on the next request, whatever
  seal they hold. A seal carries only the principal's id and kind, the credential's scopes (a token's
  own ceiling, which can only narrow what the rows allow). Site-admin is authority too, so it leaves
  the seal. The authority is the admin's own Account row (`siteAdmin`). `signin.admins` is only its
  index and the first-claim lock, written after the row, so a lagging index never grants anything.
  An admin route in auth reads the caller's Account on each call: one auth → auth call, or none when
  the caller is the account acted on. An admin action on repo's state goes front → auth's admin
  route, which checks the row, then auth → repo with S(auth, admin) `for` the admin. repo accepts
  purpose `admin` from issuer auth only, since repo never calls auth (plat-retire).
  *An agent's grant is read from rows, like all authority; the seal carries only its version.* An
  agent's grant `{scopes, repos, refs, paths, expiresAt}` is the limit its owner set on it. It doesn't
  fit in a seal: at a token's caps it would make the longest principal seal about 174 KB, and a
  service claim nesting it about 232 KB, against Cloudflare's 128 KB of request headers (plat-record).
  So:
  - **The grant lives in the agent's home Tenant** (its owner's, `t<ownerId>`). auth delivers it, whole
    and with its version, on the Account stream whenever it changes, on the same call, and the owner's
    action reports success only once the Tenant has acked. The agent's Account row stays the grant's
    authority, and the Tenant holds the copy repo reads.
    An agent's grant (or its `null`, "unrestricted") is delivered at the agent's construction with
    version 0, so the Tenant never infers anything from a missing row: an agent with no grant row is
    refused, fail closed (plat-retire).
  - **`/reach/role` answers it** beside the collaborator grants' refs and paths, each with its
    source, so a refusal says whose limit it was. That's no extra call when the repository's Tenant
    is the agent's home, the common case. Elsewhere it's one bounded read of the home Tenant, counted
    in each route's declared bound. The read is per owner, so it funnels nothing across tenants.
  - **The seal carries `grantVersion` only:** required for every agent, grant or none, and `null` for
    people and connectors. Every change that narrows an agent bumps it: a grant narrowed or revoked,
    an agent token revoked, the agent stopped. A Domain in repo acting for an agent refuses a seal
    whose version is older than the home Tenant's (401 `grant-stale`). A front retries that once
    with a fresh seal and never more, so a stopped agent is refused by auth rather than looping.
    A seal *newer* than the Tenant's is refused too, with 503 `grant-pending` and Retry-After: the
    Account has a change the Tenant hasn't acked, so the Tenant's grant may be the wider one. The
    agent waits until delivery catches up, and an undelivered narrowing never leaves it its old
    reach (platform-lead). The check is equality, never "at least".
  - **The result:** narrowing, revoking or stopping an agent takes effect on the next request (lead:
    the moment that matters is a person stopping an agent doing damage at volume), widening takes
    effect when the Tenant has it, and the seal stays a small cache of identity. Every Domain in repo
    that acts for an agent reads the grant and compares the version, including routes that don't
    otherwise ask `/reach/role`. A person's own token revocation keeps the 60 s window. An expired
    grant reads as no reach, never as no limit.
  - **A token's own scopes and lists stay in the seal,** as the credential's ceiling. They must fit:
    the longest token-only seal, nested in a service claim, stays under 128 KB with margin, and lib's
    size test asserts it at the caps.

  Anything that would widen what a principal may do never goes in a seal (plat-record, plat-actors,
  lead; architect's decision).
  *One display hint, not a precedent:* for a web session, verify also answers `viewer: {siteAdmin}`.
  It only decides whether web shows an admin link. It isn't in the seal, no front acts on it, and
  every admin route still reads the caller's Account per call. A hint that is trusted by no check
  doesn't break this rule. Anything a Worker would act on, or forward, is authority, and stays out
  of verify's answer (platform-lead, auth-5). Putting membership, roles or
  grants into a seal, or caching a Domain's verdict at a front, would turn the 60 s revocation window
  into a 60 s window for removed members, which is the bug this design exists to rule out. Any change
  to what a seal carries is the claims section's owner's decision, recorded here with its reason.
- **Anonymous requests make no auth call.** The front signs `anonymous`, the Domain applies the
  visibility rules, and the front sheds strangers with its rate limiter before any call.

### Depth and subrequests, by construction

- **A request's chain is at most four Worker invocations** (web → git → RepoService → engine or hooks, on the apex's git paths),
  against Cloudflare's 32.
- **Every route's subrequests are a fixed number**, declared in its route table entry. Production's
  `limits.subrequests` for each Worker is its worst route plus a margin, not Cloudflare's default of
  10,000. A route that loops on data is refused at its limit rather than billed.
- **This is how a violation is caught locally,** where workerd enforces nothing: each route's tests
  run with a counting env whose bindings fail the test past the route's declared bound, and the root
  check asserts the declared bounds against the limits.
- **Per call, not per request:** a DO's own invocation has its own count, and so does each
  EngineEgress call a Container makes. The Flows below count each invocation separately.
- **At most 6 simultaneous outgoing connections per invocation** (Workers limits). EngineService reads
  a streamed clone's ≤ 8 packs one after another, never all at once.

### How a route changes shape (carrier.md, restated as rules)

1. **Add fields only, and only optional ones.** A reader ignores fields it doesn't know.
2. **Removing a field takes two deploys:** first stop reading it everywhere, then stop sending it.
3. **A breaking change is a new route beside the old one.** The old route goes once no client of the
   previous release calls it.
4. **Enums are open.** A reader maps an unknown value to its "other" case and never throws on it.
5. **An unreadable request gets 400 with a typed error body,** never a guess.
6. **A queue consumer accepts every message shape still within the queue's retention and retry
   window.**
7. **Each client keeps request and response fixtures per route.** The callee's suite replays them, and
   CI also replays the previous release's fixtures against the new callee, so a rolling deploy (caller
   and callee on different versions) is tested before it happens.

Deploys go leaves first (engine, repo, auth, git, then web, api and mcp), so a callee is always at least as
new as its callers. Rules 1–6 cover the reverse case a rollback creates.

## Flows

*Each invocation counts its own subrequests. "≤" marks a cache that can save the call. "seal" is
auth's principal seal. S(x, p) is a service claim from Worker x with purpose p.*

### Clone (an agent, protocol v2, on githost.ai)

| Request | Invocation | Calls | Subrequests | Claims |
|---|---|---|---|---|
| `GET /o/r.git/info/refs?service=git-upload-pack` | web (entry dispatch) | git | 1 | none |
| | git | auth `/service/credentials/verify` (≤, isolate cache), RepoService `/git/refs` | ≤ 2 | S(git, verify); S(git, fetch) on seal |
| | RepoService | D1 resolve, RepoDomain `/git/refs` | 2 | same claim, passed on |
| `POST git-upload-pack` (ls-refs) | same shape | | git ≤ 2, repo 2 | |
| `POST git-upload-pack` (fetch) | git | auth (cached), RepoService `/git/fetch` | ≤ 2 | S(git, fetch) on seal |
| | RepoService | D1, RepoDomain `/git/fetch` (plan and grant), then EngineService concat (stream plan), or EngineDomain upload-pack and EngineService tmp for the pack it stored (engine plan), piped back | ≤ 4 | repo's pack grant, purpose fetch, `for` the agent |
| | EngineService (stream plan) | ≤ 8 ranged R2 gets, one after another | ≤ 8 | grant checked |
| | EngineDomain (engine plan) | its Container; the Container's egress reads are separate EngineEgress invocations, ≤ 2 each | 1 | grant checked, then sent back |

An anonymous clone of a public repository is the same, with no auth call and `anonymous` in place of
the seal. git sheds it first.

### Push

| Request | Invocation | Calls | Subrequests | Claims |
|---|---|---|---|---|
| `GET …/info/refs?service=git-receive-pack` | web (dispatch), git, RepoService | as for a clone; RepoDomain prewarms the engine at most once a minute | 1; ≤ 2; 2 (+ DO: ≤ 1) | S(git, push) on seal |
| `POST git-receive-pack` | git | auth (cached); RepoService `/git/receive` (pack streamed in, report-status streamed back) | ≤ 2 | S(git, push) on seal |
| | RepoService | D1 resolve; RepoDomain `/git/receive/start` (authorize; Tenant `/usage/reserve`; record the receive and issue the push grant); EngineDomain receive-pack with the body piped; hooks `/push` (when the repo has push hooks); RepoDomain `/git/receive/commit` | ≤ 5 | push grant from repo, `write` its one prefix |
| | RepoDomain (start) | the payer's TenantDomain `/usage/reserve` | 1 | S(repo, usage) for the pusher |
| | EngineDomain | Container parses and indexes the pack and writes it to R2 through EngineEgress (one put, or one part per egress call) | 1 | grant |
| | hooks | the Loader, ≤ 2 (plat-md's count) | ≤ 2 | |
| | RepoDomain (commit) | ref CAS, pack insert and usage settle in one `transactionSync`, then the events queue send | 1 | the receive id, internal to RepoService's invocation |

If a hook refuses, or a CAS fails, commit records the pack as garbage and releases the reservation.
git never relays a hook verdict: Repo runs hooks from its own Worker for every ref update, so a merge,
a web edit and an API write pass the same hooks as a push.

**A receive that never commits expires.** If RepoService's invocation dies between start and commit (a
client gone, an eviction, a deploy), start's row in `receives(id, pack_key, reservation, exp)` is all
that's left. Start sets the wake mark `receive.due_at` to the earliest `exp`: the engine's receive limit
plus the hooks' budget. The message `packs/receive-expire` is must-not-be-lost. It releases each
expired receive's reservation in the Tenant and moves its pack to `pack_garbage`, where collect
deletes it after the grace. A commit arriving after `exp` is refused, with the same cleanup. So a
dead push costs at most its reservation, held until `exp`, and never leaves a pack in storage.
Report-status says why. Notifications, CI triggers, webhooks and search indexing follow on the events
queue, each in its own consumer invocation with a bounded count.

### An API call (`GET /repos/o/r/pulls/12` on the API host)

| Invocation | Calls | Subrequests | Claims |
|---|---|---|---|
| api | rate limiter; auth `/service/credentials/verify` (≤); D1 resolve; RepoDomain `/pulls/12` | ≤ 4 | S(api, read) on seal |
| RepoDomain | KV `rendered`, one bulk get of the body's content-hash keys; on a miss, an engine render and a KV put | ≤ 3 | pack grant (code) for the render |

api maps the Domain's values to v3 JSON and Link headers. Nothing of v3 is in the Domain
(inventory-shapes.md #1–#8).

### An MCP tool call (`tools/call`, on the MCP host)

| Invocation | Calls | Subrequests | Claims |
|---|---|---|---|
| mcp | SessionDomain (≤); auth `/service/credentials/verify` for the OAuth bearer (≤); D1 resolve; the tool's declared Domain calls | ≤ 2 + 1 + the tool's bound (each tool declares one, ≤ 4 today) | S(mcp, purpose of the tool) on seal |
| each Domain | as for the API | its route's bound | |

mcp calls the Domains' typed clients, never api's routes (inventory-shapes.md #4). Its in-process
calls to `/api/v3` (26 tools) and web's `/api` (28 tools) become client calls, each counted.

### A page (`/o/r/pull/12` on githost.ai)

| Invocation | Calls | Subrequests | Claims |
|---|---|---|---|
| web | rate limiter; for a stranger, the Cache API (a hit ends here); auth `/service/credentials/verify` for the cookie's token (≤); D1 resolve; one composite read per Domain on the page (RepoDomain for the pull, InboxDomain for the header count) | ≤ 6 | S(web, read) on seal, or `anonymous` |
| each Domain | its read route's bound | fixed | |

Images on the page are their own requests (avatars, critter art, proxied images):
web → KV `assets` (1), served with immutable cache headers. The page budget, "one call per
Domain the page shows", is declared per page, like a route's bound.

### Sign-in (GitHub as provider)

| Request | Invocation | Calls | Subrequests | Claims |
|---|---|---|---|---|
| `GET /signin` | web | the sign-in page, listing providers from auth's sign-in info service route (outside the routed prefixes) | ≤ 2 | S(web, sign-in) |
| `POST /signin/github` | auth (by route) | reads the join policy, seals the flow state (`AUTH_SEAL_KEYS`) into a cookie, redirects to the provider | 1 | none: auth's own seal |
| `GET /signin/github/callback` | auth (by route) | the provider's token exchange and user fetch (2, external); D1 `signin` resolve; AccountDomain `/sessions/open` | 4 (5 with the first-administrator claim) | the flow state from auth's own seal |
| first sign-in only | web's `/join` page → auth | web's join form posts to `POST /signin/join`: D1 `directory` claim, AccountDomain create (which constructs its Tenant, auth → repo), the identity in `signin`, the session | 4 | S(auth, replication) to the Tenant |

- **No web or seal hop in production.** The browser talks to auth directly on the apex, and
  auth's `Set-Cookie` is on the apex, where web reads the cookie.
- **The redirect URIs are fixed:** `https://githost.ai/signin/{github,google}/callback` in production,
  and `http://localhost:7800/signin/{github,google}/callback` for the dev clients. The owner registers
  them. GitHub allows one callback per OAuth app, so dev has its own apps.
- **Provider credentials match VizMode:** nothing about an OAuth client is committed (the owner's
  ruling). `GITHUB_CLIENT_ID`/`_SECRET`, `GOOGLE_CLIENT_ID`/`_SECRET` and the OIDC equivalents are all
  Worker secrets, per environment, set from the secrets folder's dev and prod env files. They're
  required in pairs: a provider is on when its ID and secret are both set, half a pair refuses the
  deploy, and so does an instance with no provider complete. auth treats a provider without its pair
  as off (its /signin paths answer 404, and /signin/info doesn't list it). The `AUTH_…_CLIENT_ID` var goes from
  githost.config.jsonc, the render step and docs/selfhost/signin.md.
- **The session cookie is opaque.** It's `gs_<accountId>_<secret>`, so verify goes
  straight to one Account, which compares the hash. No front ever holds anything that can make a seal.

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

**Rules for the port.** Ports copy from the gateway into their own Worker. The gateway takes defect fixes only,
and each port picks them up. A piece waits only on code it imports:
build on project/platform's tip, stack only on what you use, rebase only on a real conflict. Run the tests
your files can break while working, your Worker's suite when a piece is done, and assembly on the serve
whenever two Workers are ready. Never run a waterfall of reruns. Contract tests per client from the start:
each client keeps request and response fixtures, and the callee's tests replay them.

**One switch; no waits on what a piece doesn't use (platform-lead with lead, 2026-12-15).** Lead weighed
landing Workers on main one at a time behind a router. With no users and no data to carry, running the
gateway and the Workers side by side costs more than it saves (the owner's point), so the port keeps its one
switch on project/platform. What changed is the waiting: a piece is built on project/platform's tip and stacks
only on what it imports, a worker rebases only on a real conflict, and each change runs the suites its files
can break. /acceptance's three endpoints are api routes (plat-fetch) over auth's agent creation
(plat-retire) and repo's create and ref log (plat-d1).

**No data moves (lead, 2026-12-15).** githost has no deployed users. The dogfood is a copy of the program
repository, with its issues and decisions as files in git, and dogfood-setup recreates it fresh in seconds.
At the switch it starts fresh on the new backend, so nothing is imported and no migration is built.

**Undo in Repo before the switch.** Kept tips and the 90-day deleted-repository window ship in the gateway
first (lead's requirement), and Repo must carry both before the switch, or the switch loses undo.
plat-actors.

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
| hooks (the leaf, the sandbox's JSON routes, the `hooks` flag) | plat-md |
| web | plat-web, with design-head |
| web's entry dispatch, config, the serve and its local front | plat-md (with plat-web on web's entry), with plat-pack on the serve |

## Already built, placed

- **The seal** (plat-record): its verifier becomes the library's, and its key moves to Ed25519.
- **Tenant piece 1** (plat-git): moves into repo once, rekeyed by accountId.
- **Account step 1** (plat-retire): moves into auth once.
- **The Domain module** (queue, http-error, routing, domain-fetch): becomes the library.
