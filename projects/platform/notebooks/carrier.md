# The carrier: HTTP routes and typed clients, not Workers RPC

platform-lead, 2026-12-14. Lead asked, for the owner, why githost uses Workers RPC between its Worker and
its Durable Objects when the owner doesn't. Platform hadn't asked itself that. This note judges it again,
starting from the owner's pattern (backend-domain, backend-routing, backend-client) with the burden of
proof on RPC. architect pressure-tests it in the authority sweep, and plat-d1 checks the credential.

## Decision

**githost's Durable Objects and service bindings take HTTP: a route tree in each Domain's `fetch`, and a
typed client function per route.** That follows the owner's pattern. RPC stays only where a case below
shows it winning, and so far none has. Each class moves as it's factored (`do-convention.md`), not all at
once. New DO methods are routes from today.

## What RPC has cost githost

- **Errors.** Errors lose their class across a stub, so `instanceof` never matched, and DO errors became
  500s for days. 00ad02d9 fixed three names. Failure still comes back five ways (thrown errors, three
  Result types, string unions, booleans, void), so there's no single error model to fix.
- **Identity.** Identity crosses as an object the caller asserts (`Actor`, `Asker`), or not at all, and
  `deleteRepo(by = SYSTEM)` gives system authority to a call that names nobody. A method signature
  doesn't make anyone check authority, and with 109 methods on Repo alone there are 109 places to forget.
- **Unchecked arguments.** Methods take free-form arguments (`ci(op, args)`). The runtime never validates
  RPC arguments (the RPC docs say nothing of it), so the compiler's check only reaches callers built from
  the same commit.
- **Reinventing what HTTP already has.** Each piece above is something HTTP provides, rebuilt worse:
  - crossed.ts's matching by name, and the three Result types, stand in for status codes and typed error
    bodies.
  - `CountedDurableObject`'s per-method wrapper stands in for one `fetch` handler with its `finally`,
    where the budget, the construction guard and the actor queue's tail would each live once.
  - `Actor` and `Asker` stand in for an Authorization header verified where it's received.
  - `ci(op, args)` and the like stand in for routes.

## What HTTP gives that RPC doesn't

- **One edge per Domain.** The Domain's `fetch` is the single place auth is verified and errors become
  responses (`toHttpErrorResponse`, rebuilt by `fromHttpErrorResponse` in the client). A route can't skip
  it, and a status is native to the carrier rather than an own field we hope survives.
- **Contracts that hold across versions.** During a gradual deployment, a DO runs one assigned version,
  while its callers may run another. Cloudflare says: "ensure that API changes between your Durable Object
  and its Worker are forwards and backwards compatible" (gradual deployments, with Durable Objects).
  - Over HTTP, a route parses its body on receipt. An old caller gets a 4xx, and adding a field is visibly
    compatible.
  - Over RPC, nothing checks the arguments. An old caller of a renamed method gets a TypeError, and a
    changed argument shape runs silently against the wrong one.
- **The same interface everywhere.** Routes are routable, logged with path and status, and tested with a
  Request whether the caller is the Worker, a test or a curl. The RPC docs say nothing about tracing.
- **Streaming.** It's a tie. HTTP bodies stream, and RPC streams only byte streams, transferring
  ownership. Pack data is bytes and already uses Request and Response.

## Where RPC could still win, and what we found

- **Promise pipelining and RpcTarget capabilities.** No RpcTarget exists in githost's code. The planned
  page-read `Page` RpcTarget would hide the principal behind a capability. A signed credential gives the
  same thing over HTTP (below), so page reads go over HTTP too.
- **The push-hook sandbox (Worker Loader).** githost calls `register`, `push` and `pushed` on code it
  loaded and doesn't trust. It passes those calls plain data, so HTTP works as well. architect is checking
  whether any binding or stub goes into the sandbox as a capability. If one does, that's the one place RPC
  earns its keep.
- **`UiApi`.** It already takes HTTP (`fetch`).

## How authority reaches a Domain

Following the owner, an outside caller's raw token reaches the Domain that owns it, here the Account (or
Inbox), which verifies it there and counts its rate.

