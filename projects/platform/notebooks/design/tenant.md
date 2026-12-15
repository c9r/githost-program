# Tenant, as built in the target system

plat-git, 2026-12-14. Tenant's section of `system-design.md`, written as the target, not as today.
Built on `tenant-domain.md` (aspects, queue, construction), `org-views-design.md` (fed views),
`event-delivery-plan.md` and projects/architecture/events.md (the event path), and carrier.md's
"The Worker layout". Today's agreements are folded in: principals are keyed by accountId, and the
org's Tenant is the only writer of membership.

A Tenant is an owner's hub, one per User or Organization, named `t<accountId>`. Agents (kind Bot)
have no Tenant. An agent's home, and the Tenant of the repositories it owns, is its owner's,
`t<ownerId>`, read from the seal with no lookup, as today's `homeOf` does. So every repository a
payer pays for, its agents' included, sits in the payer's Tenant. The Tenant holds what its owner
owns: the repositories' directory, the feed, the reach facts every authorization reads, invitations,
members' views, and the plan limits and usage that admit a push.

## Which Worker defines it: repo

`TenantDomain` is defined by the **repo** Worker (RepoService), beside the Repo Domain.
- **It's on the core's hot path.** Repo's `can()` reads reach from the owning Tenant on every
  authorization of a private repository, and Repo delivers every event to it. Defined in the same
  Worker, the Repo-to-Tenant calls are DO calls inside one Worker's deploy, with no cross-Worker
  version skew on the hottest edge.
- **Its CPU is the core's.** Ingest, the rule's SQL and the merge of fed views are repository work,
  paid from the repo Worker's `cpu_ms`. The layout's rule that a class's CPU lands where it's defined
  puts it here.
- **It needs no secret beyond the repo Worker's own service-claim key** (below). Not auth: auth must
  take no untrusted traffic and holds sign-in secrets, and feeds and repository lists are public
  reads. Not a Worker of its own: "One Worker per Domain" was withdrawn.
- **The fronts reach it through RepoService:** api, mcp and web call its typed clients. The merge of
  fed views runs in RepoService's service scope (below), so no front holds the tree.

## Aspects and the tables each owns

Every table's key starts with `tenantId`. Principals are `accountId` integers, never logins. A login
is display only and lives in one place, `directory.accounts`, updated by Account's rename event.
Only the owning aspect writes its tables. Others read through its `-sql.ts` reads.

| Aspect | Tables | Concern |
|---|---|---|
| `tenant` (composing) | `tenant(tenantId, kind User/Organization CHECK, createdAt)`; the module's `actor_queue` | Construction, migrations, the edge (claims once, then the gate), the actor union, the alarm drain |
| `ingest` | `streams(tenantId, kind repo/account CHECK, streamId, acked)` | Applies a sender's ordered events through the owning aspects' writes, in one transaction per batch, and answers `acked` or `resendFrom` |
| `directory` | `repos(tenantId, repoId, name, ownerId, visibility public/private/internal CHECK)`; `accounts(tenantId, accountId, login, kind User/Organization/Bot CHECK, botOwnerId)`; `search_fts` | Repository and account facts from the streams; listings and search |
| `reach` | `orgMembers(tenantId, accountId, role owner/member)`; `orgBase(tenantId, base, epoch)`; `teams(tenantId, teamId, slug, name)`; `teamMembers(tenantId, teamId, accountId)`; `teamGrants(tenantId, repoId, teamId, role)`; `access(tenantId, repoId, accountId, role)`; `invitations(tenantId, inviteId, kind org/repo CHECK, repoId, inviteeId, role, invitedBy, createdAt, expiresAt)` | The rule's facts (`auth/reach.ts`, its SQL generated from the same terms). The only writer of membership, teams, base role, direct grants and invitations. `epoch` bumps on every change to a rule input |
| `feed` | `feed(tenantId, seq, at, repoId, actorId, type, payload)`; `feedWindow` | The tenant's events; the fed-views pull, ranked per reader; the head |
| `reviews` | `reviewIndex` | Pull requests and issues, for review pages |
| `notify` | `notifyOut(tenantId, rowId, seq, recipientId)`; `notifyCursor(tenantId, sent, wakeDueAt, attempts, lastError)` | Recipients computed at ingest, in ingest's transaction, from local reach rows; sent to the notify queue |
| `usage` | `limits(tenantId, plan, storageBytes, repoCount, ciSeconds, seq)`; `usage(tenantId, storageBytes, reservedBytes, repoCount, ciSeconds, engineSeconds)`; `ciCharges`; `ciNotices`; `reservations(tenantId, reservationId, repoId, bytes, createdAt)` | The payer's counters, written synchronously by Repo (same Worker). Plan limits come from Account's stream (`account/plan`, by seq). Admission is local: reserve before a push, settle on its event. Account reads usage for billing and display |
| `views` | Home side: `sources(tenantId, sourceId, sig, epoch)`, `views`, `viewRepos`, `hides`. Org side: `outbox(tenantId, itemId, homeId, item)`, `viewHomes(tenantId, homeId, cursor, wakeDueAt, attempts, lastError)` | Direct grants to non-members are pushed to the reader's home. Everything membership reaches is pulled at read time. A home's `sources` lists the orgs it reads, with the signature cache's `(sig, epoch)` |

