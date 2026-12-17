# The shared library and Ed25519 claims (plat-record, 2026-12-14)

**Status:** lib-3 (rebased) + job in on, on proposal/plat-record/lib-3b (1d43f9c7): lib-3 rebased onto
project/platform, auth's one consumer fix, and a job's claims in a service claim's `on` with
`requireJobFor` (see "The third cut, rebased" below). The package, one mechanical fix in auth, and
apps/gateway untouched. It
folds in everything in "Agreed since the proposal" up to the job claim: `grantVersion` (without the
grant, which moved to the Tenant), `checkGrantVersion` and the seal cache's `forget`, the structural
client types, the `cloudflare:workers` declaration, the versions helper, and the job in `on`. Not yet
landed: it needs architect's API review and the gate. The sections before "The third cut" are the
proposal, the first cut on gateway main (proposal/plat-record/lib) and the second pass, kept for their
reasons; where they differ, the latest cut and system-design.md win. This piece comes first on the path
to the Worker split: every port codes against it (platform-lead, 2026-12-14).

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

## Questions for architect (answered, 2026-12-14)

1. **The queue module.** It depends on `budgetLeft` (item 2's production counter). Should it move now with
   that dependency passed in, or wait for item 2? *Move it now; `budgetLeft` and `retryAfter` become
   parameters.*
2. **`Routing<E>`.** Generic over Env, or does each Worker declare its own `Routing`? The skill's shape has
   `env` in Routing. *Generic; lib never reads env.*
3. **`sealSigningInput` and `formatSeal`.** Do these count as "minting" to you? They take no key. Without
   them, every Worker copies the wire format. *Add `signClaims(payload, key)` as its own subpath,
   `@githost/lib/claims-sign`, so there's one copy of the signing code; lint confines who imports it.*

Architect's other answers: one issuer table (principal and runner from auth, job from repo, service from
any issuer); tokens may travel in JSON bodies, so `MAX_SEAL_BYTES` applies only to the header; the lifetime
cap is per kind, with job claims capped at the CI job token's lifetime.

## The first cut (2026-12-14)

On proposal/plat-record/lib, three commits on the HMAC seal (52b91a65d):
138b5cbc (the package, the moves and claims v2), e1de0af8 (the contract fixtures), ace5a131 (keys in serve
and selfhost).

**The package.** `packages/lib`, `@githost/lib`, private. Its `exports` map each subpath to its TS source,
and its relative imports carry `.ts` so Node runs them. The gateway's tsconfigs gain
`allowImportingTsExtensions`.

| Subpath | Moved from | Notes |
|---|---|---|
| `bytes` | auth/b64url.ts, util/utf8.ts | jobtoken.ts's re-export of b64url is gone; its importers import lib |
| `http-error` | util/http-error.ts | |
| `routing` | util/routing.ts | `Routing<E>` |
| `domain-fetch` | util/domain-fetch.ts, crossed.ts | `isNamed` and `statusOf` |
| `migrate` | migrate.ts | |
| `queue`, `queue-sql`, `queue-ops` | queue/ | three subpaths, not one (below). `DrainParams` gains `budgetLeft` and `retryAfter`. The SQL moved verbatim to packages/lib/migrations/actor |
| `claims` | auth/claims.ts, the pure parts of claims-auth.ts | plus the caps the bound counts, as lib constants the gateway now imports: `MAX_LOGIN`, `MAX_GRANT_REPOS`/`REFS`/`PATHS`, `MAX_PATH`, `MAX_PATTERN`, `MAX_NORMALIZED_PATTERN`, `TOKEN_PERMISSIONS`, `JOB_PERMISSIONS`, `JobPerms`, `capPerms` |
| `claims-sign` | auth/claims-mint.ts's checks | `signClaims`, `importSigningKey` |

lib imports nothing from apps/ (an `.oxlintrc.json` override holds it). Its tests are in packages/lib/test
and run with `node --test` (54 tests; tests/build/claims-keys.test.ts is 1 more). The gateway suite: 983 passed, 1 skipped. Root `pnpm -r` scripts reach the package.

**Claims v2.** As above, with these specifics:
- Every `v<digits>.` token is a seal: a v1 or v3 one is `claims-version`, and so is a payload `v` other
  than 2. A token that isn't a seal, given to `openClaims`, is `claims-invalid`; at `getAuthClaims` it's
  `raw-token`, as before.
- An `exp` further ahead than the kind's lifetime plus skew is `claims-invalid`. That's an exp no signer
  sets, so it gets no type of its own.
- An unknown issuer or kid, or a kind the issuer may not state, is `claims-issuer`. The table is
  `KIND_ISSUERS`, and `signClaims` refuses the same pairs. A payload that names another Worker's issuer
  and kid fails the signature (`claims-invalid`): the key decides.
- `MAX_JOB_CLAIMS_MS` is 24 h: the gateway's `MAX_JOB_TOKEN_MS`, which ci/store.ts mints every job's token
  for. jobtoken.ts now takes its cap from lib.
- Service claims are `{kind, purpose, for}`. The issuer replaces `from`. `requireService` refuses with
  403 `service-refused`.
- `kid` is `[A-Za-z0-9._-]{1,64}`, so the bound counts it a byte a character.
- `MAX_SEAL_BYTES` is 88,589, up from 88,445. A typical principal seal is 361 bytes, up from 278.

**The gateway.**
- auth/claims-mint.ts is `mintClaims(env, {sub: Principal | Runner, aud, rid})`. It signs with
  `CLAIMS_SIGNING_KEY_AUTH` and keeps the `OBJECT_NAME` check on `aud`.