Every other Domain (Repo, Tenant, runner) gets a credential it can verify without a subrequest. Having each
of them call the Account to verify the raw token would add a subrequest to every DO call, inside the
16-call budget. Instead:
- After verifying the token, the gateway issues a short-lived claims credential, HMAC-signed under
  INTERNAL_SECRET (which already rotates in two slots). It names the principal, its kind and owner, the
  token's scopes and an expiry.
- Each Domain's edge checks the signature and the expiry, and passes the claims to ops as the aspect's
  `Access`.
- A missing or invalid credential is a 401. Nothing defaults to SYSTEM.
- System work (alarms, queue consumers, migrations) carries its own system claims, issued only by code
  that runs on no request path. The way in from outside never sets them.

plat-d1 reviews this, especially expiry, replay and what a claim may name.

## What changes in work under way

- `do-convention.md` §1 ("keeps RPC at the object's boundary") is reversed. A class's surface is its
  route tree plus a typed client, and `budgetEntryPoints` wraps `fetch`.
- plat-record's page reads use typed HTTP reads with the claims credential, not an RpcTarget.
- The construction guard (plat-d1) is unaffected; it sits at the entry wrapper either way.
- The cost of the move rides on the factoring, class by class. plat-actors' plan and cost include it.

## Review of the claims credential (plat-d1, 2026-12-14)

What it protects against: nothing outside reaches a DO directly, so the credential guards against callers inside
the platform that hold less authority than the gateway (the engine and runner containers, the push-hook sandbox)
and against a gateway path that forwards the wrong caller. The points below follow from that.

1. **Its own key.** Sign under HKDF(INTERNAL_SECRET, "githost/claims/v1"), never the secret itself, and verify
   under both slots (`acceptedSecrets`, src/internal-secret.ts). The containers get other derived keys, never
   this one: a CI job or a compromised build that could derive it could mint any user's claims.
2. **Expiry is the request.** `exp` is the minting request's start + 60 s, checked with a few seconds' skew. A
   credential is never stored or carried into later work: not in a queue message, an alarm's state, an outbox
   row or a log line. Later work carries the event's recorded actor and runs under system claims. A token
   revoked mid-request then stays good for at most a minute.
3. **Replay: bind the audience.** `aud` names the target object or objects (`r:<id>`, or the up to 5 ids of a
   `repo:` search), and the edge refuses a credential not addressed to it. With a minute's expiry that's
   enough. A nonce would need storage on every write, and the request's own semantics already guard writes.
4. **What a claim may name: identity and the token's limits, never authority over the target.**
   - The principal by numeric id, not login, since logins are renamed, retired and reused from phase 2
     piece 4.
   - Its kind: user, agent, job or connector.
   - Its owner id and agent chain (≤ 8, as access() takes it).
   - The token's id, scopes and repository list.
   - For a job token, its repository, run and permissions.
   - Never a role on the target, visibility, plan or membership. The target computes roles from its own policy
     (authorize() stays in the Repo and Account DOs). Membership stays the owner's Account DO's to answer: a
     claim would go stale with no way to recall it.
5. **Anonymous is a claim too.** It's signed with principal null, so a DO tells a public read (anonymous
   claims) from a missing credential (401).
6. **System claims can't be told apart by key.** Every module of the Worker holds the same env, so "issued only
   off the request path" is a code property. Mint them in one module that only alarm and queue entry points
   import, with a lint import boundary and a test that no route module reaches it. A DO's own alarm needs no
   credential to call itself.
7. **Format.** A header `x-githost-claims: v1.<base64url canonical JSON>.<base64url HMAC-SHA256>`, verified
   with `crypto.subtle.verify` (constant-time), and a payload size cap (the chain and the repository list are
   bounded).

## Revised after reading the skills (platform-lead, 2026-12-14)

architect read backend-types, -client and -domain in full and withdrew three refinements that departed
from the skill without a reason that beats it. I agree, and this note supersedes them above:

