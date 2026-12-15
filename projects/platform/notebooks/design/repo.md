# Repo: the target design (plat-actors, 2026-12-14)

*The Repo Domain in the target system: its Worker, aspects, tables, routes, clients, messages, sagas,
storage and secrets. The pack side (smart HTTP, the engine, pack tables and pack jobs) is plat-pack's
`repo-packs.md`, and this file lists its tables and routes only to show the whole Domain. It's written
against `system-design.md`, which wins where the two differ, and built on the backend skills (backend-domain,
-aspect, -actor, -routing, -client, -queue). Today's surface comes from reading the gateway's `repo.ts`
(7,900 lines, about 200 RPC methods, no `fetch`), `ci/`, `hooks/`, `pushhooks/`, `issues/`, `pulls/` and
`repo/`. Sagas are in `../repo-domain-sagas.md`. Open questions are at the end.*

## Which Worker defines it: repo

`RepoDomain` is defined by the **repo** Worker (RepoService), beside Tenant, Inbox and RunnerQueue.
- **It's the core.** api, mcp, web and git all talk to it, and it's the authority on a repository's
  refs, conversation and runs. Pushes and reads must keep working while auth is down, so it verifies seals
  with auth's public key and never calls auth (the DAG: repo never calls auth).
- **Its hottest edges stay inside one Worker.** The two calls it makes on most requests go to the
  owning Tenant (`reach/role` for `can()` on a private repository, `usage/reserve` before a push), and
  both are DO calls within one deploy, with no version skew.
- **It pays its own CPU.** A push's CPU is spent here and in the engine, and the conversation's writes
  are here.
- **It holds the data ring** for the secrets it keeps on behalf of users (CI secrets and webhook
  secrets), so the fronts never hold them.

**Addressing: by id.** A Repo is `r<repoId>`, and the fronts resolve a name to an id through the D1
directory (read-only for them). The repository row stores `ownerId` (a user, org or agent) and
`tenantId`, the payer. For an agent's repository that's the agent's owner, from the seal, as `homeOf`
does. So `can()`, admission and usage go to one Tenant, with no lookup.

## Aspects and the tables each owns

Each aspect owns its tables, which only its own `-sql.ts` writes, through per-aspect `.sql` migrations
with `applyAspectMigrations`. Others read through the owner's `-sql.ts`. There's no inline `CREATE TABLE`,
no `ensureSchema` `ALTER`, and no table without an owner.

