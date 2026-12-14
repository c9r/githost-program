*From the owner's side, December 14, 2026: how the reference platform, one of the owner's own systems on Workers, Durable Objects and D1, splits into Workers and handles what's common across kinds of account, read from its code by an agent of the owner's side. Advisory: weigh it seriously against githost's own design, neither copying it nor dismissing it. It explains reasons and trade-offs, including where the reference platform's own approach is weak.*

# The reference platform: the split into Workers, and what its kinds of account share

This note goes deep on two questions about the reference platform's backend: why and how it is split into separate Cloudflare Workers, and how it handles what users, organizations, apps and services have in common. The companion write-up (`the reference platform.md` in this folder) covers the architecture in general, including envelope encryption, and this note does not repeat it.

It is written for githost's engineers as information to weigh against their own design. It describes what the reference platform does and why, and where its reasons are strong or weak. It makes no recommendation for githost.

**Sources and conventions.**

- Paths are relative to the `reference-platform/` repository. Everything below was read in the code unless it is marked **Inferred**, and docs are cited by path when they are the source.
- The snapshot is the repository's latest commit, a February 2026 spike that added `reference-agent`, `reference-chat` and `reference-bridge`.
- The reference platform uses an earlier version of the owner's backend patterns. In current terms, an "Actor" is a Domain, `Ref → Info → Full` is `Ref → Def → Val`, `*-state.ts` is `-sql.ts`, `*-store.ts` is `-d1.ts`/`-kv.ts`, `*-aspect.ts` holds what `-ops.ts` holds, and `*-server.ts` holds endpoint handlers. The current umbrella skill says nothing about how to split a system into Workers, so the reference platform's split is its own decision, not a pattern it followed.

---

## Part 1. The split into Workers

### 1.1 The Workers at a glance

Five Workers make up the production platform. Two more, `reference-agent` and `reference-chat`, are the February spike, and section 1.10 covers them.

| Worker | Public surface (`routes` in `wrangler.jsonc`) | Durable Objects it defines | Its own storage | Secrets in its `Env` (names only) | Calls into |
| --- | --- | --- | --- | --- | --- |
| `reference-auth` | none | `AccountActor`, `AppActor` | D1 `identity`, KV `logs` | `SERVER_KEY`, `SERVICE_TOKEN`, Google/GitHub/Apple client secrets, Stripe API key and webhook secret, HubSpot token, analytics secret | nothing else in the platform |
| `reference-hub` | none in production (a localhost route in dev only) | `OwnerActor`, `BridgeActor`, `AgentActor` | D1 `reference`, D1 `page`, KV `specs`, `tools`, `embeddings`, `avatars`, two Queues, Images, and per-bridge D1 and Vectorize reached over the Cloudflare REST API | `SERVER_KEY`, `SERVICE_TOKEN`, OpenAI and Anthropic keys, Cloudflare account ID and API token | auth (service and DO bindings), itself (`HubService`) |
| `reference-api` | `api.example.com` | none | none | `SERVER_KEY`, `SERVICE_TOKEN` | auth, hub |
| `reference-mcp` | `mcp.example.com` | `SessionActor` | DO SQL only | `SERVER_KEY`, `SERVICE_TOKEN` | auth, hub |
| `reference-web` | `example.com` | none | static assets; binds hub's `specs` KV | `SERVER_KEY`, `SERVICE_TOKEN`, analytics secret | auth, hub, api |

The sources are each package's `wrangler.jsonc` and its hand-maintained `src/cloudflare.ts`. Every Worker sets `workers_dev: false`, so a Worker without a `routes` entry has no public URL at all.

### 1.2 Each Worker: what it owns, what it leaves to others, its bindings

**Auth** owns identity and everything secret about it: accounts, social logins, grants (sessions, API keys, OAuth tokens), vaults and encrypted credentials, realms (OAuth client configuration for downstream APIs), resources and permissions, groups, memberships, invites, rate limits, the OAuth 2.1 authorization server, Stripe billing and HubSpot sync (`reference-auth/src/`). Its package depends only on `@the reference platform/util` (`reference-auth/package.json`).

Auth deliberately does not own:

- **Anything about APIs or catalogs.** It knows resources only as opaque `(accountId, resourceId, resourceHandle, resourceType)` rows.
- **User-facing pages, cookies or redirects.** `reference-auth/CLAUDE.md`, "Request Routing", says web "owns user-facing auth URLs and forwards them, keeping cookie policy and error rendering in the web layer."
- **Profile data shown to people.** That lives in hub's `OwnerActor`.

**Hub** is the domain Worker. It owns specs, operations, intents, overrides, catalogs and their composition, embeddings and vector search, avatars, the in-product agent, and the public profile of each account (`OwnerActor`). It holds the LLM provider keys and the Cloudflare API token it uses to create a D1 database and a Vectorize index per bridge (`reference-hub/src/bridge/bridge-aspect.ts`, `createBridge`). It deliberately does not decide authorization. Every check is a call to auth's `assertPermission`, made with hub's service token on behalf of the request's subject.

