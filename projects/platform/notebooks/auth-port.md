# The auth Worker port (plat-retire)

Goal (platform-lead, 2026-12-14): `apps/auth` on githost's `project/platform` branch, ported per system-design.md and design/account.md. Its routes and typed clients come first, with fixtures. It holds the only principal key. Its unit and contract suites pass, and it passes assembly with repo and a front on the one-Miniflare serve.

## Plan

1. **Contract (now, before the library lands).** Each piece compiles with nothing but `@cloudflare/workers-types`. Callers code against it.
   - `apps/auth/src/<aspect>/<aspect>.ts`: each route's request and response types.
   - `apps/auth/src/routes.ts`: the route table (method, path, aspect, accepted claims, subrequest bound). worker-config's limits and the bound tests read it.
   - `apps/auth/src/inbound/inbound.ts`: the `githost-wake` and `githost-session-moved` messages, which repo produces.
   - `apps/auth/test/fixtures/*.ts`: typed fixtures, one per route and case. The callee's tests replay them, and so do the callers' client tests.
   - Groups in order of who needs them: (a) account, credential, ratelimit, agent resolution, inbound queues; (b) tokens, connector, sign-in and OAuth service routes; (c) tree, agents, runner; (d) session, usage, budget, transcript; (e) plan, billing, notice.
2. **After `@githost/lib` lands (plat-record):** the clients (`<aspect>-client.ts`, using `fetchDomain`); step 1 moved in from `proposal/plat-retire/account-domain-8`, with the claims stand-in replaced by lib's claims and auth's minting.
3. **Bodies,** aspect by aspect, with logic copied from the gateway as is, and the owner's rulings applied: per-aspect .sql migrations, no subrequest proxy, no test switches, no ambient types, no SYSTEM defaults, no RPC.
4. **Service scope:** sign-in (GitHub, Google, OIDC client side), the OAuth authorization server, the Stripe webhook, the session exchange (cookie → seal), and the queue consumers.
5. **Config** per worker-config.md; the binding and DAG check.
6. **Assembly** with repo and a front on the one-Miniflare serve.

## Settled with others
- plat-fetch: the Account row's siteAdmin is the authority. `signin.admins` is an index plus the first-claim lock: the row is written first, then the index as a must-not-be-lost step. Object names are `a<id>`. auth imports `directory/accounts-d1` and `signin/signin-d1`.
- The inbound queues are `githost-wake` and `githost-session-moved` (worker-config.md).

## Status
- 2026-12-14: branch `proposal/plat-retire/auth-1` from githost `project/platform`.
- 2026-12-14 (plat-retire): the contract is written, groups (a) to (e), on auth-1. `apps/auth/src/routes.ts` has three tables:
  - ACCOUNT_ROUTES: every route design/account.md lists, with what it accepts and its subrequest bound;
  - FORWARDED: public URLs the fronts pass through untouched (sign-in, OAuth, the Stripe webhook);
  - SERVICE_ROUTES: typed, no Domain entered (sign-in settings, invites, identities, POST /accounts, OAuth consent, connections).

  Wire types live in each aspect's `<aspect>.ts`, ported from the gateway with ids where it had logins. Fixtures are in `test/fixtures/`. The contract test checks that each fixture names a table route, that bounds are fixed, and that the inbound validators hold. tsc, oxlint and node tests pass.
  - Decided on the way: OAuth codes and grants stay at the person's Account (the connector aspect), as design/account.md has them. The service scope reaches them in one subrequest, since a code or refresh token names its account.
  - Next: lib's first cut. Move Meter/Bucket/RateState and inbound to `@githost/lib/{ratelimit,inbound}`, drop runtime.d.ts, write the clients, then the bodies. Rebase onto plat-md's per-Worker config (src/index.ts entry, catalog devDeps).
