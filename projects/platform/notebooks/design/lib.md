# The shared library and Ed25519 claims (plat-record, 2026-12-14)

**Status:** proposed, aligned with system-design.md (580f7d11), which wins where they differ. Architect reviews the API before it lands. This piece comes first on the path to the
Worker split: every port codes against it (platform-lead, 2026-12-14). It starts from the HMAC seal on
proposal/plat-record/edge-auth, which lands first if its gate is green.

## The package

`packages/lib`, named `@githost/lib`, is a workspace package, not a Worker. `pnpm-workspace.yaml` gains
`packages/*`.
- **No `wrangler.jsonc` and no Env.** Every function takes narrow parameters: a `SqlStorage`, a key set,
  a clock (architect's point). It imports Cloudflare types explicitly from `@cloudflare/workers-types`.
- **Nothing in it mints.** It has no private key and no function that takes one and returns a credential.
- **Subpath exports, one per module,** so a Worker imports only what it uses and the lint boundaries
  can name modules:

| Export | From today's gateway | Contents |
|---|---|---|
| `@githost/lib/http-error` | util/http-error.ts | `HttpError`, `toHttpErrorResponse`, `fromHttpErrorResponse` |
| `@githost/lib/routing` | util/routing.ts | `Routing<E>` (generic over the Worker's Env, which it never reads), `nextPathSegment`, `isPathEnd` |
| `@githost/lib/domain-fetch` | util/domain-fetch.ts, crossed.ts | `DomainStub`, `fetchDomain`, `formatAuthorization`, `isNamed` |
| `@githost/lib/migrate` | migrate.ts | `Migration`, `applyAspectMigrations` and its helpers |
| `@githost/lib/queue` | queue/ | the actor queue's types, SQL and ops. `budgetLeft` and `retryAfter` become parameters until item 2 removes the production counter |
| `@githost/lib/claims` | auth/claims.ts and pure parts of claims-auth.ts, jobtoken.ts and paths.ts | the Claims union, limits, `MAX_SEAL_BYTES`, the wire format, `openClaims`, `getAuthClaims`, `refuseOutsideSeal`, `IssuerKeys` |
| `@githost/lib/bytes` | auth/b64url.ts, util/utf8.ts | `b64url`, `unb64url`, `utf8Length` |

Each module moves with its tests, and the gateway's imports are rewritten in the same commit. No shim stays
behind, so there's one place to change.

## Claims v2: Ed25519, with named issuers

**Wire format.**
```
Authorization: Bearer v2.<b64url(JSON payload)>.<b64url(Ed25519 signature over "v2." + b64url(payload))>
payload = { v: 2, iss, kid, sub: Claims, aud: string[], exp, rid }
```
- **`v`, in the prefix and the payload.** An unknown version is refused with 401 `claims-version`, distinct
  from 401 `claims-invalid`, never guessed. v1 (HMAC) is removed when v2 lands. Nothing is deployed, so no
  v1 seal is in flight.
- **`iss`** names the issuer: one of `auth`, `repo`, `api`, `mcp`, `web`, `git` or `engine` (system-design.md's
  Workers that hold a key; the router holds none). An issuer is a Worker,
  because each Worker holds one key. A Domain is named in a service claim's `purpose`, never as an
  issuer. Until a Worker exists, its code signs as the Worker it will move to (below).
- **`kid`** picks the key within the issuer, so keys rotate per Worker. A verifier accepts any key listed
  for the issuer, and a signer signs with its one current key. Rotation: list the new public key with
  every verifier, then switch the signer, then drop the old public key after 60 s. plat-d1 owns rotation
  and writes the runbook.
- **Which issuer may state which claim.** This rule is in the verifier, not left to endpoints:
  - `principal` and `runner` claims are valid only with `iss: "auth"`;
  - `job` claims are valid only with `iss: "repo"`: a job token is a repository's credential, minted at
    dispatch with no call to auth (system-design.md). A job lives longer than a request, so the lifetime cap is
    per kind: 60 s for seals, the job's own timeout for a job token (plat-d1 sets it with the move to repo's key);
  - `service` claims are valid from any issuer, and `sub.kind === "service"` carries `{ purpose, for }`.
    The issuer replaces the HMAC version's `from`.
- **What makes this a boundary.** A verifier checks the signature against `issuers[iss]`, so a Worker that
  holds repo's private key can sign only as `repo`. "A Worker mints only as itself" is therefore enforced
  by the key, not by lint. Lint keeps its other job: inside a Worker, only sender modules call the minting
  function.

**Keys and config.**
- **Each signing Worker has a secret, `CLAIMS_SIGNING_KEY`:** a private JWK
  `{ kty: "OKP", crv: "Ed25519", d, x, kid }`. Cloudflare's Web Crypto imports Ed25519 private keys as
  JWK or PKCS8, not raw (developers.cloudflare.com/workers/runtime-apis/web-crypto, read 2026-12-14).
- **Every Worker has a plain var, `CLAIMS_ISSUERS`:** JSON `{ "<issuer>": [{ kid, x }, …] }` with public
  keys only. It's a var rather than a secret because nothing in it is secret, and it's the whole of what
  a verifier needs.
- **Locally,** `scripts/serve.ts` generates a fresh key pair per issuer at each start, as it does
  INTERNAL_SECRET today. `scripts/selfhost.ts` generates them once per instance. Vitest uses fixed test
  keys from one fixture module.
- **No derivation from INTERNAL_SECRET.** The point of the change is that only auth holds auth's key.
- **Until the split,** the one gateway holds auth's and repo's private keys: principal and runner claims are
  auth's, job claims repo's, and nothing mints service claims yet. Each port adds its Worker's key when it starts minting.

**The API (`@githost/lib/claims`).**
```ts
type IssuerName = "auth" | "repo" | "api" | "mcp" | "web" | "git" | "engine";
type IssuerKeys = ReadonlyMap<IssuerName, ReadonlyMap<string /* kid */, CryptoKey>>;
function importIssuerKeys(json: string): Promise<IssuerKeys>;           // cached per json string
function sealSigningInput(payload: SealPayload): { encoded: string; bytes: Uint8Array };  // format only
function formatSeal(encoded: string, signature: Uint8Array): string;    // format only
function openClaims(token: string, opts: { keys: IssuerKeys; self: string; now: number }): Promise<OpenedClaims>;
function getAuthClaims(request: Request, opts: { keys: IssuerKeys; self: string; now?: number }): Promise<OpenedClaims | undefined>;
function refuseOutsideSeal(request: Request): void;
type OpenedClaims = { iss: IssuerName; claims: Claims };                 // iss kept so endpoints can check it
function requireService(opened: OpenedClaims, accept: { iss: readonly IssuerName[]; purpose: string }): Service;
```
- **`getAuthClaims` keeps the HMAC version's rules:** no Authorization means `undefined` (anonymous), a raw
  githost token is 401, and a seal that fails any check is 401.
- **Endpoints name what they accept.** A route that takes service claims calls `requireService` with the
  issuers and purpose it accepts, and also checks `for` against its own policy, as plat-d1's on-behalf-of
  condition has it.
- **Minting lives in each Worker's sender code,** about 20 lines: build the payload, `sealSigningInput`,
  `crypto.subtle.sign("Ed25519", key, bytes)`, `formatSeal`. Until the auth Worker exists, auth's minting is
  `apps/gateway/src/auth/claims-mint.ts`, and `.oxlintrc.json` limits who imports it (src/account,
  src/credential, src/runner).

**Fixtures and contract tests.**
- `packages/lib/test/fixtures/claims/` holds one request fixture per claim kind (principal by session, by
  full token, by fine-grained token; job; runner; service with and without `for`; anonymous) and one per
  refusal (`claims-version`, `claims-invalid`, `claims-expired`, `claims-audience`, a raw token, a wrong
  issuer for the kind).
- A test opens each fixture with the fixture keys and checks the outcome. These are the start of the
  per-client contract tests in carrier.md's "How a route changes shape". Later releases replay them.

**Size.** An Ed25519 signature is 64 bytes, against HMAC's 32, and the payload gains `iss` and `kid`, so
`MAX_SEAL_BYTES` grows by under 100 bytes. It stays computed from the caps and under the 128 KB header limit.

**Cost.** Verifying an Ed25519 signature costs more CPU than an HMAC, though both are well under a
millisecond. A request verifies once per Domain edge it crosses. That needs measuring, with the result
recorded here.

## Questions for architect

1. **The queue module.** It depends on `budgetLeft` (item 2's production counter). Should it move now with
   that dependency passed in, or wait for item 2?
2. **`Routing<E>`.** Generic over Env, or does each Worker declare its own `Routing`? The skill's shape has
   `env` in Routing.
3. **`sealSigningInput` and `formatSeal`.** Do these count as "minting" to you? They take no key. Without
   them, every Worker copies the wire format.

## Agreed since the proposal, to fold in after the first cut

- **`siteAdmin` leaves the principal claims** (architect, system-design.md's claims section). Site admin is
  authority, not identity, so it's never sealed. Admin routes ask auth (`signin.admins`) on each call.
- **`@githost/lib/ratelimit`** gets `Meter`, `Bucket` and `RateState`. These wire types are shared by auth,
  repo and the fronts (plat-retire, plat-d1).
- **`runtime.d.ts`, the runtime's globals,** moves to lib as one copy, with its reason in its header. No
  module exports fetch, Response, crypto, timers or streams, and the DOM lib's types are wrong for Workers.
  Every other Cloudflare type is still imported explicitly. This is recorded as a departure. plat-d1 reads
  "no ambient types" as covering globals too; lead decides if that stands.
- **Key names follow secrets.md** (platform-lead and plat-d1, 2026-12-14). These replace
  CLAIMS_SIGNING_KEY and CLAIMS_ISSUERS above:
  - `PRINCIPAL_KEYS` is auth's ring `[{kid, privateJwk}]`, where the first entry signs. It signs principal
    and runner claims. Every verifier gets `PRINCIPAL_PUBLIC_KEYS`, as `{kid: publicJwk}`.
  - `SERVICE_KEYS` is each Worker's own ring, in the same shape. It signs service claims, and in repo's
    case job claims too. Verifiers get `SERVICE_PUBLIC_KEYS`, as `{issuer: {kid: publicJwk}}`.
  - The verifier's table therefore names a ring as well as an issuer:
    - principal and runner claims: the principal ring, with `iss` auth;
    - job claims: the service ring of repo;
    - service claims: the service ring of `iss`.

    A seal can't pass for a service claim, and a service claim can't pass for a seal, because they come
    from different keys. Every claim names its purpose, and the verifier checks the one it expects.
- **The base** is githost project/platform, which has the cf move (13755557).
- **A `packs` claim kind**, agreed with plat-pack for the engine's pack grants:
  `{ kind: "packs", purpose: "fetch"|"push"|"code"|"job", for, repo, write: string|null, digest }`.
  - It is valid only from repo's service ring, with `aud` ["engine"].
  - The verifier caps its lifetime at 6 h plus skew. The engine requires a non-job purpose to expire within
    10 minutes.
  - The read, keep and forget lists stay in the body, and only their SHA-256 `digest` goes in the claim.
- **Claims on a call, as in system-design.md's "Claims on a call" (lead and architect).** That section wins
  where this page differs:
  - **The service claim nests the principal.** `sub = { kind: "service", purpose }` plus exactly one of
    `on`, `anonymous` or `for`:
    - `on` is the principal seal, verbatim. The verifier opens it as well, against auth's principal
      ring, and returns both.
    - `anonymous: true` stands for a signed-out caller.
    - `for` is a principal id, for background work.

    One header, `Authorization: Bearer v2.<service claim>`, carries all of it, and `getAuthClaims` reads
    that header.
  - **`aud` names Workers, never objects,** in seals and service claims alike, so `self` is the Worker's
    role name. This replaces the OBJECT_NAME check.
  - **Issuers.** The table gains `pack-job report: engine only`, beside `packs: repo only`.
  - **Routes declare `accept: { iss: [...], purpose }`** in each Worker's exported route table. lib exports
    the type, and the root check reads it.
  - **Fronts cache seals** per isolate, keyed by the credential's sha256, until 10 s before `exp`. Callers
    cache their service claims per (callee, purpose, seal). lib provides the cache, bounded in size.
  - **Ed25519 sign and verify cost per edge** is measured and recorded here.
