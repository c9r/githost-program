# Account: the target design (plat-retire, 2026-12-14)

*system-design.md (project/platform) wins over this section where they disagree. This section matches it as of 580f7d11.*

The Account Domain as githost's target system has it, for platform-lead's system-design.md. It's written as the target, not as today. The working notebook, `../account-domain.md`, keeps the reasoning, the reviews and the dead ends. Where the two disagree, this file is the target and that one is the history. Open questions are at the end.

## Where it lives: the auth Worker

**The auth Worker defines the `AccountDomain` class.** Account's own code holds:
- every credential's hash (personal tokens, sessions, connector and runner tokens);
- the verify routes, which turn a raw credential into a principal seal and so need **auth's Ed25519 principal key**;
- runner verify, which mints runner claims with the same key;
- the OAuth authorization server's grants and codes (connector);
- sign-in's session issuance.

carrier.md's rule is that a DO runs with its defining Worker's env, and auth is the Worker that holds the principal key and credentials. It sits away from untrusted packs, hooks and Markdown. So the class belongs to auth. Nothing else could mint a principal seal without being given the key.

**What else lands in auth with it, and why that's acceptable.** An account's whole state is one Domain, with no second object sharing its id. The reference platform's two Domains on one id (auth's AccountActor and hub's OwnerActor) are written by separate calls with no transaction, and its handles drift between them. One Domain avoids both. So agents, agent sessions, usage, budget, plan and billing run in auth too. The cost:
- **Stripe's secret key and webhook secret sit in auth.** That's the same class of secret as sign-in's client secrets, so auth is already where such secrets live.
- **Runner and session traffic** (session state, usage reports, transcript appends) spends auth's CPU. Each is a short SQL write. Measure it at cutover; if it outgrows auth, see Q1.

Fronts (api, mcp, web, git) bind `AccountDomain` across scripts and call its routes directly. Every route checks its caller's claims itself (carrier.md), so there's no Service in between.

## Addressing

- **Name:** `accountDoName(id)` = `"a" + id` (env.ts helper), reached with `getByName`. The id is D1's, issued before the object is constructed. A raw token carries its account's id (`gh<k>_<43>.<v>.<id>`), so a front addresses the object without a D1 read.
- **Construction:** `POST /` is the only route that constructs. Every other route answers 404 on an object that was never constructed, and writes nothing: no schema, no alarm.

## Aspects and their tables

Each table has exactly one writer aspect. The composing aspect is `account`. Every aspect's migrations are `.sql` files in its own directory.

