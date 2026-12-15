# The shared library and Ed25519 claims (plat-record, 2026-12-14)

**Status:** first cut built on proposal/plat-record/lib (see "The first cut" below), on architect's
answers to the questions at the end. Not yet landed: it needs architect's API review and the gate. The
items under "Agreed since the proposal" (the secrets.md key rings, nested service claims, `aud` naming
Workers, `packs`, siteAdmin out of claims, `ratelimit`) are not in it yet. System-design.md wins where
they differ. This piece comes first on the path to the Worker split: every port codes against it
(platform-lead, 2026-12-14). It starts from the HMAC seal on proposal/plat-record/edge-auth.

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

## Versions: undo within the restore window (plat-record, 2026-12-14, proposed)

*platform-lead's call: one window, one convention and one small helper, shared by collab, ci and the git
side. Designed with collab's port worker and plat-actors. This is a proposal until they've read it.*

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
