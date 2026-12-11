# Sign-in: GitHub, Google, OIDC, first admin, join policy

*(sh-signin, started 2026-12-11. githost references are to branch signin/1 off main 50c603ee unless a SHA is given.)*

## Where it stands
- githost `signin/1` @ 19e36346 (pushed, not landed): gateway flow, store, API, pages, mock IdP, e2e suite (tests/signin, all passing, real browser + axe), docs/SIGNIN.md, a `signin` gate step. Security review done and fixed (below). Gate running. Landing waits for sh-durability's migrate.ts (then: drop my Text rule and sql.d.ts, 0001 as plain CREATE TABLE, append to REGISTRY_MIGRATIONS) and design-director's word on the frames.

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

## Security review (independent agent, 2026-12-11, on be089271), and what changed (19e36346)
- **Open redirect (medium, fixed):** `next=/\t/evil.com` passed the `//` and `/\` checks; browsers strip tabs, so it became `//evil.com`. Now one shared helper (gateway src/signin/next.ts, used by web too) refuses any control character or backslash and requires the path to resolve to our origin. Tested with tab, newline, `/\`, `//`.
- **Claim not bound to its code (low, fixed):** rotating ADMIN_CLAIM didn't stop a claim already started. The flow and join cookies now carry sha256(code), compared with the current secret at callback and join. Codes under 32 characters never claim; claim starts go through ANON_LIMITER.
- **Pending cookie could exceed 4 KB (low, fixed):** name, suggest and emails truncated before sealing.
- **Hardening applied:** identities keyed by (provider, issuer, subject), so repointing a provider doesn't sign anyone in as an old account. For Google, company-domain addresses count only with a matching `hd` (gmail.com as is). Providers must be https (http only on loopback). ASCII-only emails. ID tokens with `crit` refused. Referer fallback when Origin and Sec-Fetch-Site are both absent. Linked identities capped at 10. The unlink guard counts only identities whose provider is still enabled at the same issuer.
- **Not done, recorded:** the `__Host-` prefix for the session cookie (it would change the existing cookie shared with web and every test; worth doing as its own change); the claim code in the GET URL reaches logs (single use; the page's Referrer-Policy is same-origin and the redirect's no-referrer); GitHub keeps an address verified after someone leaves a company, which is documented as a caveat of Email domains with GitHub.

## Dead ends / notes
- First test run died with exit 137: the platform restarted mid-run, not a code failure.
