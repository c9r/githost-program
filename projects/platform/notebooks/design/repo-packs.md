# Target design: packs, git and the engine (plat-pack, 2026-12-14)

*The pack side of the Repo design. It covers git's smart HTTP, the engine and its Container, egress,
pack storage in R2 and its writer, and the pack jobs: repack, reclaim, collect and sweep. The Repo Domain
itself (its Worker, aspects, other tables, routes and the delete saga) is plat-actors' `repo.md`, which
lists the pack tables as this file's. Written as the target, not as today; "Moves" and "Dropped" at the
end say what changes. Built on the owner's layout (program main `notes/worker-layout-2026-12-14.md`),
platform-lead's draft in `carrier.md` "The Worker layout", and the backend skills (backend-domain,
-actor, -routing, -client, -service and -queue, read in full for this). Open questions are at the end.*

*Revised after platform-lead's answers and system-design.md (580f7d11), which wins where they differ. The DAG is final: router → {web, git}; {web, api, mcp, git} → {auth, repo}; auth → repo; repo → engine. So git and the other surfaces reach the engine only through repo, and engine calls nothing in the platform.*

*Queue messages between Workers go unsigned (plat-d1, design/secrets.md; system-design.md's queue
paragraph). The binding authenticates them, and the root check tests each queue's producers. So the
engine's job report carries no signature and `ENGINE_SIGNING_KEY` goes. repo's consumer rechecks the
report's `job_id` against its own `pack_jobs` row (state, deadline). The engine holds R2 and its service
key only.*

## The Workers, and why

| Worker | Defines | Holds | Why here |
|---|---|---|---|
| **git** (surface) | `GitService` (WorkerEntrypoint) | its own Ed25519 service key | Translates smart HTTP v0/v1/v2 onto RepoDomain and the engine: pkt-lines, capabilities, side-band framing, report-status. No storage binding. |
| **repo** (RepoService) | `RepoDomain`, with the pack aspect described here | `REPO_SIGNING_KEY` (Ed25519), which issues pack grants | The Repo DO decides which packs are live, who may read them and when each goes. Everything below takes its authority from a grant the Repo DO issues. |
| **engine** | `EngineDomain` (DO plus Container), `EngineService` (WorkerEntrypoint), `EngineEgress` (WorkerEntrypoint) | the `packs` R2 binding, the `githost-pack-jobs` producer, and its service key | Lead's item 2: the engine, its Container, egress and the `/internal` handlers in one Worker. Every byte of a pack is read and written here and nowhere else, so R2's `packs/` has one writer. Untrusted packs are parsed in the Container, which holds no secret. Container image deploys don't redeploy repo. |

Bindings, a DAG:
- git, api, mcp and web → repo (RepoDomain, cross-script, and RepoService), never engine;
- repo → engine (EngineDomain, EngineService), and auth through plat-record's interface;
- engine binds nothing of ours. It reports finished jobs on the Workers Queue `githost-pack-jobs`, which repo consumes. A queue producer is no service binding, so the DAG holds and deploys still go in order.

**Why streaming lives in the engine Worker and not in git or the Repo DO.** A streamed clone concatenates
up to 8 stored packs and computes a SHA-1 trailer over every byte (`PackConcat`, wasm).
- In the Repo DO, every clone of a repository would share one single-threaded object.
- In git, git would need the `packs` binding: read access to every repository's packs, in the Worker
  that parses the most untrusted input.

In EngineService it's a stateless isolate per request, beside the only binding that reads packs, and
git reaches it through RepoService's service-scope routes (below), which pass the stream through, with a grant naming exactly the keys it may read. A service binding is no network hop, so the extra Worker costs one subrequest and no copy.

## Authority: pack grants instead of derived HMAC keys

Today the engine's authority is three keys derived from `INTERNAL_SECRET`: the engine secret, the egress
token key and the proxy key, plus per-prefix HMAC grants (`src/engine-auth.ts`). The target uses the
program's claims instead (carrier.md, "Signing and claims"):