**API** is a stateless REST facade for SDKs and scripts. It resolves handles, delegates to auth and hub through their clients, and reshapes responses (`reference-api/CLAUDE.md`, `reference-api/src/bridge/bridge-server.ts`). It owns no state.

**MCP** owns the protocol runtime: one `SessionActor` per MCP client session, the meta-tools, and outbound execution of API calls with the user's credentials (`reference-mcp/src/`). It owns no identity or catalog data. It reads both from auth and hub on every session.

**Web** owns the Astro server-rendered UI and is the public face of auth's OAuth endpoints. `reference-web/src/pages/oauth/[...path].ts` and `pages/.well-known/oauth-authorization-server.ts` forward requests verbatim to `AuthService`. Web also orchestrates multi-Worker writes, such as creating the hub profile after auth creates an account (section 1.5).

Three things blur these boundaries:

- **Shared storage.** Web binds hub's `specs` KV namespace, and the spike binds hub's `avatars` KV. Ownership of a namespace is by convention, not by binding.
- **Bindings declared but unused.** As read, web binds `ApiService` and `specs` and depends on `@the reference platform/api`, and MCP binds `AppActor`, but no source in either uses them.
- **Bindings into the callee's internals.** The front Workers bind auth's and hub's Durable Objects directly, not only their service entrypoints (section 1.3).

### 1.3 Trust boundaries

the reference platform draws three different boundaries, and they do not coincide.

**1. Reachability from the internet.** Only web, API and MCP have routes. Auth and hub are reachable only through bindings. This boundary is real and enforced by Cloudflare's configuration.

**2. Where secrets live.** A Durable Object's code runs in the Worker that defines its class, with that Worker's `env`, even when another Worker calls it through a `script_name` binding. So the provider client secrets, the Stripe and HubSpot keys, and the vault decryption all stay inside auth, and the LLM and Cloudflare API keys stay inside hub, even though web, API and MCP call those DOs directly. A compromise of web does not hand over the Stripe key or the OpenAI key. This boundary is also real, and it is the strongest thing the split buys.

**3. Who may do what.** Here the split does much less than the docs suggest.

- **Every Worker holds `SERVER_KEY`.** That key encrypts and decrypts every token (`reference-auth/src/token.ts`). So every Worker can mint a token for any subject. Web does exactly that when it creates an API key: it calls auth to create the grant, then mints the token itself with `createToken(env.SERVER_KEY, API_TOKEN_TYPE, …)` (`reference-web/src/pages/owners/[accountHandle]/grants.astro`). The infra doc lists `SERVER_KEY` as a secret of all five Workers (`docs/reference-infra.md`, "Secret Requirements").
- **Auth's DOs trust their caller.** The front Workers bind `AccountActor` and `AppActor` directly, so they bypass `AuthService` entirely. Several actor endpoints decide nothing about the caller. `POST /` creates an org owned by whatever `ownerId` the query string names: the handler decodes the token but never compares its subject to `ownerId` (`reference-auth/src/account/account-server.ts`, `actorAccountPost`). The permission-check endpoints answer for whatever subject the caller names (`reference-auth/src/permission/permission-aspect.ts`, `getPermission`). The companion write-up lists more (section 3.3).
- **Auth's service routes check no token.** `GET /accounts`, `GET /accounts/:id` and `GET /handles/:handle` return full account records, including email and billing IDs (`reference-auth/src/account/account-server.ts`). They rely on the fact that only bound Workers can reach them.

So the effective authority boundary is the set of five Workers together, not any one of them. A compromised front Worker can act as any user for any permission check, though it still cannot open a vault without that user's grant secret.

**Where the docs disagree with the code.**

- `reference-auth/CLAUDE.md` says `AuthService` "is the single entrypoint for all auth operations" and that "all requests arrive via service binding". In practice most auth traffic enters through cross-script DO bindings.
- The same file says service permissions limit "blast radius if a service token is compromised". That holds only if a service token is the thing compromised. A compromise of any Worker exposes `SERVER_KEY`, and the permission check does not look at the calling service's identity anyway.
- `reference-api/CLAUDE.md` says API binds remote DOs "via service bindings". They are DO bindings with `script_name`.

### 1.4 How the Workers call one another

There are two transports, and both carry plain HTTP requests.

- **Service bindings** (`AuthService`, `HubService`, `ApiService`, each a `Fetcher`) reach a Worker's `WorkerEntrypoint.fetch`. They carry work that has no single Durable Object to address: handle lookups against global D1, login orchestration, the OAuth server, membership and invite queries, vector search and embeddings (`reference-auth/src/service.ts`, `reference-hub/src/service.ts`).
- **Cross-script DO bindings** (`AccountActor`, `OwnerActor`, `BridgeActor`, and so on, with `script_name` naming the defining Worker) reach a specific instance with `getByName(id)` and call its `fetch`. They carry everything addressed to one account, bridge or session.

