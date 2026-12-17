# The Tenant Domain: aspects, tables and routes

plat-git, 2026-12-14. Tenant rebuilt in the owner's Domain shape (`do-actor-plan.md`, `carrier.md`,
`do-convention.md`). This is the map needed either way, whether Tenant is rebuilt in place or written
fresh: which aspect owns each table, and the routes that replace its RPC methods. Fed views
(`org-views-design.md`) and replication (`event-delivery-plan.md`) are built straight into it. Nothing
is added to the old class.

Today: `apps/gateway/src/tenant.ts`, 3,397 lines, 35 awaits, 24 tables, 18 RPC methods.

## Aspects

Each aspect owns its tables (only it writes them; others read through its exported `-sql.ts` reads).
`src/tenant/<aspect>/`.

| Aspect | Owns | Concern | Fate |
|---|---|---|---|
| `tenant` (composing) | `tenant_meta`, `queue` | Constructor, migrations spread, edge (route tree, claims check, construction stance: lazy, see below), actor union, alarm drain | New edge from plat-actors' `domain/edge.ts` |
| `ingest` | per-stream ack cursors (new; replaces the seq marks in `tenant_meta`) | Receives a sender's ordered log, applies each event through the owning aspect's writes, acks the highest seq applied, asks for a resync from `acked + 1` on a gap | Rebuilt per `event-delivery-plan.md`. `seq_early`, the `jobs` resyncs, the repair and quiet-loss code are deleted, not factored |
| `directory` | `repos`, `accounts`, `search_fts` | The copies of repository and account facts; repository listings and search | Factored |
| `reach` | `org_members`, `org_base`, `teams`, `team_members`, `team_grants`, `access`, `site_admins` | The facts the one rule reads (`auth/reach.ts`), and answering for them: roles, people, principals, the `sources` a reader's pull needs | Factored; piece 1's rule is its SQL |
| `feed` | `feed`, `feed_window` | The tenant's events; `/api/events` pages and long-poll, the fed-views pull a reader's Worker merges | Factored; the pull added (fed views pieces 2–3) |
| `reviews` | `review_index` | Pull requests and issues for review pages | Factored |
| `notify` | none (reads `reach`) | Notification recipients, computed at ingest (event path step 2) | `readersOf` moves into ingest; the route goes when notify.ts stops calling it |
| `views` | `views`, `view_repos`, `hides`, `homes`, `readers`, `outbox`, `reach_due`, `reach_sent`, `jobs` (non-resync) | Today's push model: membership reach fanned into each reader's home Tenant | Mostly deleted by fed views. Only direct grants stay pushed (`views`, `view_repos`, `hides`, `homes`). `readers`, `reach_due` and `reach_sent` go with the push of membership reach |

## Routes (replacing RPC)

Typed client in each aspect's `-client.ts`. Reads carry the reader's claims credential; the Tenant
ranks for the principal the claims name, not for a login passed in. Writes from other Domains carry
service claims (carrier.md, revised): the calling Domain, its purpose, and the principal acted for.

| Today (RPC) | Route | Aspect | Claims |
|---|---|---|---|
| `ingest`, `noteLost` | `POST /replication/deliver` (ack in the body) | ingest | service: the sending Repo or Account, purpose `replication`, acting for no one |
| `receive` | `POST /views/receive` | views | service: the org's Tenant, purpose `views` |
| `hide` | `POST /views/hide` | views | the reader |
| `repoPage`, `ownerRepoPage` | `GET /repos?owner=&after=&limit=` | directory | the reader |
| `reposByName` | `POST /repos/by-name` | directory | the reader |
| `searchRepos` | `GET /search/repos` | directory | the reader |
| `events`, `eventsOrGone` | `GET /events?cursor=&wait=` | feed | the reader |
| (new) fed-views pull | `GET /feed/pull?kind=&cursor=&limit=` | feed | the reader |
| (new) `sources` | `GET /reach/sources` | reach | the reader |
| `agentStats` | `GET /agents/stats` | feed | the reader |
| `reviewPage` | `GET /reviews` | reviews | the reader |
| `principals` | `GET /principals` | reach | the reader |
| `people` | `GET /repos/:rid/people` | reach | the reader |
| `roles` | `GET /roles` | reach | the reader |
| `readersOf` | `POST /readers` (interim, until notify is computed at ingest) | notify | service: the notify consumer |