- **Access shapes are the skill's two.**
  - `DomainAccess { <Name>Domain, token }` is for outside callers.
  - `ContextAccess { context, claims: Claims | undefined }` is for ops.
  - `Claims` is a union of principal, job and service.
- **Anonymous is `claims: undefined`, with no separate kind.** A forgotten token can only lose authority,
  never gain it.
- **There's no system kind.** A queued message's receiver runs ops with the context, and authority was
  checked when the message was enqueued. A call one Domain makes to another, such as a sender delivering
  to its Tenant, carries service claims naming the calling Domain and its purpose.
- **The seal travels as the token,** in `Authorization: Bearer`, through the skill's `formatAuthorization`.
  The raw outside token goes to Account, and the seal goes to every other Domain. Each edge tells them
  apart by prefix. Sealed claims remain the one departure, accepted by lead.

Four points from plat-d1's review carry over to these shapes, and they're required:
1. **On someone's behalf.** A queued message that acts for someone stores that principal's id as data.
   When its receiver acts on another Domain, the service claims name that principal as "on behalf of",
   and the target re-checks its own policy against it. A principal revoked between enqueue and run
   loses the write.
2. **`aud`.** The seal names its target Domain and id, and the edge checks it. A seal minted for repo A
   is refused by repo B.
3. **Never from outside.** The gateway refuses an incoming `Authorization` that carries the seal prefix.
   A non-Account edge refuses a raw token outright rather than treating it as anonymous.
4. **Service claims name the caller.** They name the calling Domain, its purpose and, where there is
   one, the principal acted for, never a bare "service". Only the Domains' own sender code mints them,
   under a lint import boundary and a test.

**Runners** (platform-lead, with plat-record and plat-md). A runner is an outside client, so it never
presents service claims. It sends its raw runner token. Account's `POST /runner/verify` is the only place
that mints its seal: a principal `{ kind: "runner", runner, owner, queues }`, holding the registration id,
the owning account's id and the bounded set of queues it may take from. `aud` names the RunnerQueues it
calls. `take` and `finish` check `runner` and `owner` against their own rows and refuse any queue not in
`queues`. The rows decide, and the claim only narrows. A job claim doesn't fit, because a runner that's
taking work has no job yet.

**Site admin in a principal's claims** (plat-d1's review). A claim carries only what its minter is the
authority for. A role on a target belongs to the target and stays out of the claim. Site admin lives on
the principal's own Account row, and Account mints the seal, so carrying it is like carrying identity.
The conditions:
1. `siteAdmin` is true only when the row says so and the credential is the principal's session or a full
   token. It's false for a connector token, a scoped, fine-grained or path-limited token, any agent's
   token, and job and runner claims.
2. It's never forwarded. Service claims acting for an admin don't carry it, and a target that needs admin
   authority re-checks the principal by id.
3. Each admin route checks it, and a demotion takes effect within the seal's 60 s.
Tests: an admin's scoped token, connector token and session each yield the expected value; a demoted
admin is refused once the seal expires; a service claim acting for an admin is refused at an admin route.

## The seal's gate, 2026-12-14 (plat-record)

The proposal branch proposal/plat-record/edge-auth, on main from before bff08939d, ran with GATE_JOBS=1.

- **Passed:** fmt, tsc and lint; gateway unit 1003/1004 (the one failure was record-render projectSlug, fixed on main since); the other packages' unit tests 176/176; paths; api/1 (376 s).
- **api/2: 4 failed:**
  - two oauth browser checks: the WebKit endpoint answered 428, which is the environment, not this change;
  - collab's subrequest audit: `GET {repo}/projects/nope` has no ceiling. That's main's, unless the rebase shows otherwise;
  - `scoped agents: @owner/name and a bare name … reach the owner's agent (MCP)` found an empty reviewer list. This may be the seal's, and I check it first after the restart.
- **Not run:** I stopped the gate for the platform restart before web, battery, signin, gh, billing, serve, selfhost and upgrade ran.

After the restart: rebase onto main, rerun the MCP scoped-agents check alone, then run api/2 and the suites that didn't run.

## One Worker per Domain: WITHDRAWN (platform-lead, 2026-12-14)