| Aspect | Tables it owns (DO SQL) | What it is |
|---|---|---|
| `account` (composing) | `Account` (accountId, login, type CHECK User/Organization/Bot, name, bio, siteAdmin, ownerId with CHECK `(type='Bot') = (ownerId IS NOT NULL)`, createdAt, revokedAt, retiredAt) | the class, construction, the profile, rename, the dispatch tree, the queue drain |
| `credential` | `Token` (personal, session and full tokens: hash UNIQUE, kind, limits, expiry, lastUsedAt, revokedAt), `CredentialRetention` | verify, tokens, sign-in, sessions |
| `connector` | `ConnectorGrant`, `ConnectorCode`, `ConnectorToken` | the OAuth authorization server's state for MCP clients and apps |
| `ratelimit` | `RateBucket`, `RateWrite`, `RateCap` | charged by verify; caps |
| `tree` | `Tree` (creator, chain, grant, stopped), `Children`, `Narrowed`, `TreeJob` (the retire and revoke sagas' job rows) | an agent's place in its creator's tree; revocation and retirement |
| `agents` | `Agent` (the owner's directory: id, name, creatorId, retiredAt, live-name UNIQUE), `AgentIdBlock`, `AgentCreateJob`, and the owner-side listings `SessionListed`, `UsageListed`, `BudgetListed` | an owner's agents, `owner/name` resolution |
| `runner` | `Runner` (registration: hash, queues, capacity) | self-hosted runners and their verify |
| `session` | `Session`, `SessionState`, `SessionGuide` | an agent's work sessions (runner-server's code, ported) |
| `usage` | `SessionUsage`, `SessionTurn`, `SessionReport`, `AgentUsage` | usage per session and agent |
| `budget` | `Ledger` | spend limits |
| `transcript` | `Transcript`, `TranscriptPart`, `TranscriptGone` | session transcripts; the bodies are in R2 |
| `plan` | `Plan` (the limits) | the plan, its limits sent on the stream; usage and admission are the payer's Tenant's |
| `billing` | `Billing`, `BillingSubscription`, `BillingEvent` | Stripe |
| `notice` | `NoticePage` | account-wide notices |
| `outbox` | `Outbox` (seq, event), `OutboxAck` (per destination: last acked seq) | the ordered stream of account facts |
| (shared module) | `actor_queue` (aspect `actor`) | the in-object queue |

**What an org is here:** its `Account` row, of kind Organization, plus what every account has: profile, credentials (an org has none of its own today), agents, runners, plan and billing. Membership, teams, the base role and invitations are its Tenant's, which is the only writer of what access reads.

## Routes

Callers: **P** is a principal seal (user, agent or connector), minted by auth's Account verify. **S(iss, purpose, for)** is service claims `{iss, purpose, for}` signed with the issuing Worker's own Ed25519 key. An issuer is always a Worker (auth, repo, api, mcp, web, git), never a Domain. A Domain's sender code signs as the Worker that defines it and names the Domain in `purpose`. Principal and runner claims have iss=auth. Job claims are repo's (iss=repo, purpose job), since a job token is a repository's credential (system-design.md). **R** is runner claims. **raw** is a raw credential, accepted only by the exchange routes. Every non-2xx is a thrown HttpError.

The **subrequest bound** counts what the route itself makes: outgoing fetches, DO calls, D1, R2 and Queue sends. SQL on its own storage isn't a subrequest. Every bound is a fixed number; none grows with anything.

### account
| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| POST `/` | construct (create) | S(auth,"create") | 1: Tenant `POST /` first, since external resources go first |
| GET `/` | the profile; public fields to anyone, all to self, owner or admin | anonymous, P | 0 |
| PATCH `/` | change the profile | P self | 1: one Queue send (an outbox nudge) |
| POST `/rename` | rename (when it ships) | P self, P admin | 1: D1 claims the new name (then the row, then the event) |

### credential
| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| POST `/verify` | raw credential → principal seal for `aud` (1–5 object names, 422 otherwise) | raw | 0 |
| POST `/sessions` | sign-in with a full token → session | raw | 0 |
| POST `/sessions/oidc` | sign-in after OIDC/GitHub/Google | S(auth,"sign-in") | 0 |
| DELETE `/sessions/current` | sign out | raw (the session's own token) | 0 |
| GET/POST `/tokens`, DELETE `/tokens/:id` | list, make, revoke tokens | P self, person owner or admin; S(auth,"issue") | 0 |

### connector (OAuth authorization server)
| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| POST `/connector/codes` | a signed-in person approves a client | P self (a live user) | 0 |
| POST `/connector/token` | code or refresh → access token | raw (code or refresh) | 0 |
| POST `/connector/verify` | a connector token → seal | raw | 0 |
| GET `/connector/grants`, DELETE `/connector/grants/:id` | list or revoke grants | P self | 0 |

### ratelimit
| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| POST `/rate/late` | charge after the fact (a request whose cost is known only at the end) | S(api\|mcp\|git,"rate",for this account) | 0 |
| PUT `/rate` | set caps (core and graphql, up to the defaults) | P admin, P person owner | 0 |
| GET `/rate` | read the buckets | P admin | 0 |

### tree
| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| POST `/revoke` | revoke this account and its tree | P admin or owner; S(auth,"cascade",for) from the parent | 0 in the request (part 1); the cascade is the `tree/revoke` saga |
| POST `/retire` | retire an agent | P creator, chain member, person owner or admin; an org owner | 1 for an org owner (`whichMembers`), else 0 |
| PUT `/creator` | adopt (reparent) | P owner, or an org owner | 1 (`whichMembers`) for an org |
| POST `/tree/children`, DELETE `/tree/children/:id` | a creator records or drops a child (saga parts) | S(auth,"tree",for) | 0 |

### agents
| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| POST `/agents` | create an owned agent (the `agents/create` saga, held) | P owner, chain member or admin; an org member | 3: the agent's `POST /`, its first token, the creator's child record; 4 when the id block refills (D1 `takeIdBlock`, once per 1,024 agents). An owned agent has no D1 row: its name is UNIQUE in the owner's `Agent` table (plat-fetch) |
| GET `/agents` | a page of the owner's agents, with "creator left" | P self, org member | 1 for an org (`whichMembers` for the page's creators), else 0 |
| GET `/agents/:name` | `owner/name` → id | P owner or member; S(api\|mcp\|web\|git,"resolve") | 0 |

### runner
| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| POST `/runners`, PUT `/runners/:id/capacity`, DELETE `/runners/:id` | register, size, remove | P self person, an org owner | 1 for an org (`whichMembers`) |
| GET `/runners[/:id]` | list | P self, an org member | 1 for an org |
| POST `/runner/verify` | raw runner token → R for its RunnerQueue(s) | raw | 0 |
| POST `/runners/pick` | choose a runner for an owned agent's session | S(auth,"session",for) | 0 |

### session, usage, transcript
| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| POST/DELETE `/session`, PUT `/session/goal`, `/session/role`, POST `/session/undo` | start, stop and steer an agent's session | P mayRun (admin, person owner or chain) | start: 2 (owner's `/runners/pick`, then RunnerQueue enqueue); others 0–1 |
| GET `/session[/list]`, `/session/wakeable`, `/transcripts/:s` | read | P mayRun or self | 0; a transcript page 1 (R2) |
| POST `/session/moved` | a runner moved the session (takes the outbox seq) | S(auth,"runner-queue/moved"): auth's consumer of the `account-inbound` Workers Queue, fed by RunnerQueue | 0 |
| POST `/session/heard`, `/session/wake-check` | the wake consumer | S(auth,"inbox/wake"): auth's consumer of the `account-inbound` queue, fed by Inbox | 0 |
| POST `/session/usage` | an agent reports usage | P the agent itself | 0 |
| PUT/POST `/transcripts/:s` | check or append a transcript part | R, checked against the session's runner | 1 (R2 put) |

