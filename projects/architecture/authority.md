# Carrier, authority and errors at githost's Durable Objects (architect, 2026-12-14)

Lead asked me to judge four things as one question:
- how authority reaches githost's DOs and is checked there;
- every method whose caller is unknown or only asserted;
- how one error model holds across every boundary;
- whether RPC is the right carrier at all, with the burden of proof on RPC.

They come out as one decision. The carrier is what gives a Domain one edge, and the edge is where both
credentials and errors are handled.

The full list of methods is in `authority-methods.md`: 379 public methods on Repo, Account, Tenant,
Inbox, RunnerQueue, Runner and Engine, each with its caller and its failure channel, generated from
githost main.

## What main does now

- **Where authority is decided.** The gateway decides it, and the DO trusts it.
  - `authorize()` verifies a credential with one Account DO call (`verify`), then asks the Repo DO
    for the caller's role (`access(login)`).
  - The gateway then calls the method it wants, naming the caller as a value it builds itself
    (`Actor`, `Who`, `Asker`, or a bare `login`), or naming no one.
  - The DO cannot tell a checked call from an unchecked one.
  - The check and the act are separate calls, so a role removed between them doesn't stop the act.
- **The counts** (heuristic, from signatures):

  | Class | No caller | Asserted | Verified in the DO |
  |---|---|---|---|
  | Repo | 140 of 195 | 54 | 1 (`search`, which takes an Asker with job claims) |
  | Account | 87 of 118 | 26 | 5 (token hashes, which it owns) |
  | Inbox | 34 of 36 | — | — |
  | Tenant | 15 of 17 | — | — |
  | RunnerQueue | 11 of 11 | — | — |

  Inbox and Account are addressed by the subject's own name, so routing is their only check. A
  misrouted call reads or writes someone else's inbox.
- **18 methods default a missing caller to SYSTEM.**
  - Repo: `initRepo`, `setCollaborator`, `removeCollaborator`, `setTeamGrant`, `setProtected`,
    `setVisibility`, `deleteRepo`, `editRepo`.
  - Account: `revokeAll`, `restore`, `setBaseRole`, `setMember`, `setMembers`, `removeMember`,
    `createTeam`, `deleteTeam`, `addTeamMember`, `removeTeamMember`.

  Every production call site I found passes a caller. So the defaults are a trap that hasn't been
  sprung, and removing them breaks nothing that should work.
- **Failure has seven channels across these methods** (by return type):

  | Channel | Methods |
  |---|---|
  | Value, with failure only as a throw | 126 |
  | `null` or `undefined` | 80 |
  | Return type not written | 63 |
  | `void` | 49 |
  | `boolean` | 28 |
  | `Result` (three different types) | 18 |
  | String unions | 15 |

  There are 20 `Error` subclasses in the gateway. Since this morning, three of them are matched by
  name after crossing a stub.
- **Free-form entry points.** `ci(op, args)` and `collab(a, op)` re-invent routing inside one RPC
  method, with the types erased at exactly the point a router would check them.

## The carrier, with the burden on RPC

**What githost has paid for RPC:**
- errors lost their class across a stub and became 500s;
- there are seven failure channels;
- identity is asserted rather than verified;
- the `SYSTEM` defaults;
- free-form `op` methods;
- `budgetEntryPoints` has to walk every prototype to give each method a budget, which a single
  `fetch` would not need.

None of these is something RPC *forces*. Each one is a boundary convention that HTTP makes you
write, and RPC lets you skip. With HTTP, a Request has to be authenticated, a Response has to carry
a status, and an unrouted path has to answer 404. With RPC, a method looks like a local call, so the
convention is never written, and each method grew its own. Fixing that within RPC means rebuilding
HTTP's edge by hand:
- a wrapper around every method;
- error reconstruction at every stub;
- a credential parameter on every method;
- a test proving all three hold.

**If the edge has to be built anyway, build it on the carrier that has one.**

What HTTP gives that RPC doesn't, from the docs and the code:
- **One edge per Domain.** `fetch(req)` is the single entry point. Credential verification, input
  validation, error conversion (`toHttpErrorResponse`), the subrequest budget, arming the alarm at the
  tail and the access log all sit in one function. RPC has as many entry points as public methods:
  379 here.