- **A pack grant** is a service claim issued by `repo`, Ed25519-signed with `REPO_SIGNING_KEY`. It carries:
  - `iss: "repo"`, a version and `exp`: 10 minutes for a request, 6 hours for a Container job;
  - `purpose` (`fetch`, `push`, `code`, `job`), `repo` (the storage key) and `write`, the one prefix it
    may write, or none;
  - `read`: the prefixes it may read (its own, plus ancestors' for forks and the page's repositories
    for search);
  - `keys`: the live packs, oldest first;
  - `forget`: packs a rewrite replaced whose engine copies aren't yet confirmed gone (below);
  - `for`: the principal the call serves.
- **The wire (plat-record, 2026-12-14):** a claims v2 seal of its own kind, held to `iss: "repo"` by the
  verifier's table: `sub = {kind: "packs", purpose: "fetch" | "push" | "code" | "job", for: number | null,
  repo, write: string | null, digest}`, `aud: ["engine"]`, signed with repo's `SERVICE_KEYS` ring. The
  lists (`read`, `keys`, `forget`) travel in the body; the claim carries `digest`, a b64url SHA-256 of
  them, so the seal's size is fixed. The verifier caps the kind at 6 h; the engine also refuses a non-job
  purpose expiring more than 10 minutes out.
- **The Repo DO is the only issuer.** It issues one only after it has authorized the principal for the
  purpose, in the same request.
- **Who verifies:**
  - EngineDomain verifies the grant on every call, against `repo`'s public key from config;
  - EngineService verifies it on every stream, delete and list;
  - EngineEgress checks the engine's own egress token, which EngineDomain mints once the grant has verified
    (plat-pack, 2026-12-15; apps/engine/src/egress-auth.ts). It is the gateway's per-call token and
    per-prefix read grants (engine-auth.ts), keyed from the engine Worker's own `SERVICE_KEYS` instead of
    `INTERNAL_SECRET`: the token names the repository and is fixed in size, and each prefix the grant's
    `read` allows besides its own gets a grant in the call's JSON body. So the Container and the native
    engine are unchanged, no list rides a header, and the Container holds no key that opens anything but
    itself.
- **Size:** the grant travels in the body, never a header, so no repository meets the 128 KB header
  limit (platform-lead: the ~2,300-pack cap goes). JSON calls carry it as a field. Calls whose body is a
  git request (receive-pack, upload-pack) send a framed body: a length-prefixed JSON envelope holding
  the grant, then the client's bytes untouched. The engine reads the envelope first, as it already skips
  the command list (`x-githost-skip`).

The image proxy's signing key leaves the Container. The engine's Markdown renderer emits unsigned image
markers, and web, which holds the key (platform-lead), signs them as it serves the page.

## The pack aspect of RepoDomain

### Tables (DO SQL; the Repo DO is their only writer)

| Table | Holds |
|---|---|
| `packs(key PK, seq, objects, bytes, duplicates, bottom, heads, merged, at)` | The live list, oldest first. `bottom`/`heads` are the cut (fetch planning); `merged` lists the packs a repack's or rewrite's output replaced. |
| `pack_garbage(key PK, at, reason)` | Packs out of the list, waiting out the grace (15 min) before R2 deletes them. |
| `pack_live(key PK, bytes, live, unreachable, duplicates, at)` | The last reachability scan's result per pack. |
| `pack_releases(key PK, until)` | Packs a live export or archive pins past its grace. |
| `pack_jobs(job_id PK, kind, state, inputs, output_key, roots_hash, started_at, deadline, attempts, last_error, result)` | One row per Container job: repack, rewrite or scan. Also the saga's record of which parts are done (below). |
| `pack_work(name PK, due_at, cursor)` | Wake marks and cursors: `repack`, `reclaim`, `collect`, `sweep`, `forget`. |

### Routes

All are under `/packs/` and `/git/` of a constructed RepoDomain. "Calls" counts the subrequests this
invocation makes.

| Route | Purpose | Accepts | Calls |
|---|---|---|---|
| `POST /git/refs` | Advertise refs (v0 `info/refs`, v2 `ls-refs`). For receive-pack it also prewarms the engine, at most once a minute. | git, for a principal or a job token's subject (read, or write for receive-pack) | ≤ 1 (warm) |
| `POST /git/fetch` `{wants, haves, shallow, deepen, filter, tags, protocol}` | Authorize and plan: stream (keys that concatenate to the answer) or engine. Returns the plan with a `fetch` grant, or git's own `ERR` text when refused. | RepoService's `/git/fetch`, for git's principal (read) | 0 |
| `POST /git/receive` (streamed body) | Authorize, forward the body to EngineDomain receive-pack, check ref names and kinds, then CAS and insert the pack in one `transactionSync`. Returns report-status data. | git, for a principal (write; path grants) | ≤ 3: engine 1, Account admission 1 with plans, the Loader for push hooks (plat-md's count) |
| `POST /packs/grant` `{purpose, read?}` | A `code` grant for engine code reads (tree, blob, blame, diff, archive, search). | api, mcp, web, ci, for a principal (read) | 0 |
| `POST /imports/start`, `…/:id/url`, `…/:id/part`, `…/:id/finish`, `…/:id/commit` | An import: the multipart upload created and owned here (aborted at a day by `imports/expire`), a part's presigned URL or where RepoService puts it, then finish (R2 complete, reserve, receive and grant) and commit (each update checked as a push's, then the receive's commit, all or nothing). See "Imports: as built" below. | S(api, imports) on a principal (write) | 2; 1; 1; 3; 1 |
| `POST /packs/jobs/:job_id` `{result}` | A Container job's report, delivered by repo's `githost-pack-jobs` consumer. It records the result in the job row and enqueues `packs/swap`. | repo's own queue consumer (the binding authenticates it); the `job_id` rechecked against `pack_jobs` | 0 |

Typed client (`packs-client.ts`): `refs`, `fetchPlan`, `receive`, `grant`, `importStart`,
`importComplete`, `jobReport`. Callers are git (`refs`, `receive`), RepoService (`fetchPlan`), api and mcp (`grant`, imports), web
(`grant`), and repo's own queue consumer (`jobReport`).

### RepoService routes (repo Worker, service scope: stateless pass-through to engine)

| Route | Purpose | Accepts | Calls |
|---|---|---|---|
| `POST /git/fetch` (framed: a JSON head of the parsed negotiation, then the client's upload-pack request bytes) | The whole fetch, for git: RepoDomain `/git/fetch` (plan and grant), then EngineService `concat`, or EngineDomain upload-pack and EngineService `tmp`, piped back as NDJSON head lines (`{error}`, `{stream: {acks, ready, shallowInfo}}` or `{engine: {bytes, sideband}}` and the engine's git-encoded lines, `{progress}`, `{pack: true}`) and the raw pack. The grant never leaves repo's invocation. | git, for a principal (system-design's clone table; settled with plat-d1, 2026-12-14) | ≤ 4: D1, RepoDomain, then concat; or upload-pack and tmp (plat-pack, 2026-12-14: the count is fixed) |
| `POST /code/:action` `{grant, …}` | Code reads: EngineDomain `code` | a `code` grant, used by api, mcp, web | 1 |

**Code reads (settled with plat-web, 2026-12-14).** web, api and mcp call RepoService `POST /code/:action`
with their service claim and `{repo: {owner, name}, action, params}`; one call per page.
- **The Repo DO fills in Repo state.** Params name what the caller knows (refs by name, paging, paths); the
  DO adds the rest. It resolves `ref` (and compare's `base`/`head`) with today's `resolve()` (404 "repository
  is empty", 404 "unknown ref", as JSON answers, not refusals), so the engine gets oids only; `oid` is never
  resolved. For branches and tags it picks the page of refs itself and sends the engine only that page's
  `tips`, with `base` and `default`, so the engine's input is bounded by `perPage`; the answer carries
  `default`, the total, and `protected` per branch.
- **Joins.** For commits, log/history and blame the Repo DO calls EngineDomain itself and joins `pushedBy` and
  `provenance` (today's `withPushedBy`, `withBlameProvenance`, `MAX_JOIN`) before answering: RepoService makes
  2 calls (D1, the DO). Every other action, and every stream (raw blob, archive), is RepoService → DO
  (authorize, resolve, grant) → EngineDomain, piped: 3 calls, and no bytes through the DO.
- Joins that aren't Repo state (pulls per branch, releases per tag, email → account) stay the caller's.
- **What the DO adds to answers,** as the gateway does today: `ref` (as `resolve()` gives it) and `commit` on
  tree, readme, highlight and blame; `baseRef`/`headRef` on compare. A stream answer carries `oid` (the blob's,
  or an archive's commit), `size` (whole, or null when unknown) and `ref` (an archive's resolved name, else null).

`/code/:action` checks the grant itself (issuer repo, purpose, expiry) before passing it on, so a surface can't use RepoService to reach the engine without one. `/git/fetch` gets its grant from the Repo DO in the same invocation, so git holds no pack authority.

### Messages (actor queue, prefix `packs/`)

| Type | Kind | Cause (wake mark) | Bound per event |
|---|---|---|---|
| `packs/repack` | may be dropped: 6 attempts from 2 s | `repack.due_at` is set when a write adds a pack and `repackPlan` says a merge is due, and the message is enqueued only when the mark goes from unset to set, in the same transaction. The handler clears the mark in its first transaction. | ≤ 1 per pack insert |
| `packs/reclaim` | must not be lost | `reclaim.due_at`: a deletion or a forced update, or the daily cadence while `pack_live` shows unreachable bytes | ≤ 1 per ref update |
| `packs/swap` | must not be lost | A job report (route above), or a job's deadline passing | 1 per job |
| `packs/collect` | must not be lost | `collect.due_at`: the earliest garbage row's `at` + grace | ≤ 1 per swap or refusal |
| `packs/sweep` | may be dropped | `sweep.due_at`: work that stores a pack before listing it (a push, a merge, an API commit) marks a pass due two days on | ≤ 1 per such write |

- **Kinds.** `reclaim`, `swap` and `collect` are must-not-be-lost because they're how a pushed-away secret
  leaves storage, the promise of frozen-pack-rewrite.md. Each never lets a throw out. It records failures
  in `pack_jobs.attempts`/`last_error`, or in the mark's row, and schedules its successor with backoff
  (2 s doubling to 5 min, with jitter). A deterministic failure (a repository that can't be scanned, a
  swap whose inputs moved) is recorded as refused, never thrown. `repack` may be dropped because its
  cause recurs: the next write that adds a pack sets the mark again, and nothing is lost meanwhile
  except streaming efficiency. `sweep` is the same, for orphaned R2 objects.
- **Every receiver catches up from state,** not from its message. `repack` reruns `repackPlan` on the
  live list; `reclaim` reads `pack_live` and the roots; `swap` reads the job row; `collect` reads
  `pack_garbage`.

### Sagas

**A Container job (repack, rewrite, scan): one message, then a job row.**
1. `packs/repack` (or the rewrite step of `packs/reclaim`):
   - re-reads the live list and picks inputs;
   - inserts a `pack_jobs` row (`state = running`, `deadline` = start + 30 min);
   - calls EngineDomain `POST /jobs` with a `job` grant (6 h), and returns once the engine accepts (202).

   At most one pack job runs per repository: a second start finds a running row and returns.
2. The Container does the work and reports `{job_id, result}` to `http://jobs.internal`. EngineEgress
   verifies the job's grant and sends the report, unsigned, to `githost-pack-jobs`.
