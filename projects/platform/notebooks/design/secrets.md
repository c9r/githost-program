# Secrets and keys: the target

*plat-d1, 2026-12-14. Revised the same day against system-design.md, which wins where this page
disagrees. This is the system design's part on every secret and key: which Worker holds it, what it signs
or opens, how long what it signs lives, and how it rotates. It's written as the target. Today's state is
in "What moves" at the end. The Workers and the DAG are system-design.md's: router → {web, git};
{web, api, mcp, git} → {auth, repo}; auth → repo; repo → engine. repo never calls auth, and engine calls
nothing in the platform.*

## Principles

1. **A secret lives only in the Worker whose own code reads it.** That's the code of the Worker itself and
   of the DO classes it defines (a DO runs with its defining Worker's env). Nothing is bound "in case". The
   binding-parity test asserts each Worker's secret list against the table at the end of this page.
2. **Asymmetric where the signer and the verifier are different Workers.** The private key stays in the one
   issuer. Verifiers get public keys as plain vars, keyed by issuer and kid. A symmetric key held by two
   Workers lets either mint what the other trusts (the reference platform's hole). Symmetric keys stay only where one
   Worker both signs and verifies.
3. **One key, one purpose, or a purpose inside what it signs.** No master secret is derived into unrelated
   keys. Today INTERNAL_SECRET is the root of six keys across four trust boundaries, so it can't be rotated
   for one without the others, and every holder holds all six. A Worker's service key signs more than one
   kind of claim (service calls; repo's job tokens; engine's egress tokens). Every claim names its
   purpose, and every verifier checks the purpose it expects, so one can never pass for another.
4. **Every key is a keyring.** Symmetric: `[{kid, key}]` (JOB_TOKEN_KEYS' shape today). The first signs and
   wraps; every entry verifies and opens. Asymmetric: the issuer holds `[{kid, privateJwk}]`, the first
   signs, and verifiers hold `{issuer: {kid: publicJwk}}`. Everything signed or wrapped names its kid. So
   rotation is always add, switch, drop, and a value never needs a flag day.
5. **What runs untrusted code holds nothing worth stealing.** The engine Worker holds only R2 and its
   service key. Containers get a key made for one start and kept in memory, never a Worker secret. A job
   gets its job token, scoped to one repository and one run. What a hostile pack or job can read opens
   nothing beyond that start or that run.
6. **Users' secrets that githost stores are wrapped at rest.** CI secrets and webhook secrets are wrapped
   under repo's data ring, bound to repository and name. A copy of storage (an export, PITR history, a
   backup) opens none of them.
7. **The operator's copy is the secrets folder** (notes/vizmode-deploy.md): mode 600, kept apart from
   backups. `cf` setup generates each secret once, writes it there and deploys from there. Rotation is a
   command that edits the ring in the folder and redeploys, in the order below.

## The keys

Lifetime means the longest-lived thing the key signs or wraps. It sets how long an old key must keep
verifying after a switch.

| Key (secret name) | Kind | Held by | Verifiers | Signs or opens | Lifetime |
|---|---|---|---|---|---|
| `PRINCIPAL_KEYS` | Ed25519 ring | auth | web, api, mcp, git, repo (the library's verifier; `PRINCIPAL_PUBLIC_KEYS` var) | principal seals: identity only (who, kind, the credential's scopes). Never authority: no `site_admin`, roles or membership (system-design.md's claims section) | 60 s |
| `SERVICE_KEYS` | Ed25519 ring, one per Worker | each of web, api, mcp, git, auth, repo, engine | the Workers it calls, through the library's verifier (`SERVICE_PUBLIC_KEYS` var, `{issuer: {kid: jwk}}`) | service claims, purpose-tagged | 60 s for service claims; repo's also 24 h (job tokens); engine's also 6 h (egress tokens) |
| (repo's `SERVICE_KEYS`) | the same key, purpose `job` | repo | the Workers a job's token reaches: api (a runner's reports, the REST API), git (checkout, push), repo itself | CI jobs' GITHUB_TOKEN | 24 h |
| (engine's `SERVICE_KEYS`) | the same key, purpose `egress` | engine | engine's egress handler | per-call egress tokens and grants | 6 h |
| `AUTH_SEAL_KEYS` | HMAC ring | auth | auth | sign-in flow cookies, OAuth authorization requests and codes, the admin-claim cookie | 30 min (claim), 15 min (join), 10 min (flow, OAuth request) |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` | OAuth client registrations | auth | the provider | sign-in's redirect and code exchange | the provider's |
| `ADMIN_CLAIM` | one-time token | auth | auth | the first site administrator's claim | until claimed, then deleted |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | API key; HMAC (Stripe's) | auth (Account holds plan and billing) | Stripe; auth | Stripe calls; webhook signatures | Stripe's |
| `IMAGE_PROXY_KEYS` | HMAC ring | web, api, mcp (each signs the image markers in the Markdown it serves, with lib's `signImageMarkers`) | web only (`/-/img/`) | image-proxy URL MACs | the MAC's expiry (see "Image proxy") |
| `DATA_KEYS` | AEAD wrap ring | repo | repo | CI secrets, the sealed-box key, webhook secrets at rest; the purpose (`ci`, `hook`) goes in the HKDF info and the AAD | until re-wrapped |
| `VAPID_KEYS` | ECDSA P-256 pair | repo (Inbox delivers push) | push services; web gets the public key as a var | Web Push | the life of every subscription |
| `ACCEPTANCE_TOKEN` | bearer | api | api | `/acceptance/*` | the instance's (only with `--acceptance`) |
| (none) | per-start key | Engine DO and Runner DO, in memory | their Container | DO → Container calls | one Container start |

**Not keys:** PATs, sessions, connector, runner and OAuth tokens are stored as hashes in auth's Account. A
leak of storage gives hashes, and nothing signs them. MCP session ids and view bindings are random ids in
mcp's `SessionDomain`, looked up there, so mcp holds no seal key. The push-hook sandbox runs with
`env: {}` and holds nothing. D1, R2, KV, queues and DOs are bindings, not secrets.

**Dropped:**
- `INTERNAL_SECRET`, and every derivation from it: engine inbound, egress, runner inbound, dispatch token,
  image proxy, claims.
- **Dispatch tokens and the runner's inbound key:** repo → engine is a service call with repo's claim.
  The runner then reports through the public api with its job token, as a GitHub runner does.
- `AUTH_SECRET`: auth's part becomes `AUTH_SEAL_KEYS`; mcp's part is replaced by SessionDomain rows.
- `JOB_TOKEN_KEYS` (HMAC): job tokens become repo's service key with purpose `job`.
- `CI_SECRETS_KEYS`: folded into `DATA_KEYS`. It keeps its kids, so values already wrapped open.
- `SETUP_TOKEN` and `/-/setup/*`: D1 migrations run at deploy (landing 2).

The two-slot rotation (proposal/plat-d1/rotate) is the bridge until then: today the claims key derives from
INTERNAL_SECRET, so it has to rotate safely until the Ed25519 seal replaces it.

**Never in a Worker:** the Cloudflare API token `cf` deploys with. It's operator-only, in the secrets
folder. Provisioning (D1 databases included) happens in `cf` at deploy, never from a Worker at run time.

## Formats

What `pnpm selfhost` writes and the code parses (agreed with plat-record and sh-cfdeploy):

- **Ed25519 private rings** (`PRINCIPAL_KEYS`, each `SERVICE_KEYS`): a JSON array `[{kid, privateJwk}]`, with
  `privateJwk` = `{kty: "OKP", crv: "Ed25519", d, x}`. The first entry signs. A new instance starts at kid
  `k1`, and a rotation adds `k2` and so on. lib refuses a ring that is empty, has a repeated kid, or has a
  curve other than Ed25519.
- **Public vars:** `PRINCIPAL_PUBLIC_KEYS` = `{kid: publicJwk}` (auth alone signs). `SERVICE_PUBLIC_KEYS` =
  `{issuer: {kid: publicJwk}}`, keyed by role (`auth`, `repo`, `api`, `mcp`, `web`, `git`, `engine`), which
  is what a claim's `iss` says. `publicJwk` = `{kty: "OKP", crv: "Ed25519", x}`. Every Worker gets all of
  them: they're public, and each route names the issuers it accepts.
- **Symmetric rings** (`AUTH_SEAL_KEYS`, `IMAGE_PROXY_KEYS`, `DATA_KEYS`): `[{kid, key}]`, with `key` the
  standard base64 of 32 random bytes and kids unique. The first entry signs or wraps. The HMAC rings start at
  `k1`. `DATA_KEYS` starts at `c1`. An instance with `CI_SECRETS_KEYS` copies its entries in verbatim, with
  kids and order kept.
- **VAPID:** `VAPID_KEYS` = `{publicKey, privateKey}`, base64url (the 65-byte uncompressed P-256 point; the
  32-byte d), with `VAPID_SUBJECT` a plain var on repo. web's var is `VAPID_PUBLIC_KEY`, the same
  base64url string.

## Rotation, by kind

**Asymmetric (principal and service keys, and with them job and egress tokens).**
1. Generate a new pair and add it to the issuer's ring *second*, so it isn't signing yet. Add the public key
   to every verifier's var.
2. Deploy the verifiers, then the issuer. The DAG's deploy order (callees first: engine, repo, auth, then
   the peers, then router) puts repo before the peers that verify its job tokens. auth is the exception: it
   issues the principal seals that repo verifies, so its new public key reaches repo in step 1's deploy.
3. Move the new key first in the issuer's ring, and deploy the issuer.
4. Remove the old private key at once. Remove the old public key after the issuer's longest lifetime plus
   one deploy's skew: 60 s for auth, web, api, mcp and git; 24 h for repo (job tokens); 6 h for engine
   (egress tokens).

A compromised key is rotated the same way, but at step 4 the old public key is removed at once. What it
signed is refused: seals re-mint within the minute, running jobs fail and are re-run, and egress calls
in flight fail.

**Symmetric (auth seal, image proxy, data).** Prepend a new kid, deploy, and drop the old kid after its
lifetime. For `DATA_KEYS`, drop it only after a sweep has re-wrapped every value. Until the sweep returns
(after the D1 directory lands, with its cursor in D1 or the Repo Domain), the data ring only grows. Values
are re-wrapped under the first kid whenever they're read.

**Image proxy.** Today's MACs have no expiry, so the key could never be retired. In the target, a URL
carries an expiry (7 days) inside what it MACs. web, api and mcp sign as they serve, so the cached rendered
HTML in KV `rendered` holds unsigned markers, and nothing old carries a MAC. Three Workers sign, so rotation
has two deploys: add the new kid *second* in all three and deploy, so web verifies it; then move it first
in all three and deploy. Drop the old kid 7 days after that.

This is the one symmetric key held by more than one Worker, a departure from principle 2 that platform-lead
accepted (plat-web's proposal). A Worker holding it can mint only image-proxy URLs, and the worst case, an
image proxied through web, is what any Markdown image in a comment already allows. The verifier is web
alone, and it holds no other key this ring could open.

**OAuth clients** (lead and platform-lead, matching VizMode). Nothing about an OAuth client is committed.
Each client's ID and secret are both Worker secrets on auth, kept per environment in the secrets folder's
dev and prod files. auth declares them required, so a deploy without them is refused. The
`AUTH_…_CLIENT_ID` var in githost.config.jsonc, its render step and docs/selfhost/signin.md's mention go
(selfhost, on main). `OIDC_ISSUER` goes with its client as a secret too: it says which provider the
registration belongs to, and nothing about a client lives in config. A provider that isn't set up has none of
its three. The dev callbacks are `http://localhost:7800/signin/{github,google}/callback`.

**Rotating a client secret:** each provider allows two at once (GitHub, Google and most OIDC providers).
Add the new one at the provider, set it, deploy auth, then revoke the old one at the provider. A client
ID changes only with a new registration, which is set and deployed the same way.

**VAPID.** It can't rotate without dropping subscriptions: a push service binds each subscription to the
key. A new pair means every device subscribes again. That's documented, and done only on compromise.

**Stripe.** Roll at Stripe (it allows an overlap on the webhook secret), set, and deploy auth.

**Per-start Container keys.** These rotate on every start, and nothing stores them.

## Each Worker's list

This is the binding-parity test's source. Each Worker also gets the public-key vars it verifies with.

| Worker | Secrets | Public-key vars |
|---|---|---|
| router | none | none |
| web | `SERVICE_KEYS` (web), `IMAGE_PROXY_KEYS` | principal; auth, repo issuers; VAPID public key |
| api | `SERVICE_KEYS` (api), `ACCEPTANCE_TOKEN`, `IMAGE_PROXY_KEYS` | principal; auth, repo issuers (repo: job tokens) |
| mcp | `SERVICE_KEYS` (mcp), `IMAGE_PROXY_KEYS` | principal; auth, repo issuers |
| git | `SERVICE_KEYS` (git) | principal; auth, repo issuers (repo: job tokens) |
| auth | `PRINCIPAL_KEYS`, `SERVICE_KEYS` (auth), `AUTH_SEAL_KEYS`, the OAuth clients' IDs and secrets, `ADMIN_CLAIM`, Stripe's two | the peers' issuers (for the calls they make to it); repo's (its replies, and queue messages if signed) |
| repo | `SERVICE_KEYS` (repo), `DATA_KEYS`, `VAPID_KEYS` | principal; web, api, mcp, git, auth issuers |
| engine | `SERVICE_KEYS` (engine) | repo issuer; its own (egress) |
| hooks | none | none: only repo is bound to it, so the binding is the authentication, as for queues |

## What moves from today

- **INTERNAL_SECRET's derivations:**
  - **Engine inbound:** becomes a per-start key the Engine DO generates and hands its Container.
  - **Egress:** becomes engine's service key with purpose `egress`. engine-auth.ts keeps the token shape
    and changes from HMAC to an Ed25519 signature.
  - **Dispatch and runner inbound:** dropped (dispatchtoken.ts, the /internal/ci routes).
  - **Image proxy:** a ring with an expiry, in web, api and mcp. The engine renderer stops signing: it writes
    unsigned markers, and whichever front serves the HTML signs them (`signImageMarkers` in lib, plat-web's).
    Only web verifies.
  - **Claims:** `PRINCIPAL_KEYS` and `SERVICE_KEYS` (plat-record's seal moves to Ed25519).
  - serve.ts's local derivations go with them, and the local serve generates per-Worker keys at start.
- **AUTH_SECRET:** sign-in, OAuth and the admin claim stay sealed in auth under `AUTH_SEAL_KEYS`. MCP
  sessions become SessionDomain rows, and existing MCP sessions end once, at the cutover. Clients
  re-initialize, which the MCP protocol already handles on a 404.
- **Job tokens:** HMAC in `JOB_TOKEN_KEYS` becomes repo's Ed25519 service key with purpose `job`, verified
  by api and git with repo's public key. Nothing calls auth for one. The claim carries repo id, run and
  job, and the permissions block; its scope is what the job's workflow granted, read from the claim.
- **Webhook secrets,** plaintext in `hooks.config` today (exports already scrub them), get wrapped under
  `DATA_KEYS` (purpose `hook`), bound to repository and hook id, and re-wrapped on read.
- **CI secrets:** `CI_SECRETS_KEYS` becomes `DATA_KEYS`, with purpose `ci`. Its existing kids are kept, so
  nothing re-wraps at the move. The rule that rotation prepends `[new, ...old]` (selfhost-lead's secrets
  folder) carries over.

## Settled with system-design.md

These were open in the first draft, and the system design answers them:
- **Each Domain's Worker:** Account (with billing) is in auth. Tenant, Inbox and RunnerQueue are in repo.
  `/acceptance/*` is served by api, and `/-/img/` by web.
- **Queue consumers:** a queue's consumer runs in the Worker that defines the Domain it writes. It signs
  with that Worker's service key.
- **Image proxy:** web, api and mcp hold the key and sign at serve time; only web verifies
  (platform-lead, accepting plat-web's proposal). The 7-day expiry is this page's.
- **Provisioning:** happens in `cf` at deploy, so no Worker holds a Cloudflare token.
- **Data ring:** one in repo, with purposes, because CI and webhook secrets now have the same holder.

- **Queue messages between Workers aren't signed** (platform-lead). The binding is the authentication:
  only a queue's named producer is bound to it. The root check tests that each queue's producers are
  exactly the ones named, so adding a producer is a reviewed config change. Under the on-behalf-of rule,
  a message that acts for a principal carries that principal's id, never a claim or a seal. The consumer
  rechecks that principal's authority against its own rows when it handles the message, as if the
  principal had asked just then. A message's word on who may do what is never trusted, and authority
  revoked between send and handling is in force. plat-git owns RunnerQueue's and Inbox's producers, and
  plat-retire owns auth's consumer.
- **The image-proxy expiry, 7 days:** it needs no re-render, because web signs as it serves. plat-pack
  confirmed it: the engine renderer emits upstream URLs, and KV `rendered` caches HTML without MACs.
  plat-pack is also dropping ENGINE_SIGNING_KEY from repo-packs.md: pack-job reports name the job_id,
  and repo rechecks it against its pack_jobs row. plat-md agreed for the config side.