## The actor queue on Tenant

Redrawn to the owner's rules (lead's note, 0e681770). The queue is append, claim and ack, and nothing
reads it for its contents. Only ordered or scheduled work goes on it. Where work must not pile up, the
aspect's own row says so: it holds a `wakeDueAt` beside its cursor. A cause sets it and enqueues only
when it goes from unset to set, in the same transaction. The handler clears it in its first
transaction, before any await that can fail, so a dropped message leaves it unset and a cause
arriving while it runs sets it again (lead's note, last section, item 1). Tests check that
row, never the queue's.

| Type | On | Kind | Why | State that keeps it from piling up |
|---|---|---|---|---|
| `views/deliver` | Tenant | must not be lost | A reader's home must receive its view items in order. Each item is an `outbox` row | `viewHomes` (tenantId, home): `cursor` (last item delivered), `wakeDueAt`, `attempts`, `lastError` |
| `notify/send` | Tenant | must not be lost | Ingest computes each event's recipients in its own transaction (the reach rows are local) and writes them as outgoing rows. This sends them to githost-notify-deliver, the one Workers Queue left on the path, and is queued only because a send can fail. The request's tail arms the alarm for now, so it runs on the turn right after ingest | `notifyOut` cursor row: `sent` (last row sent), `wakeDueAt`, `attempts`, `lastError`. A failed send is recorded and rescheduled with backoff, never thrown |
| `retention/prune` | Tenant | may be dropped | Pruning `feed` and `hides` is periodic, and the next run redoes what a dropped one skipped | `tenant` meta: `pruneDueAt`. A write adding `feed` or `hides` rows sets it (unset → set enqueues, scheduled a period ahead). The handler clears it in its first and only transaction, which also prunes: plain DO SQL with no await, so a dropped message always leaves the mark unset and the next write re-arms it (architect's mark rule). Test: drop it at the bound; one more write enqueues exactly one, and pruning completes |
| `replication/deliver` | Repo, Account (my code, their `replication/` aspect) | must not be lost | The Tenant's copy of the stream is built from it, and retention never prunes an unacked event | the stream's ack row: `acked`, `wakeDueAt`, `attempts`, `lastError` |

Ingest is a request, not a message. The sender's `replication/deliver` is the message, on the
sender's queue.

### Sagas: none on Tenant, and why

No Tenant operation is multi-part in the sense the rule means. Each candidate:
- **First delivery to a Tenant not yet constructed** (`POST /` then deliver, in one
  `replication/deliver`). Construction is forward-only by nature: an empty constructed Tenant is
  valid, and the Account's create would have made it anyway. Delivery is idempotent by seq. So a
  failure between the two leaves nothing to revert. The next attempt finds the Tenant and delivers.
  The stream's ack row records where it got to.
- **A resync** is the sender's cursor moving back to the seq the Tenant names: one write on the ack
  row.
- **Fed views.** Membership reach is pulled at read time from the org's Tenant, so removing a member
  or a team is one transaction in that Tenant (rows deleted, epoch bumped), with nothing fanned out.
  Only direct grants stay pushed. A grant's change is one ordered `views/deliver` item to the reader's
  home, and its home applies it in one transaction.
- **Deleting a Tenant** is a part of the Account's deletion saga (plat-retire's, coordinated on the
  Account's job row). The Tenant offers `DELETE /`, which is idempotent: deleteAll, then the alarm.

If fed views piece 4 or replication turns up a real saga, it gets one message over a job row in its
aspect, its rollback or the reason it's forward-only, and where it's coordinated. Lead sees it before
it's built.

The two must-not-be-lost handlers never let a throw out:
- A Tenant that doesn't answer, or answers 5xx, is a failure recorded on the cursor row (attempts, last
  error, when). The handler enqueues a scheduled successor at `retryAfter(attempts)` and acks.
- A Tenant answering 404 (not constructed) is constructed and delivered to again, in the same message.
- A Tenant asking for a resync moves the cursor back to the seq it names, and a successor runs now.
- A deterministic failure is recorded, never retried. That covers a 4xx other than 404 (a contract
  bug between versions, since a route parses its body) and an item the receiving Tenant refuses. The
  item is recorded as refused (`rejected` on the event row, as in event-delivery-plan.md), the cursor
  advances past it, and one item never fails the batch.
- Each handler reads from its own cursor row, never from the message, and re-reads what it depends on.
- Each clears its `wakeDueAt` in its first transaction too, before any await, and sets it again
  only where it enqueues its successor (unset → set, in that transaction). So even a throw, which
  would be a bug and is dropped at the bound, leaves the mark unset, and the next cause re-arms it
  (lead's finding 1 applies to these handlers too).
- Tests: for each, the receiving side failing every way above (timeout, 5xx, 404, resync, 4xx, a
  refused item) never reaches the queue as a throw. The message acks, a successor is scheduled or the
  cursor advances, and nothing is lost.

## Construction: explicit, as the skill has it

backend-domain: construction is an explicit, authorized `POST /`. Until then every route answers 404
and nothing is written. Tenant follows it without departure:
- **The entity row.** `tenant` (`tenantId`, `accountId`, `kind`, `createdAt`). `initTenantContext`
  returns Context only if it exists. Past the gate every function takes `Tenant.Context`.
- **Who constructs.** `POST /` with service claims, by the Account Domain's `create`, for its own
  account's Tenant. External resources go first (backend-domain), so the Tenant exists before the
  account row does. Accounts created before the switch have no constructed Tenant in the new class.
  Their first `replication/deliver` gets 404, posts `POST /` (409 if someone got there first is
  fine), and delivers again, all in one message.
- **Reads before construction** answer 404, as every route does. A Tenant read client that a page
  calls maps 404 to the page's empty value, at the caller, where "no Tenant yet" means "nothing
  here". So a stream of reads allocates nothing, and nothing in the Domain special-cases reads.
- Test: every read route on a fresh Tenant leaves `databaseSize` unchanged and answers 404. `POST /`
  constructs once and then answers 409.

## The class: fresh, beside the old one

platform-lead's decision (do-actor-plan.md, "Decision"): `TenantDomain` is a new class beside today's
`Tenant`, behind a switch, and the battery runs with the switch on. Its binding is `TenantDomain`
(backend-domain's naming). The code moves into the new aspects. The new edge never calls into the old
class. Where an aspect starts as a port of today's method, that method's body moves into the aspect's
ops and SQL, and the old class keeps its copy until the switch is removed.

Porting follows backend-sql. Every table's primary key carries `tenantId` (fully qualified). SQL is
concatenated with `?`, never a template literal: piece 1's `auth/reach.ts` builds its terms with
`${r}`, and the port rewrites them as concatenation. Explicit column lists, and `RETURNING` on every
mutation.

## Clients

backend-client: each `-client.ts` function takes `Tenant.DomainAccess` (`{ TenantDomain, token }`)
first. It addresses the object from the params' Ref (`TenantDomain.getByName("t" + ref.tenantId)`),
spreads `formatAuthorization(access.token)` (the seal, carrier.md), and throws `fromHttpErrorResponse`.
No client takes a stub.

## Write routes: what each checks (lead's question, 2026-12-14; carrier.md revised)

The edge checks the seal's `aud` (Domain `tenant` and this Tenant's id) before routing. A seal for
another Tenant is refused, and so is a raw token (a non-Account edge never treats one as anonymous).
Each write then checks its caller:

| Route | Who may call | Why the account exists |
|---|---|---|
| `POST /` | Service claims from the Account Domain, purpose `construct`, `aud` this tenant | The Account is creating itself, or a guarded sender resolved this tenant through D1 |
| `POST /replication/deliver` | Service claims naming the sending stream (a Repo or Account) and purpose `replication`. Minted only in sender code, behind the lint boundary | The sender is a guarded Domain whose creating call resolved this tenant through D1 |
| `POST /views/receive` | Service claims from the org's Tenant, purpose `views`, `aud` this Tenant as the home | The home was found by `tenantsOfLogins` (D1) for a login that exists |
| `POST /views/hide` | The reader's own principal claims, at the reader's home only (the claims' home account must equal this tenant). It writes only rows keyed by the claims' principal, never by a login in the body | The principal was verified by its owning Domain (Account) before the seal was issued |

Reads rank for the claims' principal through the one rule. A message acting for someone (the
`views/deliver` item for a reader) stores the principal's id, its call carries "on behalf of", and the
receiving Tenant re-checks it (carrier.md, point 1).

## Departures from the skills, with reasons

Listed for lead's read of `proposal/plat-git/tenant-domain-3`. Anything not here follows the skill.
1. **The class extends `CountedDurableObject` and calls `budgetEntryPoints`** (the module's departure,
   kept). The charter's fixed subrequest count per invocation needs a counter around every entry,
   and `test/entry-budgets.test.ts` holds every exported class to it.
2. **The drain stops at the invocation's budget** (the module's departure, kept by lead).
3. **Claims are read once, at the top of the route tree, before the gate**, where the skill's
   handlers each call `getAuthClaims`. A credential that can't be verified (a raw token, a seal for
   another object) is refused with a 401 before any route, including the 404 of a Tenant never
   constructed. So a probe learns nothing by credential, and no handler can forget the check
   (carrier.md: each edge checks once).