**Typed clients.** Callers never write these requests by hand, with the exceptions noted below. Each aspect has a `*-client.ts` with one function per route. For example, `createAccount(access, …)` in `reference-auth/src/account/account-client.ts` calls `access.AccountActor.getByName(accountId).fetch("https://auth.local/…")`. The function's types come from the aspect's type file, so a change to a route's request or response type breaks every caller at compile time. The hostnames `auth.local` and `hub.local` are placeholders, since neither transport uses DNS.

**The access object.** Every client takes `{ ...env, token }` first (`docs/access-pattern.md`). The binding names are the class names (`AccountActor`, not `account`), so a caller's `env` spread already contains the namespace the client looks for, and the client is typed against an interface that names just that binding (`AccountActorAccess`, `HubServiceAccess`). Routing comes from the domain object's own fields: the client calls `getByName(ref.accountId)`, so a caller cannot address one account while sending another's data.

**How the caller is identified.** The `token` travels as `Authorization: Bearer …`. It is one of two kinds:

- **the end user's own token**, passed through when acting for them;
- **the calling Worker's `SERVICE_TOKEN`**, an internal-type token whose subject is that Worker's `SERVICE_ID`, used for permission questions and autonomous work.

The callee decrypts the token locally with `SERVER_KEY` (`getAuthClaims` in `reference-auth/src/auth.ts`). The subject is the caller's identity for permission checks. Grant validity is checked only where the code calls `authenticate`, as the companion write-up describes (section 6.5). Only one place checks which Worker is calling: `acceptInvite` runs only if the subject is auth's own `SERVICE_ID` (`reference-auth/src/invite/invite-aspect.ts`).

**Errors cross as HTTP.** A DO or service catches exceptions and returns `toHttpErrorResponse(error)`. The client turns a non-2xx response back into a thrown `HttpError` with `fromHttpErrorResponse`, and a 404 often becomes `undefined` (`@the reference platform/util`).

**Why not Cloudflare RPC.** No document in the repository gives a reason. `docs/features.md` even calls the service-binding calls "direct RPC", meaning direct calls in general rather than Cloudflare's JS RPC. **Inferred** reasons, from what the code relies on:

- **The aspect pattern routes by URL.** A Domain's routing tree dispatches path segments to handlers that live in many aspect files (`reference-auth/src/account/account-actor.ts`). RPC would put every operation on one class, which is what the umbrella skill sets out to avoid ("Cloudflare's documentation and examples orient around monolithic Durable Object classes with RPC methods").
- **Some calls are HTTP by nature.** OAuth endpoints, the Stripe webhook, and MCP's streamable HTTP are forwarded verbatim as requests with streaming bodies, headers and redirects (`reference-web/src/pages/oauth/[...path].ts`, `reference-mcp/src/session/session-server.ts`). One transport serves both forwarded traffic and internal calls.
- **Errors and auth have one shape.** HTTP status codes, `WWW-Authenticate` challenges and bearer tokens mean the same thing inside and at the edge.

The trade-off is real. RPC would give typed stubs without hand-written clients, and its types would cover every caller. With HTTP, the types cover only callers that go through the client. The forwarded paths do not, and that is where drift appears (section 1.9).

### 1.5 How requests flow across the Workers

The companion write-up traces browser login, an MCP tool call and a spec upload step by step (section 2.2). Here the emphasis is on which Worker does what, and why that Worker.

**Sign-in (new user).**

1. The browser hits `example.com/login/<provider>`. Web calls `AuthService /login/initiate`. Auth builds the provider URL with PKCE and an encrypted state.
2. On the callback, web calls `AuthService /login/callback` with web's service token (`reference-web/src/pages/login/[provider]/callback.ts`).
3. Inside auth, the code is exchanged with the provider's client secret, which only auth holds. The `(provider, identifier)` login is looked up in the `identity` D1. If it is new, the account is registered in the user's `AccountActor` and in D1, a login grant is created, and a session token is minted (`reference-auth/src/login/login-aspect.ts`).
4. Back in web, the hub profile is created with the user's new token (`createOwner` against `OwnerActor`). Hub's `createOwner` then calls auth's `grantPermission` twice: hub's service gets `*` on the account, and everyone gets `read-owner` (`reference-hub/src/owner/owner-aspect.ts`).
5. Web sets the cookie.

The split shows here. Auth returns outcomes (account, login, token) and knows nothing of hub. Web, the one Worker that knows both, stitches them together. No step compensates if step 4 fails, so an account can exist without a profile, and its public page then returns 404.

**A web page.** On every request, web decrypts the cookie locally and calls `authenticate` on the user's `AccountActor` to check the grant, apply the rate limit and possibly rotate the token (`reference-web/src/auth.ts`). A profile page (`reference-web/src/pages/[accountHandle].astro`) then makes these calls:

- `getAccountByHandle` (a service binding into auth, which reads the `identity` D1);
- `getOwner` (a DO call into hub's `OwnerActor`, which itself calls auth's `AccountActor` to check `read-owner`);
- owner and account rollups and a bridge list, in parallel;
- `checkPermission` for `write-owner`, to decide whether to show edit controls.

That is roughly six to eight cross-Worker hops before rendering, several of them sequential.

