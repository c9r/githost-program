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
