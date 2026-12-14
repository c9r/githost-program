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
| `org` | `members`, `teams`, `team_members`, `team_repos`, `memberships`, `team_ids` (out of counters) | ownerView, members/teams pages, setMember(s), removeMember, team CRUD, team members and repos, recordMembership, memberships, forgetRepo | removeMember queues the tree's orphan work as a message instead of writing `orphan_jobs` |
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