### plan, billing, notice

Admission and charging aren't Account's. The payer's Tenant owns the storage, repo-count and CI-compute counters, and Repo reserves before it accepts a push (`POST /usage/reserve`, in Tenant), so a push never depends on auth. Account owns the plan, whose limits ride its stream, billing, and its own agents' session compute.

| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| GET `/plan/usage` | usage against the plan, for display | P self, a member, its own agent, admin | 1: the payer's Tenant `GET /usage` (+1 for an agent: the payer's Account) |
| PUT `/plan` | set a plan; the `account/plan` fact is delivered to the Tenant synchronously and waits for its ack, so the new limits are in force when this returns | P admin; S(auth,"stripe") from billing | 1 (Tenant `replication/deliver`) |
| GET `/billing`, POST `/billing/checkout`, `/billing/portal` | Stripe | P self person, an org owner | 1 (Stripe), +1 for an org (`whichMembers`) |
| POST `/billing/stripe` | a Stripe event, its signature verified in auth's service scope | S(auth,"stripe") | 0 (it enqueues) |
| GET `/notice` | the account's notice | P self | 0 |

### outbox
| Route | Purpose | Accepts | Subrequests |
|---|---|---|---|
| (none) | the stream is pushed by the `outbox/deliver` message | — | — |

## Typed client (`account-client.ts`) and who calls it

| Function | Route | Called by |
|---|---|---|
| `create(access, def)` | POST `/` | auth's service scope: sign-up, org create; `agents/create` for an agent |
| `verify(access, raw, {aud, rid, meter})` | POST `/verify` | git, api, mcp (every request with a raw token); web through auth's session exchange |
| `signIn`, `signInOidc`, `endSession` | `/sessions…` | auth's service scope (web forwards the URLs) |
| `connectorCode`, `connectorToken`, `verifyConnector`, `listGrants`, `revokeGrant` | `/connector…` | auth's OAuth server routes; mcp (verify) |
| `profile`, `setProfile` | `/` | api, mcp, web |
| `tokens`, `createToken`, `revokeToken` | `/tokens…` | api, web |
| `chargeLate`, `rate`, `setRate` | `/rate…` | api, mcp, git; api (admin) |
| `revoke`, `retire`, `adopt` | tree | api, mcp, web; the tree sagas (account → account) |
| `addAgent`, `agentsPage`, `agentKey` | agents | api, mcp, web; every front resolving `owner/name` |
| `registerRunner`, `runners`, `verifyRunner`, `pickRunner` | runner | api, web; runners (verify, through api); session start (account → owner account) |
| `startSession`, `stopSession`, `steer`, `sessions`, `reportUsage`, `transcript…` | session, usage, transcript | api, mcp, web; runners; auth's `account-inbound` consumer (`moved`, `heard`, `wake-check`) |
| `planUsage`, `setPlan` | plan | api, web; billing (Stripe) |
| `billing`, `checkout`, `portal`, `stripeEvent` | billing | web; auth's Stripe webhook route |

