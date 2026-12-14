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
system claims.

| Today (RPC) | Route | Aspect | Claims |
|---|---|---|---|
| `ingest`, `noteLost` | `POST /replication/deliver` (ack in the body) | ingest | system (sender's alarm) |
| `receive` | `POST /views/receive` | views | system |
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
| `readersOf` | `POST /readers` (interim, until notify is computed at ingest) | notify | system |

## The actor queue on Tenant

Only ordered or scheduled work goes on it (`do-convention.md` §2):
- `views/deliver` (ordered: a reader's home receives its view items in order; keyed by home). It replaces
  the `outbox` drain. Fed views shrink it to direct grants.
- `retention/<table>` (scheduled: periodic pruning of `feed`, `hides`).

Ingest is a request, not a message: the sender's `replication/deliver` is the message, on the sender's
queue.

## Construction

Lazy, as answered to plat-d1, with the guard's rule kept: **a read never constructs.** A Tenant is a
derived index named for an account. Every id comes from D1 or from a Domain created through it, and
an empty Tenant is a correct one. So a read on a Tenant that has had no delivery answers empty and
writes nothing: no migrations, no tables, no meta row. A stream of reads can't allocate storage.
Only a write constructs: the first `replication/deliver`, or a `views/receive` or `views/hide` (a
reader's home). The edge decides it by asking whether the schema exists (a read of `sqlite_master`)
before routing. Read routes answer their empty value if it doesn't; write routes apply the migrations
first. Test: reads of every read route on a fresh Tenant leave `ctx.storage.sql.databaseSize`
unchanged, as plat-d1's guard test does, and the first deliver constructs.

## The class: fresh, beside the old one

platform-lead's decision (do-actor-plan.md, "Decision"): the Tenant Domain is a new class beside
today's `Tenant`, behind a switch, and the battery runs with the switch on. The code moves into the
new aspects. The new edge never calls into the old class. Where an aspect starts as a port of
today's method, that method's body moves into the aspect's ops and SQL, and the old class keeps its
copy until the switch is removed.

## Order

1. The new class, its edge and aspect directories, against plat-actors' 1a module as it firms up.
   Today's methods are ported into the aspects' ops and SQL (moved, not delegated to the old class),
   behind the switch, with no behavior change. The gates and the battery run with the switch on.
2. Fed views piece 1 (the rule) into `reach`, from branch `proposal/plat-git/one-rule`.
3. Replication: `ingest` and the sender's `replication/deliver` (event path step 2), deleting the
   repair machinery.
4. Fed views pieces 2–5 in `feed` and `reach`; the `views` push shrinks to direct grants.
5. The remaining routes, each with its callers moved; an RPC method is removed a deploy after its
   last caller moves.

## Write routes: what each checks (lead's question, 2026-12-14)

Every write route checks two things, with no subrequest: that the Tenant it reached is the one the
claims are for, and that the caller may write there. The Tenant learns its own number from the path
(`/t/<n>/…`) and checks it: `env.TENANT.idFromName("t" + n).equals(ctx.id)`. A mismatch is a 404 and
writes nothing. So no route acts on a Tenant other than the one its caller resolved, and a guessed
name gets nothing.

| Route | Who may call | Why the account exists |
|---|---|---|
| `POST /replication/deliver` | System claims naming the sending stream (a Repo or Account) and this tenant. Issued only on the sender's alarm, never on a request path | The sender is a guarded Domain, built only by its creating call, which resolved this tenant through D1. The claim's tenant must equal this Tenant's number |
| `POST /views/receive` | System claims from the org Tenant feeding the view, naming this tenant as the home | The home was found by `tenantsOfLogins` (D1) for a login that exists |
| `POST /views/hide` | The reader's own claims, and only at the reader's home (the claims name the principal and its home account; it must equal this Tenant's number). It writes only rows keyed by the claims' principal, never by a login in the body | The principal was verified by its owning Domain (Account) before the claims were issued |

Reads check the same path number, then rank for the claims' principal through the one rule
(`auth/reach.ts`). On a Tenant never constructed they answer empty and write nothing ("Construction").