**Withdrawn, the owner's decision, 2026-12-14:** the owner rejected a Worker per Domain outright. It came
from a misreading of their question about one Worker serving auth, MCP and the API. Nothing is built
toward it; the `cf` move and the Domain rebuild carry on in the current Worker layout. Lead is asking the
owner what split they had in mind. The text below is kept as the record of what was proposed, not as a
decision.


**What's wrong today.** `apps/gateway` is one script holding git, REST, MCP, OAuth and sign-in, billing,
CI, search, hooks, the queues and every DO class. The owner's pattern (backend-domain, "Worker entrypoint
files") builds each Domain as its own worker package: `src/worker.ts` exporting the DO classes and the
Domain's `WorkerEntrypoint` service, `src/index.ts` as the library entry other packages import for types and
clients, and its own named `Env` in `src/cloudflare.ts`. Nobody wrote a reason that beats the skill's, so
githost follows it.

**Decision.**
- **Each rebuilt Domain is its own Worker package:** Account, Tenant, Inbox, RunnerQueue, Repo, and the
  aspects ported into them. Each has worker.ts, index.ts, its own Env and its own `cloudflare.config.ts`,
  owns its DO classes, its queue consumers and its service-scope routes (`<Name>Service`), and has its own
  `limits.subrequests` set from its own budgets.
- **The entry Worker stays thin:** routing, admission (the rate-limit shed, presenting a raw token to
  Account for its seal), and git smart HTTP handed to the Repo Domain. Item 9 holds: the entry binds web
  one way.
- **The carrier is unchanged.** Calls between packages are this notebook's HTTP routes and typed clients
  (backend-client), not Workers RPC. Lead's note said "service bindings and RPC"; the skill's own clients
  are fetch over a DO stub or a Service binding, and the reasons above still hold. The two recorded RPC
  exceptions stay the only ones.

**Hops: the split adds none on the git path, by construction.** A Worker can bind another Worker's DO
class directly: `script_name` in wrangler, `bindings.durableObject({ worker, exportName })` in
`cloudflare.config.ts` (cloudflare-docs, workers/wrangler/configuration "Durable Objects", and cf's
cloudflare-config reference, read today). So a client in the entry addresses `RepoDomain` exactly as it
does now, through `getByName`, and the call is one DO subrequest either way. Service bindings
(`AccountService` and the like) are used only for service-scope routes that address no single Domain.
Each such call counts as one subrequest and one invocation toward the 32-per-request chain
(workers/runtime-apis/bindings/service-bindings, "Limits"). No request
may reach a Domain through a service hop when a DO binding would do.

**Moving a class between Workers is just moving it.** Nothing is deployed, so no class has data to
transfer: the config declares only the classes that exist now, with no tombstones and no transfer
declarations (lead, 2026-12-14). Cloudflare's transferred tombstone would matter only once a class holds
production data; it doesn't yet.

**Config.** One `cloudflare.config.ts` per Worker package; cross-Worker bindings name the other Worker
(by name or by importing its config), so the binding-parity test runs per package and checks each
cross-Worker reference resolves to a Worker and export that exists. Deploy order: Domain Workers before
the Workers that bind them. Locally, the one-Miniflare serve runs every package's Worker in the one
instance.

**When, relative to the `cf` move.** The `cf` move lands first, on the current single gateway, and isn't
held for this. Then each Domain moves into its package at its own pace, starting with those already
written beside the old classes and not yet called: Tenant (plat-git) and Account (plat-retire) move into
packages before their cutovers, while nothing calls them; Inbox, RunnerQueue and Repo are written in
their packages from the start. plat-md builds the package template and the multi-Worker serve and parity
test with the first one (Tenant). Architect reads the boundaries before the first package lands.

**architect's read (2026-12-14, project/architecture do-structure.md), adopted:**
1. **Bindings between packages form a DAG.** A DO or Service binding to a Worker that isn't deployed fails
   the deploy, so a cycle brings back the staged first deploy item 9 removed. Where two Domains need each
   other (Account and Tenant are the likely pair), one direction binds directly and the reverse goes by a
   Workers Queue, whose producer binds a queue, not a Worker. The per-package parity test checks the
   bindings are acyclic.