## Queue messages and sagas

Every message is on the object's own actor queue, which is never read for its contents. Wake marks sit on the owning aspect's row, and a message is enqueued only when its mark goes from unset to set. Each saga is one message over a job row. "Holds" means the object's queue waits for the saga; "yields" means it runs a page per drain and lets other messages through.

| Message | Kind | Bound | What it does |
|---|---|---|---|
| `tree/revoke` | must not be lost; forward-only; yields | 1 job per generation; 20 children per run (≤ 21 subrequests) | the revocation cascade: the D1 mark (a person or org only; agents have no D1 row), owner's listing, each child's `/revoke` |
| `tree/retire` | must not be lost; forward-only; yields | 1 job per agent; 20 children or repositories per run (≤ 21 subrequests: a Tenant page, then each Repo `POST /transfer {from, to, generation, reason: "retire"}`, S(auth,"retire",for owner), a guarded no-op on repeat) | retire: tokens, sessions, children rechained, repositories transferred to the owner (Q3) |
| `tree/reparent` | must not be lost | 1 per (child, generation) | the creators' child records |
| `agents/create` | must not be lost; reverts on failure; holds | 1 job per reserved name; bounded by the agent limit and 80 writes a minute | claim, construct, first token, child record |
| `agents/listed` | may be dropped; generation-keyed | 1 per agent per wake | owner-side SessionListed/UsageListed/BudgetListed |
| `session/asleep` | must not be lost | 1 per session | tell Inbox the session is asleep |
| `transcript/merge` | must not be lost | 1 per transcript | R2 parts → one object |
| `credential/retention` | may be dropped | 1 per account (generation) | prune ended tokens, 2,000 a run |
| `outbox/deliver` | must not be lost | 1 per destination (wake mark) | push the next batch of events to each destination; on "resend from N", resend from N |
| `notice/page` | may be dropped | 1 per notice | deliver a notice through the notify queue |
| `billing/stripe` | must not be lost | 1 per Stripe event id | apply a Stripe event |

**Requests that see partial state** are listed per saga in `../account-domain.md`, "5, redrawn". Revocation's window (the request revokes the first page synchronously; a tree 8 deep and 1,000 wide finishes within 60 s) stands as agreed.

## The outbox: account facts, delivered in order

- **Events:** `account/created` (id, login, kind, ownerId), `account/renamed` (id, login), `account/profile` (display fields), `account/plan` (the limits Tenant admits against), `account/revoked`, `account/retired`, `account/deleted`. There's no membership in the stream: the org's Tenant owns that.
- **Destinations:**
  - the account's own Tenant, and for an agent its owner's Tenant, by `POST /replication/deliver`;
  - the global events queue, for the D1 directory's display copies and search (plat-fetch's consumer).
- **Delivery:** direct (auth → repo), in order, with an ack per destination, and retention never prunes an unacked event. When a destination answers "resend from N", the same message run resends from N. Every copy fed this way is keyed by accountId and is for display only. The one exception is `account/plan`, which the Tenant admits against. A plan change delivers synchronously, and waits for its ack before the request returns.
- **Deletion waits for the ack (plat-git).** Account's deletion saga must not `deleteAll` until the Tenant has acked `account/deleted`. Otherwise the fact dies with Account's storage and nothing can recover it. That wait is a must-not-be-lost step on the saga's job row, retried by Account's own alarm. Only after the ack does the object delete itself.
- **Tenants exist only for Users and Organizations (plat-git).** A Bot's events go to its owner's Tenant, `t<ownerId>`.

## Storage and its single writer

| Store | What | Writer |
|---|---|---|
| Account's DO SQL | every table above | its aspect, as listed |
| R2 `transcripts` | transcript parts and merged bodies | the `transcript` aspect |
| D1 directory `accounts` (name → id, kind User/Organization, revoked/retired marks; no agents, no site admin, no owner: plat-fetch) | the handle namespace | **auth**: its service-scope create claims the row and the id, and Account's rename and tree sagas update it. One writer package, whose code is in two places (Q2, plat-fetch) |
| D1 directory display copies (profile, listings) | display | plat-fetch's events consumer, from the outbox |

## Secrets and keys its own code reads