- auth/service-claims.ts is `mintServiceClaims(signingKey, params)`, given the calling Worker's own secret.
  It has no caller yet.
- auth/claims-auth.ts keeps `issuerKeys(env)` (from `CLAIMS_ISSUERS`, failing closed with 500) and
  `refuseOutsideSeal`. That function reads the gateway's credential places, so it stays.
- claims-keys.ts and the HMAC derivation are deleted.
- `.oxlintrc.json` lets only auth/claims-mint.ts and auth/service-claims.ts import `claims-sign`;
  test/claims.test.ts checks the same.
- Job tokens (`ghs_`, JOB_TOKEN_KEYS) are not converted. The verifier and its table are ready for job
  claims from repo; plat-d1 moves job tokens to repo's key.

**Config.**
- **Secrets:** `CLAIMS_SIGNING_KEY_AUTH` and `CLAIMS_SIGNING_KEY_REPO`, each `{iss, jwk}`. They're two
  until the split; then each Worker holds one, as `CLAIMS_SIGNING_KEY`.
- **Var:** `CLAIMS_ISSUERS`, `{"<iss>": [{kid, x}]}`.
- **scripts/claims-keys.ts** makes them with node:crypto. tests/build/claims-keys.test.ts opens a seal
  signed with each key it makes.
- **scripts/serve.ts** makes new keys at each start and passes them as `--var`.
- **scripts/selfhost.ts** makes them once per instance.
- **apps/gateway/vitest.config.ts** takes the committed test-only keys from
  packages/lib/test/fixtures/keys.ts.

**Contract fixtures.**
- packages/lib/test/fixtures/claims/ holds 18 fixtures: 9 kinds and 9 refusals, with `claims-version`
  covered twice and `claims-issuer` three times.
- generate.ts writes them. Ed25519 is deterministic, so a rerun writes the same bytes.
- claims-fixtures.test.ts replays them.

**Departures, with reasons.**
- **The queue is three subpaths, `queue`, `queue-sql` and `queue-ops`, not one.** backend-actor and
  backend-sql keep types, SQL and ops in their own files under namespace imports (`Queue.`, `QueueSql.`,
  `QueueOps.`), and one subpath per module keeps that.
- **The queue's and migrate's tests stay in the gateway** (actor-queue.test.ts, migrate.test.ts). They
  need a Durable Object's SQL, which only workerd has. Every other moved module's tests moved to lib.
- **lib's tests run with `node --test`, as apps/web's do.** So their tsconfig has Node's types, and Node
  declares `CryptoKey` only as a value. lib therefore names its key type from the function that makes it
  (`Awaited<ReturnType<typeof crypto.subtle.importKey>>`, exported as `Key`), which checks under both.
- **packages/lib/src/runtime.d.ts declares the runtime globals lib uses, for lib's own typecheck only.**
  A Worker compiling lib reads its own. This is the "one copy" question above, still open, and lead
  decides it.
- **`signClaims` checks the payload, not just its format.** It applies the caps, the issuer table, the
  kid and the lifetime, so every Worker's sender refuses what the bound and the verifier assume.
- **selfhost keeps `CLAIMS_ISSUERS` as a secret, not a var.** A Worker's secrets can't be read back, so a
  rerun couldn't rebuild the list from them. The three are made and rotated together, so a rotation drops
  the old key at once, with no overlap. plat-d1's runbook replaces this.

## The second pass (2026-12-14)

On proposal/plat-record/lib-2, from project/platform 2bedcc7c: f331a531 (the first cut's package in the
workspace), bbeff451 (reconciled with repo's copies), d2b3fcf4 (claims second pass), 937cfb42 (ratelimit,
inbound), 9076c97e (runtime.d.ts and its workerd test), d26b3fc6 (vitest-globals.d.ts). apps/gateway is
untouched: ports copy from it, and it goes at the switch.

**What's implemented.** `packages/lib`, `@githost/lib`, in `pnpm-workspace.yaml` (`packages/*`), so the
root's `pnpm -r typecheck` and `test` reach it, and `pnpm lint` and `fmt:check` cover it. Imports carry
`.ts`; `tsconfig.base.json` now sets `allowImportingTsExtensions` for every project (all are noEmit).
`.oxlintrc.json` holds lib below the Workers. Subpaths, each a module:

| Subpath | Contents |
|---|---|
| `bytes` | `b64url`, `unb64url`, `utf8Length` |
| `http-error` | `HttpError`, `toHttpErrorResponse` (in `http-error-response` from lib-3), `fromHttpErrorResponse` |
| `routing` | `Routing<E>`, `nextPathSegment`, `isPathEnd` |
| `route-table` | a Worker's route table: `Route` (`aspect, method, path, accepts, subrequests, summary`), `Accepts` (anonymous, principal, raw, runner, job, packs, or service with `Accept`), `Consumer`, the helpers `anonymous`, `principal`, `raw`, `runner`, `job`, `packs`, `service(iss, purpose)`, `FRONTS`, `maxSubrequests`. auth's and repo's table shapes, unified |
| `domain-fetch` | `DomainStub`, `fetchDomain`, `formatAuthorization`, `isNamed`, `statusOf` |
| `migrate` | `Migration`, `MigrationRef`, `applyAspectMigrations`, `checkMigrations` and the rest |
| `queue`, `queue-sql`, `queue-ops` | the actor queue; `budgetLeft` and `retryAfter` are drain parameters |
| `claims` | the verifier (below) |
| `claims-sign` | `signClaims(key, {sub, aud, exp, rid})`, `importSigningKey(json, {iss, ring})`, `readPrivateRing` |
| `claims-cache` | the seal and service-claim caches |
| `ratelimit` | apps/auth/src/ratelimit/ratelimit.ts as it stands: `Meter`, `Bucket`, `State` and the rest, `bucketOf` |
| `inbound` | apps/auth/src/inbound/inbound.ts: the wake and session-moved messages, `isWakeQueueMessage`, `isSessionMovedMessage`; its fixtures in test/fixtures/inbound.ts |
| `runtime` (types) | the runtime's globals, one copy |
| `runtime-modules` (types, lib-3) | the runtime's built-in modules githost imports (`cloudflare:workers`), one copy; adopted with `"types": ["@githost/lib/runtime", "@githost/lib/runtime-modules"]` |
| `http-error-response` (lib-3, server-only) | `toHttpErrorResponse`, moved from `http-error` |
| `domain-fetch-stream` (lib-3, server-only) | `DomainStreamStub`, `fetchDomainStream` |
| `versions` (lib-3) | the restore window and the versions helper ("Versions" below) |
| `vitest-globals` (types) | the names the vitest plugin's `cloudflare:test` file uses, one copy |

ratelimit and inbound are pure, so each moved whole. auth's copies stay until plat-retire switches auth.

**Claims.**
- **Keys are secrets.md's rings.** `importSigningKey(json, {iss, ring})` reads a `PRINCIPAL_KEYS` or
  `SERVICE_KEYS` secret, `[{kid, privateJwk: {kty: "OKP", crv: "Ed25519", d, x}}]`, and signs with the
  first entry. It refuses (500 `claims-config`) an empty ring, a repeated kid, a non-Ed25519 or public JWK,
  and a principal ring held by anyone but auth. A ring names no issuer: the Worker passes its own role.
  `importIssuerKeys(PRINCIPAL_PUBLIC_KEYS, SERVICE_PUBLIC_KEYS)` reads the two vars, `{kid: publicJwk}` and
  `{issuer: {kid: publicJwk}}`, and refuses a private JWK in a var. CLAIMS_SIGNING_KEY and CLAIMS_ISSUERS
  are gone.
- **One table, `KIND_KEYS`:** principal and runner from auth's principal ring; job and packs from repo's
  service ring; service from its issuer's own service ring. Each row has its lifetime: 60 s for principal,
  runner and service; 24 h for a job (`MAX_JOB_CLAIMS_MS`); 6 h for packs; each with 5 s of skew. The kind
  picks the ring before the key is looked up, so a principal signed with any service key fails at the
  issuer check or the signature, whatever its kid.
- **Service claims nest the principal:** `sub = {kind: "service", purpose}` plus exactly one of `on`,
  `anonymous: true` or `for`. The verifier opens `on` against the principal ring at the same callee and
  time, so the inner seal must be unexpired and its `aud` must name the callee too. It returns
  `{iss, claims: {kind: "service", purpose, acting}}`, where `acting` is `{kind: "on", claims, seal}`,
  `{kind: "anonymous"}` or `{kind: "for", id}`. The seal is kept so a callee can pass it on. `on` may hold
  a runner's seal as well as a principal's: both are the principal ring's.
- **`aud` names Workers:** 1 to 7 roles, each once, typed as `IssuerName`; `self` is the callee's role. A
  pack grant's `aud` is exactly `["engine"]`. `OBJECT_NAME` and `MAX_SEAL_AUD_NAME` are gone.
- **`packs`:** `{kind: "packs", purpose: "fetch"|"push"|"code"|"job", for, repo, write, digest}`, repo
  and write at most 1,024 bytes (R2's key cap), digest the 43-character b64url of a SHA-256.
- **No authority in a principal:** siteAdmin is gone, and every claim has a fixed key set. The parser
  refuses any other key, so `siteAdmin`, `role`, `member`, `admin`, `grants` and the like are refused
  with 401 `claims-invalid`, on the principal, its token and the payload. A test also checks
  `keyof Principal` at compile time. `session` is `null` on the wire when absent.
- **Errors:** 401 `claims-version`, `claims-invalid`, `claims-issuer`, `claims-expired`,
  `claims-audience`, `raw-token`; `requireService(opened, accept)` is 403 `service-refused`, or 401
  `claims-missing` when there are no claims.
- **`Accept = {iss: readonly IssuerName[]; purpose}`** is what a route-table entry declares
  (`service(iss, purpose)`) and what the handler passes to `requireService`.
- **Size:** `MAX_PRINCIPAL_SEAL_BYTES` is 88,333 (a principal at every cap, `aud` all seven roles), and
  `MAX_SEAL_BYTES`, which bounds the header, is 118,856: a service claim on that seal. A test holds it
  under 120 KiB. A typical principal seal is 320 bytes, and a service claim on it 686.
- **Caches** (`claims-cache`): `createCache(max)`, `getCached(cache, key, now)`, `putCached(cache, key,
  {token, exp}, now)`, with `CACHE_MARGIN_MS` 10 s: an entry is handed out only while `now < exp - 10 s`,
  and when full the stale go first, then the least recently used. `sealCacheKey(credential)` is the
  credential's sha256; `serviceCacheKey({callee, purpose, acting})` keys a caller's claim, with an `on`
  seal by its sha256. `sealExpiry(seal)` reads a seal's `exp` unverified, for a front caching auth's answer.
- **Fixtures:** 27 in packages/lib/test/fixtures/claims, regenerated for the new shapes: each kind, each
  way a service claim acts, and the refusals (version twice, invalid signature, expired, audience, an
  object's name in `aud`, principal from auth's service ring, principal from repo, job from auth, packs
  from api, an unlisted key, two of on/anonymous/for, inner seal expired, inner aud mismatch, siteAdmin,
  a raw token).
- **Job claims take repo's shape:** `{kind: "job", repoId, run, job, attempt, perms}`, as repo's interim
  copy has it.

**Reconciled with repo's and auth's copies.** auth has no util copies. apps/repo/src/lib, file by file:
- `http-error.ts`, `migrate.ts`, `queue.ts`, `queue-sql.ts`: lib's is a drop-in (same code; comments
  differ). The actor queue's SQL is byte-identical.
