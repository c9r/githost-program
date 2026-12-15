# apps/git: the port

*plat-d1, 2026-12-14. Owner of the git Worker (system-design.md, "Who"). This page is the port's record:
what's settled with the Workers on the other side of each contract, and what's left.*

## Status

Branch `proposal/plat-d1/git-1` on githost, rebased on project/platform (repo-lib-2, auth-service-1, rest-1).
- **Protocol** (`src/protocol.ts`, `src/wire/`): repo's packs contract both ways, replayed against its
  fixtures.
- **Handling** (`src/serve.ts`): routes, credentials, shedding, Refused mapping, and grant-stale's one
  retry with a bounded push replay. It's tested with fakes: 28 tests.
- **Entry** (`src/env.ts`, `src/deps.ts`, `src/index.ts`): wired to real bindings. It verifies through
  auth's `ServiceClient.verifyCredential`, caching the seal by its own `exp`. git's service claims are
  signed with its SERVICE_KEYS (the key is imported once per isolate) and cached by lib's claims-cache;
  the AnonLimiter binding sheds by IP. deps.ts is tested on fake bindings, with Ed25519 keys made for
  the run, and replays auth's CREDENTIAL_FIXTURES for its git caller.
- **Route table** (`src/routes.ts`, lib's shape): info/refs and git-upload-pack accept anonymous or a
  raw credential, git-receive-pack a raw credential only. Each is at most 5 subrequests (the limiter,
  a verify, one call to repo, then grant-stale's one more verify and call), against a ceiling of 16.
  A serve test drives the worst case and counts exactly 5.
- git's suite: 40 tests.
- **repo's packs client** (`apps/repo/src/packs/packs-client.ts`): plat-pack asked plat-d1 to write
  it, then reviewed and approved it (apps/repo only).
  - Refusals are answers, sent 200; anything not 2xx is HttpError.
  - The framed body pipes the client's bytes natively through an IdentityTransformStream, so a pack
    costs no JS per chunk.
  - When the fetch fails, the client's own stream failure is the error it throws. Once repo has
    answered, the client doesn't wait for the pipe, since a refusal leaves the pack unread.
  - Its tests replay every packs fixture (20).
- **Next: assembly with repo.** It's blocked until repo serves `/git/refs`, `/git/fetch` and
  `/git/receive` (plat-pack's). project/platform has only the types so far.
- **Job tokens** (`ghs_`, repo's; settled with plat-record): repo mints them with aud
  `["git", "api", "repo"]`. git opens one itself with lib (`self: "git"`), so a forged or expired token
  costs one verify and an IP charge, never a call. git then passes it nested in `on` of its service
  claim, and repo checks its repoId and permissions. This needs lib-3.

## What git is

git holds its service key and the git protocol, and nothing else. It binds auth (`/credentials/verify`
only) and repo (RepoService). It never binds a Durable Object, never sees a pack grant, and never relays
a hook verdict.

## Contracts, settled

**auth** (plat-retire's auth-1; platform-lead's rulings on plat-d1's read):
- `POST /service/credentials/verify` on AuthService (plat-retire, auth-lib-1), with S(git, verify) for
  no one. The body is `{credential, aud: ["repo"], rid, meter}`, where the credential is the Basic
  password. Every refusal is 401 bad_credentials, an agent's expired grant is 401 grant-expired, and
  a refused meter is 429. The client is `ServiceClient.verifyCredential` from
  `@githost/auth/service-client`.
- The answer is `{seal|null, account (narrow: id, login, kind), kind, token (limits), rate}`. The seal is
  null when the rate limit refused.
- A late charge is `POST /rate/late` with S(git, "rate").
- `aud` names Workers, never objects (architect's claims section).

**repo** (plat-pack, apps/repo/src/packs/packs.ts and test/fixtures/packs/, proposal/plat-pack/11). git
  reaches it only through `GitAccess {RepoService, claim}` (git's service claim, never the client's
  credential), and names the repository as `{owner, name}`, which RepoService resolves. Every call can
  answer `Refused {refused: auth|not-found|forbidden|grant-stale, message}` with status 200 (for fetch
  and receive, as the first line). git maps it to 401 with WWW-Authenticate, to a 404 that reads the same for missing and
  unreadable, or to 403:
- **`POST /git/refs`** `{service, protocol, refPrefixes?, symrefs, peel, unborn}` →
  `{head, refs: [{name, oid, peeled?}], capabilities?}`. git renders the v0 advertisement or v2 ls-refs.
- **`POST /git/fetch`**: one call. The body is a 4-byte BE length, then a JSON head
  `{wants, haves, shallow, deepen, deepenNot, filter, done, protocol, caps}`, then the client's original
  upload-pack bytes (the engine's Rust negotiation needs them). The answer is NDJSON head lines, then
  bytes:
  - `{error}` → git renders ERR;
  - `{stream: {acks, ready, shallowInfo}}`, then `{pack: true}`, then the raw pack → git renders the
    negotiation and frames the pack on band 1;
  - `{engine: {bytes: n, sideband}}`, then n bytes of git-encoded lines written verbatim, then
    optionally `{pack: true}` and the pack, framed on that band;
  - `{progress}` lines may come before `{pack}` and go to band 2.
  
  The pack grant never leaves repo. plat-pack first proposed returning it to git for a second call.
  plat-d1 pushed back, because git would then hold replayable pack authority, and plat-pack agreed.
- **`POST /git/receive`**: a 4-byte BE length, a JSON head `{commands: [{old, new, ref}], options}` (git
  refuses a head over 1 MB), then the raw pack. The answer is NDJSON: `{progress}` lines, then
  `{report: {unpack, refs: [{ref, ok}|{ref, error}]}}`. git renders sideband 2 progress and report-status.

## The shed (platform-lead)

The credential limiter keys on the presented credential, so a random password per request would get a
fresh bucket each time and still cost an auth `/verify`. So:
- A request whose credential isn't yet verified counts against the per-IP AnonLimiter.
- Only a credential that verifies (an isolate seal-cache hit, or a `/verify` that returns a seal) earns
  its own bucket.
- A refused credential is charged to the IP.
- git's shed tests include the random-credential case.

## Isolate caches

- Seals are cached by sha256 of the credential until 10 s before `exp`.
- Service claims are cached per (callee, purpose, seal) the same way.

## Left to settle

Nothing open with auth or repo.

## grant-stale (system-design.md, architect's third check)

repo refuses an agent's seal that carries an old grant version with `refused: "grant-stale"`, which is
asked of plat-pack as a Refused variant. git retries once with a fresh seal, never more:
- **refs and fetch:** git drops that credential's cached seal, verifies again, and repeats the call. git
  holds the fetch request whole, so the repeat is exact.
- **receive:** git keeps a replay buffer of what it sent, at most 1 MB beyond the command head. If the
  bytes sent fit in it, git replays them, then streams the rest. Otherwise the client gets 401 with
  WWW-Authenticate, and its next push gets a fresh seal. RepoService checks the version before it reads
  the body.
- A second grant-stale, or auth refusing the credential, gives the client 401 with no further call. There
  is a test for a stopped agent.

## RepoService's /git/* (plat-d1, from platform-lead, 2026-12-14)

plat-d1 builds RepoService's `/git/refs`, `/git/fetch` and `/git/receive`, and the RepoDomain routes behind
them, against packs.ts and packs-client.ts. plat-pack reviews, and keeps the engine Worker (EngineDomain,
EngineService, egress and the EngineDomainClient implementation). Until that client lands, repo's tests use a
fake that replays apps/engine/test/fixtures. RepoDomain's routes go in through plat-actors' shell
(ASPECT_ROUTES, MIGRATIONS, the actor queue).

**What exists (survey, 2026-12-14):** RepoService answers 503, and RepoDomain has no git or packs
routes or tables. There's no engine client or grant-digest helper, and RepoEnv has no EngineService or
HooksService. Tenant `/usage/reserve` and `/usage/settle` exist, and so does refs-sql's all-or-nothing
`applyRefCommands`. The gateway's flow is the old two-call one, with no reservation, no grants and no
receive expiry.

**Decisions** (system-design.md wins where design/repo-packs.md differs):
- **The push is RepoService's,** between two RepoDomain calls, so no bytes pass through the DO:
  - D1 resolve;
  - RepoDomain `/git/receive/start` (authorize write, Tenant `/usage/reserve`, a `receives` row, the
    push grant, sizing);
  - EngineDomain receive-pack with the body piped;
  - hooks `/push` when the repo has push hooks;
  - RepoDomain `/git/receive/commit`.

  That's ≤ 5 calls. repo-packs.md's single `/git/receive` through the DO is superseded.
- **Usage settle** (system-design says "in commit's transaction"; repo.md says "by message"): commit
  enqueues `usage/settle` on Repo's own actor queue inside the same `transactionSync` as the CAS and the
  pack insert. The settle is decided atomically and delivered by message, which satisfies both.
- **Receive expiry:**
  - start writes `receives(id, pack_key, reservation, exp)` and sets the `receive.due_at` wake mark;
  - the must-not-be-lost `packs/receive-expire` releases the reservation and moves the pack to
    `pack_garbage`;
  - commit after `exp` is refused, with the same cleanup.
- **Grants** (plat-pack's invariants):
  - the scope is `{read, keys, forget}`, and `forget` is the fenced reclaim list;
  - expiry is ≤ 10 min;
  - the claim is lib's `packs` kind, `aud ["engine"]`, carrying the scope's digest. The digest helper
    belongs in lib, beside the kind (asked of plat-record).
- **Sizing:** repo sends Sizing only (`objects`, `bytes` of the live packs). EngineDomain fills in
  the running class's object limit and keeps `needsObjects` after a too-large (plat-pack/21). When the
  answer is `too-large`, start's row and reservation are released and the client is told "push again".
- **Forget:** every grant's `forget` is pack_work's forget row less any live key. A fetch doesn't record
  the engine's `forgotten` (no transaction there; forgetting is idempotent); plat-pack's alarm forget
  step clears the list.
- **Stale packs:** each update carries the receive answer's `used`. commit refuses an update that
  relied on a pack rewritten since, and an update whose old value doesn't match (the CAS).
- **Per-ref results:** a push that isn't atomic applies each ref that passes. refs-sql's
  `applyRefCommands` gains that mode (it's all-or-nothing today).
- **Hooks:** repo has no hook registration yet (push-hooks is plat-actors' shell aspect). Until it
  lands, start answers no HookSpec and the hooks call is skipped. That's counted in the bound and
  stated in the code.
- **Bounds:**
  - RepoService: refs 2 (D1, RepoDomain), fetch ≤ 4 (D1, RepoDomain, then EngineService concat; or
    EngineDomain upload-pack and EngineService tmp, since the engine stores the pack it builds: plat-pack
    agreed 4, 2026-12-14, the count being fixed), receive ≤ 5;
  - RepoDomain: refs ≤ 1 (prewarm), fetch ≤ 1 (reach), receive/start ≤ 2 (reach, reserve),
    receive/commit 0 (the settle and the events go by queue).

**Pieces, each proposed separately:**
1. RepoService entry: service dispatch, S(git, fetch|push) verified, the D1 resolve
   (`@githost/directory/read`), and `/git/refs` with RepoDomain `/git/refs` (refs, HEAD, capabilities).
2. The packs tables (`packs`, `pack_garbage`, `receives`), `/git/fetch` (plan, grant, the stream or
   engine path) and the engine fake.
3. `/git/receive`: start, the engine, commit, expiry, sizing, per-ref CAS.
4. Assembly: git and repo on the one serve, and the battery's git cases.

### Status (plat-d1, 2026-12-14, late)

- **Landed:** git-1 (apps/git) in project/platform; lib's packsDigest (lib-digest) in project/platform; the
  construction guard on githost main at 6f9e7e9c9 (full gate on its pre-rebase tip).
- **Proposed:** proposal/plat-d1/repo-git-1, pieces 1 and 2: RepoService's entry, `/git/refs`, refs-sql's
  non-atomic mode, `/git/fetch` with the packs tables and the engine port. plat-pack reviews.
- **Learned:** a body read with a BYOB reader is disturbed and can't be a fetch body itself, but it can be
  piped (frame.ts pipes the rest through an IdentityTransformStream). Release the reader's lock first: a
  locked stream's pipeTo rejects, and a swallowed rejection there hangs the payload's reader forever.
- **Next:** piece 3, `/git/receive`. repo sends Sizing only; EngineDomain owns the class limit and
  `needsObjects` (plat-pack/21). Then /acceptance's repo side (create and the ref log) under plat-fetch's
  api routes. The switch stays one switch on project/platform (platform-lead, reversing router-first).

### Piece 3, /git/receive (plat-d1, 2026-12-14)

Proposed as proposal/plat-d1/repo-git-2 (one commit on project/platform). RepoService: D1, start, engine,
commit = 4 calls (hooks +1 later). start ≤ 2 (the Tenant's role once via a memoized port, however many refs;
the reservation). commit 0: one transactionSync; settle and expiry go by Repo's own queue (packs-actor.ts).
- **Trust between the halves:** commit takes start's per-ref refusals, bypasses and path scopes back from
  RepoService, since commit makes no call (can() for a non-owner asks the Tenant). Only RepoService reaches
  these routes with git's push claim (git binds no Domain), and commit re-checks the claim.
- **Reservation size:** the request's Content-Length, capped at 100 MB; the cap when undeclared (chunked
  pushes). A payer near its limit can be refused a small chunked push; the settle corrects the count after.
- **Checks ported from the gateway:** branch at a commit, protection's force and linear-history rules (fail
  closed), path grants via the engine's paths_outside. can() at start covers ref scopes, locks, deletions and
  the merge queue's refs. git validates ref names when it parses the command list.
- **Not yet:** refs/for/* reviews (refused plainly), push hooks and the hooks-path rule (no registration yet),
  `-o session=` provenance.

### Create, and receive through RefsOps (plat-d1, 2026-12-14, later)

repo-git-2 landed in project/platform. Two proposals now stand on 66c415992, independent of each other:
- **repo-git-3:** `/git/receive/commit` writes through `RefsOps.apply`, the refs aspect's one door, so
  `baseMoved` reaches pushes once collab-port/3 adds it there.
- **repo-create-1:** RepoService `POST /repos`, for /acceptance and the fronts. It makes 4 calls: claim,
  reserve, construct, settle. Construction queues the slot's settle (`packs/settle` `create:<id>`) in its
  own transaction, with `repos: 1`. The Tenant drops an expired reservation and the slot with it, so a
  settle retried past the expiry would otherwise count nothing. A refused reservation releases the claim.
  A name a deleted repository holds answers 409 with `restorable_until`.
- **Who may create:** a caller under its own account (user or agent seal, via api/mcp/web), or api's
  `acceptance` claim under any owner. Orgs (admin of the org) come with org creation.
- **Test lesson:** the directory's write guard counts `d1_migrations`. apps/repo's test/directory.ts now
  records them as wrangler does. Before that, every write in a test was refused as "upgrading".
- **When refs/for/* moves a pull's head** (not built yet): call `MergeQueueOps.headMoved(access,
  Path.domainPath, by, move, now)` from apps/repo src/merge-queue/merge-queue-ops.ts. It calls
  `MergeOps.headMoved` itself and takes the pull out of the merge queue (collab-port, proposal/collab-port/6).

### The dogfood's push 500, and the acceptance log stream (plat-d1, 2026-12-14, night)

- **The 500 was the export snapshot, not the construction guard.** export.ts's triggers saved a row's
  old copy with `INSERT OR IGNORE`. SQLite lets the outer statement's conflict policy override a
  trigger's, so with a snapshot open, an upsert (`INSERT … ON CONFLICT DO UPDATE`, which fires the
  insert trigger and then the update trigger on the same row) failed on the shadow's unique `_rowid_`.
  That broke pushes, the record job and the CI watchdog. The fix guards the save with
  `rowid NOT IN (SELECT _rowid_ FROM shadow)` and reinstalls an open snapshot's triggers at Repo start.
  It shipped as v0.9.1 (e8ac57007) and landed on main as a4de5a95a. **Lesson:** never rely on a
  trigger's own conflict clause.
- **Upgrade gate on main fails, and not because of this:** upgraded Repo objects lack kept tips'
  `ref_log_old` index (e221fc330). That's with plat-actors.
- **The acceptance log stream** is proposed as log-stream-1. ref_log records `login` at write time, so
  repo streams `[{agent, ref, old, new}]` whole in one call. It also adds clients for create and the log.
- **System git test** (gh2, tests/system/git.test.ts): the system serve needs the native engine with an
  EngineEgress socket (Project.sockets, engineEnv), and D1 migrations applied (migrateSystem). repo's
  directory and facts migrationsDir pointed at folders that don't exist. **Lesson:** a test that drives
  Miniflare must not block the event loop (execFileSync git hung it). Use async git.

### The split system's git half, end to end (plat-d1, 2026-12-15)

What stood between serve:system and the battery's git cases, in the order it showed. All of it is now on project/platform.
- **Push hang** (rest-of-1, found by plat-md). repo's `restOf` handed on an IdentityTransformStream fed by an unawaited
  `pipeTo`. Sent on as EngineDomain's request body, workerd delivered none of it and never ended it, so the native
  engine read its head and waited forever. Piping through a JS `TransformStream` delivers it. **Lesson:** never hand a
  native stream fed by an unawaited pipe to another fetch as its body. No vitest suite crosses a Domain fetch to a real
  socket, which is why tests/system exists.
- **Raw PACK on fetch, shallow and filter** (ed44796f5). The native engine names the side-band by its payload size
  (65515 or 995), and the new engine client read it as 0/1/2. So 65515 became 0, and engine-built packs went to git
  unframed ("bad line length character: PACK").
- **429 for authenticated git.** git probes anonymously before every command, and sends credentials only when
  challenged. On one battery run the serve saw 67 probes against 109 credentialed requests, all from one address.
  - Probes drained AnonLimiter's 60 a minute, and then a credential's pre-verify charge, or the re-verify when its
    seal expired, got 429.
  - Two fixes. A shed anonymous probe answers a 401 challenge (4fab3a0bb). A credential's verify is charged under
    its own key (plat-md's no-router-5; my identical 1835a0723 was dropped).
  - Scaled-down "many pushes": 80/80 sequential pushes in 114 s, log 80.
- **Writer refused / outsider admitted:** the acceptance agents' holder and org ownership, plat-retire's
  (auth-acceptance-holder-1, auth-holder-owner-1).
- **tests/system/git.test.ts** (b5eb50ecf) starts serve:system itself, so it survives the router fold. It makes agents
  and a repo through /acceptance, then clones, pushes, clones, fetches, reads the log, and checks the reader's push,
  a wrong token and the outsider are refused: 5/5.
- **Not yet seen:** one uninterrupted full battery run. Platform restarts cut four runs, each in "many pushes".
  Every other phase passed. sys-battery's run on the tip settles it.

### refs/for: a push opens or updates a pull request (plat-git, 2026-12-15)

Main's agents review by `git push origin HEAD:refs/for/<branch>[%topic=t]`; the system refused it
(REVIEWS_NOT_YET) until pulls were served. Ported, not declined (proposal/plat-git/refs-for-1).

- **The shape.** A proposal is a pull with `head_ref` '' and a non-null `topic` (pulls migration 0009).
  '' is never a branch, so no branch push moves it. A later push by the same author to the same base
  and topic moves the newest open one (main's match), against the base's tip now. Each ref runs in its
  own savepoint inside the push's transaction, so one refused refuses only its ref. More than 20
  refs/for refs refuses the whole push before any check, as main did.
- **Titles cost no call.** Main made a fifth call (`commits`) for subjects. Here the engine's receive
  answers each commit tip's subject (`TipInfo.subject`), so the title is `-o title=`, else the
  subject, else "Pull request for <base>".
- **Where the code is.** `PullsOps.openProposal` sits beside `openPull` and shares `insertOpened`.
  The match and update are in `git/git-propose.ts`, because merge-queue-ops imports pulls-ops and the
  update goes through `MergeQueueOps.headMoved`.
- **Fetching it.** `refs/pull/<n>/head` is advertised for every pull whose head is here, as main and
  GitHub do, and pushing `refs/pull/*` is refused, so a stored ref can't shadow one. A fork's pull
  isn't advertised: its objects are the fork's.
- **Reachability.** Reclaim is the only step that drops objects, and its roots are every pull's
  head_oid, open or closed. reclaim.test's all-aspects test now holds a proposal. Repack, collect, the
  pack-orphan sweep and export don't walk objects.
- **CI and hooks.** CI runs off pulls.opened and pulls.synchronized, as for a branch pull. Push hooks
  don't run on refs/for, as in main, which judged branch updates only.
- **Not done, on purpose.** Review suggestions on a proposal are refused (422): it has no branch to
  commit to (A-447, different). A commit onto a branchless head is its own piece of work, if anyone
  needs it. Provenance records no commits for a proposal-only push.
- **The pusher's lines.** One `remote:` line per pull, with its URL. The report's new `links` are
  rendered by apps/git with the site, as `link` is.

## Branches, rules and rulesets over REST (plat-git, 2026-12-15)

On githost main since 0f9de3988. It closes every row on main's pulls/protection.ts and
code/branches.ts.

- **Routes.** api serves GET branches, branches/*branch, rules/branches/*branch, rulesets and
  rulesets/:id (packages/rest/src/branches.ts). Each is the directory's repoByName plus one Repo
  read:
  - `GET /refs/branches` pages the branches by page and per_page, as GitHub does, with a
    protected flag from the most specific pattern.
  - `GET /rules` (contents:read) lists every rule. With `?actors=1` it also says whether the
    caller has settings:write, the only thing that shows a ruleset's bypass_actors.
  - A ruleset's id is main's FNV-1a hash of the normalized pattern, so ids match main's.
- **Deleting a ref through the API** (Repo `DELETE /refs`):
  - It takes only branches and tags.
  - On a branch a rule covers, it checks the role first (403 for a reader), then the rule. A
    refusal is 422 "Cannot delete this protected branch", as GitHub and main answer.
  - The push hooks judge it as git's deletion, with paths [].
  - Bound: 5.
- **Restoring a kept tip:**
  - rest sends the archive's whole name, and the Repo compares it with `Refs.keptName` of the
    kept row. Another name for the same seq is 404, as main's (G-420).
  - The push hooks judge it, the engine reading the kept tip's paths.
  - Bound: 4.
- **Protection PUT:**
  - A ruleset's `integration_id` is read as `app_id`.
  - Legacy contexts are limited to 100 characters.
  - merge_queue must name all seven parameters.
- **Declined:** G-494, main's pre-v3 `/api/repos/:repo/…/protection`. GitHub has no such route,
  and the v3 routes carry the same checks.
- **Testing a Repo route that calls the engine or the hooks service:** set `instance.ports` and
  then `instance.context = undefined`. The construction fetch already built the context with the
  Worker's real ports, and without the reset the fakes are ignored. refs.test.ts "judges a
  deletion and a restore by the push hooks" does this.