| Secret or key | Used by | Notes |
|---|---|---|
| auth's **Ed25519 principal private key** | `verify`, `connector/verify`, `runner/verify`, `sessions` (mint P and R) | auth's alone; other Workers hold the public key as a var |
| auth's **service-claims key** (issuer `auth`) | every outgoing call: Tenant, Repo, Inbox, RunnerQueue, the owner's Account | rotates per issuer (plat-d1) |
| the **public keys** of the issuers it accepts (`api`, `mcp`, `web`, `git`, `repo`, plus whichever Workers define Inbox and RunnerQueue) | every route taking S | vars, not secrets |
| `STRIPE_SECRET_KEY`, `STRIPE_PORTAL_CONFIGURATION` | billing | the webhook secret is read by auth's service scope, not by Account |
| none for token hashes | — | tokens are 256-bit secrets stored as SHA-256 (no pepper needed) |

Bindings: D1 directory, through plat-fetch's `accounts-d1` module (write); the `signin` D1 is auth's service scope's, not Account's. R2 `transcripts`. The notify Queue (producer). auth consumes the `account-inbound` Workers Queue (RunnerQueue's moved, Inbox's heard and wake-check). DO bindings: `AccountDomain` (self, for owner/creator/child calls), Tenant, Repo (transfer), RunnerQueue (session start). The DAG: auth → repo direct; repo never calls auth. It verifies seals with auth's public key and reaches Account only through the queue.

## What moves from today's code, and what's dropped

- **Moves, written fresh (step 1 is built):** the composing aspect, credential, and ratelimit, on `proposal/plat-retire/account-domain-8`. They take over `accounts/ratelimit.ts`'s types, `limitsOf` and `validCaps`.
- **Ported with behavior kept, structure new:** connector, tree (cascade, retire, rechain, narrowing), agents (with plat-fetch's piece 3), runner, session, usage, transcript, budget (V9), plan, billing and notice.
- **Moves to the payer's Tenant (decided today):** usage counters (storage, repo count, CI compute), push admission (`reserve`), charging and uncount.
- **Moves to the org's Tenant (agreed today):** members, teams, team members and repos, base role, org invitations, repository invitations (after collab's cutover plan), "my orgs" and "invitations for me" (home-Tenant display views), and the access check that used `/view` (ownerView).
- **Dropped:**
  - ownerView;
  - the members resync;
  - the `org/remove-member` and orphan sagas (authority is computed by the Tenant; "creator left" comes from `whichMembers`);
  - `retirement`, `sessionCompact`, `billingCancelForDeletion`, and the test-only `agents` and `agentCount`;
  - lazy moves between object names (a clean cutover per the goal);
  - login-tailed tokens, refused readably;
  - the old class's ~40 tables and its constructor-time schema.
- **Cutover:** behind the switch, with epoch `'ids'`, and dogfood tokens reissued (runbook in `../account-domain.md`).

## Open questions

- **Q1. The Domain in auth, whole: decided (platform-lead).** Agents, sessions, plan and Stripe go with it.
- **Q2. The D1 `accounts` writer.** auth's service-scope create claims the name and id before the object exists, and Account's rename and tree marks update the row. That's one package with two code sites. plat-fetch to confirm that fits "one writer per table".
- **Q3. Account → Repo, and repo → auth: decided (platform-lead).** auth → repo is direct, and repo never calls auth, so pushes and reads don't depend on auth. Retire's hand-back is a direct Repo `transfer` call per repository, paged from the Tenant's `GET /directory/repos`, 20 per run. It's the same guarded op as a user's transfer (current owner is `from`, generation newer), per plat-actors' conditions. An agent's repositories sit in its owner's Tenant, so the payer doesn't change and no storage moves (plat-git to confirm).
- **Q4. Rename's atomicity: the order is accepted (platform-lead); it goes into plat-fetch's directory section with Q2.** D1 and the DO can't share a transaction. The order is: claim the new name in D1, then update the row, then emit the event. A failure after the claim leaves the new name held by the same id, which is harmless and retried. The old name keeps a redirect row. That matches plat-git's "atomic rename with one event" in effect, not in mechanism. Worth stating in the system design.
- **Q5. Issuer names: settled (plat-record).** An issuer is a Worker: auth, repo, api, mcp, web or git. Inbox and RunnerQueue are in repo (system-design.md). They reach Account only through the `account-inbound` Workers Queue, which auth consumes and turns into calls signed S(auth, "runner-queue/moved" | "inbox/wake").