3. repo's consumer calls `POST /packs/jobs/:job_id` (idempotent on the job's state), which enqueues
   `packs/swap`.
4. `packs/swap` **holds the queue, briefly:** one `transactionSync` and no await inside it. It
   re-validates against everything that landed while the job ran:
   - **repack:** every merged pack is still listed;
   - **rewrite:** the pack is still listed, and every root now is among those the engine walked from
     (`pack_job_roots`). A root that moved doesn't refuse it: see Reclaim;
   - **both:** the repository has no tombstone, which is plat-actors' delete saga (`repo.md`).

   Then it swaps (inputs out to `pack_garbage`, output in, `duplicates = 0`) or refuses. A refusal is
   the rollback: the output key goes to `pack_garbage`, so R2 deletes it after the grace.
5. **The deadline** handles a lost report. A swap whose job passed its deadline without a result
   refuses it, and the output key, if one was named, goes to garbage. The engine checks the job id
   before it reports, so a late report finds the job already refused and stays a no-op.

**Hold or yield.** A job yields for its whole run, seconds to minutes in the Container, and nothing in
the queue waits behind it. Pushes, other messages and requests run meanwhile, which is why the swap
re-validates. Only the swap holds, for one transaction.

**Partial state that requests can see, and why it's correct.**
- While a job runs, the live list is unchanged and the output isn't listed, so reads and pushes see the
  old packs. A push checked against them is valid after the swap too:
  - a repack only drops duplicates, so the objects a pushed pack relies on stay present;
  - a rewrite drops only what the roots it walked couldn't reach, and a root that moved holds the swap
    until the engine has collected what it reaches.