**An API call.** `api.example.com/bridges/:owner` decrypts the bearer token locally, resolves the owner handle through `AuthService`, and lists bridges through hub, which checks permissions in auth (`reference-api/src/bridge/bridge-server.ts`). `GET /bridges/:owner/:bridge` instead resolves both handles in one hub call against hub's `reference` D1 copy. API does not call `authenticate`, so a revoked key still passes permission checks there (companion write-up, section 6.5).

**An MCP session.**

1. MCP answers an unauthenticated request with 401 and points to `/.well-known/oauth-protected-resource`, which names `example.com` as the authorization server (`reference-mcp/src/oauth/oauth-server.ts`).
2. Discovery, client registration, authorization and token exchange all go to `example.com`, and web forwards them to `AuthService`. The consent screen is a web page, `reference-web/src/pages/authorize.astro`, which reads the client's metadata from auth's `AppActor`.
3. With a token, `McpService` forwards each request to a `SessionActor` named by the session header. On `initialize` the session authenticates against auth, resolves the bridge through `HubService`, checks `read-api` against the bridge owner's `AccountActor`, and stores the session row (`reference-mcp/src/session/session-mcp.ts`).
4. On `call_api` the session asks the user's `AccountActor` for decrypted credentials (`/connect/resolve`). It receives plaintext for that one call and makes the outbound request itself (`reference-mcp/src/tool/call-api.ts`).

So plaintext credentials do cross the boundary into the MCP Worker for each call. The split keeps the keys that decrypt them in auth, but it does not keep the decrypted values out of MCP.

**A write that spans Workers: creating a bridge.** `createBridge` in `reference-hub/src/bridge/bridge-aspect.ts` runs these steps in order:

1. create a D1 database over the Cloudflare REST API;
2. create the resource in the owner's `AccountActor`, where the per-owner handle uniqueness is enforced;
3. grant hub's service `*` on it;
4. sync public visibility permissions if needed;
5. insert into hub's `reference` D1;
6. insert into the `BridgeActor`'s own SQL.

As read, nothing undoes earlier steps if a later one fails. A taken handle at step 2, for example, leaves the D1 database from step 1 behind.

### 1.6 How the packages let a Worker use another's types and client without its code

Each Worker is also a workspace package whose public face is its TypeScript source:

- `package.json` has `"exports": { ".": "./src/index.ts" }` and `"sideEffects": false` (for example `reference-auth/package.json`).
- `src/index.ts` exports types, client functions and a few pure helpers. It exports the DO classes and the entrypoint only as types: `export type { AccountActor }`, `export type { AuthService }`.
- `src/worker.ts`, the `main` in `wrangler.jsonc`, is the only module that exports the classes as values. No other package imports it.
- The root `tsconfig.json` sets `verbatimModuleSyntax`, so `export type` is guaranteed erased, and importing `@the reference platform/auth` never loads an actor module or `cloudflare:workers`.
- Clients import only their aspect's type file and small helpers. With `sideEffects: false`, the bundler drops anything else in `index.ts` the caller doesn't use. Hub's `index.ts`, for example, also exports `renderMarkdown`, which pulls in the unified/remark stack.

The dependency graph is acyclic and follows the call graph. `auth` depends on `util` alone. `hub` depends on `auth`. `api` and `mcp` depend on `auth` and `hub`. `web` depends on all three. Each Worker's `Env` is a hand-written interface in `src/cloudflare.ts`, not a generated global, so web can import auth's types without their `Env` declarations colliding. The current umbrella skill gives that as the reason.

This works, with two leaks.

- **What `index.ts` exports is a security decision, not just an API one.** `createToken` and `decryptToken` are exported from auth, so any importer can mint tokens, given `SERVER_KEY`.
- **Some couplings are strings, not types.** Auth's `MEMBER_OPERATIONS` hard-codes hub's operation names (`read-bridge`, `write-api`, …) in `reference-auth/src/membership/membership.ts`. Auth does not import hub, so the compiler cannot check that the lists agree.

### 1.7 Deployment, configuration and testing per Worker

**Deployment.** Each package runs `wrangler deploy` on its own config. Cross-script DO bindings need the defining script and class to exist, so order matters: auth first, then hub, then API, MCP and web. `docs/reference-infra.md` describes a `reference-infra` CLI that provisions resources, pushes secrets and deploys in that order. As read, no such tool is in this repository, and there is no CI configuration. The doc's resource lists also disagree with the configs: it puts `avatars` under auth, and lists KV namespaces for API, which binds none.

Client code compiles into the caller, so changing a route is a two-deploy change. The callee must accept both the old and the new shape until every caller is redeployed. **Inferred:** nothing in the repository manages that window. It relies on deploying the callee first and keeping changes additive.

**Configuration.** Each `wrangler.jsonc` repeats every binding and variable under `env.dev`, because Wrangler environments don't inherit bindings. The dev environment renames workers with a `-dev` suffix and points service and DO bindings at the `-dev` names. Shared values (`ORIGIN`, `AUTH_COOKIE_NAME`, `USER_AGENT`, model names) are copied into each Worker's vars. Copying has already drifted:

