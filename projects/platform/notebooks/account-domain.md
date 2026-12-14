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
| `agents` | `agents` (the owner's directory: id key, name, creator_id, retired_at, live-name UNIQUE), `agent_state` (session and usage columns, moved out of `agents`), id block state | addAgent, agentMade, agentKey, dropAgent, markAgent, setAgentsCreator, agentsPage | **piece 3 lives here**: id blocks, `owner/name` resolution |
| `org` | `members`, `teams`, `team_members`, `team_repos`, `memberships`, `team_ids` (out of counters) | ownerView, members/teams pages, setMember(s), removeMember, team CRUD, team members and repos, recordMembership, memberships, forgetRepo | removeMember queues the tree's orphan work as a message instead of writing `orphan_jobs` |
| `invitation` | `repo_invitations_in`, `org_invitations`, `org_invitations_made`, `org_invitations_in` | hold, drop, invite, accept, remove, list | stored holders carry ids (the stored-row by-login sites go) |
| `runner` | `runners` | add, list, get, pick, remove, setCapacity, verifyRunner | |
| `session` | `sessions`, `session_state`, `session_guides`, `session_usage`, `session_reports`, `session_turns`, `agent_usage` | start, undoStart, stop, goal, role, wakeable, moved, heard, wakeCheck, list, compact, usage | tells its owner's `agents` aspect through the owner's client, not by writing `agents` columns |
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
| session | 40 |
| transcript | 15 |
| plan | 20 |
| billing | 15 |
| notice | 8 |
| callers moved to the typed client (~150 sites; piece 2's URL-name lookups go here) | 30 |
| behind the switch: battery twice, the suites, cutover with the dogfood runbook | 40 |
| **total** | **~385** |

Piece 3 (owned agents' directory, id blocks, capped owner lookups) adds ~$30 if plat-retire builds it. **Proposal:** plat-fetch builds piece 3 *as the `agents` aspect's directory part*, against this map, since it's that design. plat-retire builds the rest.

Headroom now is ~$190, so the Domain needs about **$200 more**.

**Order of work:**
1. account + credential + ratelimit, which is what verify needs.
2. tree + agents.
3. org + invitation.
4. session + transcript + runner.
5. plan + billing + notice.
6. callers, then the switch.

Each lands behind the switch with the battery run twice.
