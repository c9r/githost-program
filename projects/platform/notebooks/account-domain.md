# The Account Domain: aspect map (plat-retire, 2026-12-14)

The new Account Domain is written fresh beside the old `Account` class (do-actor-plan.md, "Decision") on plat-actors' shared module: queue, edge, route tree, typed client, fetch wrapper with budget. Phase 2 is built in from the start:
- the DO is named `ACCOUNT_PREFIX + id`;
- tokens carry `.<v>.<id>`;
- URL names resolve through `accountKeyByName`;
- owned agents live with their owner (piece 3);
- every await is accounted for (do-convention.md §3).

Behavior is ported, structure isn't. The HTTP suites and tests/battery are the spec.

## What the old class is (survey of account.ts, 4,724 lines)

- **~40 tables over 14 concerns.** The knot is the single `account` row: profile plus ~20 columns of owner, tree, work and rate state, written by seven concerns.
- **Other shared tables:**
  - `agents` (the owner's list), also written by the sessions and usage modules;
  - `tokens`, also written by retire;
  - `counters` (team ids and the agent count);
  - `team_members`, also written by org member removal;
  - `orphan_jobs` (org, drained by the tree).
- **The alarm** runs the owner backfill, then one page of the first pending item: cascade, narrowing fill, orphans, retire, rechain, notices, transcript merge. Then the outbox, retention, warnIfLarge and the Stripe queue.
- **Calls out:** other Account DOs (children, creator, owner: revokeTree, addChild/dropChild, markAgent, profile, setAgentsCreator, restoreChain, creatorBack/Left, pickRunner, agentSessionState, agentUsage, the plans payer), Repo (access, handBack), Tenant (repoPage), Inbox (asleep, openWork), D1, the events and deliver queues, R2 (transcripts) and Stripe.

## Aspects

Each aspect owns its tables, and no table is written by two aspects. The alarm's pending work becomes typed messages on the shared actor queue.

| Aspect | Owns | Routes (its part of the edge) | Notes |
|---|---|---|---|
| `account` (composing) | `account` (id, login, type, name, bio, site_admin, base_role, created_at, revoked_at, retired_at) | create, profile, setProfile, restore | the class, lifecycle, migrations, dispatch, the queue drain |
| `credential` | `tokens`, `session_tokens` | verify, createToken, createPersonalToken, listTokens, revokeToken, revokeAll, openSession, endSession, signIn, sessionToken | id-tailed versioned tokens; refusing a login-tailed token readably (piece 5) |
| `connector` | `connector_grants`, `connector_codes`, `connector_tokens` | connectorCode, connectorToken, verifyConnector, list, revoke | |
| `ratelimit` | `rate`, `rate_writes`, `rate_caps` (out of the account row) | rateLimit, setRateLimit, chargeLate | |
| `tree` | `tree` (owner_id/type, creator, chain, grant, stopped), `children`, `narrowed`, `orphan_jobs`, `orphaned` | children, reparent, restoreChain, setGrant, creatorLeft/Back, retirement, retire, revokeTree | cascade, retire, rechain, narrowing and orphan walks become queue messages with a generation (the cascade fix's lesson) |
| `agents` | `agents` (the owner's directory: id key, name, creator_id, retired_at, live-name UNIQUE), id block state | addAgent, agentMade, agentKey, dropAgent, markAgent, setAgentsCreator, agentsPage | **piece 3 lives here**: id blocks, `owner/name` resolution. The page joins the `*_listed` tables below; it writes none of their columns |
| `org` | `members`, `teams`, `team_members`, `team_repos`, `memberships`, `team_ids` (out of counters) | ownerView, members/teams pages, setMember(s), removeMember, team CRUD, team members and repos, recordMembership, memberships, forgetRepo | removeMember queues the tree's orphan work as a message instead of writing `orphan_jobs` | **Superseded: membership leaves Account; see "Account side of the the reference platform contract".**
| `invitation` | `repo_invitations_in`, `org_invitations`, `org_invitations_made`, `org_invitations_in` | hold, drop, invite, accept, remove, list | stored holders carry ids (the stored-row by-login sites go) |
| `runner` | `runners` | add, list, get, pick, remove, setCapacity, verifyRunner | |
| `session` | `sessions`, `session_tokens`, `session_state`, `session_guides`; on the owner's side `session_listed` (agent id PK, state, since, runner) | start, undoStart, stop, goal, role, wakeable, moved, heard, wakeCheck, list, compact | ported from sessions-sql.ts as is (runner-server: only src/runners writes these). setSessionRole's inline `DELETE FROM session_guides` moves into SessionsSql.clearGuide. An agent's session change reaches its owner as a queued message that writes `session_listed` |
| `usage` | `session_usage`, `session_turns`, `session_reports`, `agent_usage`; owner side `usage_listed` (agent id PK, usage, activity, activity_since) | usage, report, agentUsage | ported from usage-sql.ts as is; owner side by queued message |
| `budget` | `budget`, `budget_ledger`; owner side `budget_listed` (agent id PK, budget) | V9's routes | ported from budget-sql.ts as is; owner side by queued message |
| `transcript` | `transcripts`, `transcript_parts`, `transcript_gone` | check, append, page | merge and retention as queue messages; R2 |
| `plan` | `plans_*` | planUsage, setPlan, admit/charge, storageRoom, repoLimit, pushCheck | the payer is the owner by id |
| `billing` | `billing`, `billing_subscription`, `billing_event` | view, checkout, portal, acceptStripeEvent, cancelForDeletion | Stripe; its actor messages join the shared queue |
| `notice` | `notice_pages` | accountNotice | |

The shared module, not Account, provides the outbox (`meta`, `repo_events`), `_retention` and `account_queue`.

## Cost, by aspect

These include porting the behavior with its edge cases, aspect tests against a real DO SQL context, and interleaving tests (do-convention §4):

| Aspect | $ |
|---|---|
| account (composing, edge, client, migrations wiring) | 30 |
| credential (with piece 5's tokens) | 35 |
| connector | 12 |
| ratelimit | 10 |
| tree | 45 |
| agents (without piece 3) | 20 |
| org | 35 |
| invitation | 20 |
| runner | 10 |
| session | 30 |
| usage | 12 |
| budget | 10 |
| transcript | 15 |
| plan | 20 |
| billing | 15 |
| notice | 8 |
| callers moved to the typed client (~150 sites; piece 2's URL-name lookups go here) | 30 |
| behind the switch: battery twice, the suites, cutover with the dogfood runbook | 40 |
| **total** | **~397** |

Piece 3 (owned agents' directory, id blocks, capped owner lookups) adds ~$30 if plat-retire builds it. **Proposal:** plat-fetch builds piece 3 *as the `agents` aspect's directory part*, against this map, since it's that design. plat-retire builds the rest.

Headroom now is ~$190, so the Domain needs about **$200 more**.

**Order of work:**
1. account + credential + ratelimit, which is what verify needs.
2. tree + agents.
3. org + invitation.
4. session + usage + budget + transcript + runner.
5. plan + billing + notice.
6. callers, then the switch.

Each lands behind the switch with the battery run twice.

## The owner-side listing (runner-server's note via plat-md, 2026-12-14)

The old `agents` table carried columns that three runner concerns wrote: session_state/since/runner, usage/activity/activity_since, and budget. In the Domain, each concern owns a small `<aspect>_listed` table in the owner's DO, keyed by the agent's **id** (not login). It's written only by that aspect's receiver for a queued, idempotent message from the agent's DO, carrying the agent's generation so a stale update can't overwrite a newer one. The agents page (and the runners' listing) read them with a join, as named read-only cross-aspect reads. So one writer per table holds, and `agents` is the directory alone.

## Conformance to the owner's backend skills (plat-retire, 2026-12-14)

Built to backend-client, -actor, -types, -domain, -aspect, -routing and -sql as written: `Account.Ref = {accountId: number}`; DomainAccess `{AccountDomain, token}` (the skill's PascalCase binding name, which plat-md's binding pass gives the namespace); clients address through the Ref, never a bare stub; Context past the gate; POST `/` the only construction; HttpError for every non-2xx; message payloads named per `<aspect>/<action>`, dispatched by prefix with a throwing default; migrations as `.sql` files per aspect.

Known departures, each with its reason. The list sent with every SHA is the complete one:
1. **`getByName("a" + id)`, not the bare id.** The prefix keeps the new class's names apart from the old class's (`idFromName(login)`) for as long as both run behind the switch.
2. ~~The sealed claims in their own header~~: withdrawn. Per architect's authority.md correction, the seal rides in `DomainAccess.token` under `formatAuthorization` unchanged. Account receives the raw token (it's where verify mints), every other Domain the seal, and each edge tells them apart by prefix. Ops take `ContextAccess {context, claims: Claims | undefined}`; `undefined` is anonymous, and actor receivers run with `{context}`.
3. **Owner-side `<aspect>_listed` rows are written by queued messages from the agent's DO,** not by a request. They are a cross-DO denormalization, and a message is idempotent and generation-keyed where a request would race.
4. **Column naming,** only if githost's lint or shared helpers force snake_case. Otherwise the skill's camelCase is used in the new tables.

**Receivers and failure (lead's decision, 2026-12-14; notes/review-domain-module-2026-12-14.md).** A throwing receiver stops the drain, as backend-actor says. So every Account receiver that calls out catches the *expected* failure, records it on its own row, enqueues a scheduled successor with backoff, and acks. That covers delivery to another Account, Repo, Tenant or Inbox; D1; R2; and Stripe. Only a bug or a broken invariant throws. The contract's outgoing-call table names, for each message, what it catches and where it records it.

**Acting for someone (plat-d1's points, required; carrier.md "Revised after reading the skills").** Every Account message enqueued on a principal's behalf, such as revokeTree, the cascade, markAgent or the session → owner listing, stores that principal's id in its payload. Its cross-Domain call carries service claims naming Account, the purpose and the principal acted for, and the target re-checks. Account's own edge refuses a seal from outside and accepts only service seals whose `aud` names `a<id>`; the raw token is accepted only on verify's route. The contract's tables name the principal each message stores.

---

# The contract (architect's seven points; plat-retire, 2026-12-14)

Written from a survey of every public method of the old class (all 120-odd, their callers, failures and outgoing calls). Terms are the skills': `Account.Ref`, `Def`, `Val`, `DomainAccess`, `ContextAccess`, and `Claims` from auth/claims.ts.

## Types

- `Account.Ref = { accountId: number }`, the D1-assigned id. The DO is `AccountDomain.getByName(accountDoName(accountId))`, which is `"a" + accountId` (departure 1). `aud` entries are built by the same env.ts helpers, so the stub name and the audience can't drift (plat-record).
- `Account.Def = { accountId, login, type: "User" | "Organization" | "Bot", name, siteAdmin, baseRole, ownerId: number | null, creatorId: number | null }`. Def extends Ref: the id comes from D1 before the DO is constructed.
- `Account.Val = Def & { bio, createdAt, revokedAt: number | null, retiredAt: number | null }`.
- `Account.DomainAccess = { AccountDomain, token: string | undefined }`. `token` is one of three things: a raw credential (only on the credential-exchange routes below), a seal from verify, or a service seal from a sender module. `undefined` means anonymous.
- `Account.ContextAccess = { context, claims: Claims | undefined }`. Actor receivers run with `{context}`, no claims. A message stores the id of the principal it acts for as data, never claims. A receiver that calls into another Domain mints S(account, purpose, for: id), and the target re-checks against its own policy, so a principal revoked between enqueue and run loses the write (carrier.md point 1; plat-d1, plat-record, platform-lead).
- **Claims kinds used here:**
  - **P**, a principal (user, agent or connector), with its id, owner id, chain, scopes and repository list;
  - **S(Domain, purpose, for)**, service claims from another Domain, naming the principal acted for;
  - **J**, a job.
  - Anonymous is `claims: undefined`.
- **Every route's claims must have `aud` ∋ `a<accountId>`.** Otherwise the answer is 401, the same as a bad seal. The gateway refuses a seal that arrives from outside, and Account refuses a raw token on any route except the four exchange routes.

## 3. Construction

- **POST `/` is the only route that runs on an unconstructed DO.** The caller is S(gateway, "create") after the D1 claim. The route inserts the entity row, applies migrations and spreads every aspect's.
  - 409 if the account is already constructed.
  - 422 if the Def is malformed.
- **Every other route 404s, with `type: "not_found"`, when `init` finds no entity row.** It writes nothing: no schema, no KV, no alarm. The old class's constructor writes the schema for any name it's touched by, and nine methods wrote rows unchecked (addAgent, agentMade, addChild, holdRepoInvitation, holdOrgInvitation, recordMembership, dropOrgInvitation, chargeLate, sessionHeard's KV). All of those are now behind the gate.
- **Tests:**
  1. A forged `gh*_<secret>.1.<id>` for an id never constructed answers 401 Bad credentials from the gateway. Its POST /verify reaches the 404, and `listDurableObjectIds` gains nothing.
  2. A Ref with a wrong id reaches another account's gate. If that account exists, the seal's `aud` doesn't name it, so the answer is 401. If it doesn't exist, the answer is 404. Never 200.
  3. Every route, called on an unconstructed id, answers 404 and writes no storage.

## 2. verify: the one place the seal is minted

`POST /verify`. Its `token` is the raw credential (`gh<k>_<secret>.<v>.<id>`, `u` connector tokens, `gha_` session tokens), and its body is `{ aud: string[], rid: string }`. Only the gateway calls it.

The route:
1. Finds the token by hash in `tokens`, `session_tokens` or `connector_tokens`.
2. Checks revocation and expiry, and the retired agent's last hour.
3. Charges the rate limit.
4. Refuses an `aud` with more than 5 entries, or with any entry that isn't a well-formed `<kind><id>` (`a`, `i`, `r` or `t` followed by digits). That answers 400 to the gateway.
5. Mints `Claims` with `auth/claims.ts`'s `mintClaims`, under the signing slot that `INTERNAL_SECRET_SIGNS` selects (`acceptedSecrets(env)[0]`), so a rotation switches signing deliberately while the open side accepts both. The label is "githost/claims/v1". **`exp` is Account's own `Date.now() + 60 s`.** No caller-supplied time is taken (plat-d1). `rid` is the one passed in.

It returns `{ seal, verified }`, where `verified` is today's `Verified` minus secrets.

**Errors:**
- 401 `bad_credentials`: unknown, revoked or expired; also an org account or a version mismatch.
- 429 or 403 `rate_limited`.
- 404 for an unconstructed account, which the gateway answers as 401 `bad_credentials`, with a body identical to any other bad token.

**The old-format token's readable refusal is decided at the gateway on format alone,** before any lookup: a login-tailed `gh<k>_…` without `.<v>.<id>`. So it answers the same for every login, and tells nobody whether a login exists (plat-d1's point 3). It never reaches verify.

The other three raw-token routes are `POST /sessions` (signIn), `POST /connector/token` and `POST /runner/verify`. plat-record owns the format and the open side; plat-d1 reviews the module as a whole.

## 1 and 4. Routes: accepted Access, the check, and errors

"Check" is what the aspect runs. Today most checks are in the gateway caller, and they move to the aspect here; the gateway only resolves names to Refs. Every route can also answer 401 (bad seal, `aud`) and 404 (gate); those aren't repeated. Old returns map like this: `false`/`null` → 404 unless noted, refusal strings → the status given, a thrown "not an organization" → 404 `not_an_organization` instead of a 500.

### account
| Route | Access · check | Errors |
|---|---|---|
| POST `/` create | S(gateway,"create") | 409 exists, 422 |
| GET `/` profile | anonymous for public fields; P self/owner/admin adds private ones | — |
| PATCH `/` setProfile | P self | 422 |
| POST `/restore` | P admin, self (rotate) or owner | 404 missing/retired |
| PUT `/grant` setGrant | P admin | 404 not an agent, 409 set already |
| POST `/pitr`, `/restart` | P admin | 422 |

### credential
| Route | Access · check | Errors |
|---|---|---|
| POST `/verify` | raw token | above |
| POST `/sessions` signIn | raw token | 401 |
| POST `/sessions/oidc` openSession | S(gateway,"sign-in") after OIDC | 404 missing/non-user, 403 revoked |
| DELETE `/sessions/current` endSession | P self (session token) | — |
| POST `/tokens` createToken (+ personal) | P self, owner, chain ancestor, org owner or admin; S(gateway,"acceptance") | 404, 422 refused (grant or count), 409 revoked |
| GET `/tokens` | same principals | — |
| DELETE `/tokens/:id` | same principals | 404 no such token |
| DELETE `/tokens` revokeAll | P admin or self | — |
| POST `/sessions/:id/token` sessionToken | R, the runner principal, checked against the session's runner | 409 ended, 404 no session |

### connector
| Route | Access · check | Errors |
|---|---|---|
| POST `/connector/codes` | P self (a signed-in person) | 403 not a live user |
| POST `/connector/token` | raw (code or refresh) | 400 OAuth `invalid_grant` etc. |
| GET `/connector/grants`, DELETE `/connector/grants/:id` | P self | 404 |

### ratelimit
| Route | Access · check | Errors |
|---|---|---|
| POST `/rate/late` chargeLate | S(gateway,"rate") for the verified account | — |
| PUT `/rate` setRateLimit | P admin, or the agent's owner (checked here as today) | 404 |
| GET `/rate` | P admin | — |

### tree
| Route | Access · check | Errors |
|---|---|---|
| POST `/revoke` revokeTree | P admin or owner; S(account,"cascade",for) from the parent | — |
| POST `/retire` | P creator, chain member, owner or admin; org owner via ownerView (a request, below) | 403, 422 not an agent |
| PUT `/creator` reparent | P owner or org owner; S(account,"retire") | — |
| internal only: `tree/*` messages (addChild, dropChild, restoreChain, creatorLeft/Back, children fill) | S(account, purpose, for), arriving as a POST `/messages` that enqueues | — |

### agents (directory; piece 3 is plat-fetch's)
| Route | Access · check | Errors |
|---|---|---|
| POST `/agents` addAgent (+ made, drop on rollback) | P owner or chain; P admin | 409 exists, 422 full/team, 403 plan refusal |
| GET `/agents` agentsPage | P self, org member | — |
| GET `/agents/:name` agentKey | P owner/member; S(gateway,"resolve") | 404 (same body as a made-up name) |
| `agents/mark`, `agents/creator`, `*_listed` | S(account, purpose, for) message | — |

### org
| Route | Access · check | Errors |
|---|---|---|
| GET `/view?subject=&chain=` ownerView | S(repo,"access",for); P any (a public org's base facts) | — | **Superseded: access reads the org's Tenant.**
| PUT `/base-role` | P org owner or admin | 404 not an org, 422 |
| PUT `/members/:id`, POST `/members` (owners at create) | P org owner or admin; S(gateway,"create-org") | 404 not an org | **Superseded: the org's Tenant.**
| DELETE `/members/:id` | P org owner, or the member themself | 404 not a member | **Superseded: the org's Tenant.**
| GET `/members`, `/members/page`, `/teams...` | P member (Tenant never calls Account: its member copy comes only from Account's replication/deliver, in seq order) | 404 not an org | **Superseded: the org's Tenant.**
| POST/DELETE `/teams[/:slug]`, team members, team repos | P org owner (repos: S(gateway,"grant") for repo admin) | 409 taken/agent, 404 no team, 422 not a member | **Superseded: the org's Tenant.**
| DELETE `/repos/:id` forgetRepo | S(repo,"delete") | — |
| PUT `/memberships/:org`, GET `/memberships[/:org]` | S(account,"membership") (the member's copy); P self | 404 | **Superseded: no member copy; "my orgs" is a home-Tenant display view.**

### invitation
| Route | Access · check | Errors |
|---|---|---|
| POST/DELETE `/invitations/repo[/:id]` hold/drop | S(gateway,"invite",for repo admin) | 422 holder full |
| GET `/invitations/repo` | P self, agent owner or org owner | — |
| POST `/invitations/org` inviteMember, GET, DELETE `/:id` | P org owner or admin | 422 limited, 404 |
| POST `/invitations/org/:id/accept`, held list, hold/drop held | P invitee or its owner; S(account,"invite") for the held copy | 404, 422 holder full |

### runner
| Route | Access · check | Errors |
|---|---|---|
| POST `/runners`, PUT `/runners/:id/capacity`, DELETE `/runners/:id` | P self person, or org owner | 403 an agent or revoked, 422 full, 404 |
| GET `/runners[/:id]` | P self or org member | 404 |
| POST `/runner/verify` | raw runner credential; mints R | 401, 429 |
| POST `/runners/pick` | S(account,"session",for) from an owned agent | 422 no runner |

### session, usage, transcript (runner-server's code ported; check `mayRun` = admin, person owner or chain)
| Route | Access · check | Errors |
|---|---|---|
| POST/DELETE `/session`, PUT `/session/goal`, `/session/role`, POST `/session/undo` | P mayRun | 404 not an agent/not allowed, 422 revoked/wrong runner/no runner, 409 busy |
| GET `/session[/list]`, `/session/wakeable`, `/transcripts/:s` | P mayRun or self | 404 |
| POST `/session/moved` | S(runner-queue,"moved") | 409 wrong runner (the outbox treats it as told) |
| POST `/session/heard`, `/session/wake-check` | J (the wake consumer) | — |
| POST `/session/usage` | P the agent itself | 403, 404 |
| PUT/POST `/transcripts/:s` check/append | R checked against the session's runner | 409 have/closed, 413 too big, 404 |

### plan, billing, notice
| Route | Access · check | Errors |
|---|---|---|
| GET `/plan/usage` | P self, member, own agent or admin | 404 |
| PUT `/plan` | P admin | 422 |
| POST `/plan/admit-push`, `/plan/push-check`, `/plan/push-size`, `/plan/storage-room`, `/plan/compute`, GET `/plan/repo-limit` | S(gateway or repo, "storage"/"push"/"compute", for); the repo's owner id must be this account or one of its agents | 402 `plan_refused` with the refusal text |
| POST `/plan/charge`, PUT `/plan/repo-storage` | S(repo,"storage") | 402 warnings in the body |
| GET `/billing`, POST `/billing/checkout`, `/billing/portal` | P self person or org owner | 404 off, 402 refusal, 502 Stripe |
| POST `/billing/stripe` | S(gateway,"stripe"), signature verified at the gateway | 200 ignored |

Dead and not ported: `retirement`, `sessionCompact`, `billingCancelForDeletion` (no account deletion), `agents` and `agentCount` (tests only).

## 5. Outgoing calls: request or message

> **Superseded by "5, redrawn" below** (the owner's saga and queue rules, notes/review-domain-module-2026-12-14.md at 0e681770). The request rows still stand; the message rows don't.

| Call | From | Kind | On expected failure (lead's rule) |
|---|---|---|---|
| owner `/runners/pick` | startSession | **request** (the user waits) | 422 no runner |
| owner `/plan/*` (payer) | an agent's plan routes | **request**, one hop | propagates the owner's 402 or 404 |
| owner org `/view` | retire (org-owner check) | **request** | 403 |
| Stripe checkout and portal | billing | **request** | 502 |
| D1 (Registry `setRevoked`, `setRetired`, children fill) | tree | **message** `tree/registry` | records on `tree` and retries with backoff |
| child `POST /revoke` | `tree/cascade` | **message**, one page of children per drain step within the budget, cursor and generation on `tree` | a child's failure is recorded on `children` and retried; the page acks |
| `addChild`/`dropChild` on creators | `tree/reparent`, `agents/made` | **message**, idempotent per (child id, generation) | retried with backoff |
| `restoreChain`, `creatorLeft`/`creatorBack` | `tree/rechain`, `org/orphans` | **message**, paged | retried |
| owner `markAgent`, `setAgentsCreator` | tree, retire | **message** | retried |
| owner `*_listed` (session state, usage, budget) | session, usage, budget | **message**, generation-keyed | retried; stale ones dropped |
| Inbox `asleep` | `session/moved` | **message** (was awaited inline) | retried |
| events queue (outbox) | every writing aspect | **message** `account/outbox`, flushing a cursor | retried |
| deliver queue (notices) | notice | **message**, paged per org | retried |
| R2 transcript merge | transcript | **message** | recorded on `transcripts`, retried |
| Stripe events | billing | **message** (already the old actor queue) | recorded on `billing_event` |

Each message stores the principal id it acts for (plat-d1's point 1), and its call carries S(account, purpose, for).

## 6. Rename: out of scope

There is no rename today (docs/selfhost/upgrading.md says so), and nothing in phase 2 needs one. When it comes, the order is:
1. Claim the new name in the D1 Registry.
2. Update the `account` row.
3. Write a redirect row for the old name in D1.

Ids don't change, so no DO moves. The `account` aspect owns it.

## 7. Big orgs: the Repo-side owner-facts cache stays

`ownerFacts` in the Repo stays in the contract as it is: 60 s per `(owner, subject, chain)`, at most 1000 entries, calls in flight shared, and `fresh` only on a refusal re-ask or a write. So an org's DO sees at most one `GET /view` per subject per window **per repository DO that serves it.** That is not one per request.

Revocation isn't cached: verify runs on every request. If the per-repository fan-in on a huge org ever shows up in a measurement, the next step is a Tenant-side copy, which already exists for members (`memberPage`), not anything in Account.

## Review notes folded in (architect's approval of 2e1961c7; platform-lead; lead's drain correction)

- **`GET /view` is a pure read:** SQL only, with no writes and no other awaits. It counts calls per second per org DO in a metric (`account_view_rps`), and the trigger for moving big orgs' access checks to the Tenant's member copy is written here. **Move when one org's DO sustains more than 50 `/view` calls per second, or when its p99 shows queueing.** Decide on the measurement, not after an incident.
- **Key slots:** verify mints on INTERNAL_SECRET_SIGNS. Every edge opens with both slots (claims.ts; plat-d1 confirms there).
- **A Domain outside `aud` fails loudly.** A route that reaches a Domain its seal doesn't name gets 401 from that Domain, never anonymous. One test covers a route that touches several Domains (repo create in an org: Account `a`, the org's `a`, Repo `r`, Tenant `t`), plus one with a sixth Domain added past the cap.
- **The cutover runbook reissues the dogfood's tokens** (old-format tokens meet the gateway's format refusal once Account flips), so the program's own agents aren't locked out.
- **Message kinds** (superseded in its examples by "5, redrawn"; the kinds rule stands) **(the owner's rule; notes/review-domain-module-2026-12-14.md at a3bc9cea; no dead letters, no requeue).** Each Account message type declares its kind and the reason, in its `-actor.ts`:
  - **May be dropped:** a pointer behind a cursor, where the next cause redoes the work. These are `account/outbox` (the outbox cursor), `tree/cascade` and `tree/rechain` (the generation and cursor on `tree`; the next revoke re-enqueues), `transcript/merge` (parts stay until merged), `*_listed` updates (superseded by the next report) and `notice/page`. They may throw. Six attempts, then dropped and logged.
  - **Must not be lost:** `tree/registry` (D1 setRevoked/setRetired), `tree/reparent` (addChild and dropChild on creators), `agents/mark`, `org/orphans` and `billing/stripe`. These never let a throw out. Each failure is recorded on the aspect's own row with a scheduled successor; one bad item is recorded as refused and the step advances. Tests inject failing outbound calls and show that no throw reaches the queue.
  - Every receiver re-reads what it depends on and never assumes an earlier message ran.

**Guessed names allocate nothing, on every path (platform-lead, confirmed by plat-d1).** Under id addressing, an unknown name has no id. So git, REST, mentions and MCP answer 404 for it without reaching any DO, and the Domain's gate (§3) covers a guessed id. Today git's authorize() reaches `repoStub(name).access()` before any lookup, and both Repo and Account run migrations on start. The test (piece 4, growing piece 2's guessed-names test) makes requests and mentions naming made-up accounts, owned agents, inboxes and repositories over git, REST, mentions and MCP, then checks that `listDurableObjectIds` on ACCOUNT, INBOX and REPO gained nothing. It replaces any interim guard, since nothing deploys before piece 4.


## 5, redrawn: sagas and the queue (the owner's rules at 0e681770; plat-retire, 2026-12-14)

The queue is append, claim and ack. Nothing reads it for its contents, tests included. Where work must not pile up, the owning aspect's row holds a **wake mark** (`wakeAt`, or a dirty flag) beside its cursor. A cause sets it in its own transaction, and enqueues only when the mark goes from unset to set. The handler clears or advances it in the transaction that does the work. A multi-part operation is **one saga message** pointing at a **job row** in the owning aspect. The row records the parts done, and the handler runs them in order. Each part is idempotent and keyed by the job's id and generation, so a re-run reaches the same end.

**How cross-object parts run.** A part that reaches another object is a request through its typed client, with S(account, purpose, for: principal id), and it is quick: one short call into that object's own transaction. A slow or wide part is never awaited at the head. Instead the job row's cursor advances one bounded page per run, and the handler ends the run by enqueueing the **same saga's** successor (scheduled, with backoff after a failure). So the queue holds one message per job at a time, and other messages for this object interleave between pages.

**Failure.** Each saga is must-not-be-lost. Its handler catches each part's failure, records it on the job row (`lastError`, `attempts`, `nextAt`) and schedules its successor. A deterministic refusal (the target is gone, or refuses for good) either reverts the parts done or, for a forward-only saga, records that item as refused and goes on.

### The sagas

| Saga (message) | Job row (owner) | Parts, in order | Rollback | Coordinated at, and why it blocks nothing else |
|---|---|---|---|---|
| `tree/retire` | `RetireJob` (tree): jobId, by, to (who receives), phase, cursor, handed, refused, generation | 1. own credentials revoked and `retiredAt` set (in the request's transaction, before the message) · 2. D1: mark retired · 3. owner's `agents`: mark retired · 4. children handed to `to`, one page per run: the child's `PUT /creator`, the new creator's and the old creator's child lists · 5. work handed back (repositories, the runner job), one page per run · 6. descendants' chains: each child is told, and runs its own `tree/rechain` | **Forward-only.** A revocation can't be un-revoked by a failure elsewhere. A child that refuses for good is recorded in `refused` and listed on the retire's status, and the saga completes | At the retiring agent's own object. It is revoked, so nothing else of its own runs; each run is one bounded page |
| `tree/revoke` (the cascade) | `RevokeJob` (tree): generation, cursor over children, refused | 1. own revocation (in the request) · 2. D1: mark revoked · 3. owner's `agents`: mark revoked · 4. each child, one page per run: `POST /revoke` on the child, which starts the child's own `tree/revoke`. Each object does its own part, and each origin's job row holds its own level | **Forward-only** (revocation). A restore before the cascade ends bumps the generation; the handler sees the bump and stops | At each revoked object, for its own children only, so a wide tree is many short sagas, not one long one |
| `tree/reparent` (adopt, or a hand-back's child) | `ReparentJob` (tree): from, to, phase, generation | 1. this agent's creator and chain set (local) · 2. new creator: add child · 3. old creator: drop child · 4. owner's `agents`: creator set · 5. own children told to rechain | **Reverts** if step 2 is refused for good (the new creator is gone or revoked): undo step 1 and leave the old creator. Steps 3–5 follow the committed truth and are forward-only once step 2 succeeds | At the moved agent. Steps are single short calls |
| `tree/rechain` | the `tree` row's `rechainAfter` cursor + wake mark | one page of own children per run, each told to rechain itself | **Forward-only:** it converges on the chain's truth, and a newer reparent bumps the generation | At each agent, for its own children |
| `org/remove-member` | `MemberRemovalJob` (org): member id, cursor, refused | 1. membership and team memberships dropped (in the request) · 2. the member's own copy (`PUT /memberships/:org`) · 3. agents the member created in the org, one page per run: `creatorLeft` (stopped until an org owner adopts) · 4. the notice to org owners | **Forward-only:** the removal is the committed decision, and the parts follow it. An agent that refuses is recorded and listed | At the org's object. Each run is one bounded page, and org requests interleave | **Superseded: no saga; see below.**
| `agents/create` | `AgentCreateJob` (agents): name, id from the D1 claim, creator, phase | 1. name reserved in the directory (in the request) · 2. the agent's object constructed (`POST /`) · 3. its first token · 4. the creator's child list · 5. directory row marked made | **Reverts:** if 2–4 fail for good, the reservation and the D1 claim are released and a constructed object is revoked. The request runs the parts inline and answers; the message, enqueued with the reservation for 60 s later, finishes or reverts whatever the request didn't (a dropped connection, an isolate that died) | At the owner's object. The request does the work, and the message only finishes or reverts, in one short run |
| `notice/page` | `NoticeJob` (notice): the notice, cursor over recipients | delivery to the deliver queue, one page per run | **Forward-only** (a notice once sent stays sent) | At the org's object, one page per run |

### Single-part messages: no job row, a wake mark instead

| Message | Kind | Wake mark (on the aspect's row) |
|---|---|---|
| `account/outbox` (the events queue) | may be dropped: the cursor carries the work | `OutboxState.wakeAt` |
| `credential/retention`, `ratelimit/prune` | may be dropped | the aspect's `retentionWakeAt` |
| `transcript/merge` (R2) | may be dropped: parts stay until merged | `Transcript.mergeWakeAt` |
| `session/listed`, `usage/listed`, `budget/listed` (agent → owner) | may be dropped: the next report supersedes it | the agent-side `listedDirty` |
| `session/asleep` (to the Inbox, after a move) | may be dropped: a later state supersedes it | `SessionState.asleepDirty` |
| `billing/stripe` (one event) | must not be lost: the failure is recorded on `BillingEvent` with a scheduled successor | per event; Stripe's id is the idempotency key |

Nothing else is queued. `addChild`/`dropChild`, `markAgent`, `setAgentsCreator`, `creatorLeft`/`creatorBack` and the Registry marks are **parts of the sagas above**, not messages of their own. Each is a route on its target object, idempotent per (job id, generation).

**Tests:**
- For each saga, kill the handler between every pair of parts and show the re-run reaches the same end.
- Inject a permanent refusal at each reversible part and show the revert.
- For forward-only sagas, show the refusal is recorded and the saga completes.
- For must-not-be-lost types, show no throw reaches the queue.
- Wake marks: many causes produce one message, and a cause during a run produces exactly one successor. Each is checked on the aspect's row, never in the queue.

### Architect's review of "5, redrawn" (approved, with three additions)

1. **May-drop handlers clear their wake mark first.** A may-drop handler clears (or advances) its mark in its first transaction, before any await that can fail. So a message dropped at the bound leaves the mark unset, and the next cause re-arms it. This covers `account/outbox`, retention, `transcript/merge`, the `*/listed` reports, `session/asleep` and `tree/rechain`'s mark.
   - **Test:** drop one at the bound, then show that one more cause enqueues exactly one message and the work completes.
2. **Part 1, the job row and the enqueue commit in one transaction.** For `tree/retire`, `tree/revoke` and `org/remove-member`, the request's part 1, the job row's insert and the saga's enqueue happen in one `transactionSync`. A crash can't leave an agent revoked with no saga to finish it. `agents/create` likewise reserves the name, inserts the job row and enqueues in one transaction.
   - **Test:** kill the request right after that transaction, and show the saga finishes the operation.
3. **`agents/create`'s hold.** `AgentCreateJob` carries `heldBy` (the request's rid) and `heldUntil`. The request takes the hold in its first transaction and releases it when it answers. A handler that finds the job held and unexpired reschedules itself at `heldUntil` instead of running parts alongside the request. The job row decides, not the clock.

### Hold or yield, per saga (the owner's correction; notes/review-domain-module-2026-12-14.md, last section)

A saga that **holds** keeps the queue across its awaits, so every other message sees it either not started or done, and the object's other messages wait behind it. A saga that **yields** ends each run after one page and enqueues its successor, so the object stays responsive but messages in between see it half-applied. Requests are never ordered with the queue either way.

| Saga | Holds or yields | Why, and what runs in between |
|---|---|---|
| `tree/retire` | **yields**, a page per run | A big creator's children and work are unbounded. Between pages, these can run at the retiring agent: `account/outbox`, `credential/retention` and `session/asleep`, none of which read the tree. Also `tree/revoke` from a revoked ancestor: the agent is already revoked, so the revoke's part 1 is a no-op. Its children walk reads the live child list, so a child already handed to `to` is no longer this agent's to revoke, which is right, since it now hangs under `to`. A `PUT /creator` (reparent) request is refused 409 while a RetireJob is active (it checks the job row). |
| `tree/revoke` | **yields**, a page of children per run | A tree is unbounded. Between pages: outbox and retention, and a restore request. The restore bumps the generation, the next page sees it and stops, and restore runs its own cascade. Requests to mint credentials are already refused (revoked in part 1). |
| `tree/reparent` | **holds** | Five short single calls, expected well under a second. Only the moved agent's own messages wait (outbox, retention, listed reports), and they lose nothing by waiting. In exchange, nothing ever sees the agent with a new creator that doesn't yet list it. |
| `tree/rechain` | **yields**, a page per run | An agent's descendants are unbounded. Each descendant's chain is its own row and changes atomically. Between pages, some descendants carry the old chain for up to a few runs. The old chain names the creator that just handed over, within the same owner, and its reach ends when the descendant's page runs. A `tree/rechain` cause in the meantime advances the mark, and the walk restarts from the cursor with the newest chain. |
| `org/remove-member` | **yields**, a page per run | An org's object serves all its members, so it must stay responsive. Membership is dropped in part 1, so the access that agents derive from the member's chain is gone before any page runs. Between pages, other removals (each with its own job row), team changes and invitations run. None of them depend on the removed member's agents being stopped yet. |
| `agents/create` | **holds** (a message run only finishes or reverts; the request does the parts inline under its hold) | A few short calls. Only the owner's own messages wait. Nothing sees a reserved name with half a made agent. |
| `notice/page` | **yields**, a page per run | A notice to a big org's owners is unbounded, and nothing reads a half-sent notice's state. |

**What bounds the per-event types** (enqueued per cause, not behind a mark):
- **Saga-per-request:** each is enqueued once by its own request, and the job row allows one live job per subject, so a duplicate request answers 409 or is a no-op:
  - one live `RetireJob` per agent;
  - one `RevokeJob` per generation (a second revoke of a revoked account enqueues nothing);
  - one `MemberRemovalJob` per member id;
  - one `AgentCreateJob` per reserved name, which is also bounded by the owner's agent limit and the secondary write limit (80 a minute).
- **`billing/stripe`:** one per Stripe event, keyed by Stripe's event id, so a redelivery enqueues nothing. Stripe sends a handful per subscription change.
- **While a holding saga runs** (reparent, agents/create, each under a second), at most those few wait behind it. The yielding sagas hold the queue for one page at a time, within the drain's budget.

**Requests see partial state either way** (architect via lead: holding the queue doesn't hold requests, which interleave at every await). Per saga, the request handlers that can see it half-applied, and why each is correct:

| Saga | Requests that can see the partial state | Why each is correct |
|---|---|---|
| `tree/retire` | at the agent: verify, profile, token routes, `PUT /creator`, `POST /revoke`, `POST /restore`; at a child: anything acting through its creator; at `to`: its agents page | **At the agent:** verify, profile and the token routes all read `revokedAt`/`retiredAt`, set in part 1's transaction. verify refuses all but the stopping session's last hour, which exists so its work can be pushed home. `PUT /creator` checks the job row and answers 409. Revoke is a no-op. Restore refuses a retired agent. **At a child:** a child not yet handed still names the retiring agent as creator, but any authority through that creator fails at the creator's own verify, which is revoked. **At `to`:** its agents page lists children as they arrive, which is a display that catches up. |
| `tree/revoke` | at a not-yet-reached descendant: verify and everything it authorizes | Its own row is untouched until its parent's page reaches it. That window is the cascade's, bounded by pages × drain interval, the same as the old class's cascade. Its verify consults only its own row (by design; an ancestor check per request would cost a call each). Restore at the origin bumps the generation in its transaction, so pages after it stop. |
| `tree/reparent` (holds) | at the agent: anything that reads its chain; at the new creator: agents page, children; at the old creator: agents page, children | Authority over the agent is decided by **its own chain**, set in step 1's transaction, never by a creator's child list. So a new creator's list missing it, or an old creator's still showing it, grants nothing and denies nothing. It's a display, and it converges within the saga's run. |
| `tree/rechain` | at a descendant not yet rechained: chain-based checks (`mayRun`, token issuance by an ancestor) | The stale chain names the creator that just handed over, under the same owner, and its reach ends with that descendant's page. Each descendant's change is one transaction, so no check reads half a chain. |
| `org/remove-member` | at the org: ownerView, members, teams; at the member: `/user/orgs`; at the member's agents: anything acting in the org | `members`, the team rows and ownerView change in part 1's transaction, so org authority is right at once. The member's own copy lags until step 2, but it's a listing; authority always comes from the org's ownerView. The member's agents derive org access from their creator's membership, which ownerView already refuses (the Repo's 60 s owner-facts cache is the existing bound on that, unchanged). |
| `agents/create` | the agent's name (`GET /agents/:name`, mentions, git as owner/name); the agent's object | `agentKey` answers 404, the same as a made-up name, until step 5 marks it made, so nothing resolves a half-made agent. The agent's object can't be reached with a credential before step 3 mints its first token. |
| `notice/page` | none | A notice is delivered or not, and nothing reads the job row but the handler. |

### The revocation window: kept, with a number (architect and platform-lead, 2026-12-14)

A revoked agent's descendants keep verifying until the cascade reaches them. Verify doesn't check ancestors. The reason: a seal already carries a principal's authority for up to 60 s, so a cascade that finishes inside a minute widens nothing. The conditions:
- **Pages run at drain speed.** `tree/revoke`'s successor pages are due now, at foreground priority.
- **Depth is capped at 8.** Creating an agent refuses a chain deeper than 8, matching the seal's chain cap. Today's code has no tree-depth cap (can.ts's MAX_CHAIN = 3 is delegation, not the tree), so `agents/create` adds this check.
- **The bound:** depth (≤ 8) × pages per level × a run's latency. The target is **under 60 s for a tree 8 deep and 1,000 wide**. At a page of 25 children, each run's calls in parallel, that's 40 runs at the widest level. If a run takes ~50–100 ms locally, the wide level takes ~2–4 s and the depth adds 8 hops. This is an estimate until measured.
- **The test:** build that tree, revoke the root, and measure how long the last descendant keeps verifying after the root's revoke returns. If it misses 60 s, the ancestor check on verify is worth its cost, and that comes back to platform-lead.
- **Visibility:**
  - the revoke response carries the job (`cascade: {state, reached, refused}`), and `GET /` on the revoked account shows it until done;
  - the API docs, where revocation is described, say that descendants stop verifying within that bound and how to watch the cascade complete.

**`tree/revoke`'s parts, as lead decided (agents-tree.md, "V2-2 revocation, as decided", 2026-12-12).** A request-time ancestor read would put a D1 primary read on every agent request, or depend on replica lag that Cloudflare doesn't bound, so the window stays. The saga's parts become:
1. In the request's transaction: the account revoked, the `RevokeJob` row inserted and `tree/revoke` enqueued.
2. **Still in the request, after that commit:** the first page of children revoked synchronously, each through `POST /revoke` on the child, which does the same for its own first page, within the request's subrequest budget, as today. The job row's cursor advances past what the request reached. A small subtree is therefore exact on the next request.
3. The message takes the rest, one foreground page per run, due now.

**The bound, stated in the saga row and in the API docs:** a descendant the request missed stops verifying within about depth (≤ 8) × one drain hop. The cascade shows on the revoked account's profile, and in the revoke response, while it runs. Measured against architect's target of under 60 s for 8 deep and 1,000 wide.

**Tests kept from agents-tree.md:**
1. Three levels: the grandchild is refused on the next request.
2. A 20×2 tree: every agent is refused within a recorded bound.
3. Architect's test: 8 deep and 1,000 wide.

### Where each saga lives: the queue or a Workflow (the owner's third option; plat-retire's decision, 2026-12-14)

The owner's criterion: a Workflow fits when the saga can be orchestrated from outside the object, a brief inconsistency is acceptable, **and its rollback is complex**. Account's decision is that **none of its sagas is a Workflow, for now.**

| Saga | Lives in | Why |
|---|---|---|
| `tree/retire` | the object's queue, yielding | **Forward-only:** there's no rollback for a Workflow to carry. The retiring agent is revoked, so yielding pages holds up nothing of its own. Its job row is also the profile's visible state. A Workflow would add a binding, per-step billing and an instance-start mark to reach the same end. |
| `tree/revoke` (beyond the request's first page) | the object's queue, foreground, yielding | **Forward-only,** and **latency matters:** under 60 s for 8 deep and 1,000 wide. Foreground pages at drain speed beat an asynchronous instance start plus per-step overhead. Each object revokes only its own children, so no instance's subrequests would grow with the tree. |
| `tree/rechain` | the object's queue, yielding | Forward-only, and it converges; each page is short. |
| `org/remove-member` | the org's queue, yielding | Forward-only. The org stays responsive by yielding, and authority is exact from part 1. |
| `notice/page` | the queue, yielding | Forward-only delivery. |
| `agents/create` | the object (the request runs it under its hold) | The caller waits, it's under a second, and its revert is three short calls. |
| `tree/reparent` | the object, holding | The caller waits, and it's under a second. |

**Revisit if** a saga gains a complex rollback, or a measurement shows a yielding saga's pages crowding out an object's other work. Retire's hand-back of repositories is the likeliest candidate, if handing work back grows reversible steps (for example a transfer that can be refused after other parts ran). Then it would move to a Workflow per retiring agent, with the instance id `retire:<accountId>:<generation>` and the start-pending mark on `RetireJob`.

**Decided (platform-lead, 2026-12-14): no Workflows for now, in Account or Repo.** Workflow instance creation is capped at 300/s per account and 100/s per workflow, so a program-wide revoke storm would meet a shared cap that the objects' queues don't have. If retire's hand-back ever moves to a Workflow, it states architect's terms as well:
- the per-instance subrequest bound;
- chaining past a width cap (`retire:<id>:<gen>:<n>`);
- a creation 429 and `instance.already_exists` (matched on the message) handled as domain state by the start-pending mark's handler.

**`POST /session/moved` takes the outbox `seq`** (plat-md, from runner-queue-domain.md; runner-server's reorder race, runner-queue-awaits.md await 4). The session row keeps `lastMoveSeq`. A move whose seq is at or below it answers 200 and changes nothing, compared and set in one transaction. That way a move told late can't undo a newer one, even if the RunnerQueue ever tells them out of order. Test: deliver seq 2, then seq 1, and the session stays at seq 2's runner and state.

**Runners present a runner principal, R, not service claims** (platform-lead, plat-record; carrier.md point 4). A runner is an outside client, so it never holds service claims.
- **Minting:** `POST /runner/verify` takes the raw runner token and mints `{kind: "runner", runner, owner, queues}`, with `aud` naming the RunnerQueue(s) it calls. It's the only place that kind is minted.
- **Checking:** Account's runner-facing routes (`/sessions/:id/token`, `/transcripts/:s`) check R's `runner` and `owner` against the session row; the rows decide and the claim only narrows.
- **`POST /session/moved`** stays S(runner-queue, "moved"). It's the RunnerQueue Domain's own sender, not the runner.
- **`/runner/verify`'s part of plat-d1's conditions** (required by platform-lead):
  - `owner` comes from the registration row, which is the account or org whose object holds it, never from whoever created the token;
  - `aud` names exactly the one RunnerQueue the request is for. The gateway passes it, and verify refuses more than one;
  - a registration marked removed or revoked mints nothing (401);
  - `queues` is a hint the rows override.
  - **Tests, Account side:** a removed runner's token mints nothing; an org runner's seal carries the org's id.
  - **`queues` is read from the registration row at verify time,** never from the request, and capped in mintClaims as `aud` is (plat-d1, platform-lead). **Test:** a request naming extra queues or another owner gets a seal carrying only the row's values.

## Status (plat-retire, 2026-12-14): step 1 built, work in progress

- **Branch:** githost `proposal/plat-retire/account-domain-8`, on main after b20d25b7, with the claims stand-in mirroring plat-record's edge-auth and the kind as a discriminated union (baseRole gone to Tenant), with Workers types imported explicitly. Its tsc (single-threaded), oxlint and account-domain tests (17/17) are clean. account-domain-3 and -2 are superseded. The earlier `proposal/plat-retire/account-domain` is abandoned: it picked up re-committed copies of main commits in a rebase.
- **Cloudflare DO docs check (2026-12-14).**
  - `ctx.id.name` is set when the object is reached through `getByName`/`idFromName`, and during alarms scheduled after 2026-03-15. That matches `selfNameOf`. Alarms are only ever set from fetch, so no old-alarm gap.
  - Cursors are consumed synchronously and `transactionSync` callbacks are synchronous. Both match.
  - Alarm retry is 6 attempts from 2 s. That matches the queue default.
  - Cloudflare recommends RPC over `fetch()` for new projects. The Domain keeps HTTP routes per the backend-routing skill, which gives a typed client, a dispatch tree and an HttpError contract over one surface. **Departure 6**, listed for lead's review.
  - Per-DO limits that matter here: 100 bound parameters per statement and 100 KB per statement. The prune page of 2000 binds 1 parameter, and the token list stays under both.
- **What it has:**
  - the `AccountDomain` class with its gate;
  - account: create, profile, PATCH by self;
  - credential: verify mints the seal; personal and issued tokens; web sessions; retention behind a wake mark;
  - ratelimit: verify's charge, the late charge, caps;
  - the `AccountDomain` binding (wrangler tag v12; production exports).
  - **Tests:** 16 in `test/account-domain.test.ts`.
- **Waiting on:** plat-record's `auth/claims.ts`. Seals come from `src/account/claims-shim.ts` until then, which never lands.
- **Not in step 1:**
  - the chain in the seal (tree, step 2);
  - org-owner and chain-ancestor checks on token routes (steps 2 and 3);
  - a retired agent's last-hour session (step 4);
  - connector tokens;
  - the outbox's `account` events (site admin set, revocation);
  - the typed client (`account-client.ts`), which comes with the callers in step 6, or earlier if a peer needs it.
- **Departures to list with the SHA:**
  1. `"a" + id` names;
  2. the `migrations/domain-account/` directory;
  3. extensionless imports, as the rest of githost;
  4. row types as type aliases, not interfaces, so they can type `SqlStorage.exec`;
  5. `DELETE /sessions/current` takes the session's own raw token, a fifth exchange route.

**Storage epoch (plat-fetch, 2026-12-14).** The epoch lives in one place, `apps/gateway/src/epoch.ts`, from plat-fetch's landing 2 (`plat-fetch/d1-direct`). It holds `EPOCHS`, each entry with what it changed, and `CURRENT_EPOCH`. env.ts re-exports it, and selfhost's refusal imports it and takes its text from `EPOCHS`. Piece 5, the switch of the last Domain, adds the `'ids'` entry with its text, bumps `CURRENT_EPOCH`, and writes the marker only into an empty directory, as its 0012 migration does. Nothing defines a second epoch.

**V9 (spend) port note (runner-server, 2026-12-14).** V9 landed on main at 81bad1ae6. The port note is `projects/runner/notebooks/v9-port.md` on project/runner: tables, moves, exhaustion, subrequest chains, spec tests. Only `budget-sql.ts` writes V9's tables, apart from `agents.budget` on the owner's list, which `budget_listed` replaces. They port whole into the `budget` aspect in step 4, with the note's spec tests.

### Incoming: repo/delete's uncount-storage call (plat-actors, 2026-12-14)

The Repo Domain's delete saga is one must-not-be-lost message, delivered at least once, so a call can arrive twice with the same arguments. Step 4 (usage) serves it as `DELETE /usage/storage/<repoId>?seq=<plans_seq>`, behind a service seal from the gateway with purpose "uncount". The usage aspect records the (repoId, seq) pairs it has applied. A repeat answers 204 and subtracts nothing, and a test calls the route twice. See `repo-domain-sagas.md`, "Parts that cross into other Domains".

### Landing rule (platform-lead, 2026-12-14)

Domain pieces land on main once the full gate passes on a fresh rebase. lead then reads them on main and sends findings back. Step 1 waits only for plat-record's claims module (`src/auth/claims*.ts`), which isn't on main yet. `claims-shim.ts` mints unsigned seals and must never land.

### Typecheck stall: solved (plat-retire, 2026-12-14)

TS 7's checker hung, with no output for over 10 minutes, on `declare ctx: DurableObjectState<{}>` in AccountDomain. The cause was relating the imported `DurableObjectState` to the ambient copy that the tsconfig's `types: ["@cloudflare/workers-types"]` still loaded. plat-git hit the same hang. Main dropped the ambient types at b20d25b7. Rebased onto it, tsc takes 21 s.

### The swap to plat-record's claims module (plat-retire, 2026-12-14)

`claims-shim.ts` now mirrors edge-auth's API: the type names Principal, Token and Service; the seal layout `v1.<b64url>.<mac>` carrying `{v, claims, aud, exp, rid}`; `getAuthClaims(env, request, self)`; and `mintClaims`'s 500 bad-claims refusals. Every route opens its seal with `getAuthClaims`; the old `claimsOfRequest` is gone. POST /verify checks the caller's `aud` against `OBJECT_NAME` and `MAX_SEAL_AUD` and answers 422 for a bad one, since it's the caller's input. mintClaims's own check stays as the backstop.

When the module lands, the swap is:
- point `Claims`, `Principal`, `Token`, `Service` and `MAX_SEAL_AUD` at `../auth/claims`, `getAuthClaims` and `isSeal` at `../auth/claims-auth`, `mintClaims` at `../auth/claims-mint` (tests: `mintServiceClaims` for the gateway seals), and `OBJECT_NAME` at `../env`;
- delete the stand-in;
- make sure the test env has `INTERNAL_SECRET`;
- then the full gate, one suite at a time.

### Its own Worker package: WITHDRAWN (2026-12-14)

The owner rejected "One Worker per Domain" (carrier.md, ad14902b), so nothing below is being built. The Domain stays in the current Worker. What still holds: Account calls Tenant one way only (construct, replication/deliver, DELETE /, repoPage), and Tenant never calls Account (agreed with plat-git).

The original note:

The Account Domain moves into its own package before the cutover, after the cf move and plat-md's package template (carrier.md, "One Worker per Domain"). Step 1 makes no cross-Domain calls. What it imports from the gateway:
- the shared modules (`util/http-error`, `util/routing`, `queue/*`, `migrate`, `env`'s name helpers, and the claims module), which the template has to share;
- `accounts/ratelimit.ts`, the old Account's: the types, `limitsOf` and `validCaps`. The ratelimit aspect takes those over at the move, since the old class goes away at cutover.

Later steps call other Domains (Inbox, Repo, the directory) only through their typed `*-client.ts`, never through a stub.

### Account → Tenant, settled (plat-git, platform-lead, 2026-12-14)

- **No members resync.** Tenant never calls Account: there's no members page and no resync message. Account's outbox delivers to its Tenant in order, with an ack, and retention never prunes an unacked event. When a batch's first seq isn't the Tenant's last acked seq + 1, the Tenant applies nothing and answers with the seq it holds. The outbox's deliver receiver then resends from that seq, inside the same message's handling. That's the only backstop against loss. (Step 2: the replication aspect's deliver handles that answer, and its test drops a batch and checks the resend.)
- **repoPage** is plat-git's Tenant `GET /directory/repos?after=<repoId>&limit=<n>`. Callers send service claims with purpose "list". Pages go by repoId ascending, `after` is exclusive, and the limit is at most 100. The answer is `{repos: [{repoId, name, owner, visibility}], next}`, through `tenant-client.listRepos(access, ref, {after, limit})`. The deletion saga and the agents directory code against it, and it lands with Tenant's directory routes.

## Against the reference platform's kinds of account (plat-retire, 2026-12-14)

The owner's the reference platform write-up, Part 2 (`owner-side/convergence`, notes/references/reference-workers.md), is advisory. Where we agree: one Domain with a kind (User, Organization and Bot share the class and the aspects, and an org's unused tables cost nothing), one handle namespace across kinds, and roles read at check time rather than turned into permission rows. That last one rules out its "role changes rewrite rows" and "two code paths for one mapping" outright. Below, how each weakness it names is beaten, and what that changes.

**1. A string-typed kind lets illegal states through.** the reference platform types the kind as a string, so an org can own an org, and an org can be added as a member.
- `Account.Def` becomes a discriminated union on `type`. `ownerId: number` appears only on Bot and `baseRole` only on Organization, and `baseRole` is typed as a union, not a string. The SQL keeps a CHECK on `type`, plus one that ties `ownerId` to Bot. *(Step 1: being done now.)*
- Cross-kind rules are checked where both rows are visible, each with a test:
  - an agent's owner is a User or an Organization, never a Bot (`agents/create` part 1, at the owner);
  - an org's creator is a User;
  - only Users become org members, and only Users are invited (`org` and `invitation`, at the org, from the invitee's seal kind);
  - an org never owns itself.
- Tenant's `kind` imports the same union from `account/account.ts`, never a string. *(Tenant contract, plat-git.)*

**2. A handle copied in five places, with no rename propagation.** Authority goes by id everywhere. A login has one authority: the D1 Registry's name→id claim, mirrored on the Account row in the same create. Every other copy has to be fed by the Account's ordered outbox, or it doesn't exist. Today those copies are Tenant's directory copy (replication/deliver) and the seal's `login`, which lives one minute. Repo policy keyed by login is the known exception, and it moves to ids (claims.ts says so).
- A test reads every Domain's migrations and fails on a `login`, `handle` or `name`-of-an-account column not in an allowlist. Each allowlist entry names its feed.
- Rename (§6), when it comes, adds a fourth step: the Account's outbox emits `account/renamed`, and every fed copy applies it in seq order. The old name's redirect row in the Registry keeps it from being claimed while redirects still point at it. The reference platform left exactly that open.

**3. A reserved list not derived from the routes.** Our `accounts/names.ts` RESERVED is hand-kept too, with the same failure: a top-level page added without its word makes an unreachable profile.
- The list becomes two parts. One is derived from the routes: the top-level entries of `apps/web/src/pages` and the gateway's top-level dispatch segments. The other is hand-kept, each word with its reason: GitHub's paths, the identities the host acts as, `x-access-token`.
- A test fails when any route's first segment isn't reserved. That fails closed: a new page can't ship without its word. *(Account's create and the agents aspect both check the one list. Not schema, so the old-class rule doesn't apply.)*

**4. Two stores for membership, with no transaction.** *Superseded by "Account side of the the reference platform contract" below: membership leaves Account altogether.* We have the same shape: the org's `members` (in the org's object) and the member's own `memberships` copy (in the member's object), written one after the other. What beats it is that only one of them is authority.
- The org's rows decide every access check. `org/remove-member` drops them in part 1, in one transaction with its job row.
- The member's copy grants nothing. It serves `/user/orgs` listings only. It's written by an idempotent `PUT /memberships/:org` as a must-not-be-lost saga part, so it converges, and a half-applied state shows at worst a stale listing, never access.
- The Tenant's member copy is fed only by replication.
- A test kills the saga between the parts and checks that access already matches the org's rows.

## Account side of the the reference platform contract (agreed: plat-git, platform-lead, 2026-12-14)

The Tenant side is in tenant-domain.md, "After piece 1: what the reference platform's Part 2 changes". This is what it means for Account, and it supersedes the rows marked so above.

**Account holds no membership.** The org's Tenant is the only writer of membership, teams, grants and their invariants, written synchronously in the request, and the access check reads those same rows.
- Gone from Account: the `org` aspect's `members`, `teams`, `team_members`, `team_repos`, `memberships` and `team_ids`; the routes `/members`, `/teams`, `/memberships` and `/view` (ownerView); and the `org/remove-member` saga with its `MemberRemovalJob`.
- An org on Account is its account row (kind Organization) and what every account has: profile, credentials, agents, plan and billing.
- **Proposed, to settle with plat-git:** `baseRole` moves to the Tenant too, since access reads it. Org invitations and repository invitations move there as well, since accepting one writes membership or a grant. A user's "invitations for me" becomes a home-Tenant display view, like "my orgs".

**An org's agents whose creator left the org.** Account no longer learns of a removal, and it doesn't need to.
- Authority is computed. The Tenant refuses an agent acting in the org when its chain's creator is no longer a member, from the same rows the removal wrote, so it's exact at once.
- The "creator left" mark is computed too. The org's agents page asks the org's Tenant (Account → Tenant, one bounded call per page, through tenant-client) which creators on the page are still members.
- When an org owner adopts an agent, Account writes it after asking the Tenant whether the caller is an owner.
- The same call answers every "P org owner" check left on Account's routes, such as retiring an org agent.
- No reverse edge, no saga and no orphan walk. `orphan_jobs` and `orphaned` leave the `tree` aspect.

**The stream carries account facts only:** `account/created` (id, login, kind, ownerId), `account/renamed` (id, login), `account/profile` (display fields) and `account/deleted` (id). It's delivered in order, with an ack, to the account's Tenant (and the owner's, for an agent), and "resend from N" goes in the deliver answer. Every copy it feeds is keyed by accountId and is display only.

**The kind** is a union with a CHECK in both Domains.
- `Account.Def` is discriminated on `type`: Bot carries `ownerId` and Organization carries `baseRole` (while it stays). The SQL ties `ownerId` to Bot with a CHECK.
- Cross-kind rules are checked where both rows are visible: an agent's owner is a User or an Organization, checked at the owner when the agent is created. Membership kinds are the Tenant's.

**Handles.**
- One namespace, UNIQUE across kinds: the D1 Registry's name→id claim, mirrored on the Account row in the same create.
- The reserved list is derived from the routes plus a hand-kept part with reasons. A test fails when any static top-level segment isn't reserved: `apps/web/src/pages`, the middleware's TOP and the gateway's top-level routes.
- Rename is atomic in D1 and Account, and emits one `account/renamed` event. Every other copy is keyed by id and display only. The old name's redirect row keeps it from being claimed while it redirects.

**Settled since (2026-12-14).** plat-git's route is `POST /reach/members/which {ids}`: at most 100 ids (more is 422, never cut), service claims with purpose "members", answering `{members, owners}`, through `tenant-client.whichMembers`. baseRole, org invitations and repository invitations are Tenant's. Repository invitations are collab's code today, and plat-git brings collab-lead a cutover plan first. Step 1 now has Def discriminated on `type` (ownerId only on Bot, with a CHECK) and no baseRole; construction refuses a base role, or an owner on a non-Bot, with 422.