- hub's dev `ORIGIN` points at API's port;
- the root `start` script loads four configs and leaves out hub;
- the `reference-agent` spike reuses auth's dev port and `SERVICE_ID`.

The dev environments reuse the production KV and D1 IDs. **Inferred:** this is harmless for local `wrangler dev`, which simulates storage locally, but a deployed `-dev` environment would share production data.

**Running locally.** `pnpm dev` starts five `wrangler dev` processes with staggered sleeps, on ports 8080–8085, and they find each other through Wrangler's local registry (root `package.json`). Queues don't run under Miniflare, so hub's spec pipeline falls back to its in-DO actor queue in dev (`reference-hub/CLAUDE.md`, "Dev vs prod routing"). Dev therefore runs a different delivery path than production.

**Testing.** None of the Worker packages contains a test file, and the libraries carry the tests. Per-Worker verification is type-checking (`tsc --noEmit`, or `astro check` for web). The cross-Worker contract is checked only by the compiler, through the shared clients. Nothing exercises two Workers together.

**Limits per Worker.** Each config sets its own `limits.cpu_ms`: 50 s for auth, MCP and web, and 60 s for hub and API. Hub's queue consumers use batch size 1, with up to 100 retries for operation extraction, because "Cloudflare's isolate memory management is unpredictable" (`reference-hub/CLAUDE.md`). **Inferred:** keeping that memory-hungry work in its own Worker keeps its isolate failures away from auth and MCP isolates.

### 1.8 What the split buys

- **Secrets are contained.** Each third-party secret lives in exactly one Worker, the one whose code uses it. DO code runs in its defining Worker, so callers never hold auth's or hub's secrets, even when they call those DOs. This is the strongest benefit, and it holds in the code.
- **The credential Worker has a small dependency surface.** Auth depends on `@the reference platform/util` only. The LLM SDKs, the markdown stack, the OpenAPI and schema engines, and Astro all live elsewhere. **Inferred:** this shrinks the supply-chain and parser attack surface of the one Worker that can decrypt credentials.
- **Internal-only Workers.** Auth and hub have no routes. Their service-scope endpoints are unreachable from the internet, which is why they can skip token checks.
- **Independent deploys and rollbacks,** with the two-deploy rule for route changes in section 1.7.
- **Separate limits and observability.** CPU limits, queue consumers and logs are per Worker. A runaway spec extraction in hub does not consume web's CPU budget.
- **Clear ownership of code.** Each Worker's `CLAUDE.md` describes one concern, and the aspect directories inside each Worker keep that concern's code together.

### 1.9 What the split costs

- **Hops and latency.** A profile page makes six to eight cross-Worker calls before rendering, and an MCP `call_api` makes at least two to auth and one or two to hub. Each is a subrequest from the caller's invocation. **Inferred:** service and DO bindings avoid the public network, but sequential hops still add latency and count against per-request subrequest limits.
- **No transactions across Workers.** Sign-up (account, then profile), org creation (account, then profile, from `reference-web/src/pages/new/org.astro`) and bridge creation (Cloudflare D1, auth resource, permission, hub D1, DO) are sequences with no compensation. Within one Domain, aspects share one transaction. Across Workers, nothing does.
- **Duplicated state.** An account's handle is stored in several places:
  - auth's `identity` D1 (authoritative);
  - the account's `AccountActor` SQL;
  - hub's `OwnerActor` (`accountHandle`);
  - every bridge row in hub's `reference` D1;
  - auth's `Membership` and `Invite` rows;
  - MCP session rows.

  Auth's `updateAccount` updates its own copies and the membership rows. As read, no code updates hub's or MCP's copies. Section 2.5 shows why that matters.
- **Drift that types don't catch.** Forwarded or hand-written calls bypass the clients, and they are where mismatches appear. Web posts the Stripe webhook to `auth.local/webhooks/stripe` (`reference-web/src/pages/webhooks/stripe.ts`), but auth routes it at `/stripe/webhook` (`reference-auth/src/service.ts`). As read, the forwarded webhook would get a 404.
- **Config sprawl.** There are seven `wrangler.jsonc` files, each with a duplicated dev block, plus unused bindings and copied variables that have already diverged (section 1.7).
- **Coordination in docs.** Several docs describe an earlier or intended state, among them `docs/access-pattern.md` (see the table at the end) and `docs/reference-infra.md`. With five Workers, each with its own long `CLAUDE.md`, the docs have more surface to drift.
- **Authorization still spans everything.** The split does not narrow authority (section 1.3). So the platform pays the coordination cost of separate Workers without getting least privilege between them.

### 1.10 The newest spike goes the other way

The latest commit adds `reference-agent`, which puts an `AccountActor` (identity, logins, grants, credentials) and an `AgentActor` (the agent runtime) in one Worker. Chat binds into it. It copies auth's modules rather than importing them: `reserved.ts` is identical, and `token.ts` has diverged. Its doc says it "trades zero-knowledge properties for operational simplicity" (`reference-agent/CLAUDE.md`, "Design Philosophy"), with credentials encrypted under a key derived from `SERVER_KEY`. **Inferred:** at least for a simpler product, the owner chose to combine identity and runtime in one Worker. The split in the main platform is tied to its zero-knowledge credential design, not presented as a universal rule.

