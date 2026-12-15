# Secrets and keys: the target

*plat-d1, 2026-12-14. This is githost's part of the system design (system-design.md) on every secret and key:
which Worker holds it, what it signs or opens, how long what it signs lives, and how it rotates. It's
written as the target. Today's state is in "What moves" at the end. The Worker names are carrier.md's
"The Worker layout". Where a Domain's defining Worker isn't settled yet, this says "the Worker that defines
X" and lists it under open questions.*

## Principles

1. **A secret lives only in the Worker whose own code reads it.** That's the code of the Worker itself and
   of the DO classes it defines (a DO runs with its defining Worker's env). Nothing is bound "in case". The
   binding-parity test asserts each Worker's secret list against this page.
2. **Asymmetric where the signer and the verifier are different Workers.** The private key stays in the one
   issuer. Verifiers get public keys as plain vars, keyed by issuer and kid. A symmetric key held by two
   Workers lets either mint what the other trusts (the reference platform's hole). Symmetric keys stay only where one
   Worker both signs and verifies, or where the verifier is a process we start and feed.
3. **One key, one purpose.** No master secret is derived into unrelated keys. Today INTERNAL_SECRET is the
   root of six keys across four trust boundaries, so it can't be rotated for one without the others, and
   every holder holds all six. Within one key, an HKDF info label still separates sub-purposes.
4. **Every key is a keyring.** Symmetric: `[{kid, key}]` (JOB_TOKEN_KEYS' shape). The first signs and wraps;
   every entry verifies and opens. Asymmetric: the issuer holds `[{kid, privateJwk}]`, the first signs, and
   verifiers hold `{issuer: {kid: publicJwk}}`. Everything signed or wrapped names its kid. So rotation is
   always add, switch, drop, and a value never needs a flag day.
5. **Containers and the runner never hold a Worker secret.** They get a key made for them (an inbound key
   per process, the image-proxy key) or per-call and per-dispatch tokens. What a hostile pack or job can
   read opens nothing beyond that call or that dispatch.
6. **Users' secrets that githost stores are wrapped at rest.** CI secrets and webhook secrets are wrapped
   under a data keyring held by the Worker that defines their store, and bound to repository and name. A
   copy of storage (an export, PITR history, a backup) opens none of them.
7. **The operator's copy is the secrets folder** (notes/vizmode-deploy.md): mode 600, kept apart from
   backups. `cf` setup generates each secret once, writes it there and deploys from there. Rotation is a
   command that edits the ring in the folder and redeploys, in the order below.

## The keys

Lifetime means the longest-lived thing the key signs or wraps. It sets how long an old key must keep
verifying after a switch.

| Key (secret name) | Kind | Held by | Verifiers | Signs or opens | Lifetime |
|---|---|---|---|---|---|
| `PRINCIPAL_KEYS` | Ed25519 ring | auth | every Domain and service route (`PRINCIPAL_PUBLIC_KEYS` var) | principal seals | 60 s |
| `SERVICE_KEYS` | Ed25519 ring, one per issuer | each issuing Worker: repo, api, mcp, web, git, engine, and each queue-consumer Worker | the endpoints accepting that issuer (`SERVICE_PUBLIC_KEYS` var, `{issuer: {kid: jwk}}`) | service claims | 60 s |
| `AUTH_SEAL_KEYS` | HMAC ring | auth | auth | sign-in flow cookies, OAuth authorization requests and codes, the admin-claim cookie | 30 min (claim), 15 min (join), 10 min (flow, OAuth request) |
| `MCP_SEAL_KEYS` | HMAC ring | mcp | mcp | MCP session ids, view bindings (show_decision, view_decide) | 30 days (sessions), 15 min (bindings) |
| `AUTH_GITHUB_CLIENT_SECRET`, `AUTH_GOOGLE_CLIENT_SECRET`, `AUTH_OIDC_CLIENT_SECRET` | provider secrets | auth | the provider | the code exchange | provider's |
| `ADMIN_CLAIM` | one-time token | auth | auth | the first site administrator's claim | until claimed, then deleted |
| `JOB_TOKEN_KEYS` | Ed25519 ring (now HMAC) | the Worker that defines Repo (CI mints) | auth (`JOB_TOKEN_PUBLIC_KEYS` var): a job's GITHUB_TOKEN is a raw token like a PAT, so auth verifies it and seals | CI jobs' GITHUB_TOKEN | 24 h |
| `DISPATCH_KEYS` | HMAC ring | the Worker that defines RunnerQueue and serves the runner's /internal/ci | same Worker | dispatch tokens, the runner's only credential | 24 h |
| `RUNNER_INBOUND_KEYS` | HMAC ring | same Worker | the native runner (given its key at start) | gateway→runner calls | process lifetime |
| `ENGINE_INBOUND_KEYS` | HMAC ring | the engine Worker | the engine container (given its key at start) | Engine DO→container calls | container lifetime |
| `EGRESS_KEYS` | HMAC ring | the engine Worker | the engine Worker's egress entrypoint | per-call egress tokens (`gee_`) and grants | 6 h |
| `IMAGE_PROXY_KEYS` | HMAC ring | the engine Worker (passes the key to the container's renderer) and the Worker serving `/-/img/` (web) | that route | image-proxy URL MACs in rendered Markdown | as long as rendered HTML is cached (no expiry in the MAC today) |
| `CI_SECRETS_KEYS` | AEAD wrap ring | the Worker that defines Repo | same | CI secrets and the sealed-box key at rest | until re-wrapped |
| `STORED_SECRET_KEYS` (new) | AEAD wrap ring | each Worker that defines a store of users' secrets (Repo's hooks; Account's org hooks) | same | webhook secrets at rest | until re-wrapped |
| `VAPID_KEYS` | ECDSA P-256 pair | the Worker that delivers push (notify consumer) | push services; web gets the public key as a var | Web Push | the life of every subscription |
| `STRIPE_SECRET_KEY` | API key | the Worker that defines billing | Stripe | Stripe calls | Stripe's |
| `STRIPE_WEBHOOK_SECRET` | HMAC (Stripe's) | the Worker that serves the Stripe webhook | same | webhook signatures | Stripe's |
| `ACCEPTANCE_TOKEN` | bearer | the Worker serving `/acceptance/*` | same | the acceptance interface | the instance's (only with `--acceptance`) |
| `SETUP_TOKEN` | bearer, expiring | the Worker serving `/-/setup/*` | same | post-deploy setup | 30 min |

**Not keys:** PATs, sessions, connector, runner and OAuth tokens are stored as hashes in their Account. A
leak of storage gives hashes, and nothing signs them. The push-hook sandbox runs with `env: {}` and holds
nothing. D1, R2, queues and DOs are bindings, not secrets.

**Retired:** `INTERNAL_SECRET`, and with it every derivation from it (engine inbound, egress, runner inbound,
dispatch token, image proxy, claims). `AUTH_SECRET`, split into `AUTH_SEAL_KEYS` and `MCP_SEAL_KEYS`. The
two-slot rotation (proposal/plat-d1/rotate) is the bridge until then: the claims key derives from
INTERNAL_SECRET today, so it has to rotate safely until the Ed25519 seal replaces it.

**Never in a Worker:** the Cloudflare API token `cf` deploys with. It's operator-only, in the secrets
folder. If a Domain ever provisions its own D1 through the REST API (backend-d1's per-Domain D1), that
Worker would hold an account-wide token. That needs its own decision (open question 4).

## Rotation, by kind

**Asymmetric (principal, service, job tokens).**
1. Generate a new pair and add it to the issuer's ring *second*, so it isn't signing yet. Add the public key
   to every verifier's var.
2. Deploy the verifiers, then the issuer. The DAG's order already puts callees first.
3. Move the new key first in the issuer's ring, and deploy the issuer.
4. After one lifetime plus one deploy's skew, remove the old private key and then the old public key.
   That's 60 s for seals and service claims, 24 h for job tokens.

A compromised issuer key is rotated the same way, but at step 4 the old public key is removed at once. What
it signed is refused, and seals re-mint within the minute.

**Symmetric, one holder (auth seal, MCP seal, dispatch, egress, engine and runner inbound, data
wrapping).** Prepend a new kid, deploy, and drop the old kid after its lifetime. For engine and runner
inbound keys, also restart the process (the Container's next start takes the new key). For data
wrapping, after a sweep has re-wrapped every value. Until the sweep returns (after the D1 directory
lands, its cursor in D1 or the Repo Domain), data rings only grow.

**Image proxy (two holders).** Prepend in both, then deploy the proxy route first and the engine Worker
second. Drop the old kid only once rendered HTML that names it has aged out of every cache. Until renders
carry an expiry, that's never: open question 3.

**Provider secrets.** Each provider allows two at once (GitHub, Google and most OIDC providers). Add the
new one at the provider, set it, deploy auth, then revoke the old one at the provider.

**VAPID.** It can't rotate without dropping subscriptions: a push service binds each subscription to the
key. A new pair means every device subscribes again. That's documented, and done only on compromise.

**Stripe.** Roll at Stripe (it allows an overlap on the webhook secret), set, and deploy.

## Each Worker's list

| Worker | Secrets (vars of public keys aside) |
|---|---|
| auth | `PRINCIPAL_KEYS`, `AUTH_SEAL_KEYS`, provider client secrets, `ADMIN_CLAIM` |
| repo | `SERVICE_KEYS` (issuer repo), `JOB_TOKEN_KEYS`, `CI_SECRETS_KEYS`, `STORED_SECRET_KEYS` |
| engine (Engine DO, Container, egress, /internal) | `SERVICE_KEYS` (issuer engine), `ENGINE_INBOUND_KEYS`, `EGRESS_KEYS`, `IMAGE_PROXY_KEYS` |
| RunnerQueue's Worker (runner /internal/ci) | `SERVICE_KEYS`, `DISPATCH_KEYS`, `RUNNER_INBOUND_KEYS` |
| api | `SERVICE_KEYS` (issuer api), `ACCEPTANCE_TOKEN` if acceptance is served there |
| mcp | `SERVICE_KEYS` (issuer mcp), `MCP_SEAL_KEYS` |
| web | `SERVICE_KEYS` (issuer web), `IMAGE_PROXY_KEYS` |
| git | `SERVICE_KEYS` (issuer git) |
| router | none |
| notify consumer's Worker | `SERVICE_KEYS`, `VAPID_KEYS` |
| billing's Worker | `SERVICE_KEYS`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Account's Worker | `SERVICE_KEYS`, `STORED_SECRET_KEYS` (org hooks) |

## What moves from today

- **INTERNAL_SECRET's six derivations** become six rings, each in its holder. engine-auth.ts and
  dispatchtoken.ts keep their HMAC code and change only where the key comes from. serve.ts's local
  derivations go with them.
- **The claims key** (HKDF "githost/claims/v1" from INTERNAL_SECRET, plat-record's seal) becomes
  `PRINCIPAL_KEYS` (Ed25519) in auth, plus per-issuer `SERVICE_KEYS`. That's plat-record's part, and this
  page fixes only where the keys live.
- **AUTH_SECRET** splits by holder: sign-in, OAuth and the admin claim go to auth; MCP sessions and view
  bindings go to mcp. The seal's purpose labels stay. MCP session ids are good for 30 days, so mcp verifies
  under the old AUTH_SECRET for 30 days after the split, then drops it.
- **JOB_TOKEN_KEYS** goes from HMAC to Ed25519. CI mints in repo, and auth verifies a presented GITHUB_TOKEN
  as it does any raw token. During the change, auth accepts both forms for one 24-hour lifetime.
- **Webhook secrets,** plaintext in `hooks.config` today (exports already scrub them), get wrapped like
  CI secrets: under `STORED_SECRET_KEYS`, bound to repository and hook id, re-wrapped on read.
- **Dropped:** `SETUP_TOKEN` and `/-/setup/migrate` once D1 migrations run at deploy (landing 2), if
  nothing else needs a post-deploy door. The raw-secret branch of `/internal` (being removed now).

## Open questions for platform-lead

1. **Which Worker defines Account, RunnerQueue, Inbox and billing,** and which serves `/acceptance/*`, the
   Stripe webhook and `/-/img/`? The rows above follow whichever is decided. The question for each is
   which secrets its own code reads.
2. **Does each queue consumer run in the Worker defining the DO it writes,** or in its own Worker? Each
   consumer that calls a Domain issues service claims, so it needs a `SERVICE_KEYS` issuer identity of its
   own, or its defining Worker's.
3. **Image-proxy MACs have no expiry,** so their key can never be retired. I propose that rendered URLs
   carry an expiry (days), with renders refreshed within it, so the key rotates. That touches the engine's
   renderer and the cache of rendered Markdown (plat-pack, plat-md).
4. **Per-Domain D1 through the REST API** would put an account-wide Cloudflare token in a Worker. I propose
   we don't, and keep provisioning in `cf` at deploy. Whoever designs the D1 directory should confirm.
5. **One data ring or two:** `CI_SECRETS_KEYS` and `STORED_SECRET_KEYS` in repo could be one ring with
   purpose labels. Two let webhook secrets rotate without touching CI's, and the cost is one more secret.
   I lean to one ring per holder, with purposes in the HKDF info.