- **Contracts that are explicit at runtime.** During a deploy, a caller and a DO can run different
  code. An HTTP route validates its input at the edge, so a skewed caller gets a 400 that says the
  contract changed. RPC's structured clone accepts whatever shape arrives, and TypeScript's types
  don't exist at runtime, so the failure happens deep inside the method, or the call silently
  misbehaves.
- **One way to route, observe and test.**
  - Every call is a method and a path with a status, so one log format and one trace attribute
    cover the Worker and every Domain.
  - The tests drive a DO with `stub.fetch(new Request(...))`, exactly as they drive the Worker with
    `SELF.fetch`. That's also how the acceptance battery drives githost from outside.
- **The caller's raw credential, in a standard place** (`Authorization`), where the edge verifies it.
- **Streaming:** a tie. Request and Response bodies stream natively. RPC also passes ReadableStreams,
  and githost uses that for the ref advertisement. Neither carrier wins here.

What RPC gives, and whether it wins:
- **Compile-checked signatures without boilerplate.** The owner's typed clients (`*-client.ts`, one
  typed function per route) give the caller the same check. The edge also validates at runtime,
  which RPC can't. RPC saves writing the client, and that is the whole of its win.
- **Capability objects (RpcTarget).** A target returned after one check serves many calls with no
  re-check (plat-record's Page reads). Over HTTP, one route returns the composed page in a single
  call, with the same subrequest count. The re-check costs one HMAC per call (see below). A small
  win, not a decisive one.
- **Structured clone** of Maps, Dates and Uint8Arrays, and promise pipelining. Packs are bytes,
  which an HTTP body already carries. githost doesn't rely on pipelining. Not decisive.
- **Raw speed** (no Request or Response objects, no JSON). It hasn't been measured. It would need a
  measured hot path to count.

**Judgment: DOs speak HTTP, through typed clients: the backend skills' pattern.**
- I keep RPC nowhere by default.
- If a measured hot path shows the HTTP envelope costs something real, that path may use RPC, with
  the numbers recorded.
- The same holds between the web Worker and the gateway. The web calls page routes over its service
  binding's `fetch`, so the UI uses the same interface, edge and errors as every other client.

**This reverses my own departure.** do-structure.md listed "RPC, not HTTP" as a departure from the
owner's skills, justified by compile-time types. I weighed types and nothing else. The owner's reason
for avoiding RPC, which lead passed on early ("exceptions lose details"), was already the first of
these costs, and I discounted it. I've corrected do-structure.md.

## How authority reaches a Domain

**Every Domain's edge turns the request's credential into an `Access`, and every op takes that
Access.** Ops never take an Actor or a login that the caller asserts.

```ts
type Access =
  | { kind: "principal"; id: number; login: string; type: "User" | "Bot"; chain: ChainLink[];
      grant: Grant | null; scopes: Scope[] | null; session: string | null }
  | { kind: "job"; claims: JobClaims }                  // already verified with no call (ci/)
  | { kind: "service"; from: string; for: ServicePurpose }   // another Domain, sealed
  | { kind: "system"; by: SystemPurpose }               // this Domain's own alarm or queue; never crosses
  | { kind: "anonymous" };
```

**Where the credential is verified:**
- **The Account Domain** owns token hashes, so it verifies a raw token itself (`Authorization:
  Bearer`). This is the backend skills' pattern exactly.
- **Other Domains** would need a call to Account per request to verify a raw token, and more than
  one when a request touches several Domains. So the Account Domain answers a verification with a
  **sealed credential**:
  - an HMAC over the Access claims, a request id, and an expiry of 60 s at most;
  - its key derived by label from the internal secret, rotated with it, as `engine-auth.ts` and the
    job tokens already do.

  The gateway forwards the seal (`Authorization: Sealed …`), and each Domain's edge checks it
  locally: no subrequest, and microseconds per call. A request with neither a token nor a seal is
  anonymous. A malformed or expired one is refused. The gateway verifies once per request, as now,
  so the subrequest count is unchanged.

**What the seal does and doesn't buy.** All of githost runs as one Worker with one environment, so a
seal can't stop hostile code in the gateway: that code holds the key too. What it stops is the
failure we actually have:
- a route that forgets to authenticate, which now gets refused rather than trusted;
- a route that passes the wrong person, since it can only forward a seal it was given;
- a default that grants system authority.

If DOs ever move to a Worker of their own, the gateway can be denied the key. Then only the Account
Domain mints seals, and the seal becomes a real boundary with no other change.

**What the Domain decides.** It computes the role from its own tables, inside the op that acts, in
the same call. The separate `access()` preflight survives only to shape responses (for instance,
what a page shows); the act never depends on it.
- A Domain addressed by its subject (Inbox, the account's own settings) checks
  `access.id === self` or site admin.
- Service calls name their purpose, and the op accepts only that purpose. For example,
  `setRepoStorage` accepts `service` from a Repo of this owner, for `storage`.
- `system` exists only inside the Domain: its alarm and its own actor messages. It is never a
  parameter's default, and never crosses a boundary.

**A missing identity is refused.** The `SYSTEM` defaults go. A caller that means system authority
passes an explicit `system` Access, and only inside its own Domain.

## One error model

**The owner's pattern, as platform-lead described it:**
- one `HttpError(status, type, message)`, thrown in ops;
- `toHttpErrorResponse` at each Domain's edge;
- `fromHttpErrorResponse` in each typed client;
- an unknown error becomes a 500 with a logged id, and its detail never leaves the Domain.

Over HTTP this is the response itself, so nothing depends on how a runtime serializes errors.

**Where platform-lead's line between data and failure needs adjusting:**
- **Batch operations' per-item outcomes are data.** `proposeMany`, `setMembers` and the push loop's
  per-ref results are examples: a partial success can't be one throw.
- **A conflict the same Domain retries is data,** such as a ref CAS lost inside the push loop. It
  never crosses an edge.
- **Actor-queue handlers use the same HttpError.** Its status decides what happens to the message:
  a 4xx goes to the `rejected` table as poison, and a 5xx is retried. One model covers requests and
  queued work.
- **The platform's own failures are thrown by `stub.fetch` itself**, not returned as a response: a
  DO overloaded, reset, or past its budget. The typed client maps them to a 503 with
  `type: "unavailable"` and a retry hint.
- **Engine and runner containers** already speak HTTP. Their edge and clients use the same
  `HttpError` (today it is `EngineError`, `RunnerUnavailable` and `ApiError`).
- **At the outside edge, only `status`, `type` and a public message leave.** GitHub's error JSON is
  built from those.

Everything else that means failure becomes a throw: `boolean`, `void`, `null`, string unions and the
three `Result` types. For example, `deleteRepo`'s `"busy"` becomes a 409, `"missing"` a 404, and
`removeMember`'s `false` a 404. A `null` that means "there isn't one" on a read stays data: the route
turns it into a 404.

## Order, and what can't wait for the factoring

1. **Now (hours):** remove the 18 `SYSTEM` defaults. A call site that omits the caller fails to
   compile; any that do are bugs to look at, not to patch with a default.
2. **Now (about two days, plat-d1 reviewing the token side):**
   - build the shared verifier and `Access`: the seal, and Account's minting of it at `verify`;
   - make it a required first argument on the methods that mint credentials, move data out, or
     destroy, each checked inside the DO. Over RPC for now; when the class moves to HTTP, the
     verifier moves to the edge unchanged.

   | Class | Methods |
   |---|---|
   | Account (mint) | `createToken`, `createPersonalToken`, `sessionToken`, `openSession`, `connectorCode`, `connectorToken`, `setGrant`, `reparent` |
   | Repo (move data out) | `exportStart`/`exportRows`, `createHook`/`updateHook` (a hook is an exfiltration target) |
   | Repo (destroy or rewrite) | `restoreStart`/`restoreCommit`, `pitr`, `deleteRepo`, `deleteAsset`, `setOwnerId` |
   | RunnerQueue | `take` (hands out a job and its token) |

3. **With the factoring, class by class:** each Domain gets its HTTP edge and typed client, and its
   ops take `Access` and throw `HttpError`.
   - Smallest first, Repo last: RunnerQueue (11), Inbox (36), Tenant (17), Account (118), Repo (195).
   - `ci(op, args)` and `collab(a, op)` become routes.
   - The web's page reads become routes.
   - A ratchet test fails if a migrated class exposes any public method besides `fetch` and
     `alarm`. It runs alongside the table-ownership test, with an allowlist that only shrinks.
4. **plat-d1's crossing test** still matters until the last class moves, because the RPC that remains
   relies on name and status crossing.

## Decided, and pressure-tested (2026-12-14)

platform-lead decided the carrier: HTTP routes and typed clients for DOs and service bindings
(projects/platform/notebooks/carrier.md on project/platform). I pressure-tested the decision on
three points:
- **The seal key.** It is derived by label from INTERNAL_SECRET, as in `engine-auth.ts`, not the
  secret itself. It rotates with the secret, and a leaked seal key can't open /internal.
- **A missing credential and an anonymous one are different things.** Between Domains, a call with
  no credential is a bug and gets a 401. From outside, `anonymous` is an explicit Access that public
  reads accept. Neither "nothing" nor a default stands in for it.
- **The push-hook sandbox is the one sanctioned RPC exception.** It is a Dynamic Worker
  (`pushhooks/push.ts:275`) with `env: {}` and `globalOutbound: null`. It takes plain data and
  returns verdicts, and never throws across the boundary. No capability goes in today. If hooks
  ever need a live, scoped capability (reading a blob mid-hook, say), an RpcTarget in the sandbox's
  env grants that one object without minting a credential. RPC belongs where the far side is
  untrusted code holding capabilities, not between our own Domains.

## Corrected against the skills (architect, 2026-12-14)

I've now read backend-types, backend-client and backend-domain in full against this design. Three
departures above had no reason that beats the skill, and I withdraw them:

1. **A custom `Access` union in place of the skill's two access shapes.** The skill has two:
   - `DomainAccess { <Name>Domain: DurableObjectNamespace; token: string | undefined }`, for
     callers outside the Domain;
   - `ContextAccess { context; claims: Claims | undefined }`, for ops.

   My union becomes the **`Claims`** type only. It covers principal, job and service, and each
   Domain's edge produces it from the token.
2. **An explicit `anonymous` kind, kept apart from "missing".** In the skill, `claims: undefined` *is*
   anonymous, and that is safe: a forgotten token can only lose authority, never gain it. The danger
   was a missing caller becoming SYSTEM, and the skill's shape has no way to express that. Withdrawn.
3. **A `system` kind.** In the skill, the actor's receiver runs ops with `{ context }`, and
   authority was checked when the message was enqueued. Withdrawn: no system kind and no SYSTEM
   anywhere.

**The one departure that stays is the sealed claims,** which lead accepted with its reason: one
verification per request, not one per Domain touched. It doesn't change the skill's shapes:
- `DomainAccess.token` carries either the outside caller's raw token (sent to the Account Domain) or
  the seal (sent to every other Domain).
- `formatAuthorization` stays as it is.
- Each Domain's edge tells the two apart by prefix.

**Clients follow backend-client exactly:**
- `DomainAccess` comes first.
- The stub is addressed from the params' Ref (`getByName(prefix + id)`), never passed in.
- `fromHttpErrorResponse` on any non-2xx.
- The types live in `<aspect>.ts`.

**Contracts are written as Ref, Def and Val:** insert takes `Def & Partial<Val>`, update takes
`Ref & Partial<Val>`, select takes `Ref`.

**plat-d1's four conditions on the seal, all accepted (2026-12-14):**
1. **On behalf of.** A queued message that acts on someone's behalf stores the principal's id as
   data. When its receiver acts into another Domain, the service claims carry "on behalf of <id>",
   and the target re-checks its own policy against it. So a principal revoked between enqueue and
   run is refused there. A receiver acting only on its own Domain's state relies on the check made
   at enqueue.
2. **`aud`.** A seal names its target Domain and id, and the edge checks it: a seal minted for repo A
   is refused by repo B.
3. **Seals never come from outside.**
   - The gateway refuses any incoming `Authorization` that carries the seal prefix, so a leaked seal
     can't be replayed from outside for its minute.
   - A non-Account edge refuses a raw token (401) rather than reading it as anonymous.
4. **Service claims name the calling Domain, the purpose, and the principal when there is one.** They
   are minted only in each Domain's own sender code, held there by a lint import boundary and a test.
   Any code holding the key could mint one, so the boundary is the only control.
