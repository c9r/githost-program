*From the owner's side, December 14, 2026: an architecture write-up of one of the owner's own systems on Workers, Durable Objects and D1, read from its code by an agent of the owner's side. It is a data point to think with, never a template: it explains what the system does and why, so a reader can judge whether each reason holds in githost's situation. Copying it would be the same failure of judgment as following a rule.*

# The reference platform: architecture of the platform backend

This document describes how the reference platform's backend is built and why. It is written for engineers who build on Cloudflare Workers, Durable Objects and D1, and who want one worked example to think with. It describes; it does not recommend.

the reference platform is "MCP as a service." A user uploads an OpenAPI spec, every operation in it becomes a tool, and any MCP client can then discover and call those operations. The platform stores each user's downstream credentials (GitHub tokens, Stripe keys and so on) and applies them when it calls an API on the user's behalf. That last job is why its envelope encryption is unusually strict, and it gets the longest section below.

**How to read the citations.** Paths are relative to `reference-platform/` unless they begin with another top-level folder. Statements are read from the code unless marked *(inferred)*. Where a document in the repository says something the code does not do, the text says so; section 12 collects those disagreements.

**Era.** the reference platform is built with an older version of its owner's backend patterns. The git history in this checkout runs from January to February 2026. Section 11 lists how its patterns differ from the current ones.

---

## 1. What is in the codebase, and where the backend is

The the reference platform folder holds four things:

- `reference-platform/` is the product: a pnpm monorepo of Cloudflare Workers and TypeScript libraries. Everything below is about this folder.
- `tool-guru/` is an offline corpus: about 116,000 standalone OpenAPI operations split out of the public APIs.guru directory, plus an analysis script. It is data and tooling, not a running service.
- `docs/` holds business and messaging documents (strategy, audiences, competitive notes).
- `Assets/` holds graphics, screen captures and expense records.

Inside `reference-platform/`, the backend is four Workers:

| Worker | Public address | Role |
| --- | --- | --- |
| `reference-auth` | none (service binding only) | Identity, sessions, tokens, permissions, the OAuth 2.1 server, and the encrypted credential vault. |
| `reference-hub` | none (service binding only) | APIs and catalogs ("bridges"), spec processing, LLM-generated metadata and intent phrases, vector search, page search, the in-product agent. |
| `reference-mcp` | `mcp.example.com` | The MCP protocol runtime. Thin: it orchestrates auth, hub and the execution libraries. |
| `reference-api` | `api.example.com` | A stateless REST facade over auth and hub for SDKs and scripts. |

Two more Workers matter to the backend even though they are not part of it:

- `reference-web` (`example.com`, Astro SSR) is the only public door to auth. It forwards login, OAuth and connect URLs to `AuthService`, owns cookie policy, and in a few places mints tokens itself (section 6).
- `reference-agent` and `reference-chat` are a spike added in the most recent commit. `reference-agent` carries its own copy of `AccountActor` and a deliberately weaker credential scheme (section 5.9). Its wrangler config has placeholder resource IDs, so it does not appear to be deployed *(inferred)*.

The libraries do most of the domain work and none of the infrastructure work: `reference-openapi` (the execution engine that turns structured tool input into valid HTTP requests), `reference-schema` (JSON Schema dialects, type generation), `reference-context`, `reference-uri`, `reference-jsonpath`, and `reference-util` (codecs, HTTP helpers, Stripe and HubSpot clients, Cloudflare REST clients for D1, KV and Vectorize, and the DO migration framework). `reference-bridge` is an offline CLI that generates intents and metadata for the corpus. The rest of this document is about the four backend Workers and the infrastructure code in `reference-util`.

---

## 2. The system as a whole

### 2.1 Workers, Durable Objects and bindings

Each Worker has a `WorkerEntrypoint` in `src/service.ts` that handles requests not addressed to a particular Durable Object, and exports its DO classes from `src/worker.ts`.

| Worker | Durable Objects it defines | Storage it binds | Others' DOs it binds directly |
| --- | --- | --- | --- |
| auth | `AccountActor`, `AppActor` | D1 `identity`, KV `logs` | none |
| hub | `OwnerActor`, `BridgeActor`, `AgentActor` | D1 `reference`, D1 `page`, KV `specs`, `tools`, `embeddings`, `avatars`, Queues `api-spec` and `operation-spec`, Images | auth's `AccountActor` |
| mcp | `SessionActor` | none | auth's `AccountActor`, `AppActor`; hub's `OwnerActor`, `BridgeActor` |
| api | none | none | auth's `AccountActor`; hub's `OwnerActor`, `BridgeActor` |
| web | none | KV `specs` | auth's `AccountActor`, `AppActor`; hub's `OwnerActor`, `BridgeActor`, `AgentActor` |

Two things in this table shape everything else.

First, the Workers call each other's Durable Objects directly through cross-script DO bindings (`script_name` in each `wrangler.jsonc`), not only through service bindings. The MCP worker reaches into a user's `AccountActor` itself to authenticate and fetch credentials. Service bindings (`AuthService`, `HubService`) are used for work that has no single DO to address: login orchestration, handle lookups, D1-backed reads, vector queries.

Second, hub and the per-bridge storage it owns are reached two ways. Hub binds the global D1 databases, but each API or catalog also has its own D1 database and Vectorize index, which no binding can name in advance. Those are reached through Cloudflare's REST API with an account-scoped API token (`reference-util/src/cloudflare/d1.ts`, `vectorize.ts`).

### 2.2 How a request flows

**Browser login.** The browser hits `example.com/login/<provider>`. Web calls `AuthService` `/login/initiate`, which returns the provider's authorization URL with PKCE and an encrypted state blob (`reference-auth/src/login/login-aspect.ts`). On callback, web calls `/login/callback`. Auth exchanges the code, looks up `(provider, identifier)` in D1 `Login`, registers the account if it is new, creates a login grant in the user's `AccountActor`, and returns a session token. Web then creates the hub `OwnerActor` for new accounts and sets the token as an HTTP-only cookie (`reference-web/src/pages/login/[provider]/callback.ts`). On every later page load web calls the account's `/authenticate` endpoint, which validates the grant, applies the per-account rate limit, and may hand back a rotated token (section 6.3).

**An MCP client connecting.** The client discovers the authorization server from `mcp.example.com/.well-known/oauth-protected-resource`, registers (dynamic registration or a client-ID metadata URL, each backed by an `AppActor`), and sends the user through `example.com/oauth/authorize`. Auth reads the user's session cookie, creates a short-lived authorization-code grant linked to the session's vault, and redirects with the code. The client exchanges the code at `/oauth/token` for an access token and a refresh token, both linked to the same vault (`reference-auth/src/oauth/oauth-server.ts`, `src/grant/grant-aspect.ts`).

**An MCP tool call.** `McpService` forwards each request to a `SessionActor` named by the `Mcp-Session-Id` header, generating a new ULID for the first request (`reference-mcp/src/session/session-server.ts`). Inside the session:

1. The worker decrypts the bearer token with the shared `SERVER_KEY`. That yields the account ID and the grant secret with no database lookup.
2. It calls the user's `AccountActor` `/authenticate` to confirm the grant exists and has not expired.
3. On `initialize`, it resolves the bridge by handle through `HubService` (the global `reference` D1), checks `read-api` permission against the bridge owner's `AccountActor`, and stores the session row (account, vault, bridge) in its own SQLite.
4. `find_api` asks `HubService` to embed the query (OpenAI, cached in KV) and query the bridge's Vectorize index over REST, after a permission check against the bridge owner's `AccountActor`.
5. `learn_api` and `call_api` download the operation's tree-shaken spec through the bridge's `BridgeActor`, which checks permission and streams it from KV. The session caches the parsed spec in memory.
6. `call_api` encodes the request, then calls the user's `AccountActor` `/connect/resolve`. The actor derives the key chain from the token, decrypts the matching credentials, refreshes OAuth tokens if they are near expiry, and returns plaintext credentials to the session, which applies them to the outbound HTTP request and discards them (`reference-mcp/src/tool/call-api.ts`).

**A spec upload.** Web or the REST API creates a bridge: hub's `BridgeActor` provisions a per-bridge D1 database over REST, registers an auth resource and grants hub's service identity `*` on it, inserts the bridge into the global `reference` D1, then inserts its own DO row (`reference-hub/src/bridge/bridge-aspect.ts`). Uploading a spec stores it gzipped in KV. Extraction then fans out through Cloudflare Queues: one `api-spec/extract` message enqueues one `operation-spec/extract` message per operation, and each operation runs extract, override, index. The index step posts metadata back to the `BridgeActor`, which writes it to the per-bridge D1 in one batch and notifies any catalogs that include this API (`reference-hub/CLAUDE.md`, "Operation Extraction"). Intent phrases are generated later through the OpenAI Batch API, polled by scheduled actor-queue messages, and written to D1 and Vectorize.

---

## 3. Decomposition

### 3.1 The Durable Objects and how they are cut

Every DO is named with `getByName(...)` on a stable identifier, and every one gates on its own entity row: `POST /` constructs it (409 if it exists), and every other route returns 404 until the row exists.

| DO | One instance is | Named by | Holds |
| --- | --- | --- | --- |
| `AccountActor` (auth) | one account, user or org | `accountId` | Account row, logins (cached), vaults, grants, escrows, credentials, realms, resources, groups, group members, permissions, rate limits |
| `AppActor` (auth) | one registered OAuth client | `clientId` (a UUID or a metadata URL) | Registration metadata, client secret hash, registration-token hash |
| `OwnerActor` (hub) | one account's hub-side profile | `accountId` | Profile, avatar pointer, listing index of the account's APIs and catalogs, actor queue |
| `BridgeActor` (hub) | one API or catalog variant (`stripe/api@main` and `stripe/api@beta` are two) | `resourceId` | Bridge identity row, actor queue, migration versions; everything else in its own D1 |
| `AgentActor` (hub) | one account's in-product agent | `accountId` | Agent config, conversations, a message tree with branching |
| `SessionActor` (mcp) | one MCP client session | session ULID | Session row (account, vault, bridge, tool mode), in-memory pending elicitations, approvals and spec cache |

**Why the account is the grain in auth.** `reference-auth/CLAUDE.md` gives the reason: everything for one account lives in one DO, so operations that touch grants, vaults and credentials together are atomic, with "no distributed transactions," "no cross-DO queries, no contention." The envelope encryption depends on this. Creating a grant, wrapping a vault key for it, and writing the vault row happen in one synchronous SQL context, and escrow claims re-encrypt and move credentials between vaults in the same place.

**Why the bridge is the grain in hub.** Each API or catalog variant is an independent unit of processing (thousands of operations, intents, overrides) and an independent unit of permission. Giving each its own DO serializes writes per bridge, and giving each its own D1 database lets reads run in parallel without waking or queuing behind the DO. The hub documentation calls bridges "highly loaded" by reads from MCP clients, the web UI and search.

**Why apps are separate from accounts.** An MCP client registers before any user authorizes it, so it cannot live inside an account.

**Why a session per MCP client.** MCP requires session continuity, and the session needs somewhere to park a promise while it waits for the client to answer an elicitation mid-call. Because one DO instance handles every request for a session ID, a later POST carrying the client's answer reaches the same in-memory `pendingRequests` map (`reference-mcp/src/session/session-context.ts`).

### 3.2 How concerns compose: aspects

Inside a DO, each concern is an "aspect" in its own folder: types, a state file for SQL, a business-logic file, an HTTP handler file, and a client file for callers in other Workers. The DO's constructor does nothing; on first request `init<X>Context` runs every aspect's migrations in one `applyAspectMigrations` call (per-aspect version numbers in one `Migration` table, `reference-util/src/migration/migration-aspect.ts`) and caches a shared context. All aspects then read and write through the same `context.sql`. This is what lets one request touch grants, vaults and credentials atomically while keeping each concern's code separate.

Hub carries the idea one step further: `BridgeActor` serves APIs and catalogs with the same type and every aspect's tables, and `bridgeType` is metadata rather than a behavioral switch. The stated principle is "push differentiation to presentation layers," on the grounds that empty tables cost almost nothing.

### 3.3 The internal trust boundary is the binding

Several internal DO endpoints do not authenticate their caller. They trust that only code bound to the namespace can reach them:

- `POST /grants` on `AccountActor` creates a grant for whatever account it is addressed to, with no permission check, and returns the new secret (`reference-auth/src/grant/grant-server.ts`, `grant-aspect.ts`).
- `POST /permissions/check` answers "does subject X have operation Y" for any subject the caller names; the caller's own claims are not consulted (`reference-auth/src/permission/permission-server.ts`).
- `POST /queue` on `BridgeActor` and `OwnerActor` enqueues arbitrary messages, which the alarm then runs with hub's service identity (`reference-hub/src/queue/queue-server.ts`, `bridge-actor.ts`).

Every Worker in the platform binds `AccountActor`, and hub, mcp, api and web all bind `BridgeActor`. So the effective security perimeter for these operations is "any of the five Workers." The vault is the exception: a minted grant gets a fresh empty vault unless the caller can present an existing grant's secret, so reaching `POST /grants` does not reach anyone's credentials (section 5).

### 3.4 What is global or shared by every tenant