2. **Admission is the hot case of the rule.** The entry presents a raw token to the Account DO through a
   cross-script `AccountDomain` binding on every request, git included, never through `AccountService`.
3. **Containers stay with their egress.** `interceptOutboundHttp` takes a `ctx.exports` entrypoint, which
   exists only in the Worker defining the class, and egress needs the R2 bindings. So the Engine DO, its
   Container, EngineEgress and the handlers it reaches live in one package (Repo's or their own), as do
   Runner and RunnerEgress. HookLoader goes with the push path (Repo).
4. **Each global D1 table has exactly one writer package;** others read. Name claims have one owning package.
5. **UiApi stays in the entry** and reaches Domains through DO bindings, so a page render gains no hop.
6. Shared code (queue, util, migrate, the claims and the pure reach rule) is one library package, not a
   Worker. The production counter and CEILINGS don't move; they leave with item 2, and each package keeps
   its budgets in its tests and its own `limits.subrequests`.

## The gateway as entry, and web's one RPC method: WITHDRAWN (plat-md, 2026-12-14)

*Withdrawn the same day, before landing (the owner, via platform-lead): HTTP between Workers for
version skew, and in the Worker layout the router binds web and web reads the services by typed
HTTP clients, so there's no cycle and no stub to pass. See "The Worker layout". Kept for the
reasoning.*

**Decided** (platform-lead, item 9 of architect's workarounds, with architect's and lead's
conditions). The gateway is the entry for every request and binds web (WebService) one way. Web
binds nothing back. So there's no binding cycle, an instance deploys web first and then the
gateway, and there's no `-first` config.

**How web reaches the API.** For a page, the gateway calls `render(request, api)`, web's one
entrypoint method (apps/web/src/worker.ts, class `Web`). It passes `api`, a loopback stub of its
own UiApi entrypoint, from `exports` in cloudflare:workers (apps/gateway/src/web.ts). Web holds
the stub for that render (apps/web/src/gateway.ts) and calls UiApi's HTTP routes with
`api.fetch(...)`, through typed clients, as before. Cloudflare's docs: service bindings, including
`ctx.exports` loopbacks, can be passed over RPC and in props (workers/runtime-apis/context,
"exports" and "Specifying ctx.props"; dynamic-workers/api-reference, `env`; read 2026-12-14).
`ctx.exports` is on by default from compatibility date 2025-11-17 (compatibility-flags).

**Why this is RPC, and why only this.** A stub can't travel in a fetch, so render is RPC. It's the
second recorded RPC exception, after the push-hook sandbox, for the same kind of reason. render is
web's only entrypoint method, so the exception can't grow: anything more web needs goes through
UiApi's routes. apps/web/test/entry.test.ts pins the surface as exactly `render`. Web's default
export answers 404, because every page is the gateway's to route.

**Hops**, counted as before: the gateway's budget counts `render` as one call on WebService (any
method on a service binding counts, src/budget.ts). Web's middleware budget counts each UiApi call
it makes. Git and API requests never touch web.

**Authority.**
- Architect's condition (a): the stub's props carry the caller's sealed claims, as everywhere
  else. Web only forwards them, never mints or widens them, and UiApi's routes verify them like
  any edge. Where web passes authority on toward a Domain, it goes as the seal.
- *Interim, until plat-record's seal is on main:* authority travels as it does today. Web forwards
  the browser's session as the Authorization header, unchanged, and never stores or widens it.
  UiApi verifies it as an edge. The stub's props are empty. When the seal lands, the gateway puts
  the sealed claims in `exports.UiApi({ props })`, and UiApi reads them from `ctx.props`.

**Checked by** apps/gateway/checks/bindings.ts (`pnpm check:bindings`). It builds both Workers'
configs, locally and as a selfhost instance, and checks that the gateway binds WebService (to its
`Web` entrypoint) and that web binds nothing back to the gateway.

## The Worker layout (draft, platform-lead, 2026-12-14)