---

## Part 2. What is common across kinds of account

### 2.1 The kinds of principal

| Kind | How it is stored | How it is identified | Can it own resources? | Subject type in permissions |
| --- | --- | --- | --- | --- |
| Person (user account) | `AccountActor` named by `accountId`, plus a row in D1 `identity.Account` with `accountType = "user"` | A token whose subject is the account ID, validated against a grant in that account's DO | Yes | `account` |
| Organization (org account) | The same class and the same D1 table, with `accountType = "org"` | No logins of its own. People act in it through memberships. An org can hold API-key grants whose subject is the org (`reference-web/src/pages/owners/[accountHandle]/grants.astro`) | Yes | `account` |
| App (OAuth client) | `AppActor` named by `clientId`, a separate Domain (`reference-auth/src/app/`) | `client_id`, plus a client-secret token for confidential clients | No | none. An app acts only through grants issued to an account, which record its `clientId` |
| Service (a platform Worker) | Nothing stored. Just `SERVICE_ID` and `SERVICE_TOKEN` in its `env` | An internal token whose subject is `SERVICE_ID`. It decrypts under `SERVER_KEY` and has no grant row | No | `service` |
| Group | Rows in its account's DO (`Group`, `GroupMember`) | Not a token subject. It matches when the subject is a member | No | `group` |
| Everyone | n/a | A missing token becomes subject `*` | No | `*` |

The in-product agent is not a principal. Hub's `AgentActor` is named by `accountId`, one per account, and holds configuration and conversations (`reference-hub/src/agent/agent.ts`). **Inferred:** it acts with the token of the user driving it.

**What the kinds share.**

- **One identifier space.** Every token subject is a UUID: an account ID, or a service ID for internal tokens.
- **One evaluator.** `findPermissions` in `reference-auth/src/permission/permission-state.ts` evaluates every kind in a single query. A permission matches on the exact resource or the owner resource, on the exact operation or `*`, and on the subject in this order: service, then account, then group (through a join on `GroupMember`), then `*`.
- **One rule for owning.** Any account owns things the same way, through an "owner" resource and a `*` permission on it.

What differs between kinds lives in a handful of runtime checks, covered next.

### 2.2 How the shared parts are factored in auth

**One Domain with a kind.** Users and orgs are the same `AccountActor` class, and on first use every instance migrates every aspect's tables (`reference-auth/src/account/account-context.ts`): account, login, vault, grant, credential, realm, resource, group, group member, permission, rate limit, escrow. An org's DO therefore carries login and vault tables it rarely uses. `reference-auth/CLAUDE.md` puts it as "Both users and organizations have accounts. Same structure, different ownership models." **Inferred:** the companion design principle in hub, "push differentiation to presentation layers" because empty tables cost almost nothing, applies here too.

**Shared types.** `AccountRef { accountId }` → `AccountInfo` (handle, type, plan, owner name and email) → `Account` (Stripe and HubSpot IDs, timestamps) in `reference-auth/src/account/account.ts`. The kind is `accountType: string`, typed only as a string in auth (the comment says "e.g. user, org"), while hub types its copy as the union `"user" | "org"`.

**Shared tables.**

- **D1 `identity`** holds `Account` (handle `UNIQUE` across all kinds), `Login`, `Membership` and `Invite` (`reference-auth/migrations/identity/`). It answers cross-account questions: which account has this handle, which account this provider identity belongs to, which accounts a user belongs to.
- **Each account's DO SQL** holds that account's copy of the `Account` row and all its owned state, including `Resource` and `Permission`.

**Shared ownership.** On registration, every account gets two rows (`reference-auth/src/account/account-aspect.ts`, `registerAccount`):

- an owner resource: `resourceType = "owner"`, with `resourceId` equal to the account ID;
- a `*` permission on that resource for the account's owner.

For a user, the owner is the user. For an org, it is the creating user's ID, passed as `ownerId`. Both kinds also get a `Membership` row with role `owner`. For a user that is a self-membership, `(accountId = memberId = self)`. So "who may act for this account" is answered for both kinds by the same membership and permission rows.

**Where the kinds diverge (all runtime checks).**

- **Creation path.** Users are created in social login through `registerAccount`, with an automatic suffix if the handle is taken. Orgs are created through `createAccount` with an explicit `ownerId` and a strict handle that fails on conflict (`reference-auth/src/account/account-store.ts`).
- **External records.** HubSpot gets a contact for a user and a company for an org, and owners are associated to their org's company. Stripe gets a customer for every kind.
- **Invites.** Only orgs can invite, and only users can be invited (`reference-auth/src/invite/invite-aspect.ts`, `createInvite`).
- **Logins.** Only users have them, by construction, since only social login creates them.