- After the swap, any read takes the new list from the Repo DO.

**Reclaim** is one must-not-be-lost saga with three steps, in `pack_jobs`: scan (a Container job, then
`pack_live` written at its swap), rewrite (a Container job, swapped as above), then collect.
- The rewrite step picks with `reclaimPick`: unreachable bytes first, with no threshold.
- **A root that moved during a rewrite collects it again, as built** (plat-pack, 2026-12-15; platform-lead
  approved). The design first had the swap refuse. As built, the swap ends the job without swapping,
  keeps its key (`pack_work` `reclaim-collect`, with the extras so far), and marks reclaim due at once.
  The next `packs/reclaim` starts the same rewrite again, same key, with the roots now, and the engine
  collects it by key (reclaim.rs `collect`), walking only beyond what it reached and copying what the
  moved roots reach that only the old pack held into an extra pack. Refusing would throw away minutes
  of rewrite on any busy repository. The gateway did the same. The key goes to garbage only when its
  pack leaves the list, through a lost start or a missed deadline it's kept for the next start.
- **The roots** come from the aspects that own them (`selectRoots` in refs, pulls, merge-queue and
  decisions): refs and kept tips with their peeled targets; pulls' heads, bases and merge commits; the
  merge queue's heads, group bases and group heads; open decisions' heads. Draft releases and the
  push-hook registration have no tables on the system yet. One query per column, so a fixed number;
  past 250,000 roots reclaim doesn't run rather than walk from part of them.