- 2026-12-14 (plat-retire): the contract merged into githost project/platform at a8bf6257 (auth-2, rebased onto plat-md's per-Worker skeleton). It uses that layout: src/index.ts entry, catalog devDeps, tsconfig including the gateway's runtime declarations until lib has them. resources.ts reads consumer batches from routes.ts's CONSUMERS.
- 2026-12-14 (plat-retire): verify's contract after plat-d1's review, as platform-lead ruled (auth-3, d55156737):
  - aud names Workers;
  - the answer is a narrow principal, with no authority;
  - kinds p, s, u and a; every other shape is refused by `verifiable()` with one body;
  - the hash covers the whole text, and the object checks the tail;
  - rows decode through validators.

  Still for the body: the tail-swap test at the object, which also asserts the storage is untouched.
- Waiting on: lib's first cut (plat-record, about 1–2 h), which will take ratelimit and inbound from auth.
- plat-git's Tenant contract (repo-contract-2): Account's side fits. I asked for account/revoked and account/retired to be added to ingest.
- 2026-12-14 (plat-retire): auth now takes its own credential paths on the apex by route, not through web (lead, platform-lead, architect).
  - Branch auth-7, 15ee9d626.
  - PUBLIC_PATTERNS is the one list for the route config and the router's local table.
  - PUBLIC_ROUTES are credential endpoints only. auth renders no HTML, and each row names the web pages it redirects to. web's pages under the routed prefixes move to /join, /join/claim, /join/refused and /connect (agreed with plat-web).
  - Typed service routes are under /service.
  - Logins and RESERVED moved into auth, with "billing" and "connect" added. routes.test.ts holds the patterns against RESERVED.
  - Sign-in client IDs and secrets are all secrets: GITHUB_/GOOGLE_/OIDC_CLIENT_ID/_SECRET, required. plat-md declares them in resources.ts.
- 2026-12-14 (plat-retire): lib-2 is on project/platform (f081c19b8). `proposal/plat-retire/auth-lib-1` is auth on lib, and it replaces auth-clients-1:
  - the typed clients;
  - fixtures as keyed entries that `satisfies Fixture<Body, Answer>`, replayed with no cast: `test/client-cases.ts` gives each fixture its typed call, so a missing case is a compile error;
  - an Organization's construction carries `firstOwner` for plat-git's Tenant.Construct;
  - ratelimit and inbound come from `@githost/lib`, and auth's copies are gone.

  `proposal/plat-retire/auth-bodies-2` stacks the DO SQL for account, credential and ratelimit on top. tsconfigs keep the gateway's runtime declarations until lib-3: with lib's runtime beside node's types, node's Response wins and `json<T>()` goes (reported to plat-record).
- The grant left the seal (architect, 40491094). Seals carry `grantVersion` (null for people). auth delivers the whole grant `{version, scopes, repos, refs, paths, expiresAt} | null` on `account/grant` to the home Tenant: at the agent's construction with version 0, and before answering each NARROWING route. The Account row stays authoritative.
- Next: the AccountDomain class and the account, credential and ratelimit ops and domain. Then verify's minting on lib claims v2, with grantVersion from lib-3.
- 2026-12-14 (plat-retire): `POST /service/credentials/verify` landed (merged as 4c01fcd6b). It's the only verify route: the front's `S(<front>, verify)` is the bearer, and the raw credential is in the body. Session cookies use it too, and their answer carries `viewer`. Sign-out is web → AccountDomain `DELETE /sessions/current`. architect aligned system-design (a0421791).
- Answers to plat-record's mcp asks. Sending them failed ("No agent named …", for platform-lead too), so they're recorded here:
  - **Clients:** every route has one, in `@githost/auth/*-client`. Fixtures are in `@githost/auth/fixtures/*`.
  - **Connector resource:** auth enforces it at verify, keyed by the calling front's service claim. A connector token for another resource gets 401 bad_credentials, so mcp checks nothing itself.
  - **POST /agents plus a session:** these stay two calls (two objects), which is 2 of mcp's 4.
  - **GET /whoami** `{account, session, budget}`: one route on the agent's own Account, no subrequest. It comes in the next contract push.
- 2026-12-14 (plat-retire): `proposal/plat-retire/auth-domain-1` is at 95bd4bb20, on project/platform 4c01fcd6b, ready for review. platform-lead: I couldn't send you this, since messaging says no agent by that name exists. It holds:
  - the DO SQL for account, credential and ratelimit;
  - `GET /whoami`;
  - `GET /site-admin`, the row another Account's administrator check reads, since the seal never says;
  - the AccountDomain class on lib, whose edge is driven by ACCOUNT_ROUTES (src/route-guard.ts). A raw credential is read only where a route accepts one. No credential gets 401, the wrong claims get 403, and an Account never made answers 404 without writing.
  - **Account routes with bodies:** construction (Tenant with an organization's first owner, then Inbox, idempotent on 409 `constructed`, then the row), GET /, PATCH /, and GET /whoami for a person. Every other route answers 501 until its aspect lands.
  - **Tests:** a workerd suite (`apps/auth/vitest.config.ts`, `test/workerd/`) replays the fixtures against the real Domain. It uses fresh keys per run (config/keys.ts) and fakes of repo's Domains that record what auth sent: 18/18. Node tests: 111/111.
  - **Bound changes:** GET / is now 1 and PUT /site-admin is now 2, because an administrator check asks the caller's own Account.
- Still owed in the account aspect:
  - the profile fact to the Tenant, which comes with the Account stream;
  - PUT /site-admin's body, together with signin.admins;
  - an agent's whoami, with session and budget.
- Next: the credential aspect (verify minting, tokens, sessions) and ratelimit.
- 2026-12-14 (plat-retire): auth-domain-1 was merged into project/platform (fd98b021) with the ratelimit and credential aspects:
  - verify signs the seal with the only principal key;
  - tokens mint, rotate and revoke;
  - a session records the token that opened it (`openedBy`), so rotating or revoking that token ends its sessions;
  - retention is an actor message the alarm drains.
- lib-3 landed underneath and turned auth red. `proposal/plat-retire/auth-lib3-1` (a5069040f) fixes it:
  - auth takes lib's runtime and runtime-modules, and nothing from the gateway;
  - a Job in `on` is never a principal;
  - grantVersion is null for people and 0 for agents, until the agents aspect holds the grant;
  - the clients use the structural fetchDomain, and only the transcript-bytes call uses fetchDomainStream, with `AccountStreamAccess`;
  - the client replay moved to `test/workerd/`, because Node's `Response.json()` isn't generic, so a Node fake can't be a DomainResponse without a cast;
  - lib's DomainRequestInit drops `| undefined`, without which no real binding is a DomainStub. plat-git carries the same fix.
- Sends work again.
- Next: deliver `account/grant` per plat-git's tenant-grant-1: `{type, seq, at, accountId, version, grant}`, where grant is `{scopes, repos, refs, paths, expiresAt} | null`. It goes at every agent's construction with version 0, and on every change; an agent the home has no row for is refused with 403 `no-grant`. Then the service scope (`/service/credentials/verify` → Account `/verify`) and the directory writes.
- 2026-12-14 (plat-retire): auth-lib3-1 is merged (project/platform eb6a81b3 is green). `proposal/plat-retire/auth-service-1` (9f8ef80a3) adds the service scope (`src/service.ts`, `src/credential/credential-service.ts`):
  - POST /service/credentials/verify verifies at the Account the tail names;
  - every refusal is the one 401, including an account never made;
  - the other service routes answer 501;
  - the replay sends service fixtures through SELF, minting the body's credential in place of its placeholder.
- Next: the agents aspect, with `account/grant` delivered to the home Tenant at construction (version 0) and on every change (tenant-grant-1). Then directory writes.
- 2026-12-14 (plat-retire): `proposal/plat-retire/auth-agents-1` (cf6c39bd7) is stacked on auth-service-1. It holds:
  - **The Account stream** (`src/stream/`): StreamEvent and a one-row StreamCursor (lastSeq, acked, dueAt). seq is counted in the cursor, never taken from the rowid, so pruning acked events can't reuse a seq. Delivery goes to the home Tenant (the owner's for an agent) under S(auth, "replication"). repo's route takes `replication`, while system-design says `account`; this is asked of plat-git. What a request's own delivery leaves goes on one `stream/deliver` message (must-not-be-lost), with dueAt as the mark.
  - **An agent's grant** (`src/agents/`): an AgentGrant row at the agent's object, made at construction at version 0 and recorded with the account/created fact. PUT /grant only narrows (422 names the excess). It bumps the version, records, and delivers before answering. If delivery fails, the change stands, a retry is queued, and the answer is 503 `grant-undelivered`. Verify seals the row's grantVersion and refuses an expired grant.
  - **The GET /tree contract** for rest (plat-fetch): `Agents.Tree` by ids, with grant and narrowed only for the near. It's a route on the agent's own object, because the owner's object holds only the name index.
- Owed on grants: bumping the version on revoking or rotating an agent token, GET /grant for the chain and administrators, and org owners changing an org agent's grant (the Tenant's role).
- Next: POST/GET /agents (the directory id block, a first token, budget), then the tree body.
- 2026-12-14 (plat-retire): auth-agents-1 and auth-stream-2 are merged. auth-stream-2 tests a Tenant that resends, and an undelivered change tells the owner the agent is paused (repo answers `grant-pending`, per architect 3ad4db8d).
- Proposed `proposal/plat-retire/auth-agents-2` (d9366c104): owned agents. An owner's OwnedAgent table holds names (unique in any case among the live), with AgentIds: the current id block and a kept live count. POST /agents (person self only) holds the name, constructs the agent with its grant, and issues its first token. A held row is finished by a retry. GET /agents pages by name, and GET /agents/:name resolves. auth depends on @githost/directory. The workerd world applies the directory's migrations (readD1Migrations in vitest.config.ts) and seeds people and organizations.
- Proposed `proposal/plat-retire/auth-public-admin` (124d9400b), stacked on it: PublicView carries siteAdmin, at plat-fetch's ask.
- Owed on agents:
  - organization owners creating agents (the Tenant's role);
  - agents creating child agents (the creator's grant and allotment, POST /tree/children);
  - session, usage and budget in the list;
  - grant-version bumps on revoking or rotating an agent's token;
  - GET /grant for the chain and administrators.
- Next: the tree aspect (GET /tree's body).
- 2026-12-14 (plat-retire): two more proposals, stacked on auth-public-admin.
  - `auth-grant-bump` (3a55e262c): revoking or rotating an agent's token bumps its grant version and delivers it. A revoke the home doesn't take answers 503. A rotate always shows its new token, and the agent waits (grant-pending) until the delivery lands.
  - `auth-tree-1` (44035ecfb): an AgentTree row (creatorId, chain ≤ MAX_CLAIMS_CHAIN) made at construction. The create body for a Bot gains creatorId and chain. Verify seals the chain. GET /tree's body gives the grant to the near (self, chain, person owner, site admin).
- Owed on the tree:
  - cascades (retire, revoke) and stops;
  - repo's narrowing feed;
  - POST /tree/children, PUT /creator and agent-made children;
  - organization owners creating agents.
- Next candidates: sign-in (D1 signin plus the directory's createAccount), sessions, budget, plan and billing, the connector and OAuth, the queue consumers (account-inbound), and assembly on the serve.
- 2026-12-14 (plat-retire): auth-docs-1 and the chain through auth-tree-1 are merged (project/platform 7b24bdb46).
- `auth-signin-1` (2020219e4): sign-in's service routes.
  - D1 `signin` schema (migrations/d1-signin): identities by (provider, issuer, subject), settings, invites, admins, and `refusals` for batch preconditions.
  - signin-d1 queries with refusals: admission at 10 identities, stale unlink, claimed.
  - signin-ops rules: admission, policy, name, invites, and unlinking never the last *working* identity. An identity at a provider that's off doesn't count.
  - signin-service, the /service/signin/* handlers. An administrator's route signs `site-admin` for the person and asks their Account (GET /site-admin): 2 subrequests.
  - Default `verifiedEmail` false and join `invite`, as the gateway has them.
  - Test world: it applies the signin schema and empties it per test, and GitHub is the provider on.
  - info's fixture waits on plans.
- Next: the public flow: POST /signin/:provider, the callback, join (directory createAccount), claim, out. Seal and OIDC code from the gateway.
- 2026-12-14 (plat-retire): auth-signin-1 and auth-agent-names are merged (project/platform ed3d63dc9). POST /agents now writes the directory's agents display index with putAgent; its bound is 5.
- `auth-signin-2` (0ac94019f): the browser's sign-in on the apex.
  - Dispatch: public.ts sheds by the row's `shed` (AnonLimiter by address; CredentialLimiter by session hash), then dispatches. Claim, OAuth and billing still answer 501.
  - Seals: signin/seal.ts, `<kid>.<payload>.<mac>` under AUTH_SEAL_KEYS (`[{kid, key}]`, first key seals, all open). The payload carries `use` and `exp`.
  - Providers: signin/oidc.ts is the gateway's GitHub/OIDC code, typed with no casts. signin/providers.ts resolves where each provider is; an OIDC provider without a trusted issuer is off.
  - Flow: signin/signin-flow.ts has start (intents signin and link), callback, join and out. Web's pages are /join, /join/refused, /signin?error= and /settings/sign-in?linked= (sent to plat-web).
  - Join order: directory claim, then identity and invite (one signin batch), then the account's POST /, then the session. The next attempt finishes a join that stopped after the identity: admit's batch now says whose the identity is. Known gap: a crash between the claim and the identity leaves the login claimed and unused (two D1s, no transaction).
  - Bounds raised to the real calls: start 2, callback 6 (GitHub is 3 external calls; OIDC up to 4), join 5.
  - Tests: a fake GitHub (test/fake-github.ts) in the pool's outboundService; a code `fixture:<id>:<login>:<email>` says who signs in. The pool has limiters.
- Next: auth-signin-3, the first-administrator claim. It needs PUT /site-admin ported, writing signin.admins.
- 2026-12-14 (plat-retire): merged into project/platform since:
  - **auth-signin-3** (6f30ece36): the first-administrator claim.
    - PUT /site-admin and POST /signin/claim. The claim is signed in, with the code typed or proven at the start (a sealed `githost_claim` cookie).
    - signin's claimQuery is repeat-safe for the same person.
    - JOIN_REFUSALS is exported for web.
  - **auth-acceptance-2** (a4e66b238): acceptance agents.
    - They are owned agents of the built-in org 1, with login `acceptance/<name>`: POST /acceptance/agents on org 1's Account, and POST /service/acceptance/agents for api.
    - The org is constructed on first use, with firstOwner null.
    - **auth-ownerless-1** later added `ownerless: true` to its Tenant construct, after plat-git's tenant-ownerless-1.
  - **auth-joinkey-1** (d9c55b1dd): the unused-login gap is closed.
    - A join stamps a signin `joins` row and claims the login with that row's key.
    - The same identity's next join takes a stopped claim over (takeJoinClaim). Recovery is 6; join is now 7 with the signed-in check.
    - The sweep is a cron that deletes stale joins rows first, then releases their claims. A crash between the two leaves those claims held.
  - **auth-sweep-1**: the sweep runs every minute, one batch of 100 per run (6,000 an hour).
    - platform-lead asked that a backlog not outrun the sweep. I built a queue follow-up first (a full run sends the next run). plat-md's every-minute cron is simpler and within the bound, so I dropped the queue.
    - A test frees 205 claims in three runs.
    - plat-md added CronResource.subrequests, and check:workers holds crons to the Worker's limit.
  - **auth-session-accepts-1**: Account's /session writes accept service(FRONTS, "session"), as the fronts will seal them.
- Handed over (runner-lead's call): runner-server ports the session, runner, transcript, budget and usage aspects, plus the two inbound consumers.
  - I gave them the shape: aspect files, routes and fixtures first, RunnerQueue only through repo's client, minting only through credential/.
  - I reviewed usage-reach. It had two accounting bugs on the child return, both fixed forward. Pruning the usage rows waits for the session's retention.
- Proposed `auth-signin-links-1` (6aec134f2): sh-signin's 060234459 carried into auth.
  - **Links:**
    - signin D1 `links` (0003): the hash only, one per account. POST/DELETE /service/signin/links (admin, 3).
    - GET /signin/link (2) seals the hash into `githost_link` and goes on to web's /join/link?for=.
    - intent=account's callback links the identity to the link's account and uses the link in one batch (refusals: stale → `link`, admission → `linked_full`). An identity linked elsewhere is `linked_other` and keeps the link usable.
  - **Signed-in browsers:** a start, callback or join from a signed-in browser goes to /signin. Only intent=link connects. This adds a session check, only when there's a cookie, so callback and join are 7.
  - **error=host:** a start whose Origin is the request's own origin, but not PUBLIC_ORIGIN, goes to PUBLIC_ORIGIN/signin?error=host.
  - **Not carried:** "a link on an admin's account claims the instance". In auth only the claim makes an administrator.
  - **Owed by others:** web's /join/link page (plat-web), and api's /api/admin/signin/links.
- Next: assembly on the one-Miniflare serve; the remaining tree work (org owners creating agents, POST /tree/children, cascades, retireAgent); plan and billing; connector/OAuth.
- 2026-12-14 (plat-retire, later):
  - **Reviews:**
    - runner-server's usage-reach and runner are approved after fixes: an auth-only allotment path, user-only runner registration, and retired owners refused.
    - Runner registration is user-only because a connector principal passes isSelf. Keep that in mind wherever a route trusts isSelf with something a connector shouldn't do.
  - **auth-signin-links-1** is merged. Its fixture fix (65acfcf1f) still needs a merge.
  - **Proposed `auth-oauth-1`:** the OAuth 2.1 server for mcp.
    - The connector aspect (connector/0001).
    - Verify of `ghu_` tokens seals a `connector` principal for aud ["mcp"] only.
    - The service scope's authorize, token, metadata, consent and connections.
    - The client document is fetched from public addresses only, with no loopback test switch: the tests use an https fake on the pool's outbound (test/fake-client.ts).
    - Owed:
      - revokeAll on account revoke or retire, once the cascade is wired;
      - web's /connect;
      - mcp's protected-resource metadata.
  - **Proposed `auth-agents-accepts-1`:** POST /agents takes S(front, "agents") on the person's seal.
- Next: assembly on the one-Miniflare serve (plat-d1 is assembling git with auth), then the tree work, plan and billing.
- 2026-12-14 (plat-retire, evening):
  - **Merged at 6eb458f93:**
    - auth-connector-cascade-1. AccountOps.endAccount revokes or retires the account together with every connector grant and token, in one transaction.
      - verify and the token endpoint already refused an ended account at read time, so there was no live hole. This makes the end durable across a restore.
      - Nothing calls endAccount yet. The tree's POST /revoke and /retire are only declared in routes.ts, and their port must go through it.
    - auth-connections-view-1. GET /service/connections adds redirectUri and endsAt.
  - **Proposed `auth-upgrading-1`:** the directory's or signin D1's schema-guard refusal ("upgrading") is answered 503 with Retry-After, through one errorResponse shared by auth's three entries.
    - Before this it was a 500.
    - The signin catches that treated any Refused as full, lost or changed now rethrow it.
  - **Assembly (serve:system on 6eb458f93, battery with the large repo skipped):** 1 passed, 12 failed.
    - The battery's first step stops at POST /acceptance/agents. auth's takeIdBlock gets Refused("upgrading") because serve:system applies no D1 migrations.
    - That's plat-md's, and platform-lead has asked for it from config/workers.ts's D1 list.
    - **Lesson:** run assembly on a fresh fetch. My first run was on a stale tip, and its api stub's 503 looked like a serve bug.
  - **Connector interop (plat-record writes it, I review):**
    - A `ghu_` token is limited by who verifies it (the service claim's iss must be mcp), not by aud ["mcp"] only. That aud limit broke repo's nested-seal check.
    - The resource comes from MCP_ORIGIN, the same setting mcp's metadata uses.
  - **/agents summary:** listAgents joins runner-server's SessionListed (one row per agent at the owner, generation-guarded, pushed from the agent's queue). It's a LEFT JOIN in the same DO, with no OwnedAgent columns.
  - **runner-server/session:** I approved its runner seal's aud widening to ["repo","auth"], since only three auth routes accept runner claims and each checks runner and owner against the session row. The full review is running.
- Next:
  - the SessionListed join once session merges;
  - the tree port (revoke, retire, restore, creator, children), through endAccount;
  - rerun the battery on serve:system when D1 migrations land;
  - plan and billing.

## 2026-12-14, later (plat-retire)

- **Writer refused under the acceptance holder (fixed, auth-holder-owner-1).**
  - The cause: an acceptance agent's chain is [holder], its creator, and repo's can() takes an agent's role as the lowest over the agent and each chain link. The holder had no standing in ownerless org 1, so every agent's role was none, and a private repo reads as 404 ("repository not found").
  - The grants themselves were right. Granting the holder on each repo wouldn't fit either: api allows up to 100 grants and repo's bulkAccess caps at 100.
  - The fix: auth constructs org 1 with the holder as its first owner.
  - Verified on serve:system: writer push OK, reader read OK, reader push 403, outsider 404, and the log names "w2".
  - Lesson: whoever makes an agent becomes a link in its chain, and every link caps the agent's role.
  - The same run found that repo's RepoService threw on every call under serve:system ("no RepoService in ctx.exports", from selfOf). plat-git fixed that, and the views homeOf noise, in reads-events-1.
- **Tree, first piece (auth-tree-1):**
  - What it does:
    - revoke and restore;
    - the tree aspect (TreeChild, and TreeState with its cascade cursor and backoff);
    - PUT /agents/revoked, which marks the owner's listing;
    - a revoked agent keeps its name.
  - **Why the step costs 9:** the cascade step must fit the alarm's drain budget (maxSubrequests). It makes 1 listing call plus a page of 8.
  - **Still to come:**
    - the /retire saga (tokens, sessions, children rechained, repos transferred);
    - PUT /creator;
    - a front's claim on /retire and /revoke (plat-record's ask);
    - a creator-scoped GET /agents.

## 2026-12-14, evening (plat-retire)

- **Retire (proposal auth-retire-1):**
  - POST /retire answers 202. A session's principal may retire: retiring mints nothing, and an agent retiring its own helpers is the usual case.
  - The tree/step saga does the listing call (1) plus one page of work per step, so STEP_COST stays 9.
  - **Listing:** PUT /agents/listed replaces /agents/revoked and carries {revoked, retired, creatorId, at}. The owner marks the D1 agents row first, then frees the name.
  - **Children:** they move up 4 per step: POST /tree/children at the creator first, so no child is ever without a parent that cascades to it, then POST /tree/rechain at the child.
  - **Repos:** handed back 7 per step, from the owner's Tenant listing, through Repo's guarded transfer.
  - Generation: the retirement's time. Repo's guard (`from` must still be the owner) makes a repeat a no-op, and a timestamp stays newer than any counter a user transfer bumps.
- **Known gaps:**
  - grandchildren keep the retired agent in their chains: it only caps, never widens;
  - org owners (whichMembers) aren't in retire's or revoke's permission checks yet;
  - retire's reason isn't recorded yet.
- **Token bounds (auth-token-bounds-1):** the /tokens routes now count the administrator check (1). An administrator's POST /tokens on a person is GitHub Enterprise's impersonation token, so plat-fetch needs no new route.
- **Assembly:**
  - The writer refusal was the holder having no standing in the org (fixed).
  - RepoService's missing named export: plat-git's repo-export-1.
  - The battery's 429s were anonymous probes draining the per-IP bucket that credential checks also used: plat-md's no-router-5.
  - plat-d1 confirmed 80/80 sequential pushes on the merge.
  - Platform restarts have kept a full battery run from finishing.

## 2026-12-15, night (plat-retire)

- **auth-org-owner-1 (51539a9b4):** an org's owners make its agents (whichMembers, 1) and become each agent's creator; the child is recorded at the creator's Account before the agent counts as made. Revoke, restore and retire admit an owner of the agent's org (1), asked after the free checks. Bounds: /revoke, /restore and /retire 3; POST /agents 6.
- **auth-agents-fronts-1 (14c33034f, stacked on the above):** GET /agents?creator= (agents migration 0005, an index by creator); a caller may read its own creations. Revoke, restore and retire accept S(FRONTS, "agents").
- **Retire's name collisions:** plat-actors' transfer-relist renames a colliding repo inside Repo (`<name>-<agent>`, then -2 to -10). auth's hand-back needs no change; a 409 now means only a non-live owner.
- **Verified email (gateway main):** the behavior held on all four points. The GitHub refusal now says how to fix it on GitHub, with a unit test of GitHub's email handling (main-verified-email-1 10c9fbfd0) and the same message plus a flow test on the port (web-verified-email-1 9d59546c6). Main defaults the setting on when the operator opens sign-up (SIGNIN_JOIN=open) until an admin sets a policy; the port defaults off. That difference is flagged to platform-lead.
- **Reviews:** approved runner-server/blockers (same-owner wake, session/line, usage and budget in the owner's list), with two nits.
- **Next:** plan and billing; Cloudflare Email Sending for invitations and account mail (owner-enabled); usage and budget in listAgents once blockers lands.

## 2026-12-15, later (plat-retire)

- **Landed on githost project/platform this round:**
  - plan, accounts and org tokens;
  - billing, org profile, notices and their delivery to the owners' inboxes (in 74c8cef83);
  - GET /session/:id, with usage and renewedBy (in 3522f0f4a);
  - DELETE /credentials (486eaa97c).
- **Plan:**
  - PLANS is a JSON var, and "" turns plans off.
  - A limit a plan leaves out reaches the Tenant as Number.MAX_SAFE_INTEGER; a plan limiting none of ci, storage or repos is `{unlimited: true}`.
  - `PlanOps.assignPlan` is the one writer, which billing reuses.
- **Billing:**
  - Stripe through fetch.
  - The webhook verifies the signature first, then finds the account by `githost_account_id` metadata or `client_reference_id`.
  - The `billing/stripe` actor re-reads the subscription before it assigns a plan, so an event replayed out of order can't set a stale one.
  - test/fake-stripe.ts lets a test set a subscription's status, which is how a lapse is tested.
- **Notices:**
  - They're stored at the payer's Account and delivered by the `notice/page` actor to the Inbox (subject AccountNotice, reason account).
  - An org's owners are paged 8 at a time from the Tenant's GET /reach/members?role=owner, which accepts auth's `members` service claim.
- **Sessions:**
  - Each session, by id and in the list, carries `usage` (turns, activity, tokens by model) and `renewedBy` (the session that renewed it), for web-account's session page. Session migration 0002 indexes (accountId, renews).
  - A fixture with status 404 leaves its target account unmade (replay.ts's makeWorld), so a "no such row" case at a live account belongs in the aspect's own test, not in a fixture.
- **DELETE /credentials (admin-cut-off):**
  - A site administrator, or the person themselves, ends every personal token, web session and connected app in one transaction. The account stays live and its owner can sign in again; a seal already minted lasts its minute. Bound 1.
  - An agent target gets 422: an agent's tokens end one by one, because each end narrows its grant.
  - A person's agents are left alone, since reaching them all would fan out. POST /revoke is the path that ends the account and every agent it made, and the profile says so.
- **Site administrators in the directory (plat-git's viewer-people-2, reviewed):** putSiteAdmin writes the Account row, then signin.admins, then the directory's `site_admin` display copy, so PUT /site-admin's bound is 3. A repeat brings both copies in line.
- **check:workers locally:** auth's checks pass. Ten fail for git, repo and engine because their wasm builds (apps/git/build, apps/repo/build) were cleaned from the clone; rebuilding needs cargo.
- **Next:**
  - remove /acceptance and the holder once sys-battery's battery runs on real flows;
  - assembly on the one-Miniflare serve when platform-lead allows it.

## 2026-12-15, authority round (plat-retire)

rev-authority's review found the authority gaps below; each fix landed through platform-lead.
- **A1 and A3 (auth-authority-1, merged e0a1c564e):**
  - A fine-grained token makes, rotates and revokes no credential, and creates and restores no agent (`AccountOps.requireFullCredential`).
  - Restore no longer admits the chain.
- **A2 and A1b (auth-authority-2 and -3, with A4; merged 532082056):**
  - A person (or a connector acting for one) in an org agent's chain counts only while still a member of the org. `isChainMember` asks the Tenant (1); an agent in the chain is trusted. Bounds +1 on the session, transcript, budget, retire and tree routes.
  - Runner owner roles, mayRun, revoke, retire and fund take a full credential, and a site administrator's fine-grained token carries no administrator power.
- **A4 (grant-version-1):**
  - `requireFreshSeal` refuses an agent's seal at its own Account when the grant version moved: older gives 401 grant-stale, newer gives 503 grant-pending.
  - A seal presented at another Account isn't compared; the reason is in the comment.
- **Main, the gateway:**
  - main-chain-authority-1 (merged 696459a71) and -2 (merged d9bd88c9f): the same chain membership rule, admin-rank revokes (revoked_by_admin, 403 outranked), and the chain matched by id.
- **A2b (auth-member-left-1, merged 10a402b22): removing a member from an org ends the tokens they made for its agents.**
  - The Tenant queues `reach/member-left`, which sends githost-member-left (repo → auth).
  - The org's Account keeps a MemberLeft row and walks OwnedAgent 8 at a time. Each agent's POST /tokens/made-by revokes Token.madeBy = member and ends the sessions those tokens opened.
  - madeBy is whoever minted the token: the creator, for a first token issued for them; the restorer, for a restore's.
  - Tokens from before the column have madeBy null and aren't swept.
- **Parity rows (tests/parity/authority.ts; auth-parity-1, sent to platform-lead):**
  - Every one of main's checks in auth is now same, different or declined, each with its reason. Only adopt is still missing (A-157 in part, A-181, A-182, A-633).
  - Owners make their agents fine-grained tokens only.
  - Token and grant limits are main's, measured in bytes, and match what the seal carries.
  - A seal expires no later than its token.
  - An administrator's revoke rank is kept in TreeState.revokedByAdmin and passed down the cascade ("cascade-admin").
  - An agent can't take a team's name (the Tenant's teams/which) or a retired agent's name (retired names are kept, which reverses what agents migration 0004 said).
  - **A revoked or retired agent's home is told an empty grant (`homeGrant`),** so what repo judges without a seal (an auto-merge's enabler) refuses it within the reach cache's minute.
  - Declined, with reasons in the rows: backup restore, the synchronous first 8 of a cascade, transcript opt-out (flagged to platform-lead), role reads, and the creator-left stop.
- **A-243 (decisions asked of a revoked account):** D1 accounts already carries `revoked`, written by the tree saga, so the Tenant doesn't need to learn it. The front that resolves the name should refuse a revoked account. Handed to its owners.
- **Lesson:** a change that moves code moves every parity row citing those lines, and gaps.test only checks that the line exists. Re-anchor a row by its line's text at the base, not by line number, and check that the nearest identical line is in the same function. In this round, a common line matched the wrong function three times.
- **Next:**
  - adopt (PUT /creator, the tree/reparent saga), if platform-lead agrees;
  - then the search facts writer.
- **Adopt (auth-adopt-1, sent to platform-lead):**
  - PUT /creator, main's adopt: the person owner or an org owner, on a full credential, adopts for themself. A retired agent gets 409.
  - The child is recorded at the adopter first. Then the agent's creator and chain move in one transaction, and the old creator drops it as a best effort. The old creator's cascade is refused from then on. Bound 3.
  - Its descendants' chains aren't rewritten, as with retire's hand-back.
  - With this, every plat-retire parity row is same, different or declined, and anchored (parity-4).

### Adopt's rechain, as merged (plat-retire, 2026-12-15)

auth-adopt-2 merged. Adopt moves an agent under a user who owns it: the new creator records the child first, then a transaction rechains the agent, starts its rechain saga and queues a tree step, and last, best effort, the old creator drops it. Each call carries a claim acting for the account it records on (an early version got "Only auth records this account's children"). The rechain goes down the tree a page of 8 children per step, compare-and-set on a generation, so a second adopt mid-saga restarts it rather than racing it. `rechain()` now no-ops only when both the creator and the chain are unchanged, which a grandchild's chain needs.