- `routing.ts`: drop-in, with `Routing<Env>` for repo's `Routing`.
- `queue-ops.ts`: drop-in for `drain` and `scheduleNextAlarm`, the same `DrainParams` (`budgetLeft`,
  `retryAfter`); only an internal helper's parameters differ.
- `crossed.ts`: its `isNamed` is lib's `domain-fetch` `isNamed`.
- `domain-fetch.ts`: drop-in, plus `isNamed` and `statusOf`.
- `claims.ts`: not a drop-in. `importIssuerKeys(principal, service)` keeps its signature, but `IssuerKeys`
  is now `{principal, service}`, `self` is a role (not `r<id>`/`t<id>`), service claims carry `acting`
  where repo reads `for`, `requireService` takes `undefined` (401) as repo's does, and principals have
  `session: null` and no `siteAdmin`. repo's `mint.ts` becomes `importSigningKey` + `signClaims`, and its
  test `seal.ts` can use the same.
- What lib took from repo: its migrations practice (one .sql file per entry under
  `migrations/<aspect>/`, append only, expand then contract, bounded), now in migrate.ts's header, and
  repo's job claim shape. Repo's route-types.ts and auth's routes.ts types are lib's `route-table`.

**How a Worker adopts it.**
- `package.json`: `"@githost/lib": "workspace:*"`, then `pnpm install`.
- Imports: `@githost/lib/<subpath>` for each module above.
- tsconfig: `"types": ["@githost/lib/runtime"]` in place of including `../gateway/src/runtime.d.ts`.
  TypeScript resolves the types entry through the exports map under bundler resolution. Each Worker
  still includes `../gateway/src/runtime-modules.d.ts` for `cloudflare:workers` (open, below).
- A workerd test tsconfig: `"types": ["@cloudflare/vitest-plugin/types", "@githost/lib/runtime",
  "@githost/lib/vitest-globals"]` in place of its own copy.
- The vitest pool and wrangler bundle lib's modules as source; the actor queue's .sql needs the Text rule
  for `**/*.sql`, which config/wrangler-config.ts already has (a vitest config adds it to `modulesRules`).
- Config: secrets `SERVICE_KEYS` (and auth `PRINCIPAL_KEYS`), vars `PRINCIPAL_PUBLIC_KEYS` and
  `SERVICE_PUBLIC_KEYS`, as config/resources.ts already declares them. Tests use
  packages/lib/test/fixtures/keys.ts (every role's ring, auth's principal ring after one rotation).
- Per Worker: auth, repo, api, git, mcp, engine, hooks and router change their tsconfig's include and add
  the dependency; repo and auth also switch the imports of their interim copies (their owners do).

