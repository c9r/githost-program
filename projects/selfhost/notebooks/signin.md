# Sign-in: GitHub, Google, OIDC, first admin, join policy

*(sh-signin, started 2026-12-11. githost references are to branch signin/1 off main 50c603ee unless a SHA is given.)*

## Where it stands (2026-12-12)
- **Landed on githost main at 19a4f161** (47efb90d..19a4f161), LANDING #146.
- Checks:
  - On 19a4f161: tsc, unit, web, battery (the owner's) and signin are green.
  - ui: 4 Actions shots differ by 28 px, in a seeded run duration. Not a sign-in page, so I left it.
  - The full gate on ad804e4e had every other suite green.
- Since the last record:
  - setup's printed callbacks fixed (/signin/<p>/callback), with tests/selfhost asserting them against callbackUrl;
  - the per-address sign-up limit (managed-lead asked);
  - the second security review's fixes;
  - __Host- cookies over https;
  - the claim code moved out of the URL into a cookie.
- Lesson: `Referrer-Policy: no-referrer` on a page makes browsers send `Origin: null` on its forms, and the same-origin check then refuses them. Use no-referrer only on the response whose URL carries the secret.
- Open, and others' to do:
  - sh-durability: signinRestoreIdentity and export of identities, settings and invites.
  - design-pages: restyle.
  - managed-front: its five commits on top.
  - Only a real provider can prove the round trips (see below).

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
- **Later done (selfhost-lead asked, 2026-12-12):** `__Host-` cookies over https for the session, flow, join and claim cookies. Plain names stay on http, which local development needs. Both names are read, and sign-out clears both, so existing sessions survive the change. The claim link's code now moves into a 30-minute HttpOnly cookie at `GET /signin/claim?code=…`, and the browser is sent on to a clean `/signin/claim`. The code is out of history, and no page sends a Referer. Access logs still see that one GET. Still a caveat: GitHub keeps an address verified after someone leaves a company, which SIGNIN.md documents for Email domains with GitHub.

## Second security review (independent agent, 2026-12-12, on 61dd3fdc..614acd2d)
No high findings. Fixed in e671f1c1:
- (medium) Public `GET /api/instance` woke the Registry unthrottled. It's now limited per address, like anonymous API calls.
- (low) The `as` text on the refused and username pages came from the URL, so a crafted link could put sentences on the instance's pages. It's now shown only when shaped like an email or a username.
- (low) One `as` value was uncapped.
- (low) Leaving `verifiedEmail` out of a policy change silently turned it off. It now keeps its value.
- (low) The limiter failed closed on error. It now lets requests through, as authorize.ts does.
- (nit) Instance names now refuse zero-width and bidi characters, and the subrequest comment is updated.
Found sound: admin authorization; no public leak of domains, invites or emails; join re-checks inside one transaction; busyJoin (fixed path, no forwarded cookies); verified-email enforcement; email and domain matching; CSRF; nothing but the claim makes an administrator; Written semantics.
- managed-lead asked for the per-address sign-up limit (ANON_LIMITER `signup:<ip>`, 429 with the username page, Retry-After 60). It's the binding's 60 a minute. The real brake is that each account needs an identity not yet linked.

## Decisions since (2026-12-11, later)
11. **One product (owner via lead):** githost.ai and self-hosted instances differ only in billing. Join policy is one admin setting everywhere. Anti-abuse applies to every instance: sign-in starts go through ANON_LIMITER per address, and managed-harden is adding a per-address join limit inside Registry.signinJoin (SIGNUP_LIMIT, default 10/hour, as signin migration 2).
12. **Runtime instance settings live in the signin settings table** (selfhost-lead): `name` (default "githost"), edited at /settings/instance/sign-in. The public read is `GET /api/instance`, the same one Registry read as `/api/signin`, which answers `{name, join, providers, claim}`. The domain list stays private.
13. **Under Open, an option requires a provider-verified email** (managed asked; it's general).
14. **Export/restore (sh-durability):** identities, settings and invites are exported. Restore relinks through `signinRestoreIdentity` (theirs, on top of #146), which reuses `SignInOps.link`'s refusals ("other", "full"). No provider tokens are stored anywhere.

## Dead ends / notes
- My frame helper's first versions hung or failed on screencast frames that never came. Frames are now taken from a fresh CDP session per size, with a timeout, and never fail the run.
- Test runs killed by a signal left `acceptance:serve` running; tests/signin now kills the serve's process group on exit.
- First test run died with exit 137: the platform restarted mid-run, not a code failure.

## Sign-in links for existing accounts (sh-signin, 2026-12-14)

**The problem.** The dogfood's owner (made by setup with a token, no linked identity) pressed
"Continue with GitHub" and got "This instance is invite only". GitHub's identity was a stranger:
the account existed, but nothing connected the two. Later, signed in with the token, they still saw
the refusal.

**What landed** (githost; see LANDING for the SHA):
- `POST /api/admin/signin/links {login, hours?}` → `{login, url, expiresAt}`; `DELETE …/links/<login>`.
  `GET /signin/link?code=` moves the code into an HttpOnly cookie (30 min or the link's rest,
  whichever is less) and redirects to `/signin/link?for=<login>`; the page offers every provider
  with intent `account`. The callback runs `Registry.signinUseLink` in one transaction.
- Decisions, all mine per the brief:
  - one link per account, only its hash stored; issuing again replaces it (the simplest revocation);
  - 24 h by default, 1–168 h; the dogfood uses 1 h and issues a fresh one every start;
  - the join policy doesn't apply: an administrator chose the account;
  - an identity already linked to someone else is refused (`linked_other`) and the link stays
    usable, so the person can try another provider; a full identity list likewise;
  - used on an administrator's account, it claims an unclaimed instance (the dogfood owner case:
    nobody else should be able to claim it afterwards).
- **No sign-in while signed in, and no silent linking** (the owner overruled my first fix,
  2026-12-14: "You definitely shouldn't silently automatically link accounts. You should not be
  able to login again while logged-in. Account linking needs to be an explicit action from the
  appropriate place in Settings."). My first version linked a new identity to whoever was signed
  in when they pressed Continue with GitHub; that's gone. Now:
  - a start (signin, account or claim intent) from a signed-in browser redirects to `/signin`
    without touching the provider;
  - a callback for any intent but `link` that reaches a signed-in browser changes nothing
    (redirects to `/signin`; a sign-in link stays unused), and `/signin/join` likewise;
  - `/signin` signed in says "You're already signed in", as whom, with Continue, Sign-in methods
    (Settings, intent `link`, the only linking path) and Sign out; no form;
  - `/signin/link` signed in says to sign out first;
  - the refused page still redirects anyone signed in to `/`, so Back can't show a stale refusal.
  The cost: one session check (start, callback, join) only when a session cookie is present.
- **error=state.** Two causes. (1) The dogfood serves PUBLIC_ORIGIN=http://localhost:7800; a tab at
  127.0.0.1:7800 starts the flow there, the provider returns to localhost, and the state cookie
  isn't there. Now a start whose browser Origin isn't PUBLIC_ORIGIN is sent to PUBLIC_ORIGIN's
  `/signin?error=host`, which says so, before the provider. (2) Back into a provider that
  auto-approves (GitHub, an app already authorized) replays a spent state; the `state` text now
  names that.
- The invite-only refusal tells existing account holders: ask for a sign-in link, or sign in as
  before and connect the provider under Settings → Sign-in methods.

**Dogfood** (dogfood-setup.ts step 1b): while the owner has no linked identity and a provider is on,
each start issues a 1-hour link with the administrator credential and writes it only into
ROOT/secrets/signin.html (0600, a meta refresh), then `open`s that file's path. The link never
reaches argv, stdout or a log (dogfood-start.test.sh checks the code is in no log). An older
release without the route answers 404 and setup says to use the token.

**Testing notes.** Astro escapes `'` as `&#39;`, so page-text checks avoid apostrophes. Under load
~160, Chrome over CDP took >30 s to start: connect timeouts are 180 s. The mock IdP gained
`remember(area, user)` to mimic GitHub auto-approving an authorized app.

**Where it stands (2026-12-14, before the platform restart).** githost WIP on `proposal/sh-signin/links`: tests/signin all 38 pass (Chromium and WebKit owner path included), fmt, lint and tsc clean; gateway unit has two failures to check (account-key test, a subrequest-count map that likely needs the new signin routes; runners 401 vs 429, likely unrelated). Dogfood setup/start/test changes are committed here, not yet run: dogfood-start.test.sh needs a githost SHA with links on main.

**Landed (2026-12-14, sh-signin).** githost main 060234459 (links; no sign-in while signed in), then fixes forward: 5475a084c (a double cast the gate's sources check refuses), 70f49329b and 273cd1340 (sign-in pages make the same calls signed in or out; the gateway clears a stale session cookie on the way to a refusal), 7101e667b (ui test checks /signin signed out and signed in), plus 5fc6bdcf9 (formatting other files main had red). tests/signin 38/38 on 273cd1340.
dogfood-start.test.sh against githost 7101e667b2b2fff33bf139d74487bece4c115af5: all sign-in link checks pass (link issued into ROOT/secrets/signin.html 0600, code in no log, following it names the owner). One failure is the test setup's: with my clone as DOGFOOD_ORIGIN, the owner checkout took my clone's checked-out branch (uifix) instead of main; from GitHub it is main.
An existing dogfood needs a githost release containing 060234459, not only new tools: `start ROOT TAG SHA` with that release (TAG can be the SHA; githost main is mirrored to GitHub after each landing).