| Shared thing | What it handles | Why it is not a bottleneck, or where it would be |
| --- | --- | --- |
| D1 `identity` (auth) | Handle to account, `(provider, identifier)` to account, memberships, invites, account search | Touched on login, handle lookup, membership and invite pages, account create and rename. Not on the MCP call path. Writes are low volume. |
| D1 `reference` (hub) | Bridge lookup by `(accountHandle, resourceHandle)`, owner's primary bridge, listings | Read on every MCP `initialize` and every web page that resolves a bridge. Written on bridge create and update and by throttled rollup syncs (at most one pending per bridge per `ROLLUP_INTERVAL`). A single-primary D1 *(inferred: D1's own write ceiling is the limit here)*. |
| D1 `page` (hub) | Docs, blog and changelog full-text search | Read-mostly, written by an indexing script. |
| KV namespaces | Spec blobs, tool lists, embedding cache, avatars, audit logs | KV is globally distributed and keyed per bridge or per account; no shared hot key. |
| `SERVER_KEY` | Encrypts and decrypts every token in every Worker | Not a throughput limit (local AES), but a single point of compromise and a key that cannot be rotated (section 5.6). |
| One Cloudflare API token | Every per-bridge D1 read and write and every Vectorize query, from hub | A real shared choke point. All reads of operations, intents, tags and so on, all vector queries, and all indexing go through `api.cloudflare.com` under one account token. Cloudflare rate-limits its REST API per user or token *(inferred from platform knowledge; the code has no retry or backoff on 429 that I found)*. |
| The `the reference platform` account's default catalog | The bridge served at the bare `mcp.example.com/` URL | See below. |

The last row is the one closest to "a singleton every tenant funnels into." `SessionActor` routes a request with no owner in the path to `ownerHandle: "the reference platform"` and its primary bridge (`reference-mcp/src/session/session-actor.ts`). The catalog it points at is meant to hold the large corpus (the SQLite notes mention "116k operations in a single catalog," `docs/sqlite-patterns.md`). For every user on the default endpoint:

- every `find_api`, `learn_api` and `call_api` checks permission against the **single `AccountActor` of the `the reference platform` account**, because hub's read paths call `assertPermission` against the bridge owner (`reference-hub/src/operation-spec/operation-spec-aspect.ts`, `vector-index/vector-index-aspect.ts`);
- every spec download (each `learn_api` or `call_api` that misses the session's in-memory cache) goes through the **single `BridgeActor`** of that catalog;
- every vector query hits that catalog's **single Vectorize index**, and operation reads hit its **single D1 database**, both over REST.

The permission check is one indexed SQL query and the spec download is a KV read proxied through the DO, so each step is cheap. But all of them serialize through two DO instances shared by every tenant on the default endpoint. A DO processes one event at a time, so these two instances set the throughput ceiling for the default catalog *(inferred; I found no load figures in the repo)*. Tenants on their own bridges do not share this path: they hit their own bridge's DO and their own account's `AccountActor`.

The hub documentation says "aspect reads bypass DOs entirely." That is true for operation, intent and tag listings, which go through `HubService` to D1. It is not true for operation spec downloads, which are the read on the MCP hot path.

---

## 4. Storage

### 4.1 What lives where, and why

| Tier | What | Why there |
| --- | --- | --- |
| DO SQL, `AccountActor` | Everything owned by one account: grants, vaults, credentials, realms, resources, permissions, groups, rate limits, escrows, a cached copy of the account and its logins | Atomic multi-table writes for the crypto flows; sub-millisecond permission checks; no cross-account queries needed. |
| DO SQL, `BridgeActor` | Only the bridge identity row, the actor queue, and migration versions (including versions for the bridge's D1) | Must be available on every request even before the bridge's D1 exists; the queue must be transactional with the DO. |
| DO SQL, `OwnerActor`, `AgentActor`, `SessionActor` | Profile and listings; conversations and messages; session state | Per-entity data nobody needs to query across entities. The hub docs say agent data "doesn't need global discovery or the read parallelism that drives bridges to D1." |
| Per-bridge D1 (one database per API or catalog variant, named from a prefix and the `resourceId`) | Operations, services, servers, auths, tags, junction tables, overrides, variables, sources, targets, intents, vector-index records, LLM batch records, FTS5 tables | Read parallelism without waking the DO; FTS5 index maintenance that could stall a DO on large bridges. The DO stays the only writer. |
| Global D1 `identity` | `Account` (with a UNIQUE handle), `Login`, `Membership`, `Invite` | Cross-account lookups and uniqueness. |
| Global D1 `reference` | A full copy of every `Bridge` row, with a UNIQUE `(accountHandle, resourceHandle)` index and a partial unique index for "one primary bridge per owner" | Handle-based discovery without waking a DO. |
| Global D1 `page` | Platform docs and blog, FTS5 | Shared site search. |
| KV `specs` | Raw API specs, tree-shaken per-operation specs, READMEs (gzipped) | Large blobs, read by key, globally cached. |
| KV `tools`, `embeddings`, `avatars` | Cached tool lists, embedding cache keyed by model and text hash (30-day TTL), resized avatars | Caches and blobs. |
| KV `logs` (auth) | Audit log, keyed `log:<scope>:<ulid>` | Append-only, listed by prefix. |
| Vectorize, per bridge per embedding model | Intent-phrase vectors | Per-entity indexes avoid filtering a shared index on metadata; one index per model because vectors from different models cannot be compared. |
| R2 | Not used. | |

The auth documentation states the division in one sentence: DO SQL answers "what's in this account?", D1 answers "which account owns this handle?", KV answers "give me these bytes."

### 4.2 Names, identifiers and uniqueness

Identifiers are random UUIDs, minted by whoever creates the entity, and used as DO names. Handles are separate, mutable, and settled by database constraints rather than by dedicated claim objects:

- **Account handles** are globally unique through the `UNIQUE` column on `identity.Account.accountHandle`. Social login inserts the requested handle and, on any insert error, retries up to ten times with a random four-digit suffix (`reference-auth/src/account/account-store.ts`). Org creation inserts once and returns 409 on conflict. Renames update D1 first, so the constraint arbitrates. Reserved handles are a static list (`src/reserved.ts`).
- **Social identities** are unique through `Login`'s primary key `(provider, identifier)`.
- **Resource handles** (`name@variant`) are unique per owner twice over: a `UNIQUE` column in the owner's `AccountActor` `Resource` table, which hub writes first through `createResource`, and the unique `(accountHandle, resourceHandle)` index in `reference` D1. UUIDs are forbidden as handles so a path segment can be read as either without ambiguity.
- **One primary bridge per owner** is a partial unique index in `reference` D1. Making a bridge primary runs a D1 batch that clears the old primary's flag and inserts the new one, then tells the old bridge's DO to clear its own copy (`reference-hub/src/bridge/bridge-store.ts`, `bridge-aspect.ts`).
- **Grants** are identified by `SHA-256(secret)`; the secret itself is never stored.
- **Intents** use a SHA-1 of the phrase so regeneration is idempotent; **vector IDs** are a SHA-256 of the composite key because Vectorize caps IDs at 64 bytes.
- **Membership, invites and permissions** use composite primary keys that mirror their reference types, so a duplicate is a constraint violation, not a check.

### 4.3 Who writes each fact

| Fact | Single writer | Copies |
| --- | --- | --- |
| Account identity and handle | The account's `AccountActor`, but it writes `identity` D1 first on create and rename | DO SQL copy; denormalized handles in `Membership` and `Invite` rows, updated by `UPDATE` after a rename |
| Logins | Auth's login flow, D1 first | Cached in the `AccountActor` |
| Grants, vaults, credentials, permissions | The account's `AccountActor` | Grant rows are also copied into the KV audit log (section 12) |
| Bridge row | The bridge's `BridgeActor` | `reference` D1 (written by the DO; the "primary" flag is the exception noted above); `OwnerActor` listing item, updated by message |
| Operations, intents and the rest of a bridge's data | The bridge's `BridgeActor` (into its D1) | Specs in KV; vectors in Vectorize; catalogs that include the API keep their own derived copies |
| Catalog contents | The catalog's `BridgeActor`, driven by `source/*` messages from the APIs it includes | |

### 4.4 Writes that touch more than one place

There are no cross-store transactions. Consistency comes from ordering each multi-store write so that a failure leaves a recoverable or harmless state, plus idempotent retries. The orderings are explicit in the code:

- **Account registration** (`reference-auth/src/account/account-aspect.ts`): Stripe and HubSpot first (failures are logged and ignored), then `identity` D1 (which claims the handle), then DO SQL, then the owner resource and its `*` permission, then the self-membership in D1.
- **Bridge creation**: per-bridge D1 database first (an external, paid resource), then the auth resource and hub's service permission, then `reference` D1 "first (enables global discovery)," then DO SQL.
- **Bridge updates**: DO SQL first, then `reference` D1, so the authoritative copy wins.
- **Bridge deletion**: dependent catalogs, sources, LLM batches, Vectorize indexes and KV blobs first, then the listing item, then `reference` D1 and the D1 database, then `storage.deleteAll()`. External resources go before the DO state that names them, so a failure can be retried.
- **Intents and vectors**: on delete, Vectorize first, then D1, in chunks of 100; if Vectorize fails, D1 still has the rows to retry from, and Vectorize deletes are idempotent (`reference-hub/CLAUDE.md`, "Atomic Intent + Vector Operations").
- **Rollups**: counts flow from the bridge's D1 to its DO row, `reference` D1 and the owner's listing through a throttled, self-addressed `sync-rollups` message. They are eventually consistent by design.

Some multi-step flows have no compensation, and section 12 lists the ones that can strand state.

---

## 5. Envelope encryption and secrets

This is the part of the reference platform that is most unlike a typical SaaS backend. The design goal, stated on the public security page (`reference-web/src/pages/security.md`), is that the reference platform "cannot decrypt stored credentials, even with full database access." The code achieves that for data at rest. Plaintext still exists inside the platform while a user's request is being served, and section 5.5 is precise about where.

The scheme is in `reference-auth/src/token.ts`, `src/grant/grant.ts`, `src/grant/grant-aspect.ts`, `src/credential/credential-aspect.ts`, `src/escrow/escrow-aspect.ts`, `src/account/account-aspect.ts` (rotation) and `src/realm/realm.ts`. The design note is `docs/envelope-encryption.md`, which differs from the code in several places (section 5.10).

### 5.1 Key inventory

| Key | Algorithm | Where it lives | Derived from or wrapped by | Protects |
| --- | --- | --- | --- | --- |
| `SERVER_KEY` | AES-256-GCM | A Worker secret in auth, hub, mcp, api and web | Provisioned once | Every token (encrypts subject and grant secret); connect and login flow state; realm client secrets (through HKDF) |
| Grant secret | 32 random bytes | Only inside the user's token. Never stored. The server keeps `SHA-256(secret)` as the grant ID | Generated per grant | The root of that grant's key chain |
| Grant KEK | AES-256-KW, non-extractable, wrap and unwrap only | Never stored. Derived per request inside `AccountActor` | `HKDF-SHA256(secret, salt = fixed constant, info = "<grantType>:kek:v1")` | The vault DEK copy and the escrow private key on that grant |
| Vault DEK | AES-256-GCM | Stored only wrapped, once per grant that can open the vault: `Grant.wrappedVaultDek` | Generated when a vault is created; wrapped by each grant's KEK | Every credential in the vault |
| Grant escrow keypair | X25519 | Public key in plaintext on the grant row; private key wrapped by the grant's KEK | Generated per grant | Vault-sharing escrows addressed to this grant |
| Escrow wrapping key | AES-256-KW | Never stored | `HKDF(ECDH(initiator private, recipient public), fixed escrow salt and info)` | One escrowed copy of a vault DEK |
| Successor key | AES-256-GCM | Never stored | `HKDF(predecessor secret, fixed successor salt and info)` | The next session token, stored on the old grant during rotation |
| Realm secret key | AES-256-GCM | Never stored | `HKDF(SERVER_KEY, fixed realm salt and info)` | Platform- or user-registered OAuth client secrets in `Realm.clientSecretCiphertext` |

All salts and info strings are fixed, year- or version-stamped constants compiled into the code. They provide domain separation, not secrecy.

### 5.2 Tokens are the root of the hierarchy

A token is `<type>_<base64url(iv ‖ AES-GCM(subject ‖ secret) ‖ tag)>`, where the subject is a 16-byte account or service UUID, the secret is 32 random bytes, and the token-type prefix is the AES-GCM associated data (`reference-auth/src/token.ts`). There are eight types: API key, login session, OAuth access, OAuth refresh, confidential client secret, registration token, authorization code, and internal service token.

Binding the type as AAD means a token of one type cannot be presented as another; an authorization code fails to decrypt as an access token. Because the subject is inside the token, any Worker holding `SERVER_KEY` can route a request to the right `AccountActor` without a lookup. The auth docs call this "the token IS the routing key and the authentication proof."

### 5.3 Grants and vaults

A grant is the server-side record a token points to: `(accountId, SHA-256(secret))` as primary key, plus the grant type, expiry, OAuth fields, the wrapped vault DEK, the wrapped escrow private key, the escrow public key, and rotation links (`migrations/grant/0001-initial.sql`). A vault is just `(accountId, vaultId)` and timestamps. A credential is `(accountId, vaultId, bridgeAccountId, bridgeResourceId, serviceName, schemeName)` plus its ciphertext.

`createGrant` (`src/grant/grant-aspect.ts`) does the following, all in one DO request:

1. Generates a new secret and derives its KEK.
2. Generates an X25519 keypair and stores the private key wrapped under the KEK.
3. Then one of two things:
   - With no `linkedSecret`, it generates a new vault and a new DEK, wraps the DEK under the new KEK, and inserts the vault.
   - With a `linkedSecret` (the secret of an existing grant on the same account), it derives *that* grant's KEK, unwraps the vault DEK, and re-wraps it under the new KEK. The new grant joins the existing vault.
4. Stores the grant row and returns the secret, which the caller wraps into a token with `SERVER_KEY`.

Linking is the only way into an existing vault, and it requires a current grant's secret. The flows that pass one are:

- the OAuth authorization code, linked to the browser session that approved it, and then the access and refresh grants, linked to the code;
- refresh-token rotation, linked to the old refresh grant;
- session rotation, linked to the old login grant;
- API key creation in the web UI, linked to the session that created it (`reference-web/src/pages/owners/[accountHandle]/grants.astro`).

A fresh login on a new browser gets a new, empty vault.

### 5.4 What is encrypted, with which key, and where it is unwrapped

- **Downstream credentials** (OAuth tokens, API keys, basic-auth pairs, bearer tokens, and optionally a user's own OAuth client credentials) are JSON, encrypted with AES-GCM under the vault DEK with a fresh 96-bit IV, IV prepended (`src/credential/credential-aspect.ts`). They are unwrapped only inside the account's `AccountActor`: the request's token supplies the secret, the actor re-derives the KEK, unwraps the DEK as a non-extractable decrypt-only key, and decrypts. Batch resolution derives the DEK once for all credentials a call needs.
- **Vault DEK copies** are wrapped with AES-KW under each grant's KEK, inside `AccountActor`.
- **Escrow blobs** (a DEK wrapped under an ECDH-derived key) are created and opened inside `AccountActor`.
- **Successor tokens** during session rotation are AES-GCM under a key derived from the predecessor's secret, stored on the predecessor grant.
- **Realm client secrets** are AES-GCM under an HKDF of `SERVER_KEY`, so the server can always decrypt them. This is deliberate: a realm holds an OAuth client registration that many users' credentials refer to, and refreshing any user's token requires the client secret without that user's involvement in the realm (`reference-auth/CLAUDE.md`, "Realms"). Users who do not want that can embed their own client credentials in the vault-encrypted credential instead.
- **Login, connect and OAuth flow state** (PKCE verifier, return URL, context) is encrypted under `SERVER_KEY` and round-trips through the browser.

### 5.5 Who can ever see plaintext

At rest, nobody: no secret, KEK or unwrapped DEK is stored, and DO storage, D1, KV and backups hold only ciphertext and wrapped keys. The key chain can begin only when a request presents a token.

In flight, plaintext credentials exist in these places:

- **`AccountActor` (auth)** whenever it encrypts, decrypts, refreshes or migrates credentials. Provider tokens returned by the connect flow and by refresh arrive here in the clear from the provider.
- **`SessionActor` (mcp)**, which receives decrypted credentials from `AccountActor` over the DO binding, applies them to the outbound request, and drops them. They are not written to session SQL.
- **The web Worker**, when a user types a credential into a form (it passes through to `createCredential`), and on pages that call `getDecryptedCredential` to manage or display a credential (`reference-web/src/pages/connect.astro`, `owners/[accountHandle]/credentials.astro`).
- **Hub's `AgentActor`**, whose `call_api` tool resolves credentials the same way MCP does (`reference-hub/src/agent/tool/call-api.ts`).

Grant secrets, which are equivalent to the ability to decrypt that grant's vault, are visible to every Worker that decrypts a token: all five. Web handles the session secret directly when it mints API keys, and auth's OAuth authorize handler passes the browser session secret to `AccountActor` in a request body as `linkedSecret`.

So the property is "zero knowledge at rest, trusted runtime." An operator who can read every database cannot decrypt credentials. An operator, or attacker, who can change Worker code, or who holds `SERVER_KEY` and can observe a request, can.

### 5.6 How keys are rotated

- **Grant secrets and KEKs** rotate with the grant, in two mechanisms:
  - *Session rotation.* `authenticate` gives any expiring grant a successor once 25% of its lifetime has passed (`ROTATION_THRESHOLD`), linked to the same vault, so the DEK is re-wrapped under a fresh KEK. The new token is stored on the old grant, encrypted under a key derived from the old secret, so any request still carrying the old token can be handed the new one. The predecessor is deleted the first time the successor is used (`src/account/account-aspect.ts`).
  - *Refresh rotation.* OAuth refresh tokens are single-use: each refresh mints a new refresh grant and a new access grant on the same vault and deletes the old refresh grant.
- **Vault DEKs** are never rotated. The only re-encryption path is an escrow claim, which moves the recipient's credentials from its old vault into the initiator's vault under the initiator's DEK.
- **Escrow keypairs** are fixed for a grant's life; a new grant gets a new pair. The design note's claim that keypairs "can be rotated independently" has no code behind it.
- **`SERVER_KEY` cannot be rotated.** Tokens carry no key identifier, and nothing tries a second key. Changing it makes every outstanding token undecryptable. Because grant secrets exist only inside tokens, every vault becomes permanently unreachable. `docs/reference-infra.md` says to "treat it like a root CA private key." Realm client secrets would also need re-encryption.
- **Service tokens** are regenerated on each secrets push, but old ones stay valid, because nothing checks them against a list (section 6.4).
- **HKDF info strings** carry `v1`, and the design note describes a migration path (accept old and new, re-wrap on use). That path is not implemented.

### 5.7 The tighter restrictions, and the threat each one answers

The owner describes the reference platform's envelope encryption as having tighter restrictions than the current patterns. From the code, these are the restrictions and what each is for:

1. **The server never stores anything that can start the key chain.** Grant IDs are hashes of secrets; KEKs are derived per request. *Threat:* theft of DO storage, D1, KV or backups, and curious operators. The stolen data has no key material that unlocks it.
2. **Keys are per session, not per account.** Each login gets its own vault and DEK by default, and there is no account-level key. *Threat:* one stolen token or one compromised session exposes one vault, not every credential the user owns, and a new device does not silently inherit old credentials.
3. **Joining a vault requires proof of possession.** A grant can join a vault only by presenting a current member's secret (`linkedSecret`) or by claiming an X25519 escrow addressed to its own public key. *Threat:* a server-side actor, or a compromised Worker that can mint grants, cannot add itself to someone's vault, because minting a grant without a member's secret yields an empty vault. An escrow record is useless without the recipient's private key, which is wrapped under the recipient's KEK.
4. **Revocation is cryptographic.** Deleting a grant deletes its only wrapped copy of the DEK. *Threat:* a leaked old token, even combined with `SERVER_KEY`, no longer opens the vault. (Section 12 notes that the audit log weakens this.)
5. **Tokens are authenticated and typed.** AES-GCM with the type as AAD. *Threat:* forged or tampered tokens, and type confusion such as using an authorization code as an access token.
6. **Derivations are domain-separated.** Different salts and info strings for KEKs (per grant type), successor keys, escrow keys and realm keys. *Threat:* one derived key being usable for another purpose.
7. **Keys are held as WebCrypto handles with narrow usages.** KEKs are non-extractable and can only wrap and unwrap; DEKs used for credential reads are unwrapped as non-extractable and decrypt-only. *Threat:* code paths accidentally exporting or misusing raw keys.
8. **Escrows expire** (24 hours) and are deleted when claimed or rejected. *Threat:* a long-lived escrow blob waiting for a later key compromise.
9. **Credentials are scoped to an operation's declared scheme.** A credential is keyed to a bridge, service and scheme name, and the execution engine applies it only to operations that declare that scheme. Credentials are never placed in model context. *Threat:* cross-API leakage and exfiltration through the model. (From `security.md` and the MCP call path; I did not read the scheme-matching code in `reference-openapi`.)

### 5.8 What the restrictions cost

These follow from the design, and some are visible in the code:

- **No background use of credentials.** Nothing can decrypt a credential without a live user token, so the platform cannot refresh OAuth tokens proactively, run scheduled jobs against user APIs, or let an agent act while the user is away, unless the user has issued a long-lived API key. Token refresh happens lazily inside a user's request (`resolveFreshCredentials`). A credential whose refresh token lapses from disuse is simply dead.
- **Vaults can be lost by design.** The design note says it plainly: if every grant on a vault expires or is revoked, the vault is gone, "acceptable since credentials are regeneratable." Because every login creates a new vault, a user who logs in again (a new browser, a cleared cookie, a logout) starts with an empty vault. Their old vault stays reachable only through whatever grants are still linked to it, such as an MCP client's non-expiring refresh grant, until escrow merges the two *(inferred from `login-aspect.ts` and `grant-aspect.ts`)*.
- **Cross-device sharing needs a ceremony.** The escrow flow exists because independent logins have independent vaults. The web UI shows pending escrows for the user to accept.
- **The DO grain is forced.** Linking, escrow and credential migration need atomic access to grants, vaults and credentials together, which is part of why everything for an account lives in one `AccountActor`.
- **`SERVER_KEY` becomes unrotatable,** as above.

### 5.9 Two contrasts inside the same repository

- **Realm client secrets** use single-tier encryption under `SERVER_KEY` because they are platform configuration shared across users (section 5.4).
- **The `reference-agent` spike** uses single-tier credentials on purpose. Its notes say credentials "encrypt with a key derived directly from `SERVER_KEY` using HKDF. No vaults, no envelope encryption, no grant-derived keys. The server can always decrypt. This trades zero-knowledge properties for operational simplicity" (`reference-agent/CLAUDE.md`). It shows exactly which costs in 5.8 the main platform chose to pay.

### 5.10 Where the design note and the code disagree

`docs/envelope-encryption.md` is a design document, and several of its details were not implemented as written:

- It loads the HKDF salt from an environment secret; the code uses a fixed constant.
- It gives KEK info strings like `oauth:google:kek:v1`; the code uses `<grantType>:kek:v1` with no provider.
- It describes a 10-minute escrow TTL and a separate metadata-encryption key; the code uses 24 hours (`src/escrow/escrow.ts`, matching `reference-auth/CLAUDE.md`) and wraps only the DEK.
- It says the DEK "never exists in JavaScript memory" and stays non-extractable. On grant creation, linking and escrow, the code generates or unwraps the DEK as an extractable key, because WebCrypto's `wrapKey` requires that to re-wrap it. Raw bytes are not exposed to JavaScript, but the handle is exportable inside that isolate.
- It describes rotation "at any tier," keypair rotation, and orphaned-vault cleanup. None of these exist in code.
- It stores IDs as 16-byte BLOBs; the code uses text UUIDs and base64 hashes.

`docs/reference-infra.md` says `SERVER_KEY` is used for "vault key derivation." It is not an input to the KEK. The consequence the document draws, that changing `SERVER_KEY` destroys every vault, is still true, because no grant secret survives outside a token.

---

## 6. Identity and auth

### 6.1 Users and accounts

Users and organizations are both accounts. A user account is created by social login (Google, GitHub, Apple; `src/login/login-provider.ts`) and owns itself: its owner resource grants `*` to its own ID. An org is created by a user and owned by that user's account; orgs never own themselves, so they cannot be orphaned. Membership (owner or member) lives in D1 because it spans accounts, and changing a role syncs permissions in the org's `AccountActor`. The last owner cannot be removed.

### 6.2 Resources and permissions

Auth is the platform's only permission authority. Every API, catalog, agent and connection is an opaque `Resource` in its owner's `AccountActor`, and hub never implements its own permission logic. A `Permission` is `(accountId, resourceId, operation, subjectId)` with a subject type of service, account, group or `*`. `findPermissions` resolves a check in one SQL query: the specific resource or the owner fallback, the specific operation or `*`, and the subject directly, through a group, or universally (`src/permission/permission-state.ts`). A caller can grant only what it holds. Public bridges get a universal read permission.

When hub creates a bridge, it uses the user's token to grant its own service ID `*` on that resource, so later autonomous work (cleanup, deletion, queue handlers) can run as hub without the user. Services get no blanket permissions.

### 6.3 Sessions and tokens

There is no session table and no token table. Every token type is the same encrypted envelope (section 5.2), and its grant row is the server-side state.

- **Browser sessions** are login tokens in an HTTP-only, `SameSite=Lax` cookie, set without a max-age. Web calls `/authenticate` on every request. That call checks the grant and its expiry, applies the per-account sliding-window rate limit (`src/rate-limit/rate-limit-state.ts`), rotates the grant if due, and deletes the predecessor once the successor is used.
- **OAuth 2.1** (`src/oauth/`) supports public clients with mandatory S256 PKCE, confidential clients, dynamic registration, and client-ID metadata documents. A URL `client_id` lazily creates an `AppActor` by fetching the metadata, cached by its `Cache-Control`. Loopback redirect URIs may use any port. Authorization codes last ten minutes and access tokens one hour. Refresh tokens rotate on every use and are created without an expiry.
- **API keys** are long-lived `api` grants, optionally with an expiry, minted in the web UI and linked to the creating session's vault.

### 6.4 Service-to-service calls

Each Worker has a `SERVICE_ID` and a `SERVICE_TOKEN`: an internal-type token with the service ID as subject, generated from `SERVER_KEY` at provisioning time. The convention (`docs/access-pattern.md`) is:

- pass the **user's token** when acting on the user's behalf, which preserves the user's identity for checks;
- pass the **service token** for permission questions ("does user X have Y?") and for autonomous work. Hub's alarm handler decrypts its own service token so that queued messages run with service claims.

Every client function takes an access object, `{ ...env, token }`, as its first parameter and sends the token as a bearer header.

A service token has no grant row. Its validity is simply that it decrypts under `SERVER_KEY`, so it cannot be revoked short of changing `SERVER_KEY`, and any Worker holding `SERVER_KEY` can mint any service's or any user's identity token. For permission purposes, `SERVER_KEY` is the platform's root of trust. For vault access it is not enough on its own (section 5.7).

### 6.5 Where tokens are checked

Grant existence and expiry are checked by `authenticate` and `authenticateGrant`, which run on every web request, at MCP `initialize`, and on every credential operation. A service that only decrypts a token learns who it names, not whether its grant still stands, so revocation and expiry hold only where a token's grant is checked.

### 6.6 Delegation

Delegation is expressed three ways: OAuth grants to MCP clients, scoped by resource and scope strings and linked to the approving session's vault; service permissions that hub grants itself per resource using the user's authority; and vault linking or escrow between a user's own grants. There is no cross-account delegation of credentials. Realms can be shared across accounts by reference, which shares OAuth client configuration, not user credentials.

---

## 7. Scale

**What grows with tenants and users.**

- One `AccountActor`, `OwnerActor` and `AgentActor` per account.
- Rows in `identity` D1 per account, login, membership and invite.
- Inside each `AccountActor`, a grant and a vault per login, API key and OAuth connection. Expired grants and orphaned vaults are never deleted (section 12), so this grows without bound.
- KV audit entries, which have no TTL.
- One `SessionActor` per MCP session, never cleaned up.

**What grows with APIs and catalogs.**

- One `BridgeActor`, one D1 database, and one Vectorize index per embedding model for each API or catalog variant, plus one row in `reference` D1.
- KV blobs per operation, and LLM batch records.

Cloudflare caps the number of D1 databases and Vectorize indexes per account. Those caps bound the number of bridges the platform can hold, which is the clearest architectural cap in the system *(inferred from platform limits; the code does not mention them)*. A single bridge is bounded by D1's per-database size limit, and the corpus catalog's 116,000 operations make that bound relevant.

**Hot paths.**

- **MCP tool calls:**
  - the user's `AccountActor`: `authenticate` on every request, plus credential resolution on `call_api`;
  - the bridge owner's `AccountActor`: a permission check on every read;
  - the bridge's `BridgeActor`: spec downloads;
  - the Cloudflare REST API: per-bridge D1 and Vectorize;
  - OpenAI: query embeddings, mitigated by the KV cache.
- **Web page loads:** the user's `AccountActor` (`authenticate` and rate limit), `reference` D1, and hub reads over REST.
- **Indexing:** Cloudflare Queues fan out per operation, and every operation's index step posts back to the bridge's single `BridgeActor`, which writes to its D1 over REST. A 2,000-operation API serializes 2,000 such writes through one DO.

**Why most of this does not collide.** Per-account and per-bridge DOs mean tenants mostly touch disjoint instances. Read-heavy bridge data lives in D1 so readers do not queue behind the DO. Rollup syncs are throttled. Specs and tool lists are cached in KV.

**Where it would collide.** The default `the reference platform` catalog (section 3.4) concentrates every tenant on the default endpoint onto one `AccountActor`, one `BridgeActor`, one D1 database and one Vectorize index. And all hub REST traffic shares one Cloudflare API token. Neither has a fallback, cache or sharding in the code I read.

---

## 8. Async work

- **Cloudflare Queues** (hub only): `api-spec` (up to 10 retries) and `operation-spec` (up to 100 retries), with batch size 1 and no batching delay. Both are consumed in `HubService.queue`. The documented reason for using Queues here is resilience: Cloudflare's "isolate memory management is unpredictable," and queue retries make extraction "eventually succeed." In dev, where Queues "don't work in miniflare," the same messages go through the bridge's actor queue, switched on `MODE === "dev"`.
- **The actor queue and alarms** (`BridgeActor`, `OwnerActor`, `AgentActor`): a `Queue` table in DO SQL with an autoincrement ID, an optional `scheduled` time and an `attempts` counter. Producers enqueue synchronously. Every `fetch` ends by arming the alarm (now if messages are ready, at the next scheduled time otherwise, or deleting it). The alarm claims up to `ACTOR_BATCH_SIZE` messages FIFO, runs each with service claims, acks on success, and discards a message after `ACTOR_RETRY_COUNT + 1` attempts. A message that throws aborts the batch and leaves itself at the head of the queue for the alarm's retry (`reference-hub/src/bridge/bridge-actor.ts`, `src/queue/`).
- **Actor-to-actor messages:** `sendMessage` POSTs to another DO's `/queue` endpoint, which persists the message there. Catalog composition runs on this: an API sends `source/*` messages to every catalog that includes it, in batches of 100, and catalogs send `target/*` messages to the APIs they include. Delivery is at least once, so handlers are written to be idempotent.
- **Scheduled messages instead of cron:** LLM batch polling enqueues `llm-batch/check-status` with exponential backoff from one minute to 30 minutes, and rollup sync is a self-addressed scheduled message. There are no cron triggers or Workflows.
- **Not async:** `AccountActor` and `SessionActor` have no queue and no alarm. Credential refresh, grant rotation and escrow claims run inline in the request.

---

## 9. Deployment and configuration

Each Worker has a `wrangler.jsonc` with a production environment (the default) and a `dev` environment whose Worker names take a `-dev` suffix and whose service bindings point at the other `-dev` Workers. Configuration that is not secret lives in `vars`: origins, lifetimes, the rotation threshold, batch sizes, model names, and D1 and Vectorize name prefixes. Secrets are Worker secrets: `SERVER_KEY`, `SERVICE_TOKEN`, OAuth client credentials, Stripe and HubSpot keys, the OpenAI and Anthropic keys, and the Cloudflare account ID and API token. `Env` is a hand-written interface in each `src/cloudflare.ts`.

D1 migrations for the global databases run through `wrangler d1 migrations apply` (the `migrate` scripts). DO SQL and per-bridge D1 schemas migrate themselves on wake, with versions tracked in DO SQL. `pnpm dev` starts the five services with staggered sleeps; each package deploys with `wrangler deploy`.

`docs/reference-infra.md` describes a `reference-infra` CLI for provisioning, secrets and dependency-ordered deploys (auth, then hub and api, then mcp and web). That package is not in the repository, and its inventory of KV namespaces and queues does not match the wrangler files.

---

## 10. Testing

The backend Workers have no tests: there are no `*.test.ts` files in auth, hub, mcp or api, although each has a `node --test` script. The libraries are tested with `node:test`: about 21 test files in `reference-openapi`, 23 in `reference-schema`, and 9 in `reference-util` (codecs, ULID, HTTP parsing, prompts). Nothing tests the token format, the key chain, escrow or rotation. Correctness rests on TypeScript strictness, consistent patterns and live use.

---

## 11. How the reference platform's patterns differ from the current ones

the reference platform's structure is recognizably the same family as the current backend skills: aspects composed into a DO, per-aspect migrations, Ref-first fully addressed keys, an access object as the first parameter, per-Domain D1 and per-entity Vectorize reached over REST, and an alarm-drained actor queue. The differences:

1. **Naming of the DO.** the reference platform calls its DO classes `*Actor` (`AccountActor`, `BridgeActor`). The current patterns call them `*Domain` and reserve "actor" for the in-DO actor queue. Reason not recorded.
2. **Layer file names.** the reference platform uses `-state.ts` (DO SQL, and in hub also per-bridge D1), `-store.ts` (global D1 and KV), `-aspect.ts` (business logic and lifecycle), `-server.ts` (handlers), and `-protocol.ts` (queue messages). The current patterns use `-sql.ts`, `-d1.ts`, `-kv.ts`, `-vec.ts`, `-ops.ts`, `-domain.ts`, `-service.ts`, `-actor.ts` and `-queue.ts`, so each storage tier and each execution scope has its own file.
3. **Entity types.** the reference platform uses Ref, Info and Full; the current patterns use Ref, Def and Val, with an explicit Row type when SQL and value diverge, and declare updates as `Ref & Partial<Val>`. Hub sometimes takes `Info & Partial<Full>` for updates because its state layer upserts.
4. **Imports and exports.** the reference platform imports layers as lowercase namespaces (`import * as state`) or by named import, and each package's `index.ts` re-exports functions flat (`resolveFreshCredentials` from `@the reference platform/auth`). The current patterns use capitalized namespace handles (`AccountSql.select`), rename exports to short names, and export one namespace per aspect (`Account.create`). The current skills give the reason: call sites read as namespaced operations, and stack traces keep full names.
5. **Access shapes.** the reference platform has three per-DO shapes (`*ContextAccess`, `*ActorAccess`, `*ServiceAccess`); the current patterns have `ContextAccess` and `DomainAccess`. The context's entity field is `account` in auth and `entity` in hub; current uses `entity`.
6. **Handler naming.** the reference platform prefixes leaf handlers `actor*` or `service*` with a `Router` object; current leaf handlers are named for the method (`getAccountSession`) and take a `Routing` object.
7. **The actor queue.** the reference platform's queue has no priority, drains at most `ACTOR_BATCH_SIZE` per alarm, and discards messages after a retry count. The current queue orders by priority, schedule and ID, drains until empty, and supports preemption through an `activeStream` abort controller. The hub notes give the reason for batching: alarm CPU and subrequest limits.
8. **No actor queue in auth.** `AccountActor` has no queue or alarm. The current patterns route any work that mutates state across an `await` through the actor queue precisely so it cannot race; the reference platform's inline OAuth refresh is that kind of work (section 12).
9. **Global D1 write order.** The current patterns say global-D1 writes go DO-first and are mirrored after. The reference platform writes global D1 first on create, so the D1 `UNIQUE` constraint claims the handle and the entity is immediately discoverable (both reasons are documented), and it writes DO-first only on hub updates. Auth renames write D1 first.
10. **Dev fallback for Queues.** the reference platform switches on `env.MODE === "dev"`; the current patterns declare the binding optional and branch on its presence.
11. **Queue consumers.** the reference platform processes a batch concurrently with `Promise.allSettled`; the current pattern loops and acks or retries each message individually. With a batch size of 1 the difference is moot.
12. **Explicit construction.** Both construct DOs only through an explicit `POST /`. The reference platform's `AppActor` is the exception, initialized lazily from a client-ID metadata URL during authorize, which is gated by a logged-in user. The current pattern explains why it avoids this: lazy construction lets outsiders allocate state by guessing names.
13. **Count maintenance.** Auth keeps lazily invalidated count-cache tables (`GrantCount` and so on, cleared on every write). Hub moved to eager trigger-maintained counts, with the reasons written in `docs/sqlite-patterns.md`. The current skills prescribe neither; auth looks like the older of the two *(inferred)*.
14. **Tests.** The current patterns call for co-located `node:test` unit tests and `@cloudflare/vitest-pool-workers` integration tests in `tests/`. The reference platform's backend has neither.

---

## 12. Weaknesses and open problems

From the code and its notes. Items marked *(inferred)* follow from reading the code, not from a failure I observed.

**In the credential scheme**

*Three findings about token lifetime, revocation and the audit log are left out of this copy: they concern a live service, and went to its owner.*


- **Ciphertexts are not bound to their row.** Credential encryption uses AES-GCM with no associated data, so a ciphertext moved to another row in the same vault would decrypt there *(inferred; it requires write access to DO storage)*.
- **`SERVER_KEY` is a single, unrotatable root** shared by five Workers, and any of them can mint any identity (section 6.4).

**Consistency and races**

- **Concurrent credential refresh is not serialized.** Two simultaneous `call_api` requests that find the same OAuth token near expiry will both refresh it. Providers with single-use refresh tokens will reject one, and the last writer wins *(inferred from `resolveFreshCredentials`, which has no lock)*.
- **Login can strand an account.** The login flow writes the D1 `Login` row before registering the account. If registration fails, later logins find the `Login` row, skip registration, and fail against an uninitialized `AccountActor` *(inferred)*. Similarly, if hub's `createOwner` fails after a new account is registered, no later login retries it, because `newAccount` is only set once (`reference-web/src/pages/login/[provider]/callback.ts`).
- **Bridge creation is not compensated.** The per-bridge D1 database, the auth resource and the `reference` row are created in sequence, and a failure partway leaves the earlier ones behind *(inferred)*.
- **Any insert error looks like a handle conflict.** Handle registration retries on every D1 error, not only on constraint violations, so an outage reads as "handle taken" until the tenth attempt.
- **The primary flag breaks the single-writer rule.** It is written to another bridge's `reference` row by the new primary, then corrected in the old bridge's DO by message.

**Growth without cleanup**

- Expired grants, such as one-hour access grants, are never swept. Vaults with no remaining grants, with their credentials, are never deleted. Every fresh login creates a grant and a vault, so `AccountActor` storage grows with logins *(inferred: there is no alarm or sweep)*.
- `SessionActor` instances and their rows are never deleted. There is no MCP `DELETE` handling and no alarm. Session-scoped approvals and pending elicitations live only in memory and are lost if the DO is evicted.
- Escrows expire only lazily, when touched.

**Throughput**

- The default catalog funnels every tenant on the default endpoint through one `AccountActor` and one `BridgeActor` (section 3.4).
- All per-bridge D1 and Vectorize traffic goes through the Cloudflare REST API under one token, with no 429 handling that I found.
- An actor-queue message that keeps failing blocks the messages behind it until it is discarded after the retry limit.
- Bridge deletion iterates every operation's KV key inside one request. The hub notes themselves cite Cloudflare's subrequest limit as the reason other bulk work is chunked.

**Documentation**

Beyond section 5.10:

- `reference-auth/CLAUDE.md` says a Stripe failure fails registration; the code logs it and continues with no Stripe ID.
- The same file says D1 eventual consistency is acceptable, while the code reads D1 with `withSession("first-primary")`.
- The same file gives the credential key in two different shapes; the code matches the bridge, service and scheme form.
- `reference-hub/CLAUDE.md` says reads bypass DOs; spec downloads do not.
- `reference-mcp/CLAUDE.md` calls the session a "natural cleanup boundary," but no cleanup exists.
- The root `CLAUDE.md` and `README.md` describe "five services" and omit the agent and chat spikes.
- `docs/reference-infra.md` describes a tool and resource inventory that do not exist.

---

## 13. What this document could not determine

- Production load, latency or error data. Every throughput judgment here comes from structure, not measurement.
- Whether `reference-agent` and `reference-chat` are deployed. The placeholder IDs suggest not.
- How the execution engine in `reference-openapi` matches credentials to declared security schemes. I took that from the security page and the MCP call path, not from the library's code.
- The exact Cloudflare limits that apply: DO throughput, REST API rate limits, D1 and Vectorize counts per account, and D1 size. The repository does not state them, and the figures change; check Cloudflare's current published limits.
- Whether the default `the reference platform` catalog actually holds the full 116,000-operation corpus in production, or a smaller set.
- Why the reference platform names its DOs `*Actor` and why auth kept lazy count caches after hub moved to triggers. Neither reason is written down.