**Invariants in the same transaction** (reach's and usage's writes refuse them):
- A reservation is refused when `storageBytes + reservedBytes + bytes` would pass the limit, or a new
  repository when `repoCount` is at it. Concurrent pushes to two repositories of one payer serialize
  on that one row. A reservation not settled within its TTL is released by `retention/prune`.
- The last owner can't be removed or demoted.
- A member must be a User (`directory.accounts.kind`, which never changes). An org is never a member.
- A team member is an org member. Leaving the org leaves every team in that transaction.
- Accepting an invitation checks the principal against `inviteeId`, deletes the invitation, and writes
  the membership or grant, all in one transaction.

## Who reaches a repository

plat-git, 2026-12-15.
- **An agent acts on a repository with at most the lowest role held by itself and each account in
  its chain, up to its person.** `GET /reach/role` takes the agent's `chain` and ranks every link, as
  main's `chainCap` did. A grant to an agent whose person holds less doesn't lift it. Where the agent
  can't read at all, git answers "not found", as it does to anyone. The people list shows the cap as
  `limitedBy` (rest's `limited_by`): the agent's owner and the owner's role, when that ranks below
  the agent's. It ranks the owner only. Deeper links of a creator chain are in auth's tree, which
  repo doesn't read, so `GET /reach/role` still applies them but the list doesn't show them.
- **A person gains access to a repository only by accepting an invitation,** as on GitHub.
  `PUT /reach/access` refuses a first direct grant to a person outside the owning org (422
  `invite-them`). Changing their existing grant, granting an org member, and granting an agent (which
  accepts nothing) stay direct, as do the acceptance battery's bulk grants. A repository invitation
  carries the grant's `refs` and `paths`, and the grant takes them on when it's accepted.
- **A grant to an agent whose person lacks access is neither refused nor warned about.** The
  person's role can change at any time after the grant, so a check at grant time would go stale. The
  people list's `limitedBy` shows the cap as it stands.

## Routes

The edge reads the claims once, before the gate, and checks `aud` (`tenant`, this tenant's id). After
that, a Tenant not constructed answers 404 to everything but `POST /`.

Issuers:
- **auth:** principal seals, carried by fronts for a person or agent.
- **repo:** service claims minted by the repo Worker's code, from Repo, from another Tenant, or from
  the merge.
- **Account's Worker:** service claims from Account (plat-retire's placement).

Every route below makes **0 subrequests** unless the table says otherwise. They're DO SQL only.

| Method and path | Aspect | Purpose | Accepts | Subrequests |
|---|---|---|---|---|
| `POST /` | tenant | Construct | service `construct`, from Account | 0 |
| `GET /` | tenant | The entity | any verified claims | 0 |
| `DELETE /` | tenant | Delete (part of Account's deletion saga). `deleteAll`, which also ends the alarm | service `delete`, from Account | 0 |
| `POST /replication/deliver` | ingest | A batch of ≤100 events from one stream. Answers `{acked}`, or `{resendFrom}` on a gap | service `replication`, from Repo (repo) or Account | 0. Recipients are computed locally, and the send runs on the next alarm turn |
| `GET /directory/repos?after=&limit=` | directory | Repositories by repoId, ≤100, `next` | the reader (ranked), or service `list` from Account | 0 |
| `POST /directory/repos/by-name` | directory | ≤100 names to repositories | the reader | 0 |
| `GET /directory/search?q=&cursor=` | directory | Search | the reader | 0 |
| `DELETE /directory/repos/:repoId` | directory | Unlist. 204 when already gone; a newer repoId under the same name is untouched | service `unlist`, from Repo | 0 |
| `POST /usage/reserve` | usage | `{repoId, bytes, use}` to `{reservationId, warnings}`, or 403 `over-limit` with the readable refusal, in one transaction | service `admit`, from Repo | 0 |
| `POST /usage/settle` | usage | `{reservationId, actualBytes}`, or the counter change of a repack, a create or a delete (uncount), idempotent by reservation or event id | service `usage`, from Repo | 0 |
| `POST /usage/ci` | usage | CI compute seconds charged, checked against the limit | service `usage`, from Repo (ci) | 0 |
| `GET /usage` | usage | Counters and limits | service `usage`, from Account; or an owner or org owner | 0 |
| `GET /reach/role?repoId=&accountId=` | reach | `{role, epoch}` for `can()` | service `authorize`, from Repo | 0 |
| `POST /reach/members/which` | reach | `{ids ≤ page size}` to `{members, owners}`. 422 over the cap, never truncated | service `members`, from Account | 0 |
| `PUT`/`DELETE /reach/members/:accountId` | reach | Add, change or remove a member | the principal, an org owner by the rule | Removal or demotion: 1 (clears the member's `sources` row at their home, synchronously). Otherwise 0 |
| `PUT /reach/base` | reach | The org's base role | an org owner | 0 (epoch bump) |
| `PUT`/`DELETE /reach/teams/:teamId`, `…/members/:accountId`, `…/grants/:repoId` | reach | Teams, their members, their grants | an org owner | Removal from a team: 1 (home's `sources`). Otherwise 0 |
| `PUT`/`DELETE /reach/access/:repoId/:accountId` | reach | Direct grants: an agent, an org member, or a change to a person's grant. A person new to the repository is invited instead (422 `invite-them`) | a repository admin by the rule | 0. A non-member's grant becomes a `views/deliver` item |
| `POST /reach/invitations`, `DELETE /reach/invitations/:id` | reach | Invite, revoke | an org owner, or a repository admin for a repository invitation | 0, plus an item to the invitee's home |
| `POST /reach/invitations/:id/accept` | reach | Accept, in one transaction | the invitee's own principal | 0 |
| `GET /reach/people?repoId=`, `/reach/roles`, `/reach/principals` | reach | Who has what | the reader (an admin sees all) | 0 |
| `GET /feed/pull?kind=&cursor=&limit=` | feed | One ranked page (repos, reviews or events) plus the reader's `(sig, epoch)` | the reader's seal, carried by the merge | 0. Scans ≤2,000 rows |
| `GET /feed/head` | feed | `(seq, at, epoch)` | any verified claims | 0 |
| `GET /reviews?cursor=` | reviews | Review pages | the reader | 0 |
| `POST /views/receive` | views | Items from an org's outbox, in order | service `views`, from a Tenant (repo) | 0 |
| `POST /views/hide` | views | The reader hides an item, at their home only | the home's own principal | 0 |
| `PUT /views/sources/:sourceId` | views | Records `(sig, epoch)` after a miss | the home's own principal | 0 |

**Service scope: the merged reads (RepoService).** `GET /reads/{repos|reviews|events}?cursor=&wait=`,
with the reader's seal. The root reads the home and one `sources` child, which runs on the same
Worker through `ctx.exports`. The child reads ≤4 sources, or splits into ≤4 grandchildren. The bounds
are org-views-design.md's:
- a page: root ≤4, child ≤8;
- the long-poll: root 8, each probe child ≤8.

Cache API calls count toward these bounds. The head cache (2 s) and the page cache by
`(tenant, sig, kind, head)` are derived, so neither is a migration. Removals clear the home's
`sources` row in the removing request, and an epoch bump makes every older signature miss.

**What usage carries** (from today's `src/plans/*`, agreed with plat-retire):
- **Limits with grace:** `account/plan` carries the limits, their grace factor (PLANS.grace, 1.1 by
  default), or `unlimited`, which is self-host's default when PLANS is off. A refusal starts at
  limit × grace.
- **A use kind on reserve:** push, release asset, artifact or cache entry. Uploads reserve like
  pushes.
- **The readable answer:** 80% and 100% warnings in the answer, and the refusal text, built here
  because the largest repositories are local ("delete repositories you no longer need (largest:
  a/b 600 MB, …)").
- **CI minutes:** admit refuses a new dispatch past the limit and never stops a running one. A
  charge applies once per charge key, in the monthly period it was incurred (`ciCharges(tenantId,
  chargeKey, period, seconds)`).
- **Notices:** at 80% and 100% of CI minutes, once a month each, through notify's queue to the inbox
  (`ciNotices(tenantId, period, level)`).
- **Engine minutes:** recorded per push for the operator, never limited.
- **The repositories limit** is counted here, at create. The agents limit stays Account's, over its
  own Agent rows.

## Typed clients and who calls them

Each `-client.ts` function takes `Tenant.DomainAccess` (`{TenantDomain, token}`) and a Ref, and
addresses `t<tenantId>`.

| Client | Caller |
|---|---|
| `create`, `remove`, `deliver` (including `account/plan`, delivered synchronously so a plan change is in force when its request returns), `listRepos`, `whichMembers` | Account |
| `deliver`, `role`, `unlist`, `reserve`, `settle`, `chargeCi` | Repo |
| `usage` | Account (billing view, Stripe metering) |
| `receive` | another Tenant (views/deliver) |
| `pull`, `head`, `setSource` | the merge (service scope) |
| Member, team, grant and invitation writes; `people`, `roles`, `principals`, `reviews`, `search` | api, mcp, web, through RepoService |
| `readRepos`, `readReviews`, `readEvents` (the merge's service routes) | api, mcp, web |

## Queue messages and sagas

| Type | Kind | Bound | State |
|---|---|---|---|
| `views/deliver` | must not be lost | 1 subrequest per message: one home, ≤100 items | `viewHomes` cursor row. Failures are recorded with backoff, never thrown |
| `notify/send` | must not be lost | 1 subrequest: one `sendBatch` of ≤100 to githost-notify-deliver | `notifyCursor`, the same way |
| `retention/prune` | may be dropped | 0 subrequests, one transaction | `pruneDueAt`, cleared first |

Senders' `replication/deliver` lives in Repo and Account, on their own queues: must not be lost, and
retention never prunes an unacked event. Ingest is a request, not a message.

**Sagas: none.** Construction is forward-only and delivery is idempotent by seq. A gap is answered
inside deliver. Membership changes are one transaction. Deleting a Tenant is a step in Account's
saga, and `DELETE /` is idempotent.

## Storage and its writers

- DO SQL only, each table written by its owning aspect.
- No D1, no KV, no R2.
- A member's home is `t<accountId>`, so finding a home needs no lookup (today's `tenantsOfLogins` D1
  read goes).
- The merge's Cache API entries are derived, and written only by the merge.
- The directory's copies are written only through ingest, from the owners' streams. The one
  exception is Repo's unlist route, which goes through the same aspect write.

## Secrets its code reads

- **None of its own.**
- **Public keys, as vars:** auth's principal key, and each accepted issuer's service key.
- **The repo Worker's service-claim private key,** which the repo Worker holds as its secret. It's
  used to mint claims for `views/deliver`, and for the merge's calls where they act for no one.
- **Bindings:** `TenantDomain`, the `githost-notify-deliver` producer, and its own service
  entrypoint, for the merge's children.

## What moves, and what's dropped

**Moves.**
- Piece 1, `TenantDomain` with the rule in `reach`, gated and landing now, moves once.
- Directory, feed, reviews and views move from today's `apps/gateway/src/tenant.ts`, ported into
  their aspects.
- `readersOf` moves into ingest.
- `events/tenant-reads.ts`'s merge moves into RepoService's service scope.
- RPC methods become the routes above.
- Repository collaborators and invitations move from collab's code into `reach`, with collab-lead's
  cutover plan first.

**Dropped.**
- **The repair machinery:** `seq_early`, the `jobs` resyncs, `noteLost`, quiet-loss repair, and the
  resync pull of Account's `memberPage`/`teamPage` (a gap is "resend from N", answered inside
  deliver).
- **Registry calls:** `setReach` and `forgetFacts` (Registry goes in landing 2).
- **D1 lookups:** `tenantsOfLogins` for homes.
- **The push of membership reach:** `readers`, `reach_due`, `reach_sent`.
- **Every login-keyed row.**
- **Interim routes:** `POST /readers`.
- **The redundant `deleteAlarm`.**

## Settled (platform-lead, 2026-12-14)

1. **No cycle.** repo never calls Account. Admission happens at the surface, which presents a raw
   token to auth and gets back a seal. repo only verifies seals, with auth's public key, without a
   call. auth binds repo (Account's create, delete, deliver, list and which into Tenant), and repo
   binds nothing in auth. The DAG: router → {web, git}; {web, api, mcp, git} → {auth, repo};
   auth → repo. repo never calls auth, so pushes and every repo read keep working while auth is
   down. Plan limits and usage live in the payer's Tenant (the `usage` aspect, decided with
   plat-retire). Anything repo-side that must reach Account goes by Workers Queue, consumed in auth.
2. **`can()` starts exact,** with no cache. Epoch-keyed relief comes only if a count shows it's
   needed.
3. **Site admin rides in auth's seal.** It's on a session or full token only, never forwarded, so
   there's no per-check read. `reach.siteAdmins` goes. The rule's site-admin term reads the claim.
4. **Repository invitations:** the cutover plan goes to collab-lead once the membership routes are
   done.