- **The trigger:** on the system a deleted or force-pushed tip is kept for the restore window, so
  objects become unreachable when kept tips expire: `refs/expire-kept` marks reclaim due (a day after
  the last scan at most). A frozen pack that may overlap older ones, never scanned, marks it due at once.
- **Not in a fork network, yet:** forks read the repository's packs and their refs aren't among its
  roots, so a rewrite could drop what only a fork reaches. Reclaim skips such a repository until the
  network's ledger contributes roots.
- **Forgetting is fenced, not timed.** At a rewrite's swap, the old key joins the `forget` list of every
  grant the Repo DO issues. Before the engine serves any call whose grant names `forget` keys, it
  retires them from its disk (`retire_pack` hides the index at once) and writes a tombstone for each.
  From then on, a fetch from a stale list skips that key instead of bringing it back.
- The key leaves `forget` once a call's response confirms it, and EngineDomain echoes the forgotten
  keys. So from the moment of the swap, no read on any engine instance sees the old pack's objects.
  This replaces today's forget step 15 minutes later, with its window, and needs no extra engine call.
  A container that restarts loses its tombstones, but it also loses the copies, and no call from
  before the swap survives a restart.

**Collect:** one EngineService `POST /packs/delete` of up to 1,000 garbage keys past their grace and not
pinned (`pack_releases`). The rows go once the delete answers.

**The delete saga (plat-actors):** every pack step checks the tombstone first. On a deleted repository it
refuses, and its output goes to garbage; the delete's own drain removes the rest of the R2 prefix.

## EngineService (engine Worker, service scope)