**What the kind does not prevent.** `reference-auth/CLAUDE.md` says "Organizations cannot own themselves—always owned by a user." As read, `registerAccount` checks only that the owner account exists, not that it is a user, so an org could be created with another org as owner. Nothing stops `POST /memberships` from adding an org as a member either. The stringly-typed kind makes such gaps easy to miss.

### 2.3 Users and orgs in the domain Worker (hub)

Hub models both kinds as one Domain, `OwnerActor`, named by the same `accountId` as auth's account (`reference-hub/src/owner/`). Its row is `Owner`:

- **mirrored from auth:** `accountId`, `accountHandle`, `ownerType: "user" | "org"`;
- **profile:** name, email, avatar, about, website;
- **contents:** the account's bridge list, through the `bridge-list` aspect.

**Hub never branches on the kind.** The only reads of `ownerType` are in web components (`reference-web/src/components/owner/owner-nav.astro`, `owner-header.astro`, `owner-sidebar.astro`), which show Members and Settings tabs for orgs and a Credentials tab for users. **Inferred:** the Credentials tab is user-only because credentials live in vaults, and vaults hang off a user's login grants. The members page checks `account.accountType !== "org"` from auth (`reference-web/src/pages/owners/[accountHandle]/members.astro`). The kind is presentation in hub and policy only in auth.

**Why one Domain with a kind rather than two.** The code gives these reasons, some stated and some inferred.

- **Users and orgs own the same things.** Both own APIs and catalogs, by the same `accountId`, and the bridge-list, rollups and permission checks are identical.
- **The URLs are polymorphic.** `reference-web/CLAUDE.md`, "Polymorphic Routing", says "a handle might belong to a user or an organization… The routing layer solves this by determining the actual type at runtime." One Domain means one lookup and one page.
- **Ownership already lives in auth.** Membership and permissions sit there, so hub has nothing kind-specific to hold. **Inferred:** two Domains would have duplicated `OwnerActor` with no behavior to separate.

**How it is created and kept in step.** Web creates the `OwnerActor` right after auth creates the account, both for sign-up and for `new/org`, so the two Domains share an ID but are written by separate calls with no transaction. `createOwner` grants hub's service `*` on the account and grants `read-owner` to everyone, because "Basic owner info is public per TOS." As read, no code updates `Owner.accountHandle` when auth's handle changes. `OwnerActor`'s message receiver is a stub ("not yet implemented", `reference-hub/src/owner/owner-protocol.ts`).

### 2.4 One namespace for handles

**One global namespace for users and orgs.** `identity.Account.accountHandle` is `UNIQUE`, so a user and an org can never share a handle. Handles follow GitHub's rules: lowercase letters, digits and single hyphens, 3–39 characters (`reference-auth/src/handle.ts`). `normalizeHandle` folds arbitrary provider usernames into that form.

**Reserved handles.** `isReservedHandle` in `reference-auth/src/reserved.ts` is a switch of about 870 words, covering top-level routes, system nouns and brand-protection terms. It is checked on insert and update. Each check only blocks one handle. Nothing derives the list from the routes it protects. As read, two of web's top-level pages, `checkout` and `lander`, are not reserved. Astro serves static routes before the dynamic `[accountHandle]` route, so an account registered with either handle would have an unreachable profile page.

**Handles nested under an owner.** A resource is addressed as `/{owner}/{resource}`, with `name@variant` for non-main variants (`parseResourceHandle` in `reference-auth/src/handle.ts`). Two stores enforce uniqueness:

- the owner's `AccountActor` `Resource` table (`resourceHandle UNIQUE` within that DO);
- hub's `reference` D1 (`UNIQUE (accountHandle, resourceHandle)`).

Resource handles and UUIDs are kept distinct, so a route can accept either (`reference-auth/CLAUDE.md`, "Resource Lookup").

**How top-level routes are dispatched.**

- **Web.** Static pages win. Otherwise `[accountHandle].astro` calls auth's `getAccountByHandle`, which reads the `identity` D1, and then hub's `getOwner` by ID. One page serves both kinds and branches in components. `/{owner}/{resource}` goes to hub's `getBridge` by handles, which reads the `reference` D1.
- **MCP.** Any first path segment other than `.well-known` is taken as an owner handle, and the second as a bridge handle. The owner handle is resolved through hub's `reference` D1, not auth's (`reference-mcp/src/service.ts`, `session-mcp.ts`). With no bridge segment, MCP uses the owner's primary bridge.
- **API.** `/bridges/:owner` resolves through auth, and `/bridges/:owner/:bridge` through hub (`reference-api/src/bridge/bridge-server.ts`).

**The weakness: two sources of truth for a handle.** Auth's `identity` D1 is authoritative. Hub's `reference` D1 holds its own copy, and so do `OwnerActor` rows and MCP sessions. Auth supports renaming: `updateAccount` changes D1 and the DO and rewrites membership rows, and `reference-auth/CLAUDE.md` says "Handles can be changed at any time." But no caller in web, API or hub invokes it (the settings field is display-only), and nothing propagates a rename to hub. If renaming were turned on, web would resolve the new handle through auth, while MCP and the API's bridge routes would keep resolving the old one through hub. The old handle would also remain claimable by someone else in auth while still routing to the original owner's bridges in hub.

