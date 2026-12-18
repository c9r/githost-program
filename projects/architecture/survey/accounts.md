# Survey: accounts, authority, credentials, agents, budgets and billing

Surveyed 2026-12-17 against the githost clone beside this repository (main as cloned today). Code read: `apps/auth/src/*`
(every aspect), `apps/auth/migrations/*`, `packages/lib/src/{claims,claims-sign,claims-cache,sealed-box,grant,key-names,key-place,known-keys,leaked,audit}.ts`,
`apps/repo/src/{tenant,spend,while-stopped.ts}`, with `apps/api/src/routes.ts`, `apps/repo/src/{keys,codespaces}`,
`apps/engine/src/agent-login.ts` and `crates/githostd/src/runner.rs` where a trail led there. Docs (`docs/api/accounts.md`,
`auth.md`, `billing.md`, `runners.md`) were checked against code, and code wins where they differ. Four readers split the
area and the architect's surveyor spot-checked the load-bearing claims (token prefixes, the Claude stores, the caps/plan
double check, the Remote Control paths). **[?]** marks what wasn't verified.

Verdicts: `github` · `github-renamed` · `duplicate` · `per-case` · `addition`, as in BRIEF.md.

## Headline findings

1. **Four homes for an Anthropic credential.** These are the auth `ClaudeKey` table (`PUT/GET/DELETE /claude-key`,
   `kind: key|token`), the auth `ClaudeLogin` lease table (seeded from env `CLAUDE_LOGIN`), and the Codespaces secrets
   `CLAUDE_CODE_OAUTH_TOKEN` and `REMOTE_CONTROL_CREDENTIALS_JSON`. All four sit beside the general saved-keys store
   (`apps/repo/src/keys`, `/api/repos/:o/:r/keys/:name`), which is itself a second store beside Codespaces secrets.
   PRINCIPLES.md settles the answer: the key goes in a Codespaces secret under Anthropic's name. `ClaudeKey` and the
   saved-keys store are the duplicates, and so is the lease, which holds the same sign-in as
   `REMOTE_CONTROL_CREDENTIALS_JSON`. The rule that only an admin may store a subscription credential is written out in
   three places (`claude-ops.ts subscriptionToken`, auth `codespaces-ops.ts SUBSCRIPTION_NAMES`, repo
   `codespaces-repo-http.ts ACCOUNT_ONLY`).
2. **"Stop" has two meanings, and an agent can be cut off in four ways.** Ending a session is public
   `POST …/sessions/:id/stop` and MCP `stop_agent`. Suspending the agent is public `POST /users/:agent/stop`, auth
   `PUT /stop` and MCP `suspend_agent`. The four agent-level cut-offs are: suspend (`StopMark` with ranks
   agent/person/owner), revoke (`revokedAt`, which cascades), retire (`retiredAt` plus a StopMark), and the computed
   `creator_left`. GitHub has suspension (`PUT /users/{u}/suspended`) and deletion (the `ghost` user).
3. **Three vocabularies for why a session ended.** These are `ending.ts Cause` (20 values), ingest `SessionWhy` +
   `SessionMoment`, and free-text `endedWhy`, plus `SessionFailedWhy`. All of them are cases of Actions'
   `status`/`conclusion` plus a message. `claude-limit`, `claude-login` and `turn-failed` are vendor-keyed causes.