| Route | Purpose | Accepts | Calls |
|---|---|---|---|
| `POST /packs/concat` `{grant}` | Stream the grant's keys back to back as one pack (header, entries, SHA-1 trailer), with no inflation and constant memory | a `fetch` grant (issued by repo, passed on by RepoService) | ≤ 8 R2 `get` |
| `GET /packs/tmp/:key` | Stream an engine-built fetch pack, then delete it (also on cancel) | a `fetch` grant naming the key's prefix | 2 |
| `POST /packs/delete` `{keys ≤ 1000}` | Collect | repo, for the repository named, keys under its prefix only | 1 |
| `POST /packs/list` `{cursor}` | One page of the orphan sweep | repo | 1 |

Typed client: `concat`, `tmp`, `deleteKeys`, `list`, and the import calls. Callers are RepoService
(`concat`, `tmp`), the Repo DO (`deleteKeys`, `list`, `importStart`) and api (parts).

## EngineDomain (DO plus Container), one per repository storage key

**Routes.** Every one verifies a grant for this repository, retires the grant's `forget` keys first,
and then forwards to the Container.

| Route | Purpose | Accepts |
|---|---|---|
| `POST /receive-pack` | Today's receive-pack, unchanged | a `push` grant |
| `POST /upload-pack` | Today's upload-pack | a `fetch` grant |
| `POST /code/:action` | Today's code reads: tree, blob, blame, diff, log, archive, search | a `code` grant |
| `POST /jobs` | Start a repack, rewrite or scan (202) | a `job` grant |
| `POST /warm` | Prewarm | a `fetch` or `push` grant |

**Calls:** 1, the Container.

**Lifecycle:** Cloudflare's current Containers API, `ctx.container`:
- `start({instance, enableInternet: false})`, sized as today (`engine-size.ts`: object and byte limits
  per class, a refusal restarts the container at the larger class);
- `interceptOutboundHttp("internal", ctx.exports.EngineEgress({props: {repo}}))`, registered at every
  start, with the repository in the props, so the egress knows which repository it serves without
  trusting the Container;
- jobs in flight count as calls in flight, so the idle timer (2 min) and restarts wait for them, at most
  their deadline.

**Disk:** a cache of packs, rebuilt from R2 at any time; evicted by use once partial caching lands
(engine-partial-cache.md, my goal 2).

**EngineEgress** (WorkerEntrypoint, one per container start, props `{repo}`) serves:
- `/internal/packs` GET and PUT, plus multipart;
- `/internal/imports` GET;
- `/internal/jobs` POST, which goes to the queue.

It checks the egress token the Container forwards (above), and that its repository equals the props' `repo`.
Writes go only under the grant's `write` prefix, reads only under its `read` prefixes. Each call makes
1 R2 call or 1 queue send.

**Locally** (the one-Miniflare serve) there's no Container. A stand-in in EngineDomain forwards to the
native engine process, and the native engine calls EngineEgress through a loopback route of the engine
Worker. That route exists only in serve's configuration of the engine Worker, never in production's.
It's lead's item 3, second half, and the shape is open question 4.

## The paths, end to end

Subrequests are per invocation. Cold engine refills come on top.

- **Clone, streamed** (no overlap, ≤ 8 packs):
  - git: auth 1 + RepoService `fetch` 1 = 2;
  - RepoService: RepoDomain `/git/fetch` 1 + EngineService `concat` 1;
  - EngineService: ≤ 8 R2 gets.
  - Today: Account 1 + Repo 2 + up to 8 R2 gets, all in one Worker invocation.
- **Fetch, incremental streamed:** as a clone, with the plan from cuts (`planStream`).
- **Fetch through the engine:**
  - git: auth 1 + RepoService `fetch` 1 = 2;
  - RepoService: RepoDomain `/git/fetch` 1 + EngineDomain upload-pack 1 + EngineService `tmp` 1 = 3;
  - EngineService: 2;
  - the Container's egress: one put, or the parts of a multipart upload, each its own invocation.
- **Push:**
  - git: auth 1 + `receive` 1 = 2;
  - Repo DO: engine 1, admission ≤ 1, Loader per plat-md;
  - egress: the pack's put or parts, each 1.

  The ref CAS and the pack row happen in the same Repo DO invocation as the engine call, so a push makes
  one Repo request where today it makes two (authorize, then commit).
