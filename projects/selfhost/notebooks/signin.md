# Sign-in: GitHub, Google, OIDC, first admin, join policy

*(sh-signin, started 2026-12-11. githost references are to branch signin/1 off main 50c603ee unless a SHA is given.)*

## Where it stands
- Built on githost `signin/1` (not landed yet): gateway flow, store, API, pages, mock IdP, e2e suite, docs/SIGNIN.md. The e2e suite is being brought green, then a security review, then design review, then landing.

## Decisions, and why
1. **The flow lives in the gateway**, at `POST /signin/<github|google|oidc>` (start), `GET /signin/<p>/callback` and `POST /signin/join` (a new person's username). Everything else under /signin is the web UI's pages. Why: the gateway has the secrets and the DOs, and /signin is already a reserved login, so there's no new reserved word. The callback URLs operators register are `${PUBLIC_ORIGIN}/signin/<p>/callback`.
2. **The state between redirect and callback is an HMAC-signed cookie** (`githost_signin`, Path=/signin, HttpOnly, SameSite=Lax, 10 min, single use), holding state, nonce, PKCE verifier, intent and next. A new person's provider answer waits in a second signed cookie (`githost_join`, 15 min) while they choose a username. Key: `AUTH_SECRET`. Why: no server-side flow store, so no extra subrequest and no table that grows with abandoned sign-ins. Without AUTH_SECRET no provider is enabled.
3. **The checks:** PKCE S256; state compared timing-safe against the cookie; the provider bound into the cookie; OIDC ID tokens verified in the Worker with WebCrypto (RS256/ES256 only, key from JWKS by kid with a rate-limited refresh, iss exact (Google's two forms), aud, azp when several audiences, exp/iat/nbf with 60 s skew, nonce). Discovery's issuer must equal the configured one. GitHub reads `/user` and `/user/emails` and uses verified emails only. Same-origin check on every POST start (Origin, else Sec-Fetch-Site). `next` is same-site paths only.
4. **Identities live in the Registry DO's SQLite, as the "signin" aspect** (tables SignInIdentity, SignInSetting, SignInInvite; migrations/signin/0001-initial.sql; src/signin/signin.ts, signin-sql.ts, signin-ops.ts, following the owner's backend conventions). platform-lead agreed 2026-12-11 that this is their permanent home: the Registry stays the writer and source of truth, these are read only on callbacks and admin pages, and identity→login must be strongly consistent at first sign-in. No D1 mirror. Until sh-durability's applyAspectMigrations lands, the aspect applies its own idempotent 0001; afterwards it's a spread.
5. **Never link by email.** A newcomer whose verified email an existing identity already uses is refused (`email_in_use`) and told to sign in as before and link. Why: a generic OIDC provider (or a GitHub account with a since-transferred address) could otherwise take over an account.
6. **Join policy:** open | domains | invite, default **invite** (a fresh instance lets nobody in but the claimer). Domains and invites match verified emails only. Existing accounts can always sign in; revocation is how to keep someone out.
7. **First admin:** `ADMIN_CLAIM` (secret, set by sh-setup's command) and `/signin/claim?code=`. The code is checked at start (timing-safe) and the claim recorded atomically in the Registry with the account's creation (or, for an existing identity, with site_admin set on the Account DO, emitting an `account edited` event for the index). Once claimed, no code works. Rotation (setup `--new-claim`) just works, because the current secret is compared. `GET /api/signin` tells setup whether the claim is open.
8. **Usernames are chosen on first sign-in** (suggested from GitHub's login / preferred_username / email local part). Why: logins are permanent (the Account DO is keyed by login).
9. **Unlink never removes the last identity** (409). Token sign-in stays for agents and as people's recovery path.
10. **Pages:** /signin (providers + token form), /signin/username, /signin/refused, /signin/claim, /settings/sign-in, /settings/instance/sign-in (design-director: one settings place with an "Instance" group, not /admin). design-pages' layout (proposal/design-director/pages @ beaed3c0) is what to build on.

## Subrequests (charter)
- start: ≤ 2 (discovery when not cached in the isolate; authenticate for "link").
- callback: OIDC ≤ 5 (token, discovery, JWKS, Registry, Account), GitHub 5 (token, user, emails, Registry, Account); "link" + 1 (authenticate).
- join: 3 (Registry, Account create, Account session). GET /api/signin: 0 or 1.
The gateway's budget (16, enforced in serve) would fail any request past it.

## Config names (agreed with sh-setup 2026-12-11)
AUTH_SECRET, ADMIN_CLAIM (secrets); AUTH_GITHUB_CLIENT_ID/_SECRET, AUTH_GITHUB_URL (GHES, optional); AUTH_GOOGLE_CLIENT_ID/_SECRET; AUTH_OIDC_ISSUER, AUTH_OIDC_CLIENT_ID/_SECRET, AUTH_OIDC_NAME. Tests only: AUTH_GOOGLE_ISSUER, AUTH_GITHUB_API_URL.

## What only a real provider can prove
- github.com's PKCE acceptance and error shapes; Google's consent and `hd`; Entra's lack of email_verified (docs say: use Open + Entra assignment); Okta's org vs custom authorization server issuers.

## Dead ends / notes
- First test run died with exit 137: the platform restarted mid-run, not a code failure.