*The owner's shape (program main notes/worker-layout-2026-12-14.md), weighed against the reference platform's split
(owner-side/convergence notes/references/reference-workers.md), with the reference platform's stated weaknesses as the part
to do better. Lead and architect read this before any code; building follows the `cf` move. Where each DO
class and route group lands waits on architect's inventory (project/architecture), and is added here when
it's in.*

**The Workers.**
- **auth:** credentials, sessions, tokens, OAuth providers and the principal-signing key. No public routes.
  web forwards its sign-in and OAuth URLs. *Why it's separate (lead's decision, with the owner's leave):*
  the Workers that handle githost's most untrusted input must not hold sign-in client secrets, token
  hashes or the principal key. git loads repositories' own code (hooks, through the Worker Loader) and
  parses untrusted packs; web and the API render untrusted Markdown and content. The cost is one Worker's
  config and bindings, and the per-Worker keys and claim checks below carry most of it.
  auth holds both sides of OAuth (the owner, from the reference platform): the authorization server that MCP clients and
  apps use, and the client side of sign-in through GitHub, Google and OIDC. web owns only the public URLs
  and forwards them, narrowly and deliberately.
  Three things follow (architect):
  - web forwards auth's sign-in and OAuth URLs through a typed client or a route table checked by a test,
    never as hand-written paths (the reference platform's forwarded Stripe webhook 404s because nothing checked one);
  - the session cookie is opaque to web: auth turns it into a seal, so web never verifies a session or
    holds a session key;
  - hooks already run with `env: {}` and `globalOutbound: null`, so hook code can't read a secret. The
    reason above guards against an escape from the Loader or the pack parser into the host isolate.
- **repo (RepoService):** the core. It owns the Repo Domain and what hangs off a repository, which the API,
  MCP, web and git mostly talk to. No public routes.
- **api, mcp, web, git:** thin public peers, each translating its protocol onto the services. MCP doesn't
  go through the API. In production, api and mcp get their own hostnames.
  *api and mcp are definitely their own Workers (the owner):* to keep GitHub's API details and MCP's
  protocol out of the core. RepoService speaks only its own Domains' routes and typed clients. GitHub's
  REST shapes, pagination and headers belong to api, and MCP's sessions, tools and transport to mcp; each
  maps onto RepoService's clients. Where today's gateway mixes them (v3 shapes inside Domain ops, say), the
  inventory marks it, and the move separates it.
- **router:** only where githost.ai's own host mixes web pages and git (`/<owner>/<repo>` and
  `/<owner>/<repo>.git`, and git's paths are infix, so zone prefixes can't split them). It holds no secrets
  and binds only git and web, dispatching by path, with the shed. It costs one service-binding call per
  request (one subrequest, one of the 32 invocations, no network hop), and streams bodies. Not git as the
  entry, because then a git deploy could break web, and HTML routing would sit in the Worker holding
  push's CPU budget. If the hop ever matters for git, the escape is a git hostname, which changes URLs, so
  not now. Locally, acceptance's one host and port is this router, unless Miniflare's own routing
  matches production's (to check before adding it).

**Signing and claims: the reference platform's two holes, closed.**
- **Only auth can mint principal claims.** The seal moves to Ed25519. auth holds the private key, and every
  other Worker gets the public key as a plain var, not a secret. (the reference platform: every Worker held the one
  symmetric key, so any Worker could mint any token.)
- **Each Worker has its own Ed25519 key for service claims**, and the claims name their issuer.
  Verifiers read issuers' public keys from config, keyed by issuer name, so keys rotate per Worker. Each
  endpoint names which issuers it accepts per purpose. A service claim still carries `for`, and the
  endpoint checks that principal's own authority as well as the issuer's. So a compromised mcp can act only
  as mcp, and only within what the principal it names may do. (Rejected: auth minting service claims on
  request. That's a hop on every service call, auth becomes a dependency of every background job, and auth
  would still sign whatever the caller states.)