- **Code read** (page or API): the surface asks for `grant` (1), then calls RepoService `code` (1), which calls EngineDomain (1). Some
  surfaces get the grant from an authorize call they already make, as today's `also` does. The
  Cache API in front for anonymous reads of fixed ids stays, keyed as today, in the surface that
  answers.

## Storage: R2, KV, or KV in front (with architect's "Storage" draft)

I agree with architect's placement. Refs, the pack list, permissions and visibility stay in DO SQL, and
packs stay in R2, cached on the engine's disk. What I can add from the engine:

- **There are no pack indexes in R2.** The engine builds each `.idx` itself as it indexes the pack it
  fetched (index-pack), so there's nothing small and hot to front with KV. One less thing to cache.
- **Pack bytes stay in R2 without a KV front.** They're immutable and content-named, so KV's staleness
  (writes up to 60 s to propagate, `cacheTtl` minimum 30 s) wouldn't hurt correctness. Its limits rule it
  out: 25 MiB a value against packs up to 4 GiB (R_max), and caching a freshly pushed pack's key ahead of
  its write would cache the negative lookup, so the next fetch misses it for up to the TTL.
- **The refs and pack list a fetch starts from** stay in the Repo DO: a ref update or a permission must
  never read stale. KV's write limit of 1 a second per key would also refuse a busy repository's pushes.
- **Rendered and derived blobs** (highlighting, blame, Markdown) are plat-actors' and architect's call.
  The engine's are cached on its disk today, and in the Cache API for strangers.

**The measurement that decides any KV front: R2 reads per operation** (from ARCHITECTURE.md's budgets,
to confirm with a counter on the new serve):

| Operation | R2 reads |
|---|---|
| Streamed clone | 1 `get` per live pack, ≤ 8 |
| Engine fetch, warm engine | 1 `get` (the tmp pack) |
| Engine fetch, cold engine | 1 `get` per live pack (the refill) + 1 |
| Push | 0 reads; 1 put or the parts |
| Code read or page, warm engine | 0 |
| Code read or page, cold engine | 1 per live pack (refill) |
| Anonymous code read, cached | 0 (Cache API) |

So R2 read volume follows clones and cold starts, not page views. A KV front would help only if cold
refills dominated, and those are whole packs, over KV's value size anyway.

## Secrets each Worker's own code reads (for plat-d1's list)

- git: `GIT_SIGNING_KEY` (Ed25519 private: service claims to repo and engine).
- repo: `REPO_SIGNING_KEY` (Ed25519 private: pack grants).
- engine: its service key only (`SERVICE_KEYS`); job reports go unsigned by queue.
- The Container: none.
- Public keys (`repo`, `git`, `auth`) are plain vars, by issuer name.

## Moves

| Today | To |
|---|---|
| `git.ts`, `fetch/`'s protocol half, `wire` wasm framing | git |
| `fetch/plan.ts`'s planning, `packstore.ts` (`repackPlan`, `reclaimPick`), the repack/reclaim/collect/sweep code in `repo.ts` | repo's pack aspect, rebuilt as the messages and sagas above |
| `PackConcat` streaming, R2 reads and deletes | EngineService; `imports.ts`' upload half went to RepoService and RepoDomain (below) |
| `container.ts`, `engine-size.ts`, the Engine DO | EngineDomain |
| `internal.ts`, `EngineEgress` | EngineEgress, with grant checks in place of HMAC |
| `crates/engine` | unchanged, plus: jobs that report to `jobs.internal`, grant passthrough on egress, forget-on-call with tombstones, unsigned image markers |

## Dropped

- `INTERNAL_SECRET` and its three derived keys (`GITHOST_ENGINE_SECRET`, the egress token key,
  `GITHOST_PROXY_KEY` in the Container), and `src/engine-auth.ts`'s HMAC grants: replaced by repo-issued
  Ed25519 grants and the egress props.
- `ENGINE_URL` and `engineFetch`'s branch between a URL and the binding: always EngineDomain, with the
  local stand-in inside it.