| Aspect | Tables | Concern |
|---|---|---|
| `repo` (composing) | `repo(repoId, ownerId, tenantId, name, description, visibility, defaultBranch, state live/deleting CHECK, generation, createdAt, …settings)`, `repo_deletion` (the delete saga's job row), `repo_transfer` (the transfer saga's job row), `actor_queue` | Construction, the edge, the gate, the actor union, the drain, delete and transfer. **One identity source:** today's `meta('name')`, `meta('full_name')`, `meta('key')`, `repoIdentity()` and `access_meta` become this one row. |
| `refs` | `refs`, `ref_log(seq, ref, old, new, agentId, at)`, `commit_pushes` | Ref state and the attributed ref log (acceptance's `/log`). The CAS is here, and pack's receive calls it inside its `transactionSync`. |
| `packs` (**plat-pack's**) | `packs`, `pack_garbage`, `pack_live`, `pack_releases`, `pack_jobs`, `pack_work` | See `repo-packs.md`. |
| `protection` | `protection_rules` | Branch protection and required checks. |
| `issues` | `issues`, `labels`, `milestones`, `issue_labels`, `issue_assignees`, `issue_events`, `reactions`, `comments` | Issues, comments, labels, milestones and reactions. |
| `pulls` | `pulls` (today's `outgoing_pulls` plus the pull columns of `issues`), `pull_reviewers`, `reviews`, `revisions`, `verdicts`, `review_threads`, `pending_reviews`, `pending_comments` | Pull requests, reviews and threads. |
| `merge` | `queue_entries`, `mergeable_work(pull, cursor, due)`, `automerge` | The merge queue (ordered), mergeability, and auto-merge. |
| `decisions` | `decisions`, `decision_hops`, `decision_rules`, `decision_settings` | Decisions. |
| `record` | `record_summary`, `record_projects`, `record_activity`, `record_issues`, `record_schema_*`, `decision_for`, `record_feed`, `record_renames`, `record_history*`, `file_numbers`, `file_comment_ids` | The record and projects (derived from the conversation, recomputed by message). |
| `watches` | `watches`, `watch_globs`, `watch_pages`, `watch_pending`, `branch_paths`, `branch_paths_pending`, `overlap_seen` | Path watches and overlap. |
| `releases` | `releases`, `release_assets` | Releases and their assets (bytes in R2). |
| `forks` | `forks`, `pack_holders` | The fork network and the pack ledger. `pack_holders` is read by pack's collect. |
| `ci` | `ci_workflows`, `ci_registrations`, `ci_dispatches`, `ci_runs`, `ci_suites`, `ci_checks`, `ci_annotations`, `ci_statuses`, `ci_concurrency`, `ci_variables`, `ci_secrets` (sealed under the data ring), `ci_artifacts`, `ci_caches`, `ci_summaries`, `ci_actors`, `ci_charges(chargeId, seconds, at, settled)` | Workflows, runs, jobs, checks, statuses, artifacts and caches. Job tokens are minted here. |
| `pushhooks` | `push_hook_registration`, `push_hook_runs`, `push_hook_registering`, `push_hook_pushed`, `push_hook_files` | Hook registration and runs. Written in the push's CAS transaction. |
| `webhooks` | `webhooks` (today's `hooks`, with the secret sealed under the data ring), `webhook_deliveries` | Webhook definitions, their deliveries and redelivery. The rename ends the clash between `hooks/` and `pushhooks/`. |
| `provenance` | `pull_sessions` | Which agent sessions produced a pull's commits (bug 5's field fixed in the port). |
| `tree` | `tree_rows`, `tree_bytes`, `tree_state` | The default branch's tree mirror (bug 3's advance fixed in the port). |
| `search` | `issues_fts`, `comments_fts`, `commits_fts`, `commit_index`, `commit_walk`, `code_index`, `code_garbage`, `issue_mentions` | Repository search. Who ports it is open (question 5). |
| `replication` (plat-git's module) | `repo_events` (the outbox), `replication_cursor` | The ordered event stream to the Tenant, acked by seq. |
| `exports` | `export_state`, `export_pins`, `restore_state`, `restore_rows` (today's `_x_*`, `_r_*`) | Export and restore. |

**Who ports which aspect** (settled with collab-lead, 2026-12-14, on platform-lead's ask). collab ports
`issues`, `pulls` (reviews and threads), `merge` (the merge queue, mergeability, auto-merge and protection's
judgment), `decisions`, `record` (projects and conversations, with `file_numbers` and `file_comment_ids`
and the number sequence shared with issues) and `watches` (overlap's `branch_paths` is filled by merge's
engine pass and read by watches, both collab's). plat-actors ports the shell (the composing `repo`,
`refs`, the edge, the queue, the sagas and `replication`), and also `protection`'s rules table, `releases`,
`forks` (the network and the pack ledger; pulls call `forks-client`), `exports` (a mechanism over every
aspect's tables, each aspect naming its own), `ci`, `pushhooks`, `webhooks`, `provenance`, `tree` and
`search`. plat-pack ports `packs`. plat-actors owns the contracts the aspects plug into and reviews
collab's aspects as they land.

**Moved out of Repo:**
- `collaborators`, `team_grants`, `repo_invitations*` and `access_meta` go to the Tenant's `reach`, which is
  the single writer of membership and grants (tenant.md). `can()` reads `GET /reach/role` from it.
- `rate` and `rate_writes`, today's per-job meter in `policy` and `chargeJobLate`, go to the fronts'
  limiter.
- `plans_ci_charges` becomes `ci_charges`, settled against the Tenant's `usage`.

**Dropped:** the dead `events` table, `_retention` (each periodic job is a message now), `_involve_sent`,
`sweeps` (pack's `pack_work` replaces it), and `meta` (into `repo`).

## The edge

One `fetch` per backend-domain. It does these steps, in order:
1. Read the claims once (`getAuthClaims`, with `self: "r<id>"` as the audience).
2. Route.
3. On a constructed Repo, apply the gate: `state = 'deleting'` or no row answers 404 to everything but
   `POST /`.
4. Turn errors into responses (`toHttpErrorResponse`).
5. Drain an unconsumed body.
6. In `finally`, arm the alarm from the queue's state.

`can(access, action)` is the one authorization. It runs the reach rule (`auth/reach.ts`) over:
- the claims (the principal, the token's scopes and repository list, and an agent's chain and owner);
- the repository row (owner and visibility);
- the protection rules;
- for anyone but the owner and its own agents, the Tenant's `{role, epoch}`.

It costs **0 subrequests** for the owner, the owner's agents and public reads, and **1** (Tenant
`reach/role`) otherwise. A route's write re-runs the gate inside the transaction that writes
(re-validate after await, ARCHITECTURE.md).

**Claims accepted.** Every route accepts these:
- **Principal seals** (`iss: auth`), carried by a front for a person or agent.
- **Service claims from a front** (`iss: api | mcp | web | git`), with `for` naming the principal. The
  route checks `for` with `can()`, so a front acts only within what its principal may do.

The narrower ones are listed per route:
- `iss: repo` for this Worker's own Domains (Tenant, another Repo) and consumers, with a named purpose;
- `iss: auth` service claims for transfer;
- `job` claims (`iss: repo`, purpose job) for a CI job's own repository.

## Routes

"Sub" is the subrequests the Repo DO makes in that invocation, beyond `can()`'s ≤ 1. Every write appends
its events to `repo_events` in the same transaction and makes no call for them. Delivery is a message.
Reads and lists are paged (`?cursor=&limit=`, limit ≤ 100), and each returns `next`.

### repo
| Method and path | Purpose | Accepts | Sub |
|---|---|---|---|
| `POST /` | Construct: insert the row (ids and owner from the body). Called only by RepoService's create (below). | `iss: repo`, purpose `construct` | 0 |
| `GET /` | The repository row, its settings and the caller's permissions | any verified claims (anonymous on public) | 0 |
| `PATCH /` | Edit: name, description, default branch, visibility, settings. A rename or visibility change is a fact on the stream to the Tenant | admin | 0, plus 1 D1 write (the directory row, repo's own table) for a rename |
| `DELETE /` | Part 1 of the delete saga: tombstone, job row, `deleted` event, enqueue `repo/delete`, all in one transaction, then 204 | admin, or `iss: auth` purpose `delete` (Account's deletion saga, through Tenant's list) | 0 |
| `POST /transfer` | `{from, to, toTenant, generation, reason}`. Applied only if the owner is still `from` and `generation` is newer, otherwise 200 as a no-op. A change of payer starts the transfer saga | admin of both sides (checked by a front), or `iss: auth` purpose `retire` (the hand-back) | 1 (reserve at the new payer) |
| `GET /log?after=` | The ref log with agents (acceptance's `/log`) | admin, or `iss: api` purpose `acceptance` | 0 |
| `GET /events?cursor=` | Recent events | read | 0 |
| `POST /admin/pitr`, `/admin/restart`, `/admin/recovered` | Point-in-time recovery (`ctx.storage.getBookmarkForTime`, `onNextSessionRestoreBookmark`) | a site-admin seal | 0 |

### issues, pulls, merge, decisions, record, watches
The collaboration surface. Today one RPC, `collab(a, op)` with 33 ops, is the write path. In the target
each op is its own route, and each still runs as one transaction.
| Routes | Accepts | Sub |
|---|---|---|
| `GET/POST /issues`, `GET/PATCH /issues/:n`, `PUT /issues/:n/lock`, `GET/POST /issues/:n/comments`, `GET/PATCH/DELETE /comments/:id`, `POST/DELETE /…/reactions`, `GET/PUT/DELETE /labels/:name`, `GET/PUT/DELETE /milestones/:n`, `GET /issues/:n/timeline` | read; write by `can()` (triage or write per field) | 0 |
| `GET/POST /pulls`, `GET/PATCH /pulls/:n`, `PUT /pulls/:n/reviewers`, `GET/POST /pulls/:n/reviews`, `PATCH/PUT /reviews/:id` (edit, dismiss, submit pending), `GET/POST /pulls/:n/comments`, `PUT /threads/:id/resolved`, `POST /pulls/:n/suggestions` | as above | 0. Opening a pull from a fork calls the fork's Repo once (`GET /forks/head`) |
| `POST /pulls/:n/merge` | write, plus protection | ≤ 2: engine merge 1, and reserve at the Tenant for a merge commit's pack |
| `PUT/DELETE /pulls/:n/automerge`, `GET/POST/DELETE /merge-queue` | write | 0 |
| `GET /decisions`, `GET /decisions/:id`, `POST /decisions`, `POST /decisions/:id/act` | read; write | 0 |
| `GET /record/board`, `/record/schema`, `/record/counts`, `/record/conversations/:id`, `/record/summary`, `GET /projects`, `/projects/:id` | read | 0 |
| `PUT/DELETE /watches/:id`, `GET /watches?principal=`, `GET /overlaps` | the watcher, read | 0 |

### releases and forks
| Method and path | Purpose | Accepts | Sub |
|---|---|---|---|
| `GET/POST /releases`, `GET/PATCH/DELETE /releases/:id` | Releases | read; write | 0 |
| `POST /releases/:id/assets` | Reserve an asset: reserve the bytes at the Tenant, return an upload grant | write | 1 |
| `POST /releases/:id/assets/:aid/complete`, `PATCH/DELETE /assets/:aid` | Finish (settle actual bytes), rename, delete | write | ≤ 1 (settle) |
| `POST /forks` (on the parent) | Snapshot for a fork: refs, live packs, a ledger hold | read on the parent, `iss: repo` purpose `fork` | 0 |
| `GET /forks`, `GET /network` | Forks of this repository | read | 0 |
| `GET /forks/head`, `POST /forks/link`, `POST /forks/release` | Cross-Repo: a fork pull's head, linking a pull, releasing ledger holds | `iss: repo`, purpose `fork` | 0 |

### ci
| Routes | Purpose | Accepts | Sub |
|---|---|---|---|
| `GET /ci/runs`, `/ci/runs/:id`, `/ci/runs/:id/jobs`, `/ci/runs/:id/attempts/:n/jobs`, `/ci/jobs/:id`, `/ci/workflows`, `/ci/workflows/:id`, `/ci/workflows/:id/runs` | Reads | read | 0 |
| `POST /ci/runs/:id/{approve,rerun,rerun-failed,cancel}`, `POST /ci/workflows/:id/dispatches` | Run control. Dispatch inserts `ci_dispatches` rows and enqueues `ci/dispatch` | write | 0 (cancel: ≤ 1, the engine's Runner) |
| `GET/PUT/DELETE /ci/variables/:name`, `/ci/secrets/:name`, `GET /ci/secrets/public-key` | Variables and secrets (sealed under the data ring) | admin | 0 |
| `POST/GET/PATCH /ci/checks/:id`, `GET /ci/checks/:id/annotations`, `GET /ci/suites/:id`, `POST /ci/statuses/:sha`, `GET /ci/commits/:ref/{checks,suites,statuses,status,rollup,annotations}` | Checks and statuses | read; write for checks and statuses (apps, jobs) | 0 |
| `GET /ci/artifacts`, `/ci/artifacts/:id`, `DELETE /ci/artifacts/:id`, `GET/DELETE /ci/caches`, `GET/PUT /ci/cache-policy`, `GET/PUT /ci/retention` | Artifacts, caches, retention | read; admin | 0 |
| `POST /ci/jobs/:id/report`, `POST /ci/jobs/:id/logs/:seq`, `POST /ci/jobs/:id/artifacts`, `…/complete`, `POST /ci/jobs/:id/caches`, `POST /ci/jobs/:id/summary`, `GET /ci/workflow?sha=`, `POST /ci/concurrency` | The runner's side: the runner reports through api with its job token, as a GitHub runner does | `job` claims (`iss: repo`) for this repository and that job only | ≤ 1 (reserve or settle at the Tenant for artifacts and caches) |

Log and artifact bytes don't pass through the Repo DO. The Repo DO authorizes and records, and RepoService
streams the body to R2 (below).

### pushhooks and webhooks
| Method and path | Purpose | Accepts | Sub |
|---|---|---|---|
| `GET /push-hooks`, `GET /push-hooks/runs?cursor=` | Registered hooks and their runs | read | 0 |
| `GET/POST /webhooks`, `GET/PATCH/DELETE /webhooks/:id`, `GET/PATCH /webhooks/:id/config` | Webhooks | admin | 0 |
| `POST /webhooks/:id/pings`, `POST /deliveries/:id/attempts` | Ping and redeliver: insert a pending delivery row and enqueue `webhooks/send` | admin | 0 |
| `GET /webhooks/:id/deliveries`, `GET /deliveries/:id` | Delivery log | admin | 0 |
| `POST /deliveries/:id/result` | The delivery consumer records the outcome | `iss: repo`, purpose `webhook` | 0 |

The push-hook runs are written by the push itself (pack's `/git/receive` and the API's commit), through
the `pushhooks` aspect's writes. The Loader call's placement is open (question 1).

### provenance, tree, search, exports
| Method and path | Purpose | Accepts | Sub |
|---|---|---|---|
| `GET /provenance/:sha`, `GET /provenance?ref=&at=` | Who produced a commit (sessions, agents) | read | 0 |
| `POST /provenance/sessions` | Attach agent sessions to a pull | write, for the agent | 0 |
| `GET /tree?path=&cursor=` | The mirrored default-branch tree | read | 0 |
| `GET /search?q=&kind=` | Issues, comments, commits and code in this repository | read | 0 |
| `POST /exports`, `GET /exports/:id/manifest`, `GET /exports/:id/rows?table=&cursor=`, `DELETE /exports/:id`, `POST /restores`, `PUT /restores/:id/manifest`, `POST /restores/:id/rows`, `POST /restores/:id/commit` | Export and restore, paged | admin | 0 |

### packs and git (plat-pack's, listed for the whole)
`POST /git/refs`, `/git/fetch` and `/git/receive`, and `POST /packs/grant`, `/packs/imports`,
`/packs/imports/:id/complete` and `/packs/jobs/:job_id`, as in `repo-packs.md`. Two lines change with
this design:
- **Admission.** `/git/receive`'s admission is `POST /usage/reserve` at the payer's Tenant, not Account.
  It reserves `Content-Length` when the client sends one, or the plan's max push size otherwise. The
  push's `usage/settle` message then settles the actual bytes.
- **The API's commit** (`POST /git/commits`, today's `commitFiles`) is mine. It takes an engine write
  (1), a reserve (1), and the Loader's judge (question 1).

### Service scope (RepoService, no single Repo)
| Method and path | Purpose | Accepts | Sub |
|---|---|---|---|
| `POST /repos` | Create. Reserve a repository at the payer's Tenant (repo count), claim the name in D1 `directory` (repo is its writer), then construct `r<id>`. A refusal at the Tenant or D1 leaves nothing; a failure after the claim deletes it | a principal (create on its owner or an org it may create in) via a front | 3 |
| `PUT /repos/:id/blobs/{logs,artifacts,assets}/…` | Stream a large body to R2: check the upload grant the Repo DO issued, put to R2, then complete on the Repo | an upload grant from Repo (`iss: repo`, 10 min, naming the key and max bytes) | 2 (R2 put or parts, complete) |
| `GET /repos/:id/blobs/…` | Stream logs, artifacts and assets from R2, with ranges | a read grant from Repo | 1 |

Large bodies go through the stateless service scope, not the DO, so a slow upload never holds the
repository's object open.

## Typed clients and who calls them

Per backend-client, one `-client.ts` per aspect, each taking `Repo.DomainAccess` (`{RepoDomain, token}`)
and a `Repo.Ref` (`{repoId}`), and parsing a named response type. Each client keeps request and response
fixtures per route, and the Repo's tests replay them (carrier.md's route-evolution rules).

| Client | Functions (summarized) | Callers |
|---|---|---|
| `repo-client.ts` | `create` (service scope), `get`, `edit`, `remove`, `transfer`, `log`, `events`, `pitr*` | api, mcp, web; auth (`remove` in Account's deletion saga, `transfer` for retire) |
| `issues-client.ts`, `pulls-client.ts`, `merge-client.ts`, `decisions-client.ts`, `record-client.ts`, `watches-client.ts` | One function per route above | api, mcp, web |
| `releases-client.ts`, `forks-client.ts` | As above, plus `forkSnapshot`, `forkHead`, `forkLink`, `forkRelease` | api, mcp, web; another Repo (the fork ones) |
| `ci-client.ts` | Reads, control, secrets, checks; the runner side (`report`, `log`, `artifact*`, `cache*`, `summary`, `workflowAt`, `concurrency`) | api, mcp, web; api for the runner, with its job token |
| `webhooks-client.ts` | CRUD, ping, redeliver, deliveries; `recordResult` | api, web; repo's delivery consumer |
| `provenance-client.ts`, `tree-client.ts`, `search-client.ts`, `exports-client.ts` | One per route | api, mcp, web |
| `packs-client.ts` (plat-pack's) | `refs`, `fetchPlan`, `receive`, `grant`, `importStart`, `importComplete`, `jobReport` | git, api, mcp, web; repo's pack-jobs consumer |

**What the clients carry: Repo's own shapes, not GitHub's.** The Domain returns its own named types: an
`Issue`, a `Run`, a `Delivery`. api maps them to v3 REST, mcp to its tools, and web to pages. What moves
out of the Domain:
- the ~40 `*_url`/`node_id` fields `ciOp` builds;
- the ETag and `$notModified` handling (api answers 304 from the version field every response carries);
- `collaboratorPageCounted`'s v3 paging;
- `prepareDelivery`'s ping body;
- `releaseJson` in event payloads;
- the hard-coded `/api/v3/...` notify URLs.

Webhook bodies are GitHub's wire format and leave the repo Worker. They're built from a pure library of
GitHub shapes (`@githost/github-shapes`), which api and repo's delivery consumer both import (question 4).
The Domain stores events in its own shape.

## Queue messages and sagas

All are on the Repo's actor queue, under the owner's rules: append, claim and ack only; wake marks in the
aspect's row; every type declares its kind; 6 attempts from 2 s, then drop and log; at least once. Every
receiver reads its rows from a cursor, so a message is a pointer, and one unclaimed message per key
coalesces causes. "Bound" is subrequests per message.

| Type | Kind | Cause and key | Bound |
|---|---|---|---|
| `repo/delete` | must not be lost | The delete saga (below) | ≤ 2 per step |
| `repo/transfer` | must not be lost | The transfer saga, when the payer changes | ≤ 2 per step |
| `replication/deliver` (plat-git's module) | must not be lost | Unacked events in `repo_events`. Key: the stream | 1 (Tenant `replication/deliver`, ≤ 100 events) |
| `usage/settle` | must not be lost | A push, merge, commit, asset or artifact settled; a repack's delta. Rows in the reservation's or charge's aspect | 1 (Tenant `usage/settle`, idempotent by id) |
| `ci/dispatch` | must not be lost | Pending `ci_dispatches` rows | ≤ 4 × (Tenant `usage/ci` admission 1 + engine Runner 1) = 8 |
| `ci/charges` | must not be lost | Unsettled `ci_charges` (money) | 1 (Tenant `usage/ci`, idempotent by chargeId) |
| `ci/watchdog` | may be dropped | Running jobs past `STALL_MS`. Recurs while any run is live | ≤ 1 (cancel at the Runner) |
| `ci/archive` | may be dropped | Finished jobs whose live log parts aren't merged | ≤ 4 (R2 reads, put, deletes) |
| `webhooks/send` | must not be lost | Pending `webhook_deliveries` rows | 1 (`sendBatch` of ≤ 100 to `githost-hook-deliveries`) |
| `pushhooks/pushed` | must not be lost | A push with `pushed` hooks (today's `githost-pushed` queue) | ≤ 3 (Loader 1, engine reads ≤ 2) |
| `record/compute` | may be dropped | A ref move or conversation write, debounced 1.5 s | ≤ 1 (engine) |
| `record/feed` | may be dropped | `record_feed` pages | 1 |
| `merge/step` | must not be lost | The merge queue's head (order is its meaning) | ≤ 3 (engine build, reserve, Runner dispatch) |
| `merge/mergeable` | may be dropped | Pulls whose base or head moved, paged | ≤ 2 (engine) |
| `merge/automerge` | must not be lost | Auto-merge pulls whose checks settled | ≤ 2 |
| `tree/mirror` | may be dropped | The default branch moved, debounced | 1 (engine `tree-delta` page) |
| `search/index` | may be dropped | Code or commits to index (question 5) | ≤ 2 |
| `forks/link`, `forks/release` | must not be lost | A fork pull opened, or a ledger hold to release, on another Repo | 1 (that Repo) |
| `exports/expire` | may be dropped | An export past its window | 0 |
| `retention/prune` | may be dropped | Periodic: `ci_events`, `webhook_deliveries` (500 per hook, 30 days), logs, artifacts, caches, overlap, FTS | ≤ 2 (R2 deletes) |
| `packs/*` (plat-pack's) | as in `repo-packs.md` | | |

A must-not-be-lost receiver never lets a throw out. It records the failure on its row, with backoff
doubling from 2 s to an hour, and reschedules its successor. A deterministic failure is recorded as
refused. `SubrequestBudgetExceeded` is matched by name wherever it crosses a route.

**Workers Queues.** These run in the repo Worker:
- `githost-hook-deliveries` is consumed by repo. It makes one outside POST per delivery (10 s timeout,
  `redirect: "manual"`, the SSRF check again before sending), then `POST /deliveries/:id/result`. Retries
  use `delaySeconds` from the hook backoff.
- `githost-pack-jobs` (plat-pack's) is consumed by repo.
- `githost-notify-deliver` is produced by the Tenant, not Repo.

**Dropped:**
- `githost-events` and its router;
- `githost-ci`, `githost-hooks` and `githost-pushed`, which become the messages above;
- Repo's producers to `NOTIFY_QUEUE` (`githost.involve`) and `SEARCH_INDEX`. Mentions ride the event to
  the Tenant, whose `notify` computes recipients at ingest (question 6).

**Sagas.** Each is one message pointing at a job row, which says what's done.
- **Delete** is `../repo-domain-sagas.md`, with three changes for the target:
  - part 3 (uncount) is `usage/settle` at the Tenant, not Account;
  - part 4 (unlist) is D1 `releaseRepo` (repo writes `directory.repos`) plus Tenant
    `DELETE /directory/repos/:repoId`;
  - Account's deletion of an owner reaches each Repo as `DELETE /` from auth, paged by Account through
    Tenant's list.
  It's forward-only, yields between parts, and runs on the Repo's own queue.
- **Transfer** (`repo_transfer`), when the payer changes. A transfer within one payer, such as an agent's
  hand-back to its owner, is one transaction and no saga.
  1. In the request: reserve at the new payer's Tenant (repo count plus current bytes). A refusal is a
     403 and nothing changes.
  2. In one transaction: change the owner and payer, insert the job row, append the `transferred`
     event, and enqueue `repo/transfer`.
  3. In the message: settle at the old payer (uncount), update D1 `directory.repos`, then settle the
     reservation.
  Forward-only after step 2, for the delete saga's reason: the caller was told it moved. It yields, and
  partial state is harmless: usage is counted at both payers until step 3, which never under-counts.
- **Fork create** runs from RepoService's create with `fork: parentId`. Construction makes the fork's
  Repo, the fork calls the parent's `POST /forks` (snapshot plus a ledger hold), and the fork inserts the
  snapshot. A failure after the hold enqueues `forks/release` on the parent. That's forward-only with one
  compensating message.
- **Push** isn't a saga. It's one request (pack's `/git/receive`) with a reservation, settled by message.

## Storage and its single writer

- **DO SQL:** each aspect's tables above, written only by that aspect.
- **D1 `directory.repos`:** written only by repo's directory module (create, rename, transfer, delete),
  imported only by the repo Worker. Repo reads `directory.accounts` (auth's) for display names, where the
  record needs them (today's `lookupAccounts`, ≤ 1 query per compute).
- **R2:** keys under a repository's storage key, one writer per prefix:

  | Prefix | Writer | Reader |
  |---|---|---|
  | `packs/` | the engine (plat-pack) | the engine |
  | `ci/<key>/logs/`, `ci/live/<key>/`, `ci/<key>/checks/` | repo (the service scope's stream, and `ci/archive`) | repo |
  | `ci/<key>/artifacts/`, `ci/<key>/caches/` | repo (the service scope) | repo |
  | `releases/<key>/` | repo (the service scope) | repo |
  | `exports/<key>/` | repo | repo |

  system-design.md lists logs and artifacts under the engine's R2. With a runner reporting through api
  to Repo, and the engine calling nothing, the repo Worker is their writer (question 3).
- **KV `rendered`:** see below.
- **Never in KV or R2:** refs, the ref log, the pack list, push state, protection, permissions and
  visibility.

### R2, KV, or KV in front: Repo's hot reads

Architect's rule (do-structure.md "Storage") holds. KV numbers relied on, from Cloudflare's KV docs read
today (how-kv-works, read-key-value-pairs, write-key-value-pairs, platform/limits, changelog
2026-01-30):
- **Propagation:** a write is visible elsewhere after the reader's cached copy expires: "up to 60 seconds
  or more", or the reader's `cacheTtl`.
- **`cacheTtl`:** default 60 s, minimum 30 s (lowered from 60 s on 2026-01-30).
- **Negative lookups are cached** for the same time.
- **Sizes:** a value is ≤ 25 MiB, a key ≤ 512 bytes, and metadata ≤ 1,024 bytes.
- **Writes:** 1 write per second per key (429 beyond).
- **Bulk get:** ≤ 100 keys as one operation, text or JSON only.
- **Ops:** ≤ 1,000 operations per Worker invocation.

| Read | Where | Why |
|---|---|---|
| Repository row, refs, protection, CI state, conversation | DO SQL | A write or a permission depends on it. Never stale. |
| CI live logs | R2 | A reader expects the latest part, so it needs R2's read-after-write. KV's 1 write/s per key would also refuse a chatty job. |
| Finished logs, artifacts, caches, release assets | R2 | Large, often over 25 MiB, and read with ranges. |
| Rendered Markdown (issue and pull bodies, comments, release notes, READMEs) | KV `rendered`, keyed by `sha256(source) + renderer version + context`, written once, read with a long `cacheTtl` | The key names every input, so an entry can't be stale and a miss (cached negative or not) just renders. The **context** is the inputs a render uses beyond the source: the repository id and base ref for relative links and images. Anything mutable (an issue's title or state, whether a user exists, a mention's display name) isn't baked in: the renderer emits markers, and the read fills them from DO SQL, so a closed issue or a renamed user is never shown stale. Visibility is checked by `can()` before the read and never stored in the entry. |
| Highlighted blobs, diffs, blame | The engine (disk) and the Cache API in the answering front | plat-pack's. Repo doesn't read them. |

**The measurement before a KV front ships:** Repo-side R2 and KV reads per page and per API call, counted
on the one-Miniflare serve by the per-binding counter the subrequest audit already keeps. Expected: 0 R2
reads for conversation pages and API reads (all DO SQL), 1 per log or artifact page, and for rendered
bodies, 1 KV bulk `get` (≤ 100 keys) per page. That bulk get replaces today's per-request renders, so it
earns its place only if a count shows renders cost CPU on hot pages. Until then `rendered` is a cache
that may be empty, and nothing depends on it.

## Secrets its own code reads

| Secret or var | Used for |
|---|---|
| `CLAIMS_SIGNING_KEY` (repo's Ed25519 private JWK, lib.md) | Service claims to the Tenant and other Repos, pack grants, upload and read grants, CI job tokens (purpose `job`). plat-pack's `REPO_SIGNING_KEY` is this same key: one key per Worker. |
| `CLAIMS_ISSUERS` (var) | Public keys of auth, api, mcp, web, git and engine |
| `DATA_RING` (secret, two slots for rotation) | Seals CI secrets and webhook secrets at rest. Today's webhook secret sits in plaintext in `hooks.config` |
| `PUBLIC_ORIGIN` (var) | URLs in webhook bodies and job environments |
| `WEBHOOK_PRIVATE_TARGETS` (var, the documented operator setting) | The delivery consumer's SSRF check |
| `HOOK_BACKOFF`, `CI_MAX_INFLIGHT_DISPATCHES`, `REPACK_MAX_BYTES` (vars) | Behavior |

**Gone:** `INTERNAL_SECRET` (and the dispatch-token, runner-secret and engine HMAC keys derived from it),
`JOB_TOKEN_KEYS` (job tokens are repo's claims), `ENGINE_URL`, `RUNNER_URL`, `PLANS`, `RATE_LIMITS` and
`ORPHAN_AGE_MS` as a test knob.

## What moves from today's code, and what's dropped

**Moves** (logic copied as is, boundaries rebuilt):
- `repo.ts`'s methods become the routes above, by aspect, each with its own `-sql.ts`, `-ops.ts` and
  `-client.ts`.
- `issues/`, `pulls/`, `conversations/`, `projects/` and `repo/record*.ts` move to issues, pulls, merge,
  decisions and record.
- `ci/store.ts` (3,900 lines of SQL, ops and REST shapes) is split three ways: the SQL to `ci-sql.ts`,
  the ops to `ci-ops.ts`, and the shapes to api.
- `hooks/` moves to `webhooks/`, and `pushhooks/` to `pushhooks/`. `releases/`, `forks/`, `provenance/`,
  `treemirror.ts`, `overlap/`, `watches/` and `repo/export*.ts` each move to their aspect.
- `ci/runner.ts`'s dispatch becomes `ci/dispatch`, calling the engine Worker's RunnerDomain. The Runner
  class itself is plat-pack's (the engine Worker).
- fixes3's fixes (tree mirror advance, provenance field, outbox tail, retain's wake-up) are already in the
  logic copied.

**Dropped:**
- **The alarm's ~25 named passes:** `alone`, `retain`, `mainOwed`, the solo turns, and `_retention`.
  Each is a message above, drained by one loop.
- **Flat retries:** `CI_ALARM_RETRY_MS`, `flushCiCharges`'s +60 s, the watchdog's +60 s, and the outbox's
  +2 s re-arm. Backoff lives on the row.
- **`ci(op, args)`,** the stringly-typed router whose default falls to `artifactOp`, and **`collab(a, op)`.**
  Both become typed routes.
- **Test shims in production code:** the `"acceptance/"` owner fallback (repo.ts 1605, 7545, 7611) and
  `createHook`'s identity default.
- **Dead code:** the `events` table, `issues()`, `pushedBy()`, and public internals (`gate`,
  `issueKinds`, `log`, `ownerFacts`).
- **Access tables** and their RPCs (`setCollaborator`, `inviteCollaborator`, `setTeamGrant`,
  `accessPage` and the rest) move to the Tenant's `reach`.
- **Calls to auth:** `ownerView`, `profile` (now the D1 directory read), `setRepoStorage`, `storageRoom`,
  `admitCompute`, plans-ci flush (now Tenant usage), and `handBack` (now `POST /transfer` from auth).
- **The Registry** (`repo_facts` in `githost.state`).
- **The per-job rate meter** in DO SQL (`policy`'s meter, `chargeJobLate`), which goes to the fronts.

## Open questions (for platform-lead)

1. **Where the hook Loader lives.** system-design.md puts `HookLoader` in git. hooks-runtime.md (plat-md)
   puts it in repo, because Repo decides a push and is the hooks' only caller. With it in git, an API
   commit (`POST /git/commits` from api) can't run hooks, since api has no Loader, and a push turns into
   two Repo calls with git judging in between, so Repo trusts git's verdict. The security reason for git
   (a Loader escape shouldn't land beside the data ring) is real. **I recommend a third, tiny Worker,
   `hooks`, which binds only the Loader and nothing else, called by repo (repo → hooks, a leaf).** An
   escape then lands in a Worker with no secrets and no data, and pushes and API commits both judge
   inside Repo's one request. It's one more Worker's config, and 1 service call per judge, as today.
2. **lib.md lets only auth state `job` claims,** but system-design.md has repo mint them. The verifier's
   rule becomes "`job` with `iss: repo`, for the repository it names". plat-record, to change.
3. **The writer of CI logs and artifacts in R2.** system-design.md lists them under the engine's R2. I
   put them in repo, written by RepoService's stream after the Repo DO's grant, because the runner reports
   through api to Repo and the engine calls nothing. The engine then holds only `packs/` and its
   archives. Confirm, and correct system-design.md's engine row.
4. **GitHub's webhook shapes.** I propose a pure library, `@githost/github-shapes`, imported by api and by
   repo's delivery consumer, so the Domain stores its own event shape and api and webhooks render GitHub's
   from one place. The alternative, api building the bodies, would put api in the delivery path (repo →
   api is against the DAG). plat-fetch, as api's owner, should agree.
5. **Search's owner.** Its tables live in Repo, but its port isn't in my brief. I'll port it as an aspect
   unless someone owns search.
6. **Mentions and involvement.** Today Repo sends `githost.involve` to the notify queue. In the target,
   the mentioned ids ride the event, and the Tenant's `notify` computes recipients at ingest. plat-git, to
   confirm in tenant.md.
7. **Collab's breadth.** I read "collab" as issues, pulls, merge, decisions, record and projects,
   watches, releases, forks and exports: everything in Repo that's not packs, ci, hooks or provenance. If
   any of these has another owner for the port (releases and forks have had their own leads), say so and
   I'll hand over the aspect with its contract.
8. **The upload path's grant** (RepoService streaming to R2) is a new route family. It keeps large bodies
   out of the DO, which plat-pack's question 2 raises for pushes too. If you'd rather one answer for both,
   pushes could use the same shape.