**Key generation.** `scripts/claims-keys.ts` exports `claimsKeys(roles = all seven)`, which returns
`{PRINCIPAL_KEYS, SERVICE_KEYS: {role: ring}, PRINCIPAL_PUBLIC_KEYS, SERVICE_PUBLIC_KEYS}`, every ring one
new key at kid `k1`, and `workerClaimsConfig(keys, role)`, which returns the `{secrets, vars}` one Worker
is given (its own SERVICE_KEYS, auth's PRINCIPAL_KEYS too, and both vars). serve calls `claimsKeys()` at
each start and selfhost once per instance; their owners (plat-md, sh-cfdeploy) wire it in.
tests/build/claims-keys.test.ts signs with each ring and opens with the vars.

**Tests.** lib: 86 under `node --test` (27 of them the fixtures) and 2 in workerd (vitest's Workers pool);
tests/build/claims-keys.test.ts: 2.

**Departures, with reasons.**
- **The route table is its own subpath, `route-table`,** beside `claims`'s `Accept`. A table imports no
  crypto, and auth's and repo's tables were already one shape.
- **`requireService` takes `undefined`** and refuses it with 401 `claims-missing`, as repo's copy did: an
  endpoint then needs no branch for a caller with no claims.
- **Every claim's key set is fixed,** not just the principal's: one rule, and an unknown key is refused
  rather than silently dropped. A new field therefore deploys to verifiers before signers, as any change
  of shape does.
- **The runtime's globals are checked in workerd.** lib hosts one cheap vitest Workers-pool suite
  (test/workerd/globals.test.ts) at config/worker-config.ts's compatibility date and flags: every
  declared global exists in workerd, and every global workerd has that workers-types exports is declared
  or listed as left out with its reason (service-worker syntax, nodejs_compat's Node globals, classes
  reached only through an instance).
- **vitest-globals.d.ts is checked with skipLibCheck off** (test/vitest-globals/), the only way a gap in
  it shows. That found two errors in the gateway's copy that skipLibCheck hid: `BodyInit` declared twice,
  and `Service`'s constraint written with `never`. lib's copy fixes both.
- **The queue's stored payload is still cast** (`JSON.parse(row.payload) as M`, queue-sql.ts), as in the
  gateway and repo: it's the object's own SQL, written by `enqueue` from the Domain's union. A guard would
  change the drain's API for every Domain, so it's left for architect.

## The third cut (2026-12-14)

On proposal/plat-record/lib-3, four commits on lib-2 (d26b3fc6): 096199c4 (grantVersion), 59b3d1a2
(structural client types), cadf6ced (runtime-modules), f76139ae (versions). apps/gateway is still
untouched, and no app imports lib yet, so nothing outside packages/lib changed but
tests/build/claims-keys.test.ts (a principal gains `grantVersion: null`).

**grantVersion** (architect, system-design.md's claims section).
- A principal gains `grantVersion: number | null`: required and a non-negative integer exactly when
  `kind === "agent"`, null for users and connectors. The parser refuses any other combination, a missing
  key included (401 `claims-invalid`), and `signClaims` refuses the same (500 `bad-claims`). 0 is valid:
  the Tenant delivers an agent's grant at construction with version 0.
- No grant field: the grant lives in the agent's home Tenant and only its version rides in the seal.
- `checkGrantVersion(claims, current)` throws 401 `grant-stale` when an agent's `grantVersion` is below
  `current`. It reads through a service claim acting `on` a seal, and passes everyone without a grant
  (people, connectors, runners, jobs, packs, anonymous and `for` work). A seal newer than `current`
  passes: the Tenant lags auth only while a widening is on its way. A `current` that isn't a
  non-negative integer is a 500.
- `forget(cache, credential)` in `claims-cache` drops the credential's cached seal (by
  `sealCacheKey`), so a front that gets `grant-stale` verifies afresh and retries once.
- **Size:** the bound counts `"grantVersion":` and a safe integer's digits, and the at-caps test now
  signs an agent (the longest login, and the only kind with a version). `MAX_PRINCIPAL_SEAL_BYTES` is
  88,376 and `MAX_SEAL_BYTES` 118,913, still under the test's 120 KiB.
- **Fixtures:** 31, regenerated for the new key. New: `agent-grant-current` (lead's case: an unrestricted
  agent whose token was revoked gets a fresh seal at version 1, accepted at the Tenant's 1),
  `refused-grant-stale` (that agent's old seal at 0 against 1), `refused-agent-without-grant-version` and
  `refused-user-grant-version`. A fixture may name `grantCurrent`, the Tenant's version, and the
  replay then calls `checkGrantVersion` with it.

**Structural client types** (platform-lead's decision, above).
- `domain-fetch`: `DomainRequestInit` (`method`, `headers`, `body`, each `| undefined`, string bodies
  only), `DomainResponse {ok, status, headers.get, json<T>(), text()}`, `DomainStub.fetch(input, init?)`,
  and `fetchDomain` typed with them. The 503 mapping is exported as `arrivalFailure(method, input,
  error)` so the stream variant maps failures alike.
- `http-error-response` (new, server-only): `toHttpErrorResponse`, the only function that constructs a
  Response.
- `domain-fetch-stream` (new, server-only): `DomainStreamStub` and `fetchDomainStream`, typed with
  Workers' own `RequestInit` and `Response` imported from @cloudflare/workers-types, for streamed and
  binary bodies, with the same 503 mapping.
- test/dom/ typechecks bytes, http-error, domain-fetch, claims, ratelimit, inbound and route-table under
  `lib: ["ES2024", "DOM"]` with no types, beside a file that uses them as a page would (a DOM Response
  is a DomainResponse; a stub over the page's fetch is a DomainStub). test/client-types.test.ts runs
  that tsc and walks the same modules' import graph: none reaches `http-error-response` or
  `domain-fetch-stream`, or imports anything but lib's own modules. claims compiles under the DOM lib
  unchanged.

**runtime-modules** (types): `@githost/lib/runtime-modules` declares `cloudflare:workers` from
workers-types' `CloudflareWorkersModule`, as the gateway's copy does; the gateway declares no other
`cloudflare:*` module, so neither does lib (one is added when code first imports it). lib's workerd
tests now have their own tsconfig, a Worker's, and a test that the module gives `DurableObject`,
`WorkerEntrypoint` and `env`.

**Versions**, as specified in "Versions" below, now built: `@githost/lib/versions` exports
`RESTORE_WINDOW_DAYS`, `RESTORE_WINDOW_MS`, `VERSIONS_TABLE` (the name pattern), `MAX_VERSIONS_LIMIT`
(100), `MAX_SWEEP_PAGE` (1,000), `recordVersion`, `listVersions`, `readVersion` and `sweepVersions`.
- `recordVersion` is one `INSERT … SELECT COALESCE(MAX(version), 0) + 1 … RETURNING version, bytes`,
  with `bytes` the UTF-8 length of `prior`.
- `listVersions(sql, table, thingId, {before?, limit})` is newest first; the next page passes the last
  version listed as `before`.
- `sweepVersions` deletes by primary key (`(thing_id, version) IN (SELECT … ORDER BY kept_until LIMIT
  ?)`, since the table is WITHOUT ROWID), returns the rows' `bytes`, then sets `more` from one indexed
  probe, so `more` is exact rather than "a full page".
- An actor is `undefined` in TypeScript and NULL on disk.
- packages/lib/sql/versions-example.sql is the convention's CREATE TABLE for an aspect named
  `example`; the workerd tests apply it in a real SQLite-backed Durable Object (test/workerd/worker.ts).

**How a Worker adopts the third cut** (adds to "How a Worker adopts it" above).
- tsconfig: `"types": ["@githost/lib/runtime", "@githost/lib/runtime-modules"]`, dropping both includes
  of apps/gateway's runtime.d.ts and runtime-modules.d.ts. A workerd test tsconfig adds
  `@cloudflare/vitest-plugin/types` and `@githost/lib/vitest-globals`.
- A Domain's fetch handler imports `toHttpErrorResponse` from `@githost/lib/http-error-response`.
  Clients keep `fromHttpErrorResponse` from `@githost/lib/http-error`.
- A client whose body is a stream or bytes uses `@githost/lib/domain-fetch-stream`; every other
  client keeps `domain-fetch`, whose stub now takes only string bodies.
- auth's principal seals carry `grantVersion` (the agent's, from its Account; null otherwise). Every
  Domain in repo that acts for an agent calls `checkGrantVersion` with the home Tenant's version. Fronts
  `forget` and retry once on `grant-stale`.
- An aspect that keeps versions copies sql/versions-example.sql into its migrations under its own name.

**Tests.** lib: 100 under `node --test` (31 of them the fixtures) and 10 in workerd;
tests/build/claims-keys.test.ts: 2.

**Departures, with reasons.**
- **`fromHttpErrorResponse` takes anything with `status` and `json(): Promise<unknown>`,** a supertype of
  DomainResponse, so every DomainResponse passes, and Node's Response too: Node's types give `json()` as
  `Promise<unknown>`, not DomainResponse's generic, so a Node Response isn't a DomainResponse. Without
  this, lib's own Node tests could only reach it through a cast.
- **A body that isn't an HttpError's is now "Status N",** not the status text: DomainResponse has no
  `statusText` (HTTP/2 carries none anyway).
- **`forget` takes the cache:** `forget(cache, credential)`, as every other cache function takes it, and
  is async because the key is the credential's sha256.
- **The versions sweep page is capped at 1,000,** `limit` at 100; both throw RangeError outside 1 to the
  cap, and a bad table name throws Error before any SQL runs. These are a caller's bugs, not a
  request's, so they aren't HttpErrors; a route clamps a requested limit before passing it.
- **lib's workerd test tsconfig includes lib's .d.ts files** rather than naming them as types entries:
  TypeScript doesn't resolve a package's own name there. A Worker names the entries.
- **Fixtures were regenerated,** not only added: every principal gained a key. Nothing is released, so no
  replay depends on the old bytes.

## The third cut, rebased, and the job in `on` (2026-12-14)

On proposal/plat-record/lib-3b (1d43f9c7), lib-3's four commits rebased onto project/platform (which had
merged lib-2 and moved on), then two more.

**The rebase.** One conflict: project/platform deleted scripts/claims-keys.ts and its test
(config/keys.ts is the one key generator now), and lib-3 had edited the test. It stays deleted, and lib-3's
edit with it. Every app on project/platform that imports lib typechecks; one needed a fix:
- **auth's clients** (apps/auth/src/client.ts) sent a transcript part's bytes through `fetchDomain` and
  returned Workers' Response. lib-3's `fetchDomain` takes string bodies and returns the structural
  DomainResponse, so auth's shared call now goes through `fetchDomainStream` (`DomainStreamStub`), as
  "How a Worker adopts the third cut" says for a client with a bytes body. Mechanical: its callers read
  only `json<T>()`, and its replay fakes still fit.

**A job's claims in `on`** (the bullet in "Agreed since the proposal", now built).
- `Sealed` is `Principal | Runner | Job`, and a service claim on a job opens to
  `acting: {kind: "on", claims: Job, seal}`, the shape plat-git builds against. `SEALED_KINDS` lists what
  may ride in `on`; a service claim or a pack grant there is 401 `claims-issuer`.
- The inner seal is verified by its own kind's row: a job only from repo's service ring, at most
  `MAX_JOB_CLAIMS_MS` (24 h) ahead, and its `aud` must include the callee. A job minted for
  `["git", "api", "repo"]` opens at git with `self: "git"` and again nested at repo.
- `requireJobFor(opened, repoId)` returns the job, opened directly (a front) or nested (repo). No claims:
  401 `claims-missing`, as `requireService`. Claims that aren't a job's (a principal, a service claim on
  one, anonymous or `for`): 403 `job-required`, since the caller is known and isn't a job. A job for
  another repository: 403 `job-repo`. It checks neither the job row's state nor which Worker stated the
  service claim (`requireService` does that).
- **Size:** `signClaims` holds a job to `MAX_PRINCIPAL_SEAL_BYTES`, the bound on `on`; a job at every
  field's longest (safe-integer ids, all six permissions at write, every `aud`, a 128-character rid) is
  under a tenth of it. `MAX_SEAL_BYTES` is unchanged (118,913) and the header test passes as it was.
- `checkGrantVersion` passes a nested job, as it passes a direct one.
- **Fixtures:** 37; the 31 before are byte-identical. New: `job-at-git`, `service-on-job`,
  `refused-job-repo` (403), `refused-job-audience` (aud `["repo"]` at git), `refused-service-on-job-from-auth`
  (auth's principal ring) and `refused-service-on-job-expired`. A fixture may name `jobRepo`, and the
  replay then calls `requireJobFor` with it.

**Tests.** lib: 110 under `node --test` (37 of them the fixtures) and 10 in workerd. Apps that import lib:
auth 107, hooks 8, router 12, web 251 passing of 257 (none failing), repo 226 (1 skipped).

## Measured

How: each version opens a typical principal seal, a user with a full credential and one `aud`. The
gateway's v1 uses `openSealWith` and v2 uses `openClaims`. The key import is cached, as an edge's is after
its first request. Each run does 1,000 warmup opens, then N = 10,000, and the table gives µs per open,
wall clock. workerd ran through vitest's Workers pool; Node was 26.15.

The machine was heavily loaded throughout, with a load average of 160 to 260 on 10 cores. So the absolute
numbers are inflated, and the paired runs, which alternate v1 and v2 in one process, are the comparison.

| Run | v1 HMAC | v2 Ed25519 |
|---|---|---|
| workerd, paired, 3 rounds | 64, 46, 56 | 164, 105, 160 |
| workerd, alone | 21 (`performance.now`), 34 (`Date.now`) | 263, 399 (test/claims.test.ts's log, two runs) |
| Node, paired, 3 rounds | 109, 353, 111 | 745, 585, 292 |
| Node, alone | 545, 561 | not run alone |

- **Ratio:** v2 costs about 2.3 to 2.9 times v1 in workerd.
- **Per edge:** about 0.1 to 0.16 ms when paired under this load. That's well under the millisecond the
  proposal expected.
- **Node:** its WebCrypto goes through a thread pool, which inflates both versions under load.
- **To re-measure:** apps/gateway/test/claims.test.ts logs the workerd v2 number on every run, as "claims v2
  open, workerd".

**Second pass, Node** (2026-12-14, Node 26.15, 10 cores, load average 150 to 183 throughout, so
inflated as before). The same method, three rounds; µs per call:

| Call | Round 1 | Round 2 | Round 3 |
|---|---|---|---|
| open a principal seal (1 verify) | 839 | 2,093 | 1,892 |
| open a service claim on it (2 verifies) | 3,341 | 4,493 | 4,583 |
| sign that service claim | 1,537 | 1,899 | 1,551 |

The nested open costs about 2.2 to 4 times a principal open in Node: two verifies, two parses, and a
payload twice as long. Under this load Node's thread-pool WebCrypto dominates, so these are upper bounds;
the first cut's paired workerd numbers (0.1 to 0.16 ms a verify) are the better guide, at about twice that
per nested open. The seal cache and the service-claim cache spare the repeats.

## Agreed since the proposal, to fold in after the first cut

*The second pass folded in all of these but the agent's grant and `grantVersion`; the third cut folds in
`grantVersion` (the grant itself moved to the Tenant), the structural client types and the versions
helper. A job claim in `on` and `requireJobFor` are still to build.*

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
- **An agent's grant in the principal claims** (architect, f9106c46): `grant: {scopes, repos, refs, paths,
  expiresAt} | null` sits beside `token`, under the same MAX_TOKEN_* caps.
  - auth mints it from the agent's Account row.
  - `null` means only "no grant". An expired grant is refused at verify with 401 `grant-expired`.
  - Every field is required.
  - Fixtures: null, a narrow grant, an expired grant, and a missing field.
- **`vitest-globals.d.ts` goes in lib as one copy**, beside runtime.d.ts and its globals test
  (platform-lead). Every Worker's tests need it. The upstream write-up is in notebooks/upstream/.
- **The grant carries `version`** (lead, system-design.md 9394abf9): `grant: {version, scopes, repos, refs,
  paths, expiresAt} | null`.
  - lib exports `checkGrantVersion(claims, current)`. A repo Domain calls it with the version its Tenant
    answers, and it throws 401 `grant-stale` when the seal's version is older.
  - Fixtures cover a stale version and a current one.
  - Fronts that get `grant-stale` drop the cached seal and retry once. lib's seal cache exposes
    `forget(credential)` for that.
- **`grantVersion` sits beside the grant, not inside it** (plat-record, 2026-12-14, on plat-actors'
  question). auth also bumps the version when an agent's token is revoked or the agent is stopped, so an
  agent with no grant has a version too. Read as 0, a null grant would leave a freshly verified seal
  stale forever. The shape is `grant: {scopes, repos, refs, paths, expiresAt} | null` and
  `grantVersion: number | null`. `grantVersion` is non-null exactly when the kind is "agent", and the
  parser refuses any other combination. `checkGrantVersion` compares `grantVersion`.

## Versions: undo within the restore window (plat-record, 2026-12-14, built in lib-3)

*platform-lead's call: one window, one convention and one small helper, shared by collab, ci and the git
side. Designed with collab's port worker and plat-actors, and accepted by platform-lead. Built in the
third cut (above), as written here.*

**The window.** `@githost/lib/versions` exports `RESTORE_WINDOW_DAYS = 90` and `RESTORE_WINDOW_MS`. Pages and
docs state that number. It applies to kept tips, deleted repositories, and collab's and ci's prior versions.

**The convention, per aspect.** Each aspect that keeps prior versions owns one table in its own migrations,
named `<aspect>_versions`, with exactly these columns:
```sql
CREATE TABLE <aspect>_versions (
  thing_id   TEXT    NOT NULL,  -- the aspect's own id for the thing, as text
  version    INTEGER NOT NULL,  -- 1, 2, … per thing, never reused
  prior      TEXT    NOT NULL,  -- the value before this change, as the aspect's own JSON
  bytes      INTEGER NOT NULL,  -- the length of prior in bytes, for the payer's usage
  actor      INTEGER,           -- the principal id; NULL for the Domain's own alarm work
  reason     TEXT    NOT NULL,  -- "edit", "delete", "restore v3", …
  at         INTEGER NOT NULL,  -- ms
  kept_until INTEGER NOT NULL,  -- at + RESTORE_WINDOW_MS
  PRIMARY KEY (thing_id, version)
) WITHOUT ROWID;
CREATE INDEX <aspect>_versions_kept ON <aspect>_versions (kept_until);
```
Rows are append-only. A restore writes the restored value as a new current value, through the aspect's own
op, and records a new version with reason "restore v<N>". History is never rewritten.

**The helper.** It's pure functions over `SqlStorage` that take the table name, checked against
`/^[a-z][a-z0-9_]*_versions$/`:
- `recordVersion(sql, table, { thingId, prior, actor, reason, at })` returns `{ version, bytes }`. It
  inserts version = max + 1 for the thing, with RETURNING. The aspect calls it in the same
  `transactionSync` as the change it records, and adds `bytes` to the payer's usage.
- `listVersions(sql, table, thingId, { before?, limit })` returns `{ version, actor, reason, at, bytes }[]`,
  newest first, bounded by `limit` (at most 100).
- `readVersion(sql, table, thingId, version)` returns `{ prior, … }` or undefined. It reads a version
  whether or not it's past `kept_until`, until the sweep removes it.
- `sweepVersions(sql, table, now, { page })` returns `{ rows, bytes, more }`. It deletes at most `page`
  rows past `kept_until` in one statement, with RETURNING `bytes`. The aspect subtracts `bytes` from usage,
  and re-arms its alarm while `more`. That keeps it bounded per alarm, as the queue rules require.
- `RESTORE_WINDOW_DAYS` and `RESTORE_WINDOW_MS`.

**Departure from backend-sql:** the table name is a parameter, concatenated into the statement, so the
SQL isn't per-aspect `*-sql.ts`.
- **Reason:** one checked helper beats a copy of the same five statements in every aspect that keeps
  versions.
- **The guard:** the name is a fixed pattern and is checked, so nothing from a request reaches it. Every
  value goes through `?` placeholders.

**Deliberately left out:** diffing, display, and who may restore. Those are each aspect's own, judged
by its own policy.

**Deleted repositories** aren't rows in an aspect's table. They follow the same window, and their
mechanism is the Repo delete saga's (tombstone, 204, drain after `RESTORE_WINDOW_MS`).

## Open questions after the second pass

- ~~**The agent's grant doesn't fit the header.**~~ Settled (architect, system-design.md): the grant
  lives in the agent's home Tenant and the seal carries only `grantVersion`, built in lib-3. A grant's
  401 `grant-expired` is now the Tenant's reading ("an expired grant reads as no reach"), not lib's.
- ~~**`cloudflare:workers`'s declaration.**~~ Built in lib-3 as `@githost/lib/runtime-modules`.
- **The queue's payload cast** (departures above): keep it, or give the drain a guard per Domain.
- **The pack-job report** has no kind: it goes unsigned by queue (repo-packs.md), so the table's
  "engine only" row has nothing to check.

- **Clients are typed structurally, so they compile under DOM and Workers alike** (plat-web, 2026-12-14).
  - `DomainResponse { ok, status, headers.get, json<T>(), text() }` and
    `DomainStub.fetch(input: string, init?: { method?: string | undefined; headers?: Record<string, string> |
    undefined; body?: string | undefined })` (platform-lead's decision: string bodies only; binary and
    streamed bodies go through `domain-fetch-stream`).
  - lib's tests typecheck the client modules under a DOM-lib tsconfig, so this can't regress.
  - `fromHttpErrorResponse` takes a DomainResponse.
  - `toHttpErrorResponse` moves to the server-only `http-error-response`.
  - Streaming clients use the server-only `domain-fetch-stream`.
  - The reason: web compiles with the DOM lib. A client typed with Workers' Response doesn't compile
    there, and ambient types are ruled out.
- **A job claim may ride in a service claim's `on`** (plat-d1, architect 69e301d8). Built in lib-3b (see
  "The third cut, rebased"), with `job-required` (403) for claims that aren't a job's.
  - It's verified by the kind table: repo's service ring, a 24 h cap, and `aud` including the callee.
  - Repo mints job claims with `aud ["git", "api", "repo"]`, so a front opens one itself and sheds a forged
    or expired token without calling repo.
  - lib exports `requireJobFor(opened, repoId)`, which throws 403 `job-repo` when the job names another
    repository.
  - Repo checks the job row's state (an ended job is refused) and the permissions block itself.
  - Fixtures:
    - opened at git, then nested at repo;
    - an aud without git, refused at git;
    - from auth's ring, refused;
    - expired;
    - a mismatched repoId.

**Versions: guidance from collab's port** (collab-port, 2026-12-14; projects/collab/notebooks/repo-port.md
"Destructive writes"):
- **A delete with unbounded dependents** can't be one prior row: a label on N issues, a milestone, or a
  comment with its reactions. It becomes a tombstone (`deleted_at`) plus a version row recording the
  delete. The aspect's own alarm purges tombstones past RESTORE_WINDOW_MS a page at a time, beside
  sweepVersions. A restore clears the tombstone, and every relation comes back with it.
- **thing_id names a field family**, such as `issue/12/labels` or `review/40`. A restore then sets back one
  thing and doesn't revert unrelated later edits.
- **`actor` is the account id only.** The event log keeps whom an agent acted for, so the versions table
  doesn't repeat it.