- `/internal/*` on a public Worker.
- The reclaim forget step 15 minutes after the swap, replaced by forget-on-call.
- Synchronous repack and rewrite calls held open across a Repo alarm turn, replaced by jobs and the
  swap message.
- The Registry flush in the repack alarm (the Registry goes; plat-fetch's D1 directory).

## Answered (platform-lead, 2026-12-14)

1. Pack-job reports go by Workers Queue (`githost-pack-jobs`): yes.
2. The push body through the Repo DO: measure a slow client on the new serve before committing to it.
   Until that's measured, `/git/receive` is the design and today's two calls are the fallback.
3. web holds the image-proxy key and signs.
4. The local engine stand-in: fine as a serve-only configuration mode of the engine Worker, as long
   as it's configuration and not a code switch.
5. No pack cap from a header: grants travel in the body (framed for git bodies). Done above.

*The original questions, kept for the record:*

1. **Job reports by Workers Queue.** It keeps the DAG (engine never binds repo), but adds a queue and a
   consumer to a path that today is one awaited call. The alternative is the Repo DO polling job state
   with a may-be-dropped message. I recommend the queue: no polling, and the deadline covers a lost report.
2. **The push body through the Repo DO.** `/git/receive` pipes up to 100 MB through the Repo DO to
   EngineDomain, so the CAS needs no second request. A pipe costs the DO no memory, but a slow client
   holds an open request on the repository's object for the push's duration. Other requests interleave
   at each await, so nothing serializes behind it. The alternative is today's two calls, with git piping
   to the engine and then committing. I recommend through the DO, and measuring a slow-client push on
   the new serve.
3. **The image proxy key** leaves the Container: whoever serves rendered Markdown (web, api) signs the
   engine's markers. design-system or plat-record should confirm the owner.
4. **The local engine stand-in:** a serve-only configuration of the engine Worker, with a loopback
   egress route for the native process. That's a test-only surface in serve's configuration, not in
   shipped code, which I read as within architect's rule. Confirm.
5. **Grant size:** `keys` in a header binds at about 2,300 packs (128 KB), as today. Fine for the
   classes we size, but say so if you'd rather the grant name a list version, and the engine fetch the
   list itself.

## Imports: as built (plat-d1, 2026-12-15)

This design put an import's upload in EngineService (`POST /imports`, `PUT /imports/:id/:n`, …), with api sending the parts there. As built, **RepoService and RepoDomain hold the upload**, and EngineService has no import calls. The reason is the worker graph: api binds auth, repo and web, not engine (config/workers.ts), so api can't reach EngineService. The parts would have had to pass through RepoService anyway. Going through RepoService and RepoDomain also lets the repository own the upload the way main's gateway does (the multipart-owner model, main 99014b98e), with its own expiry, and lets complete reuse a push's commit transaction.

- **api:** `/api/repos/:owner/:repo/imports/…`, and the flat `/api/repos/:repo/imports/…` for acceptance repositories. Each route is the caller plus one RepoService call on S(api, imports) acting on the caller's seal.
- **RepoService** `/imports/:owner/:name/…`:
  - start (2 subrequests);
  - a part's presigned URL (2);
  - a part piped to R2 through a FixedLengthStream (3);
  - complete (5): RepoDomain finish, then EngineDomain `/import`, then RepoDomain commit, then the uploaded object deleted.
- **RepoDomain** owns the upload: an `imports` table, plus an `imports/expire` message at a day that aborts the upload if it's still open.
  - commit checks each update as a push's start does: it calls `refCheck` and refuses `refs/for/*` and duplicates.
  - It then calls `applyReceive`, the push commit split from git's claim check, in one transaction, all or nothing.
- **EngineDomain** `/import` takes a push grant that writes the repository. Both the pack key and the uploaded object must be under the repository's prefix. It forwards to the Container's native `/import`, which reads the object through EngineEgress `GET /internal/imports`.
- **Direct parts:** presigning lives in `@githost/lib/presign`, shared with the gateway. Repo signs with `R2_S3_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` when they're set. Locally they aren't set, so parts come through RepoService.