4. **Token prefixes are GitHub's, with other meanings.** Here `gho_` is a web session (GitHub uses it for an OAuth-app
   token) and fine-grained tokens are `ghp_` (GitHub's are `github_pat_`). `gha_`, `ghn_`, `ghw_`, `ghb_` and `ghc_`
   are githost's own. The body has no CRC32 checksum; it ends in `.<version>.<accountId>` instead.
5. **Connector (MCP OAuth) tokens carry the person's whole reach.** The seal has `token: null`, and the only scopes
   are `mcp` and `offline_access`. That is a fine-grained grant missing exactly where GitHub's App user tokens have one.
6. **Agents and money are githost's real additions**, and each earns its place: the agent account with a creator chain,
   the grant (a fine-grained token's shape plus `refs`/`paths`/`makes_repositories`/`agents`), and the per-agent budget
   in micro-USD with allot, fund, inherit-above and reserve. Inside them, though, the budget has grown five ways for
   money to move (allot, fund, back, returned, above/below) and two paths for metering the same spend (B2 and B3 below).
7. **Pricing and limits are configured in code or env where GitHub keeps them as data.** These are the Anthropic
   price table (`usage/prices.ts LISTED`, hard-coded), plans (env `PLANS` JSON), caps (code `DEFAULTS`/`CEILINGS`), and
   rate limits (code `LIMITS`). The agent limit is checked twice: the cap `agents` (422 `too_many_agents`) and then the
   plan `agents` limit (403 `agents_limit`), `agents-ops.ts` lines 1514 and 1531.

---

## 1. Accounts (`apps/auth/src/account`, `names.ts`, repo `tenant/directory`)

| Item | Where | What | GitHub equivalent | Verdict |
|---|---|---|---|---|
| Account kinds | `Account.type IN ('User','Organization','Bot')`, `CHECK ((type='Bot') = (ownerId IS NOT NULL))`; one DO per account `a<id>` | Person, org, agent | `User`, `Organization`, `Bot` | `github`. An agent as an *owned* Bot account is an `addition`; GitHub's Bot accounts are App installations. This is the core of the product. |
| Agent login `owner/name` | `scopedLogin`, `USER_ENDPOINTS`, `RESERVED` | Namespaces agents under their owner; names that collide with `/users/{u}/…` endpoints are refused | none (`name[bot]` for Apps) | `addition`, general. The extra reserved names (`tokens`, `retire`, `budget`, `reach`, `stop`, `usage`…) exist only because githost's own `/users/:agent/*` routes take them. |
| Profile | `GET/PATCH /` → `/api/v3/user`, `PATCH /user` | name, bio | `/user`, `PATCH /user` | `github` |
| `whoami` | `GET /whoami` (MCP `whoami`) | Account, session, budget and grant in one answer | `/user` | `addition`. It overlaps `/api/me`. |
| `/api/me` | api | Principal kind, including the acceptance `admin` | `/user` | `duplicate` of `/api/v3/user` [?] whether still needed |
| Site admin | `PUT/GET /site-admin`, signin D1 `admins` | Instance admin flag | GHES `site_admin` | `github` |
| Org creation | `POST /service/accounts` (`firstOwner`, `ownerless`); public `POST /api/orgs` | Make an org | GHES `POST /admin/organizations` | `github-renamed`. `ownerless` is a `per-case` of backup restore. |
| Non-v3 org routes | `/api/orgs`, `/api/orgs/:org/members`, `/api/orgs/:org/teams…` | Org membership and teams outside `/api/v3` | `/orgs/{org}/members`, `/orgs/{org}/teams` (v3 has these too) | `duplicate` of the v3 routes |
| Placeholder ("imported identity") | `placeholder=1`; `POST /api/v3/orgs/:org/agents/placeholders` | A retired-at-birth agent that authors imported history | GitHub Enterprise Importer *mannequins* | `github-renamed`. It is a Bot rather than a mannequin, under a different name. |
| Built-in `acceptance` org / `acceptance-agents` | `names.ts`, `POST /acceptance/agents`, `/service/acceptance/agents`, env `ACCEPTANCE_TOKEN` | Test harness accounts | none | `addition`, internal, test-only |
| PITR | `POST /pitr`, `/pitr/restart` | Point-in-time restore of an account | none (operations) | `addition`, operations |
| Directory | repo `tenant/directory` tables `repos`, `accounts` | Tenant copy of accounts and repositories for listing and search | `/user/repos`, search | Store is internal; listing is `github` |
| Absent | — | No `/user/keys`, `/user/gpg_keys`, `/user/emails`, `/user/installations`, `/applications/*` | — | missing, not a duplicate |

## 2. Sign-in (`apps/auth/src/signin`, `oidc.ts`, `providers.ts`, `device`, `oauth`)

| Item | Where | What | GitHub equivalent | Verdict |
|---|---|---|---|---|
| Providers | `PROVIDERS = ["github","google","oidc"]`; env `GITHUB_CLIENT_ID/SECRET`, `GOOGLE_*`, `OIDC_*`, `AUTH_GITHUB_URL`, `AUTH_GITHUB_API_URL`, `AUTH_OIDC_ISSUER`, `AUTH_OIDC_NAME` | Federated sign-in | SAML/OIDC SSO | `per-case` of OIDC. `github` is a separate OAuth code path (GitHub isn't OIDC). Google is OIDC plus one Google-only rule: a verified email counts only for `gmail.com`/`googlemail.com` or a matching `hd`. That is a vendor branch justified by security, a case of "which issuer is authoritative for which email domain". |
| Identities | signin D1 `identities(provider, issuer, subject, account_id…)`, `MAX_IDENTITIES=10`; `/service/signin/identities` | Linked external identities | SSO linked identities / SCIM | `addition`, general |
| Join policy | D1 `settings`; `JoinMode = open\|domains\|invite`; refusals `invite domain email_unverified email_in_use` | Who may sign up | GHES built-in auth / signup settings | `addition` (instance admin) |
| Instance invites | D1 `invites(email…)`, `MAX_INVITES=1000` | Email invite to the instance | GHES/EMU provisioning | `addition`. It is not org invitations, though it shares the word. |
| Sign-in links | D1 `links`, `LINK_HOURS=24`, `POST /api/admin/signin/links`, cookie `githost_link` | One-time admin-issued sign-in | none (GHES password reset) | `addition`, general |
| First-admin claim | env `ADMIN_CLAIM`, cookie `githost_claim`, `POST /signin/claim` | Bootstrap the first site admin | GHES first-run setup | `addition` (bootstrap) |
| Join/flow state | D1 `joins`, `refusals`; cookies `githost_signin`, `githost_join`, `githost_session`; `Intent = signin\|link\|claim\|account`; `SIGNIN_ERRORS` (19 values) | Sign-in state machine | — | internal |
| Seals | `signin/seal.ts`: `<kid>.<payload>.<mac>` HMAC-SHA-256 under `AUTH_SEAL_KEYS`; `use ∈ flow join claim link oauth-request device-token` | Short state blobs | — | internal. This is a second signed format beside lib's Ed25519 `v2.` claims; justified, since it is symmetric and auth-only. |
| Device flow | `POST /login/device/code`, `POST /login/oauth/access_token`, D1 `device_grants`; gh's real client id `178c6fc778ccc68e1d6a`; `DEVICE_PERMISSIONS` contents/issues/pull_requests/actions/checks/secrets/workflows: write, 90 days | `gh auth login` | OAuth device flow (RFC 8628) at GitHub's paths and shapes | `github`. Choosing repositories at approval time is an `addition`. |
| Agent browser sign-in | `POST /browser/code` (`ghb_`, 60 s) → `GET /signin/session?code=` → `ghw_` session (12 h, only while the session runs) | Lets an agent's container browser use the web UI as the agent | none | `addition`, general: any agent with a browser |
| Shedding | `public.ts AuthShed = address\|credential`; `AnonLimiter`, `CredentialLimiter` | Load-shedding of public sign-in routes | — | internal |

## 3. Credentials and token formats (`apps/auth/src/credential`, `packages/lib/src/claims*`, `sealed-box.ts`)

**Raw token format** (`credential.ts`: `TOKEN_FORMAT`, `PREFIX_OF_KIND`, `mintToken`): `gh<k>_` + 43 base64url characters
(256 bits) + `.<version>.<accountId>`, with `TOKEN_VERSION=1`. Only the SHA-256 of the whole text is stored. The tail
routes the token to the owner's DO without a lookup. GitHub's format is prefix + 30 + CRC32. Verdict: `github-renamed`.
The account tail is an `addition`, earned by the no-central-lookup design. The checksum is missing.

| Prefix (kind) | What | Store, lifetime | GitHub's meaning of the prefix | Verdict |
|---|---|---|---|---|
| `ghp_` (p) | Personal token, full (`Token.full=1`) or fine-grained | `Token`. A person's tokens default to 90 d, at most 366 d, and a full one must expire. An agent's tokens default to never. A token made on another token ends no later than it (`endGivenBy`). | `ghp_` classic; fine-grained is `github_pat_` | `github-renamed`: fine-grained should be `github_pat_` |
| `gho_` (s) | Web session (cookie) | `Token` kind `s`. 30 d sliding, 90 d cap. | OAuth App user token | `github-renamed`, with the prefix's meaning changed |
| `ghu_` (u) | Connector access token | `ConnectorToken`, 1 h | GitHub App user-to-server | `github` (close) |
| `ghr_` (r) | Connector refresh token | `ConnectorToken`. Rotates with a 60 s grace; the grant lasts 30 d idle, 365 d at most. | GitHub App refresh token | `github` |
| `ghc_` (c) | Connector authorization code | `ConnectorCode`, 60 s | (unprefixed) | `addition`, prefix only |
| `gha_` (a) | Agent session token for its runner | `SessionToken`, 1 h (`SESSION_TOKEN_MS`) | none (`ghs_` is GitHub's `GITHUB_TOKEN`) | `addition`. Closest is an App installation token. |
| `ghn_` (n) | Runner credential | `Runner.hash`. Lifetime not read [?]. | (registration tokens are unprefixed) | `github-renamed` |
| `ghw_` (w) | Agent browser session | `BrowserSession`, 12 h | none | `addition` |
| `ghb_` (b) | One-time browser sign-in code | `BrowserCode`, 60 s | none | `addition` |
| `ghs_` | Refused by auth on sight. The repo job token is now a `v2.` claim. | — | Installation / `GITHUB_TOKEN` | legacy |

- **Verify** (`POST /verify`, `/verify/front`, `/service/credentials/verify`): `VERIFIED_KINDS = p s u a w`. `w` is
  accepted for pages only, `u` only via mcp. Every refusal is the same 401 `bad_credentials`, except an ended agent's
  token, which gets `agent-revoked`/`agent-retired`. Internal.
- **Claims (seals)** (`packages/lib/src/claims.ts`, `claims-sign.ts`): `v2.<b64url canonical JSON>.<b64url Ed25519 sig>`,
  payload `{v, iss, kid, sub, aud, exp, rid}`.
  - Issuers are `auth repo api mcp web git engine`.
  - `KIND_KEYS`: `principal`/`runner` (auth's ring, 60 s), `job` (repo, 24 h), `report` (engine, 24 h), `packs`
    (repo, 6 h), `verdict` (engine, 60 s), `service` (any Worker, 60 s).
  - Principal `sub`: `{kind: user|agent|connector, id, login, owner, chain≤8, token: limits|null, credential, session, grantVersion, stopped?}`.
  - `credential.kind` is one of `signed-in | token | session | browser | connector`.
  - Errors: `grant-stale` 401, `grant-pending` 503, `agent-stopped`, `changeover`, `claims-expired`, `bad-claims`.
  - Equivalent: none (internal). It is JWS-like but not JWT/JWS compact; RFC 7515/8037 is the governing convention.
  - Verdict: `addition`, internal and earned. It is the single internal trust format. Using JWS compact (`alg: EdDSA`)
    would cost nothing [?].
- **Claims cache** (`claims-cache.ts`): seals are cached by `sha256(credential)`, and `forget()` is called on
  `grant-stale`. Internal.
- **Sealed box** (`sealed-box.ts`): `b1.<kid>.<epk>.<iv>.<ct>`, X25519 + HKDF-SHA-256 + AES-256-GCM, with AAD set to a
  context such as `claude-key a<id>`, `claude-login a<id>` or `key <id> <hosts> <headers>`.
  - Equivalent: libsodium `crypto_box_seal`, which GitHub's `secrets/public-key` endpoints use.
  - Verdict: `github-renamed`. It is general, and the one primitive every secret store shares. Note that the API also
    takes `{encrypted_value, key_id}`; whether that is libsodium-compatible for `gh secret set` was not checked [?].
- **Job claim** (`ClaimsJob`): `{repoId, run, job, attempt, perms}`, capped to
  `JOB_PERMISSIONS = contents issues pull_requests checks actions metadata`. Equivalent: Actions `GITHUB_TOKEN` and
  `permissions:`. Verdict: `github-renamed`.
- **Token routes**:
  - Auth: `GET/POST /tokens`, `POST /tokens/full` (only from a session the person signed in to), `DELETE /tokens/:id`,
    `POST /tokens/:id/rotate`, `POST /tokens/replace`, `GET/POST /tokens/:id/agents|runners` (what a token made:
    tables `TokenAgent`, `TokenRunner`), `POST /tokens/:id/exported`, `POST /tokens/made-by`.
  - Public: `/api/v3/user/tokens…`, `/api/v3/users/:login/tokens`, `/api/v3/agents/:owner/:name/token`.
  - GitHub has no public API for creating PATs. Verdict: `addition` (the API) over a `github-renamed` object. "What
    this token made" is an `addition`, earned by revoking a stolen token.
- **Token ending** (`ending-ops.ts`, `ending-sql.ts`; tables `TokenEndingWake`, `EndingAgent`):
  - The agents whose last token is ending report `week` and `day` warnings to the root person. The person gets one
    gathered notice and can carry them on (`PUT /tokens/ending`).
  - `madeWith: revoked|gone` flags agents made with a token that has since been revoked.
  - Equivalent: GitHub's "token expiring" email. Verdict: `addition`, a consequence of `endGivenBy` (agents' tokens
    end with their maker's).
- **`X-Githost-Token-Permissions`** header (docs/auth.md) beside a fixed classic `X-OAuth-Scopes`. Equivalent:
  `X-Accepted-GitHub-Permissions` (GitHub's name for the fine-grained header). Verdict: `github-renamed` [?] for
  whether the semantics match.
- **`instance_export`** permission (`INSTANCE_PERMISSIONS`): only on a site admin's own expiring signed-in token, alone,
  with `repositories: []`. Equivalent: GHES migrations / `site_admin` scope. Verdict: `addition`.

## 4. Grant and permission model (`packages/lib/src/claims.ts`, `grant.ts`, `apps/auth/src/agents`, `tree`, repo `tenant/reach`)

- **Permission names**:
  - `TOKEN_PERMISSIONS = contents issues pull_requests checks actions secrets variables repository_hooks administration metadata organization_projects workflows`.
  - `GRANT_PERMISSIONS` = those plus `agents`. Levels are `read|write`.
  - `metadata: read` is implied and `workflows` is write-only, both as on GitHub.
  - Compared with GitHub's fine-grained PAT and App permissions, these are GitHub's names. GitHub has many more
    (deployments, environments, pages, codespaces_*, secret_scanning_alerts, members, …) and an `admin` level on some
    org permissions.
  - Verdict: `github`, as a subset. `agents` is an `addition`, general (it is the permission to make and steer agents).
- **Token limits** (`TokenLimits`):
  - `permissions`, `repositories` (`all` or ≤100 ids), `refs` (≤20), `paths` (≤64), `expiresAt`, `agentsOrg`.
  - `refs`/`paths` are an `addition`. They have no GitHub equivalent (GitHub would use rulesets plus CODEOWNERS), and
    they earn their place for agents.
  - `agentsOrg` is a `per-case` of a fine-grained PAT's *resource owner*, narrowed to `agents: write` only.
- **Full vs fine-grained**: a full token (and a session) gives the account's whole reach, like GitHub's classic token or
  session. A full token can be made only while signed in, never from another token. That anti-escalation rule is an
  `addition`.
- **Agent grant** (`AgentGrant` in auth; `agent_grants` in the repo Tenant; `GET/PUT /api/v3/agents/:owner/:name/grant`):
  - The same shape as a token's limits, plus `makes_repositories` and `budget_usd` at creation, with a `version` (409
    `grant-changed`).
  - Equivalent: a GitHub App installation's permissions plus repository selection.
  - Verdict: `github-renamed` (App installation permissions). Its `refs`/`paths`/`makesRepos` are additions.
  - Reusing a fine-grained token's shape is the right call. Note that `budget_usd` rides in the grant body but is stored
    in the budget aspect.
- **Delegation rules** (the core `addition`):
  - The creator chain (≤8).
  - "Grants don't nest": a child may be wider than its maker. Repository roles do narrow: an agent acts with the lowest
    role along its chain (`limited_by`).
  - A person's *chosen* grant bounds every agent below (403 `chosen`). When a person narrows a grant, the narrowing
    cascades (`POST /tree/narrow`); an agent's narrowing does not.
  - A *deputy* is any same-owner agent with `agents: write` outside the target's chain. It may steer, fund, stop or
    retire.
  - `grantVersion` in each seal makes a narrowing bite on the next request (401 `grant-stale`, 503
    `grant-undelivered`).
  - Equivalent: none. GitHub Apps don't make Apps.
  - Verdict: `addition`. It is general and what githost is for. That said, "grants don't nest", "chosen" and "deputy"
    are three rules where one ("a delegate gets at most what its delegator was given by a person") might do; that is a
    design question for the architect, not a finding of fact.
- **`EMPTY_GRANT` / `ORG_NO_GRANT`** (`agents.ts`): EMPTY_GRANT is the no-access default after a restore; ORG_NO_GRANT is
  contents+metadata read for an org agent with no grant. `per-case` of a default permission set (GitHub's
  `default_repository_permission`, which reach's `base` already is).
- **Reach** (repo `tenant/reach`):
  - Membership, teams, `base` role, direct `access` with `refs`/`paths`, and invitations. Roles are
    `read triage write maintain admin`.
  - Verdict: `github`. Per-collaborator ref/path narrowing is an `addition` (GitHub uses rulesets).
  - Source kinds are `owner org team direct maker grant`. `maker` and `grant` are additions for agent chains.
  - Internal stores: `role_askers` (cache invalidation), `logins` (sort copy), `reach_counts`.
- **Made repos** (`agent_made_repos`): an agent whose grant `makesRepos` reaches what it (or its descendants) made,
  beyond the grant's list. Equivalent: a repository's creator becomes its admin. Verdict: `per-case` of creator access.
  It needed two corrective migrations (`maker_only_gone`, `chain_roles_gone`), a sign the rule was hard to get right.
- **Agent keys** (`agent_keys`, `/reach/key-standing|key-grant|key-saver|agent-keys`): whether an agent may *use* a
  repository's saved keys. It goes with the saved-keys store below, so it is a `duplicate` along with that store.
- **Route guard** (`route-guard.ts`): matches routes; reads the caller as `anonymous|raw|principal|runner|job|service`;
  `requireSignedInFor` (403 `sign-in-required`); a `NARROWING` route list bumps the grant version. Repo side:
  `tenant-auth.ts` (`requireWithin`, `grant-expired`). Internal.

## 5. Secret and key stores (parallel stores)

| Store | Where | What | GitHub equivalent | Verdict |
|---|---|---|---|---|
| Codespaces secrets | auth `codespaces/` (`POST /codespaces/claim`); repo `apps/repo/src/codespaces`; `/api/v3/user/codespaces/secrets`, `/orgs/:org/codespaces/secrets`, repo codespaces secrets; `MAX_SECRETS 100` | User, org and repo secrets sealed to the engine | Codespaces secrets | `github`. Its optional `where` (KeyPlace: hosts/headers/calls the engine's door injects into) is an `addition`, general. |
| Actions secrets | repo `ci/ci-secrets-ops.ts`, `/api/v3/repos/:o/:r/actions/secrets` | CI secrets | Actions secrets | `github` (storage not inspected [?]) |
| Saved keys | `apps/repo/src/keys`, `/api/repos/:o/:r/keys/:name` (+ `/asks`, `/uses`, `/workflows`, `/mirror`, `/agents/:login`); `KeyPlace`; `known-keys.ts` presets (Cloudflare, npm, GitHub, crates.io, PyPI); `key-names.ts` refusals; reach `agent_keys`; `handKeys` on retire; audit `key`, `key-use` | A key plus where it may go and which agents may use it; the agent gets the use, never the value | Codespaces/Actions secrets | `duplicate` of Codespaces secrets with `where` (PRINCIPLES.md names it). Its name rules disagree with the Codespaces path: `key-names` refuses the `CLAUDE*`/`ANTHROPIC*` prefixes, while Codespaces refuses only `GITHOST_`, `GITHOSTD_` and `CLAUDE_ENV_FILE`. The "KeyAsk" notification belongs to this store (outside this area). |
| `ClaudeKey` | auth `claude/` table `ClaudeKey(accountId, box, addedBy, addedAt, kind key\|token)`; `PUT/GET/DELETE /claude-key` → `/api/v3/user/claude-key`; validated by `GET /v1/models` (`key-refused`, `anthropic-away`); `CLAUDE_KEY /^sk-ant-/`, `CLAUDE_OAUTH /^sk-ant-o[ar]t/` | One Anthropic credential per account, for its containers | Anthropic `ANTHROPIC_API_KEY` / `CLAUDE_CODE_OAUTH_TOKEN` as a Codespaces secret | `duplicate` of a Codespaces secret. It is `per-case` (vendor) of "a secret with a place". |
| Codespaces `CLAUDE_CODE_OAUTH_TOKEN` | `SUBSCRIPTION_NAMES` (auth), `ACCOUNT_ONLY` (repo): site admin only, account level only | Subscription setup-token | — | Right home under PRINCIPLES.md. The admin-only rule is `per-case` (Anthropic's terms) and repeated three times. `ClaudeKey kind=token` duplicates it. |
| `ClaudeLogin` lease | auth `claude-login-ops.ts`; tables `ClaudeLogin(box, expiresAt, seed, generation, holder, holderAgent, leaseUntil)`, `ClaudeLoginBoot`; env `CLAUDE_LOGIN` (seed), `CLAUDE_LOGIN_ACCOUNT`, `CLAUDE_LOGIN_PERSON`; routes `GET/POST/PUT /claude-login`, `POST/DELETE /claude-login/lease`; `LEASE_MS` 5 min; answers `given\|held\|refused\|lost`; engine `agent-login.ts` (door host `login.internal`); githostd `claude_login.rs` | The owner's claude.ai OAuth pair, handed to one container at a time, with refreshed pairs written back | none | `per-case` (Anthropic, Remote Control). The general thing would be "a secret that only one holder at a time may use, and whose refresh is written back". It is also a `duplicate` of the Codespaces secret `REMOTE_CONTROL_CREDENTIALS_JSON`, which the code also says is "handed only to its lease's holder". Both paths exist in code today [?] which one is live. |

## 6. Leak detection

- **Scanner** (`packages/lib/src/leaked.ts`): `LEAK` matches `gh[pourcan]_<43>.<v>.<id>` only. It does not match `ghw_`,
  `ghb_` or `ghs_`. `findLeaks`, `redact`, `LEAK_TAIL`. It runs on pushes (in the engine) and on transcripts
  (`transcript-leaks.ts`).
- **Revocation** (`POST /credential/leaked`, queue `githost-credential-leaked`, `/service/credential/leaked`): ends live
  `p`, `s` and `a` tokens and sends notice `leaked:<id>`. `ghu_`, `ghr_`, `ghc_` and `ghn_` match the regex but
  "aren't ended yet" (they come back as `unknown`). That is a gap.
- **Transcript leaks**: an agent's or its chain's own credential is redacted, and revoked if it was split across
  appends. Anyone else's is revoked (4 inline, the rest via `transcript/leaked`).
- **GitHub**: secret scanning (partner auto-revoke), push protection, Actions log masking.
- **Verdict**: `github-renamed`, scoped to githost's own tokens. Third-party patterns (`known-keys.ts` prefixes) are not
  scanned [?].

## 7. Connectors (`apps/auth/src/connector`, `oauth`, `client-document.ts`)

- **What a connector is**: githost acting as an OAuth 2.1 authorization server for one resource, the MCP endpoint.
  - The `client_id` is a Client ID Metadata Document URL; there is no registration.
  - `/oauth/authorize` requires PKCE S256 and `resource = <MCP_ORIGIN>/mcp` (RFC 8707). `/oauth/token` handles
    `authorization_code` and `refresh_token`. `/.well-known/oauth-authorization-server` follows RFC 8414.
  - Code reuse revokes the grant (RFC 9700). `MAX_CONNECTIONS` is 100 per person, people only.
  - Tables `ConnectorGrant`, `ConnectorCode`, `ConnectorToken`.
  - Web and service routes `GET /service/connections`, `DELETE /service/connections/:id` and `/connector/grants`.
    There is no `/api/v3` path.
- **Equivalent**: GitHub's OAuth App / GitHub App user authorization at `/login/oauth/authorize`, "Authorized OAuth
  Apps", and `DELETE /applications/{client_id}/grant`. The governing convention is MCP authorization (OAuth 2.1, CIMD,
  RFC 8707/8414).
- **Verdict**: `github-renamed`, which is correct to follow MCP's convention since MCP governs here.
- **Gap**: a connector acts with the person's *whole* reach (`token: null`). It needs a fine-grained grant (the same
  `TokenLimits`) chosen at consent, which is what GitHub Apps' user tokens have.
- **Device flow vs connector**: two OAuth servers at two path families, `/login/*` (GitHub's) and `/oauth/*` (MCP's).
  Justified, since each matches its client's convention. Note it.

## 8. Agents and their lifecycle (`apps/auth/src/agents`, `tree`, `stop`, `session`, repo `while-stopped.ts`)

### Agent-level states and acts

| Act / state | Where | Effect | Who | GitHub equivalent | Verdict |
|---|---|---|---|---|---|
| Make | `POST /agents` → `POST /api/v3/user/agents`, `/api/v3/orgs/:org/agents`; tables `OwnedAgent`, `AgentTree`, `AgentIds` | Bot account with creator, chain, grant, budget and first token | Person, org owner, or an agent with `agents: write` | Bot / App | `addition` |
| Suspend ("stop the agent") | auth `PUT/DELETE /stop`; `POST/DELETE /api/v3/users/:agent/stop`; MCP `suspend_agent`, `lift_suspension`; table `StopMark(rank agent\|person\|owner, why, lifted)` | Its tokens may only read, push `ended/<agent>/…`, or call `whileStopped` routes (403 `agent-stopped`). Its session is stopped; children stay; budget untouched. Starting a session lifts it. | Chain/deputy (rank agent), person owner/site admin (person), org owner (owner); lifted by same rank or above | GHES `PUT/DELETE /users/{u}/suspended` | `github-renamed`. Ranks, the read-and-save allowance and `ended/` branches are additions. The public path name collides with session stop. |
| Revoke | `POST /revoke`, `POST /api/v3/agents/:owner/:name/revoke`, `DELETE /api/v3/user/agents/:login`; `revokedAt`; `POST …/restore` | Every token ends, cascading to all descendants (`TreeCascade kind revoke`); session stopped; restore brings back only that agent | Person owner, org owner, site admin (not the chain, contrary to accounts.md on reassign) | GHES suspend + revoke tokens | `duplicate` of suspend (a second, harder cut-off). The descendant cascade is the `addition` that distinguishes it. |
| Retire | `POST /retire` → `POST /api/v3/users/:agent/retire`, MCP `retire_agent`; `retiredAt`, StopMark `"retired"` | Permanent. Tokens end (the stopping session keeps 1 h to save). Children move up to the creator. Open work is handed back (`POST /hand-back`, `handed_from`, reasons `assign`/`review_requested`). Budget remainder is `returned`. Later mentions go to the nearest active ancestor (`retired_mention`). The name is never freed. | Creator, chain, owner, org owner, deputy, site admin; a session may | Delete user → `ghost` | `addition` / `per-case` of account deletion that keeps the identity. It earns its place by handing work back. |
| Creator left the org | `agents-left-ops.ts`, `POST /agents/member-left`, `TreeStopped {reason: "creator_left"}`, table `MemberLeft` | Computed stop of an org agent; tokens the member made end; owners get one notice | — | none | `per-case` of the agent-cap rule ("at most what its creator can"). A fourth cut-off state. |
| Adopt | `PUT /creator` → `POST /api/v3/users/:agent/adopt`, MCP `adopt` | Caller becomes creator, chain rewritten | Owner, org owner, agent with `agents: write` | ~transfer App ownership | `addition` |
| Reassign | `POST /tree/children/:id/reassign` → `POST /api/v3/users/:agent/reassign`, MCP `reassign`; `TreeMove kind reassigned`, carries the allotment | Hand a report to a sibling | Its creator | none | `addition`. It overlaps adopt (both rewrite the creator). |
| `TreeMove kind "passed"` | `tree` migrations | Legacy: a stop passed children up (removed in githost#71) | — | — | dead, remove |
| Remove folder | `POST /remove` → `POST /api/v3/users/:agent/remove`, MCP `remove_folder`; runner job `remove` | Delete a folder in the agent's home on its container | Stop standing, never the agent | none | `per-case` (disk full / permission incident) of "run a maintenance job on an agent's machine" |
| `while-stopped.ts` | `whileStoppedOf(routes)`, `whileStopped` flags on route tables | The non-GET routes a suspended agent may still call | — | none | `addition`, the enforcement side of suspend |

### Session states (`apps/auth/src/session`)

- **States**: `Session.state IN ('starting','running','asleep','stopping','ended')`. One live session per agent (partial
  unique index). The compact list state adds `unheard` and `none`. `SessionFailedWhy = turn | wake-refused | start`.
  `SessionPending = guide | runner`.
- **Acts**:
  - start: `POST /api/v3/users/:agent/sessions` with `{runner, goal, message, role, repos, fresh, resume, size, image, remoteControl}`;
  - resume (same `nativeId`);
  - renew (`…/renew`, a new session in the same folder);
  - stop (`…/sessions/:id/stop`, MCP `stop_agent`; 1 h until forced end);
  - wake (`…/wake`, with a wake-check trust rule `no-session|not-trusted|budget|running|waiting`);
  - goal/role (`PATCH …/sessions/:id`, delivery reason `goal`);
  - mod start (`POST /session/mod`, `SessionCause {kind: "mod", repo, run, hook, event, …}`);
  - undo.
- **Equivalent**: a union of Copilot coding-agent sessions, Actions jobs (`queued/in_progress/completed`) and
  Codespaces `Shutdown/Available` with `POST /user/codespaces/{n}/start|stop`. Renew ≈ re-run; stop ≈ cancel, though
  this one keeps the work.
- **Verdict**: `github-renamed`. The state names are githost's. `asleep`/`wake` matches Codespaces stop/start most
  closely, so Codespaces' names (`Available`, `Shutdown`, `Starting`, `ShuttingDown`) are the candidates.
- **Ending vocabularies** (`duplicate`, three of them):
  - `session/ending.ts Cause` has 20 values: `stopped stop-unconfirmed retired revoked renewed budget claude-limit machine-lost fetch-failed role-unread no-machine machine-minutes never-taken claude-login disk-full memory-failed turn-failed wake-refused start-failed ended`.
    It comes with `Next = restart|fund|wait|none`, plus `PATTERNS` regexes that guess a cause from runner text.
  - repo ingest `SessionMoment = started resumed waiting failed remote-control ended` and
    `SessionWhy = limit turn wake-refused start stopped retired revoked renewed runner-lost budget`.
  - free-text `endedWhy` (`"stopped; its runner didn't finish stopping within the hour"`, `"forgotten"`, `"failed: …"`).
  - All are cases of Actions `conclusion` (`cancelled`, `startup_failure`, `timed_out`, `failure`, …) plus a message.
  - `claude-limit`, `claude-login` and `turn-failed` are `per-case` (vendor) of "model provider refused or limited".
  - `remote-control` as a *moment* is `per-case` (Anthropic Remote Control) of "the session has a link to attach to".
- **Claude-specific session fields**:
  - `HARNESS = "claude-code"` (hard-coded): `per-case` of a runtime label.
  - The `RemoteControl` table, `Session.remoteControlUrl` (session migrations 9 and 10), `/session/ends.remoteControl`
    and `requireMaySetRemoteControl` gated on `CLAUDE_LOGIN_PERSON`: `per-case` of "attach to a live session".
  - `waitsUntil` + `MAX_WAIT_MS` 8 days for a Claude usage limit: `per-case` of provider backoff.
  - The Remote Control sleep *exemption* from the brief was not found in auth, engine `container-life.ts` or githostd.
    Today githostd puts Remote Control sessions *to sleep* when the login lease is lost (`runner.rs` `lose_login`).
    The exemption may have been removed already, or may live somewhere unread [?].
- **Session queues**: `githost-wake`, `githost-session-moved`, dead letters to `githost-dead`; DO messages
  `session/prepare|stop|retire|waited|line|listed`. Internal.
- **Notifications to the maker** (Inbox, subject `AccountNotice` or `Session`, reasons `account`/`state_change`):
  `ended` (folded per incident), `wake-refused`, `waiting`, `resumed`, `role-refused`, `disk`, `removed`. Reason `goal`
  to the agent, `retire`. These are `addition`s on GitHub's notification shape, and the per-kind list is per-case of
  "the session's state changed". One `state_change` with the session's state and cause would carry them all.

### Runners (`apps/auth/src/runner`)

- **Tables**: `Runner(kind 'local'|'container', capacity 1–64, hash, agentId)`, `RunnerPlacement`, `RunnerAllowed`,
  `RunnerAllowedChange`. `CONTAINER_RUNNER = "githost"`.
- **Routes**: `/api/v3/user/runners…`, `/api/v3/orgs/:org/runners…`; the runner protocol under `/api/runner` (jobs
  `start wake fresh stop retire resume remove`).
- **Pick refusals**: `none full offline no-container(off|no-key) not-allowed`.
- **What it is**: a person's or org's machine (githostd) or githost's per-agent container, hosting agent sessions.
- **Equivalent**: Actions self-hosted runners (`/orgs/{org}/actions/runners`, registration tokens, runner groups);
  container ≈ hosted runner or Codespace.
- **Verdict**: `github-renamed`. It is also a `duplicate` concern: CI runners also live under `/api/runner/ci`, so
  there are two runner concepts on one credential family [?] whether registration is shared.
- `no-key` ties container availability to an Anthropic key: `per-case` (vendor) of "a required secret is missing".
- Stale doc: runners.md says the `retire` job isn't sent; it is (`session-ops.ts`).

### Transcripts and stream

- **Transcripts** (`apps/auth/src/transcript`, R2 `transcripts`; tables `Transcript`, `TranscriptPart`, `…Whole`,
  `…Retention`, `…Tail`; `GET …/sessions/:id/transcript[.jsonl]`):
  - Limits: 90 days, 512 MiB, per-repo `keptDays`.
  - Equivalent: Actions job logs with log retention.
  - Verdict: `github-renamed`. The `.jsonl` "whole" download link ≈ GitHub's 302 to an expiring log URL.
- **Stream** (`apps/auth/src/stream`; `StreamEvent`, `StreamCursor`; `POST /replication/deliver`):
  - An ordered outbox from Account to Tenant. Events: `account/created|renamed|profile|deleted|plan|caps|revoked|retired|grant|chain|session`.
  - Equivalent: none (internal). Verdict: `addition`, infrastructure. It follows the backend skill's own-queue
    pattern [?].

## 9. Budgets (`apps/auth/src/budget`)

All amounts are integer micro-USD (`1 USD = 1_000_000`). `null` means unlimited. Equivalent overall: GitHub budgets
(`/organizations/{org}/settings/billing/budgets`, per SKU or cost center, real dollars, can stop usage). GitHub has no
per-actor budget.

| Item | Where | What | Verdict |
|---|---|---|---|
| Budget + ledger | the ledger; `GET/PUT /budget` → `/api/v3/users/:agent/budget`, MCP `budget`, `set_budget` | Per-agent ceiling; headroom = budget − spent − allotted | `addition`, earned: agents spend autonomously. GitHub's budgets are the nearest name. |
| Fund | `POST /budget/fund` (idempotency key, Stripe-style); MCP `fund` | Add money; resumes a budget-stopped session | `addition` |
| Return on retire | ledger `return`/`returned` | Unspent goes back to the creator | `per-case` of funding parts |
| Pace and low | `budget-low-ops.ts`, `BudgetPace` (5-min slots), `BudgetLow`; `BudgetHorizon = soon\|day\|spent`; queue `budget/low` walks up the chain | Warns when money will run out within ~45 min (`SOON_HOURS` 0.75) or a day | `github-renamed` (budget alerts), pace-based rather than percentage-based |
| Readers | `GET /budget/reader(s)` | Who may see an agent's money (gates repo spend) | `per-case` of access control (GitHub: billing manager) |
| Notifications | Inbox reason `budget`; news `exhausted\|funded\|low\|lowered`; subject `Session` (agent) or `AccountNotice` (person); audit why `budget-spent` | — | `addition` (a notification reason) |

## 10. Usage, pricing and spend (`apps/auth/src/usage`, repo `spend`)

| Item | Where | What | GitHub equivalent | Verdict |
|---|---|---|---|---|
| Price table | `usage/prices.ts LISTED` ("as of 2026-12-15", Claude models only), `DEAREST` $10/$50 per Mtok for unknowns, `SUFFIX` regex (`us.anthropic.`, dates, `[1m]`), cache-write ×1.25/×2 | Prices tokens | Copilot premium-request multipliers, roughly | `per-case` (Anthropic) of "a price list", and hard-coded. It belongs in configuration or data, keyed by provider. |
| Per-turn report | `POST /session/usage` (plugin); `UsageTurn`, `UsageModel`, `UsageTotal`, `UsageReport(listMicroUsd, toolMicroUsd)`, `UsageDay`; charge = max(list, harness-reported) | Records and charges spend | Copilot usage metrics | `addition` |
| Engine-metered | `POST /usage/claude`, `UsageMetered` | The engine counts each Claude call for container agents, which wins once it arrives | — | `duplicate` path for the same spend as the per-turn report. A turn may be double counted at the switch [?]. |
| Spend by goal / by rule | `UsageGoalTotal`, `UsageCauseTotal`; queues `usage/goal`, `usage/cause` | Cost per issue and per mod/assignment rule | Actions workflow timing, roughly | `addition` / `github-renamed` |
| Days | `GET /usage/days` → `/api/v3/users/:agent/usage`, `/usage/goals` | Daily spend | Billing usage report (`/organizations/{org}/settings/billing/usage`) | `github-renamed`. GitHub's billing usage route isn't implemented. |

## 11. Plans, billing, caps, rate limits, notices

| Item | Where | What | GitHub equivalent | Verdict |
|---|---|---|---|---|
| Plans | env `PLANS` JSON (`{default, grace, plans:{name:{label, price, stripePrice, limits}}}`); `LimitKey = ciMinutes\|storage\|repositories\|agents`; `DEFAULT_GRACE 1.1`; off when unset | Operator-defined plans | Free/Pro/Team/Enterprise; `plan` on `/user`, `/orgs/{org}` | `github-renamed`. Env is a reasonable home for operator config. The `agents` limit is githost's. |
| Plan assignment | `PlanAssignment(source stripe\|admin, reason)`; `/api/v3/user/plan`, `/orgs/{org}/plan`, `/api/v3/admin/accounts/{login}/plan` | Which plan an account is on | `plan` object | `github` object, `addition` routes |
| Plan limit enforcement | Tenant `tenant/usage`: `limits`, `usage`, `usage_periods(ci_seconds, engine_seconds)`, `reservations(push\|release-asset\|artifact\|cache-entry)`, `ci_charges`, `ci_notices`; refusals `storage_limit`, `repositories_limit`, `ci_minutes_limit` | Meters storage, repositories and CI minutes per payer | Actions minutes and storage, `/actions/cache/usage` | `github`. `/usage/minutes/admit` charges agent container time to CI minutes, a `per-case` that GitHub doesn't have (it is closer to Codespaces compute hours, GitHub's own separate meter). |
| Plan warnings | `PlanWarning.code storage_warning\|ci_minutes_warning`, levels 80/100; queue `githost-usage-notice` | Usage alerts | Email at 75/90/100% | `github-renamed` |
| Stripe | `billing-stripe.ts` (no SDK; `STRIPE_API_VERSION`); env `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PORTAL_CONFIGURATION`; tables `Billing`, `BillingSubscription`, `BillingEvent`; `/billing`, `/billing/checkout`, `/billing/portal`, `/billing/webhook` (events `checkout.session.completed`, `customer.subscription.*`, `invoice.paid`, `invoice.payment_failed`) | Sells plans only; budgets are never billed | none via API (Stripe's convention governs) | `addition`, vendor-keyed but the only payment path. A sole, optional integration rather than a per-case. |
| Caps | `caps.ts CapName = organizations\|agents\|tokens\|runners\|repositories\|requests`, `DEFAULTS`/`CEILINGS` in code; `Cap`, `CapChange`; `/api/v3/admin/accounts/:login/caps` | Anti-abuse ceilings per account, whatever the plan | none public (GHES admin limits) | `addition`. `agents` and `repositories` are a `duplicate` of plan limits (checked twice, with different status codes). `requests` is really a rate-limit setting. The Tenant redefines `MAX_REPOSITORIES=1_000`. |
| Rate limits | `ratelimit/`: `LIMITS` core 5000, graphql 5000, web 2000, writes 80/min and 500/h; `RateBucket`, `RateWrite`; `X-RateLimit-*`; `GET /api/v3/rate_limit` | Primary and secondary limits | `/rate_limit`, `X-RateLimit-*` | `github`. The `web` bucket is an `addition`. |
| Per-agent rate caps | `RateCap`; `PATCH /api/v3/user/agents/:login {rate_limit}` | Owner throttles an agent | none | `addition` |
| Owner's shared bucket | `POST /rate/lease`, `RateLease`, sized by cap `requests` | Agents draw from their owner's allowance, so making agents can't multiply it | GitHub Apps' installation limits, loosely | `addition`, earned |
| Anonymous limit | `AnonLimiter` 60/min/IP | — | 60/hour | `github-renamed` (different numbers). Docs name `VerifyLimiter`, code has `CredentialLimiter`. |
| Notices | `notice/`: `Notice(noticeKey, title, url, at)`; `GET /notice`, `/notices`, `POST /notices/usage`; `/api/v3/user/notices`. Free keys: `usage:<metric>:<level>:<period>`, `billing:<eventId>`, `leaked:<id>`, token ending, member-left | Account-level messages with no repository, also delivered to the Inbox as `AccountNotice` (reason `account`) | none (GitHub emails these) | `duplicate` of notifications. Every notice is already an Inbox thread, so `/user/notices` is a second list of the same thing. The `AccountNotice` subject type is an `addition`, needed because GitHub's threads all belong to a repository. |

## 12. Audit (`apps/auth/src/audit`, `packages/lib/src/audit.ts`, repo `tenant/audit-*`)

- **What it is**: `act`, `byCaller`, `following`. Actor kinds are `user agent connector account`; through is one of
  `signed-in token session browser connector`. Delivered to the Tenant via queue `audit/deliver` and read at
  `GET /api/v3/orgs/:org/audit-log`.
- **Equivalent**: org audit log. Verdict: `github`.
- **`AuditWhat`**: `repository account role shut-out member base-role team team-member invitation grant token key key-use computer-use rule bypass webhook visibility owner agent stop funds creator goal export push-protected import sign-in`.
  GitHub's audit actions are `<category>.<action>` (`org.add_member`, `personal_access_token.request_created`, …).
  Verdict: `github-renamed` [?] whether the API answers with GitHub's `action` names.
- **`AuditWhy`**: `budget-spent maker-shut-out maker-left agent-retired revoked-above supervisor-stopped reassigned start-undone window-ended key-deleted …`.
  An `addition` (cause), the "cause" primitive from PRINCIPLES.md. It is general.

## Unsure / not verified

- Whether `ClaudeLogin` or `REMOTE_CONTROL_CREDENTIALS_JSON` is the live home of the Remote Control sign-in, or whether
  a move from one to the other is half done.
- The Remote Control exemption from container sleep named in the brief: not found in the files read.
- Whether metering through both `/session/usage` and `/usage/claude` can double count a turn.
- The `ghn_` lifetime, Actions-secret storage, and whether CI runners and session runners share registration.
- Whether `/api/me` and the non-v3 `/api/orgs*` routes are still used by web.
- Docs drift found: accounts.md says the new creator after a reassign may revoke (code: `requireRevoker` doesn't admit
  the chain); runners.md says the retire job isn't sent (it is); billing.md says agent limits answer 403 (the cap
  answers 422 first); auth.md omits `organization_projects`, `instance_export`, `ghw_` and `ghb_`.