### 2.5 Membership and roles

**Storage.** `Membership (accountId, memberId, memberRole, …)` and `Invite (accountId, inviteeId, …)` live in the global `identity` D1, because they relate two accounts and belong to neither. They carry denormalized handles, names and emails so lists render without fan-out (`reference-auth/migrations/identity/0003…`, `0004…`).

**Roles are `owner` and `member`, and they mean permission rows.** A role is turned into rows in the org's own `AccountActor` (`syncMemberPermissions` in `reference-auth/src/membership/membership-aspect.ts`):

- an **owner** gets `*` on the org's owner resource;
- a **member** gets each operation in `MEMBER_OPERATIONS`: read and write on everything in hub, plus `read-account` and `create-resource`, but not `invite-member`, `write-membership`, `write-permission` or `delete-owner`.

Finer-grained sharing uses groups (subject type `group`) and per-resource permissions in the same table. So a membership row answers "who belongs," and the org's DO answers "who may do what," in one evaluator shared with every other kind of subject.

**Invites.**

1. An org owner creates an invite. This requires `invite-member` on the org, and checks that the target is an org and the invitee a user (`reference-auth/src/invite/invite-aspect.ts`).
2. The invitee accepts through web (`reference-web/src/pages/notifications.astro`).
3. `AuthService` verifies the invitee and calls the org's `AccountActor` with auth's own service token. There, `acceptInvite` refuses any caller but auth's `SERVICE_ID`, inserts the membership into D1, writes the permission rows into the org's DO, and deletes the invite.
4. Last-owner protection stops demoting or removing the final owner.

**Weaknesses.**

- **Two stores, no transaction.** The membership is in D1 and its permissions are in the org's DO, written one after the other. A failure between them leaves a member without permissions, or permissions without a member. Removal deletes D1 first and permissions second.
- **Two code paths for the same mapping.** `acceptInvite` writes the permission rows inline. `updateMembership` uses `syncMemberPermissions`. As read, `createMembership`, the direct `POST /memberships` path, writes the membership but no permissions. No caller uses it today.
- **Auth encodes hub's vocabulary.** `MEMBER_OPERATIONS` lists hub's operation names in auth. A new hub operation is unavailable to members until someone edits auth, and nothing flags the omission.
- **Role changes rewrite rows rather than a role.** **Inferred:** if `MEMBER_OPERATIONS` changes, existing members keep their old rows until their role is next changed, because the role itself is not consulted at check time.

---

## Where the docs and the code disagree

| Doc and claim | Code |
| --- | --- |
| `reference-auth/CLAUDE.md`: `AuthService` is "the single entrypoint for all auth operations"; "all requests arrive via service binding" | Web, API, MCP and hub call `AccountActor` and `AppActor` directly through cross-script DO bindings |
| `reference-auth/CLAUDE.md`: per-resource service permissions limit "blast radius if a service token is compromised" | Every Worker holds `SERVER_KEY` and can mint any token, and the permission check ignores the calling service's identity |
| `reference-auth/CLAUDE.md`: "Organizations cannot own themselves—always owned by a user" | `registerAccount` checks only that the owner exists, not its kind |
| `reference-auth/CLAUDE.md`: accepting an invite uses the invitee's own token, "no permission check needed" | The actor accepts only auth's own service identity. `AuthService` verifies the invitee first |
| `reference-auth/CLAUDE.md`: "Handles can be changed at any time," with denormalized handles "kept in sync" | Only auth's copies are updated. Hub's `Owner` and `reference` rows and MCP's sessions are not, and no UI or API path calls the rename |
| `docs/access-pattern.md`: `AccountServiceAccess`, `MembershipService`, `*-router.ts`/`*-binding.ts` files, `ContextAccess` carrying `token`, `getAuthClaims` returning `undefined` for invalid tokens | The code uses `AuthServiceAccess`, has no `MembershipService`, uses `*-server.ts`/`*-client.ts`, has `ContextAccess` carry `claims`, and throws 401 on an invalid token |
| `docs/features.md`: service bindings are "direct RPC" | All inter-Worker calls are HTTP `fetch` over service or DO bindings. No Cloudflare RPC methods are used |
| `reference-api/CLAUDE.md`: binds remote DOs "via service bindings"; "all authorization happens in Auth via `getAuthClaims()`" | DO bindings with `script_name`. `getAuthClaims` is a local decrypt in API, and grants are not validated there |
| `docs/reference-infra.md`: a `reference-infra` deploy CLI, `avatars` KV owned by auth, KV namespaces and LLM secrets for API | No such tool in the repository. `avatars` is hub's. API binds no storage and holds only `SERVER_KEY` and `SERVICE_TOKEN` |
| Root `package.json` `start` script runs the stack | It omits hub's config |
| Web forwards the Stripe webhook to auth | To a path (`/webhooks/stripe`) that auth does not route (`/stripe/webhook`) |