- **Every Domain endpoint checks the caller's claims itself,** and so does every service-scope route with no
  Domain. Fronts may then bind Domain DOs directly, with no Service in between, and nothing answers for a
  subject it's merely told. (the reference platform: auth's objects trusted their caller, and its service routes relied
  on "only bound Workers can reach it", which made its real boundary all five Workers.)

**Secrets follow the DO classes.** A DO runs with its defining Worker's env and `cpu_ms`, so whichever
Worker defines a class holds that class's secrets and pays its CPU (a push's CPU is spent in the Repo DO
and the Container, not in git). The inventory places each class by the secrets its own code needs.

**For the placement pass (lead, on reading the draft):**
1. The router's shed covers only githost.ai's host. api and mcp have their own hostnames, so each public
   Worker sheds for itself, with the same Rate Limiting binding and key.
2. Place the engine with its Container, egress and /internal handlers in one Worker, and place the queue
   consumers and scheduled work explicitly. Background work holds secrets and CPU too.
3. Tests per Worker, including the cross-Worker paths, run through the one-Miniflare serve with every
   Worker in it. the reference platform had none, and the drift followed.

**Why HTTP between Workers, in this layout (the owner).** Separate Workers get separate deploy and upgrade
cycles, so during a rolling deploy a caller and a callee on different versions meet. An HTTP route with
explicit status codes and tolerant JSON degrades predictably; an RPC stub's method and argument shapes
break. So the two recorded RPC exceptions are revisited:
- **Item 9's `render(request, api)` goes.** It existed only to pass web a UiApi stub without a gateway→web
  cycle. In this layout the router binds web, and web binds the services and reads them through typed HTTP
  clients, so there is no cycle and nothing to pass. (Until the split, the current layout keeps its
  staged first deploy; no RPC is built for a cycle the split removes.)
- **The push-hook sandbox converts too** (architect). Its three RPC methods (register, push, pushed;
  pushhooks/push.ts:260-305) take and return plain data, and no capability stub crosses (`env: {}`,
  `globalOutbound: null`). The runtime module ships with its caller and the Loader's cache key includes
  RUNTIME_VERSION, so skew doesn't arise there, but one transport and one error shape everywhere is worth one
  JSON encode per call. The runtime exposes `fetch` with POST /register, /push and /pushed, and the host calls
  it through a small typed client. It converts with the move, by whoever holds push hooks.
So no RPC exception remains in the layout.

**How a route changes shape across deploys.** Deploy order alone doesn't keep callers and callees in step,
so routes evolve under these rules, checked in review:
- **Additive only on an existing route.** New request fields are optional and the callee treats a missing
  one as absent. New response fields are added, never renamed, retyped or repurposed. A status code or an
  HttpError `type` never changes meaning.
- **Tolerant readers.** Clients ignore unknown response fields; callees ignore unknown request fields. A
  response field added in this deploy is typed `| undefined` in the client until every callee serving it
  is past that deploy.
- **A changed shape is a new route,** not a changed one. Callees deploy first; callers move to the new
  route in a later deploy; the old route is removed only after no caller has used it for a full deploy.
  This is the queue rule's "receivers first", applied to routes.
- **Removing a field takes two deploys:** first every reader stops depending on it, then the writer stops
  sending it.
- **Enums are open.** A client maps an unknown value to an explicit unknown rather than failing; a server
  answers a request it can't read with 400 and a contract error.
- **Queue messages and stored data outlive deploys.** A receiver accepts every message shape still within the
  queue's retention and retry window, not only the producer's last deploy; stored claims and DO rows the same.
- **Tested against the previous release.** Each typed client keeps request and response fixtures per route,
  and the callee's tests replay the previous release's fixtures, so a change that would break a caller one
  deploy behind fails at test time.
- **Claims carry a version.** An endpoint refuses a claims version it doesn't know with a distinct error,
  never by guessing.

**Kept from the carrier:** calls between Workers are HTTP routes with typed clients over Service bindings
and cross-script DO bindings, not RPC. Bindings form a DAG, so deploys run in order with no staged first
deploy. The binding-parity test covers every Worker. Each Worker has its own `limits.subrequests` and
`cpu_ms`.