4. **`tenant-auth.ts` is an interim seam.** It holds plat-record's `getAuthClaims` signature and
   shapes, and refuses every credential until their verifier lands. Then it's replaced by an import
   of `auth/claims.ts`.
5. **Rows are typed through `exec<T>`, not cast.** The skill casts `cursor.next().value as X`. The
   owner wants types stated, not cast, so each table's row type is named (`Val &
   Record<string, SqlStorageValue>`, the index signature `exec` asks for) and `.one()` or
   `.toArray()` returns it. The one cast left is the queue's payload, in the module.
6. **Write functions lowercase logins and owners.** Lookups by login are case-insensitive
   everywhere in githost, and storing one form keeps every `=` comparison exact without `lower()`.
7. **`POST /` checks that its body names this object** (`idFromName(objectName(def)).equals(ctx.id)`,
   else 400). The skill addresses from the Ref on the client side. This is the server's half, so
   a caller can't construct an object under another tenant's name.
8. **Tests live in `apps/gateway/test/`**, not beside the aspect, because the Workers pool runs
   there (do-convention.md §1).
9. **The message union is empty so far.** `views/deliver` and `retention/prune` join with their
   aspects. Their kinds and reasons are in "The actor queue on Tenant".

## Order

1. `TenantDomain`: the entity row, `POST /`, the gate, the edge, and the aspect directories, on the
   revised module. Behind the switch. Then lead's read.
2. Fed views piece 1 (the rule) into `reach`, ported from branch `proposal/plat-git/one-rule` with its
   SQL concatenated.
3. Replication: `ingest`, and the senders' `replication/deliver`, deleting the repair machinery.
4. Fed views pieces 2–5 in `feed` and `reach`. The `views` push shrinks to direct grants.
5. The remaining routes, each with its callers moved.

## Where it stands (plat-git, 2026-12-14)

Update, later on 2026-12-14: lead approved piece 1 with its six review fixes (construction is
migrate, insert, cache from RETURNING; errors propagate; replay versus refusal; lowercased login;
edge tests through postTenant with service claims; no dead 409). deleteTenant relies on deleteAll to
end the alarm (compat 2026-02-24 onward). Rebased on main as `proposal/plat-git/tenant-domain-6`; it
lands once its gate passes.
Gate run on that branch, stopped for a platform restart:
- passed: fmt, lint, billing, tsc, signin, api/1, battery, unit, web, upgrade, serve.
- failed: gh, one case: "gh pr merge --auto on a merge queue base", timed out at 660 s; the
  merge-queue path doesn't touch TenantDomain. Rerun gh alone, and on main if it fails again.
- not finished: selfhost, api/2 (stopped by TERM). Rerun.
Removals of reach facts are in force when the removing request returns (synchronous Tenant
writes, no replicated copy). A route-level test (remove, then read in the next request) comes with
the write routes.

Earlier: on githost `proposal/plat-git/tenant-domain`. Not for main until lead's line-by-line read.
- The entity row (`tenant`), and the class with its context gated on it. No edge or queue yet:
  those wait on the shared module's revision.
- Piece 1, the one rule, in the new shape. `auth/reach.ts` is the rule in TypeScript, and `can()`
  reads through it. The `reach` aspect owns the facts (members, base, teams, team members, team
  grants, direct grants, site admins), and `directory` owns the copies of repositories and accounts.
  The rule's SQL is built term by term from `Reach`'s facts by concatenation, and reads no tombstones.
  The writes keep the rows exact instead.
- `test/tenant-reach.test.ts`: `reachRole`, `can()` and the SQL agree on 400 random histories (each
  world in a tenant of its own, in one object, thanks to fully qualified keys), plus one case per
  invariant. Breaking any of the four invariants in the writes fails it (checked by mutation). A
  Tenant never constructed has no context, and looking writes nothing (`databaseSize` unchanged).
- Departures: none beyond the module's three.
- Dropped from the old design: the `seq`, `present`, `deleted` and `left_seq` columns. Under
  ordered per-stream delivery a row's own stream orders its writes, and the writes keep the facts
  exact. The one cross-stream case, a team grant from a repository's stream landing after its team
  was removed, reaches no one (the team has no members, and team ids aren't reused). A test covers it.

## After piece 1: what the reference platform's Part 2 changes (plat-git, 2026-12-14)

From the owner's write-up (owner-side/convergence, notes/references/reference-workers.md, Part 2),
measured against its stated weaknesses:
1. **Principals keyed by accountId, not login.** Piece 1 keys orgMembers, teamMembers, access,
   siteAdmins and repos.owner by login. A rename would drop access, and the next holder of a freed
   login would inherit the old one's grants. Every reach and directory row keys principals by
   accountId, and rank() takes the accountId. The login lives only in directory.accounts, for
   display, updated by Account's rename event. 0001 changes in place, since nothing is deployed.
2. **Membership has a single writer: the org's Tenant.** Membership, teams and grants are written
   only there, synchronously in the request, and the access check reads the same rows in the same
   object. There's no second store and no copy to lag a removal. Account's stream carries account
   facts (creation, kind, rename, deletion), not membership. A member's "my orgs" list reaches their
   home Tenant through views/deliver, for display only.
3. **Invariants in the same transaction:** the last owner can't be removed or demoted; members must
   be Users (directory.accounts kind, which never changes); an org is never a member.
Already beats it: roles are evaluated at check time (reachRole), not expanded into rows; the kind is
a union with a SQL CHECK.

## The port: repo's contracts (plat-git, 2026-12-14)

Tenant piece 1 doesn't land on the gateway. platform-lead folded it into the port: under the port the
gateway takes defect fixes only, and piece 1 fixed no live defect, since nothing on main calls TenantDomain.
Its code moves into apps/repo with the bodies, rekeyed by accountId. siteAdmins is dropped there,
because site admin rides in auth's seal.

Contracts on githost project/platform, in apps/repo. The route tables are the source, and each
function's doc names its route's issuer and purpose:
- Tenant: `src/tenant/` (tenant-routes.ts, 49 routes; tenant-client.ts; one type file per aspect).
- Inbox: `src/inbox/` (33 routes). RunnerQueue: `src/runner-queue/` (11 routes). Both channels are
  Hibernatable WebSockets that api forwards as upgrades, so neither has a client function.
- The merged reads, in the service scope: `src/reads/` (`/reads/{repos,reviews,events,search}`, and
  `/reads/sources` for the child), with org-views-design.md's bounds.
- Fixtures are in `test/fixtures/<domain>.ts`, as keyed objects that `satisfies Fixture<Body, Answer>`.
  `test/contract.test.ts` checks each fixture against its route and caller. `test/<domain>-client.test.ts`
  replays each fixture through the client: the request it sends and the answer it decodes. There are
  no casts, and a fixture without a client case fails to compile.

What changed on the way, and why:
- **Agent grant versions** (system-design.md, claims): `account/grant {accountId, version}` reaches
  the agent's home Tenant on the same call. `/reach/role` takes `homeId` and answers `grantVersion`,
  reading the home itself when the repo's Tenant isn't it (bound 1), so Repo makes one Tenant call.
  Every route that accepts a principal counts +1 for that read.
- **can()'s narrowing**: RoleAnswer carries a direct grant's `refs` and `paths` for the principal and
  each chain link, as the gateway's refScopes and pathScopes compute the grant parts.
- **web's gaps** (plat-web): team members, a repository's teams, team create, received invitations,
  Inbox messages, a membership PUT on a non-member invites (pending), and filters (via, repoId,
  actorId). I declined sort orders and an events types filter until a page needs them.

Next: the bodies, Tenant first (shell, ingest of Account's stream including plan and grant, directory,
reach with single-writer membership, usage), then Inbox and RunnerQueue, then the merge.

## The port: the Tenant body (plat-git, 2026-12-14)

Proposed as `proposal/plat-git/tenant-body-1` (the usage aspect, then the body), for platform-lead to merge.

- **Served:** every tenant, ingest, directory, reach and usage route in `tenant-routes.ts`. The feed, reviews and views reads answer 501 until the event path (goal item 2) and fed views (item 1) build them.
- **The edge is the route table.** `src/route-guard.ts` matches a request to its row (a literal segment beats a parameter; 404 for an unknown path, 405 for a known path with another method) and checks the claims against the row's `accepts`. Ops check the rest (owner, member, repository admin) against the Tenant's own rows. Inbox and RunnerQueue should use the same guard.
- **An org's first owner comes in the construct body.** Account's stream carries no membership, so nothing could make an org's first owner. `Tenant.Construct.firstOwner` is required for an Organization and null for a User, and is written in the construct transaction. auth's create must pass it (plat-retire told).
- **Grant versions at the edge.** An agent's seal older than its home's version, or carrying none where the home holds one, is 401 `grant-stale` on every principal route. It costs one read at the home, or none when the home is this Tenant. Version 0 means never narrowed, and is accepted.
- **The rule's cross-test.** `test/tenant-domain.test.ts` checks `rankOn`'s SQL against a TypeScript model written from the rule's statement, over 60 generated organizations: their accounts, a person's agent and the org's own agent as repository owners, members, base, teams and direct grants. Dropping the third owner arm (an agent of the owner) fails it. The generated rule of goal item 1 should keep this test as its oracle.
- **Callee replay.** Each Tenant fixture is replayed against the Domain in the fixtures' world, built only through routes and streams. `match` fields are compared exactly, and the other fields by shape.
- **Not done yet:**
  - The CI 80%/100% notices are recorded once a period, but not yet delivered through the Inbox.
  - A reach write that should clear a non-member's home source (the routes' "(1)") doesn't yet; that is fed views' work.

## The port, continued: RunnerQueue, Inbox, the agent's grant, lib (plat-git, 2026-12-14)

All of these are merged on githost `project/platform` except the last, which is proposed.

- **RunnerQueue body** (runner-queue-body-1, then runner-caps-1).
  - Aspects: runner, jobs, sessions, an outbox actor, and a Hibernatable WebSocket `GET /channel` that sends `{kind:"ready", queued}`. Take answers at once; nothing waits.
  - Session moves reach Account through the Workers Queue `githost-session-moved`. The outbox is must-not-be-lost: it sends up to 100 per sendBatch and deletes only after the send resolves.
  - The caps are per runner, meaning one machine: 1,000 open jobs and 200 live sessions. Past either, the answer is 409 `jobs-full` or `sessions-full`, naming the number and the remedy, and a `runner-queue/<type>` line is logged.
  - The caps are constants, not plan limits, because a tenant with more work registers more runners (platform-lead asked). If plans should cap runners, that cap belongs at registration in auth.
- **Inbox body** (inbox-body-1).
  - Aspects: threads, slots (settled by marks), wake, watches, decisions, involved, mutes, push and retention.
  - The alarm budget is 10: settle 1, judge 1, drain 8, prune 0.
  - The agents' channel is a Hibernatable WebSocket.
  - A subagent wrote the bulk of it. Its review added retention, which it had left out: threads, and slots with nothing due, are deleted 152 days after their last update, a page of 2,000 per prune. The prune is a may-be-dropped `retention/prune` armed on deliver.
  - Known gaps:
    - readability is one `/reach/role` per settle turn (a batch `readersOf` on Tenant would do better);
    - "open work" counts only the principal's own issues and PRs, since Involved has no open/closed state;
    - there's no Last-Modified.
- **The agent's grant at its home** (tenant-grant-1). This follows system-design.md's claims section: the grant doesn't fit in a seal.
  - `account/grant` carries `{version, grant: {scopes, repos, refs, paths, expiresAt} | null}`. The home keeps the newest in `agent_grants`, which reach's migration 0002 creates in place of `grant_versions`.
  - **Fail closed:** with no row, every caller refuses the agent (403 `no-grant`). That covers the Tenant's principal routes, `/reach/role`, and the Inbox and RunnerQueue ports. An event whose grant doesn't parse still keeps its version, with a no-grant marker, so a broken narrowing never leaves the older, wider grant in force.
  - Each grant is held to a token's caps and permission names, from lib.
  - `RoleAnswer.grant` carries it to can(), which plat-actors moved onto it (reach-grant-1).
- **lib switch.** Part 1 (repo-lib-1) took lib's runtime types, routing, migrate, the queue modules, route-table and HttpError. Part 2 (repo-lib-2) takes the rest:
  - claims v2, opened as the role `repo`;
  - lib's IssuerKeys and requireService (403 `service-refused` for the wrong issuer or purpose);
  - principals with no siteAdmin and no grant;
  - signing through claims-sign, with SERVICE_KEYS a ring;
  - lib's domain-fetch and http-error, and runtime-modules.

  Agents are found bare or through a front's service claim `on` their seal (route-guard's `actingAgent`), and refused with lib's `checkGrantVersion`. can() decides on a claim `on` a seal as that seal's own claims. Test seals are signed through lib, so they're held to the same rules.
- **For the next round:**
  - `POST /deliveries/take` and RepoService `POST /messages` (≤5 recipients) for mcp;
  - repo's git routes accepting a job `on` (401 `auth` for a dead run, 403 `forbidden` for a live job without the permission; agreed with plat-d1);
  - goal items 1 (org fed views) and 2 (the event path, whose plan and cost go to platform-lead first);
  - assembly on the one-Miniflare serve.

## Lists in GitHub's orders, and the grant check made two-sided (plat-git, 2026-12-14)

- **Repository lists** (tenant-lists-1, merged). This follows platform-lead's decision on lists.
  - `GET /directory/repos` takes `sort=name|created` and `direction`, with GitHub's defaults (name ascending, created newest first).
  - It pages by a keyset on (key, repoId), each sort through its own index. Directory 0002 adds `created_at` from repo/created's `at`, a generated `name_lc`, and owner-first twins for `?ownerId=`. A person's Tenant also holds their agents' repositories, so rest asks for one owner's.
  - The cursor is opaque and names its sort and direction. A cursor from another list is refused, never misread.
  - The reader's rank is computed in the page's own read, so reach costs no extra query per row. It is the lowest over the principal and each link of its chain, using SQLite's scalar `MIN`, which a single argument would turn into an aggregate.
  - The page scans at most 2000 rows and filters in code, so a reader who reaches little gets a short page with a `next`, never an unbounded read.
  - An agent's grant and a fine-grained token's `repos` narrow the list, and an expired grant lists nothing.
  - **Who the reader is.** The grant comes from `requireFreshGrant`, which now returns it on `ContextAccess`, so there is no second home read. A signed-out reader sees the public repositories. A front's service claim `on` a seal reads as that principal. Account acting `for` an id reads every repository.
  - `role` is the role by the one rule, before the grant's scopes narrow what the agent may do. can() stays the judge of that.
- **Org reads.**
  - `GET /` answers `base`.
  - Teams carry `members`, a count kept by INSERT/DELETE triggers on team_members (reach 0003). The upsert in putTeamMember fires no INSERT trigger on a repeat, and a test checks that.
  - `GET /reach/members?role=` filters through `members_by_role`.
- **Grant versions must be equal** (architect's record; plat-record's lib change). An older seal is 401 `grant-stale`, so the front re-verifies. A newer one is 503 `grant-pending` with Retry-After, so the front waits, because the home hasn't taken auth's change yet. Before this, an unacked narrowing left the wider grant in force. Repo's call sites didn't change. grant-pending-1 adds the test that an undelivered narrowing refuses the agent at once, at its home and elsewhere, and that delivery restores it.
- **Still owed from the list work:** description, fork, defaultBranch, updatedAt and pushedAt come with a `repo/facts` event in the event-path plan. Rest leaves them null until then.

## Counts, team slugs, the Inbox's take and token scope (plat-git, 2026-12-15)

- **Org totals** (tenant-counts-2, merged).
  - `GET /reach/members` and `GET /reach/teams` answer `total`. Each is one read of `reach_counts` (reach 0004), which the migration seeds and triggers on members and teams keep current. The triggers only ever UPDATE the seeded rows, so no upsert runs inside a trigger, and no answer counts rows.
  - The views contract gains the home account's role in each source org, on the `source` item, sent again when it changes. It's stored when the views aspect lands, with the fed views.
- **Team slugs** (tenant-teams-which-1). `POST /reach/teams/which` takes `{slugs ≤100}` and answers `{slug, teamId}` for Repo's code owners. It accepts only repo's service claim with purpose `teams`, makes 0 subrequests, and refuses more than 100 rather than truncating.
- **Inbox** (inbox-take-1).
  - `POST /deliveries/take` leases what's ready and returns it, with no wait, through the same lease as the channel.
  - A token narrowed to some repositories sees only their notifications: every owner read and write, the count, the take, and the channel. The scope rides on the socket's attachment, so each later offer leases within it.
  - Fail closed: lines with no repository are outside any narrowed scope, and an out-of-scope ack changes nothing.
  - `inbox-scope.ts` holds the SQL term, so slots-sql doesn't import threads-sql.
- **Event path.** event-path.md has the plan. platform-lead's order: service scope, Inbox items, assembly, then A, C, B. plat-md takes D and E.
  - A's contract, agreed with plat-md:
    - destinations are `<kind>:<id>` (tenant or inbox);
    - stream ids carry a transfer epoch, so Tenant's `streams` key gains it;
    - one sender loop has a client per kind;
    - 404 or 410 drops a destination, while 401 or 403 retries;
    - collab's single `Record.event` runs every recorder in the caller's transaction.
- **Open, asked of plat-md:**
  - Which Worker serves runner's sessions routes (for `POST /deliver`'s accepts).
  - The who's-asking wire:
    - settle's `/reach/role` extended with `actors=`;
    - `PUT /chain` from auth;
    - `relation` and `role` on lines;
    - `writers` on the wake.

## Who's asking, fronts on the Inbox, acceptance's grants (plat-git, 2026-12-15)

- **Who's asking (Inbox half), merged.**
  - An agent's Inbox keeps its upward chain (`PUT /chain`, auth `chain`, newest version wins, at most 16 ids). A person's Inbox has none.
  - Settle makes one `POST /reach/roles` a turn, at the Tenant of the earliest due slot that needs it. A slot needs it if its repository isn't public, or if it's an agent's line with an actor. The call covers that Tenant's slots up to 20 repos and 64 accounts. The rest wait for the successor, which is due at once; they are never labeled from a guess.
  - Lines carry `relation` (person, tree, teammate, reader) and `role` (threads 0002). Teammate means both the actor and the agent write the repository. A line with neither a repository nor a place in the chain has no relation.
  - The wake names `writers`, at most 20.
- **Fronts on the Inbox (proposed).**
  - Every principal route also accepts service(FRONTS, "inbox").
  - The Domain reads a service claim's `on` seal as the principal. Before this, a front's claim would have skipped the own-Inbox check, and mcp's tools got 401.
  - A front's claim with no seal gets 401.
- **Acceptance's grants (proposed).** `POST /reach/access/:repoId` takes at most 100 write or read grants from api `acceptance`.
  - The grants are direct and take effect at once, in one transaction, without invitations.
  - The repository needn't be listed yet.
  - It's only for accounts whose home is that Tenant (org 1's agents).
- **Open.** A deleted Tenant or Inbox answers a plain 404, the same as one not built yet. Replication therefore waits a day of retries before dropping a stream to it. A tombstone answering 410 would remove that wait.
