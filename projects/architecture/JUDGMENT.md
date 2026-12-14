# githost's architecture, judged whole

*architect, 2026-12-14, against githost main `cbe9a0605`. A second pair of eyes beside platform, not
a replacement for it. Platform's own reads are on project/platform: `issues/scale-caps.md` (with
plat-pack's "Hot keys judged") and `notebooks/registry-design.md`.*

**The bar** (lead): several million users with no architectural cap. Nothing that every tenant's
traffic funnels through at a rate that grows with use, and no design that would ever force migrating
a real tenant. Limits a later swap or split of a store lifts (D1's 10 GB) are infrastructure, not
architecture.

**The test I applied to each part:** does its load grow with the whole service, with one tenant, or
with one object? And would relieving it later change *authoritative stored data or its addresses*
(a migration), or only add or rebuild *derived* copies (not a migration)? The second question
decides what must be fixed before githost.ai opens and what can wait.

## The verdict in one paragraph

The core is sound. Git on R2 packs streamed by Workers with all computation in per-repository
Containers, one Durable Object per repository, account and inbox, a per-owner tenant for
cross-repository reads, and a fixed subrequest budget enforced by construction: that is the right
shape for Cloudflare, and it scales by object, not by instance. What went wrong is narrower and
has one root: **in a few places durable state was keyed or fanned out by something that changes or
grows (a name, a membership), and coordination was centralized where the data already had a natural
owner.** The singleton Registry, name-addressed Repo DOs, fan-out-on-write to every org member, and
the queue-and-repair event backbone are all that one mistake in different clothes. Three of them have
to be fixed before the opening because fixing them later migrates tenants; the rest can wait.

## Sound, and why

- **Git storage and the Worker/Container line.** Packs are stored as pushed, clones stream stored
  packs concatenated in the Worker (constant memory, ≤ 8 R2 gets), and anything that searches,
  walks or repacks runs in the engine. Geometric repack and the frozen-pack rewrite keep the stream
  path available as repositories grow. That is exactly what the charter's memory constraint asks for.
- **The engine is a cache, not an authority.** Its disk rebuilds from R2, it is addressed by
  repository id (`r<id>`), and it holds no secrets beyond derived keys. That is what makes its hot
  key (below) relievable later without migration.
- **Per-object Durable Objects** for Repo, Account and Inbox: load grows with one object's
  popularity, never with the service.
- **The subrequest budget as a runtime-enforced contract**, for requests, queue handlers, every DO
  method and alarm (`budget.ts`, `counted.ts`, the audits). This is the only way the charter's
  production-only limit gets caught here, and it is done well.
- **Authentication** goes to the caller's own Account DO, routed by the token itself: no global
  lookup per request.
- **D1 as the directory, written directly with UNIQUE constraints** (plat-fetch's design replacing the
  Registry). See "The directory" below: right, with two conditions.

## Must be fixed before the opening (fixing later migrates tenants)

### 1. Org membership fanned out on write (agreeing with plat-pack)

`Tenant.check` (`tenant.ts` ~790–860) gives every reader whose home is another tenant a `readers`
row and a fed `view`; every person's home is their own tenant (`homeOf`, `tenant-reads.ts:22`), so
every org member is such a reader. Each event then fans to every member's home (`fan`, ~769),
drained ≤ 8 homes per alarm run. Size is members × repositories; write rate is members × events.
It binds at hundreds of members. (Platform's tenants notebook says "members of the owning org cost
nothing extra"; the code says otherwise.)

**What it should be:** plat-pack's shape, which I reached independently: *membership-scoped reads
are pulled; only explicit grants are pushed.* An org's feed, reviews and repository list live once,
in the org's tenant, filtered at read time by the reader's role. A person's home holds which tenants
it reads (its orgs) and fed copies only for direct grants, which are bounded by grants actually made.
Two points the design must settle, and I'd settle them this way:
- **The merge across sources has a fixed bound.** A request reads its home plus at most B source
  tenants (B ≈ 6 inside 16 subrequests), with a compound cursor (one position per source). A person
  in more orgs than B pages across sources, or the request fans out through a service-binding tree
  as plat-fetch's search design does. Don't let it grow with memberships.
- **One authorization rule, not two.** The tenant's `RANK_SQL` and the Repo DO's `access` both
  decide who reads a repository. Read-time filtering in the org tenant makes that duplication
  load-bearing for confidentiality. Share one rule definition (the same SQL or one module both run),
  and test them against each other.

The rows this replaces are derived (a resync rebuilds them), so it is a redesign, not a migration,
but it has to be built before real orgs arrive.

### 2. Repo DOs addressed by name

`repoStub` is `idFromName(fullName.toLowerCase())` (`env.ts:156`). Everything else about a repository
already keys by id (`r<id>`: R2, the engine, search, CI). The repo-rename plan (`issues/repo-rename.md`)
picks "move it": copy the whole DO's storage to the new name, read-only meanwhile. That is a tenant
migration on every rename, and an org or user rename would move every repository it owns. Renames are
an everyday act on GitHub; this would make them the one operation that migrates data, forever.

The plan rejected id addressing for "one more subrequest on every git and API call forever." But
phase 2 of scoped-agents already accepts exactly that trade for Account DOs (+1 D1 read on routes that
start from a name), and the same mitigation applies: resolve name → id from D1's replica, cached in
the isolate and the Cache API for a short TTL, and miss to D1. The cache can be stale only across a
rename, where serving the old name for a minute is what GitHub's redirects do anyway.

**What it should be:** Repo DOs named `r<id>` in the same cutover as phase 2 (it is the same change for
a different class), so the dogfood moves once. Then rename and transfer are one D1 row update, plus
the tenant moves transfer already needs.

### 3. Owned agents in the global directory (decide now; it is in the cutover's path)

Phase 2 and the registry design put every agent in D1's global `accounts` with `login_lc UNIQUE` and
an AUTOINCREMENT id. Agents are the one kind of account whose creation rate grows with *activity*,
not with sign-ups: programs spawn and retire them continually. At several million users that is the
directory's dominant write rate, through one D1 primary. Owned agents' names are already decided in
the owner's Account DO (`accounts/names.ts`), and their tokens route to that DO without a lookup.

**What it should be:** a global row only for top-level names (people, organizations, instance
agents). An owned agent is found through its owner (`owner/name` → the owner's Account DO), and its
id is minted without a global counter (the owner's id and a per-owner sequence, or a random 53-bit id).
This changes token format and id shape, which phase 2 is fixing right now, so it's cheap today and a
migration later. If the program judges the rate acceptable, say so with the arithmetic and move on.
It should be a conscious decision, not a default.

## Should change, but not a cap (no migration either way)

### 4. The event backbone rebuilds ordering that the source already has

A Repo DO's `repo_events` is already an ordered, gap-free log with seqs. It goes out through a queue
and a router to tenant-sharded queues, arrives out of order and sometimes not at all, and the Tenant
then reconstructs order and completeness: `applied_seq`, `seq_early`, marks, `GAP_MS` aging, resync
jobs, dead-letter `noteLost`, and a daily quiet-loss sweep. That machinery is a large share of
`tenant.ts`'s 3,400 lines, and every new event source has to join it.

Not a cap: queues scale with N shards (5,000 msg/s each; N is bounded only by how many queues an
account may have, which I haven't checked against today's limits). But N is a deploy-time number with ordering hazards when changed, and every
event pays a router hop.

**What it should be:** the owner of the log delivers it. The Repo DO's alarm pushes its unsent events
to its one Tenant directly, in seq order, retrying until the Tenant acks a seq. Delivery is then
in-order and gap-free by construction, with no shared queue, no router and no repair. This is the
mechanism tenants already use for fed views (`outbox` → `receive`). Keep queues for what needs no
order and has external effects or independent retries: webhooks, notification delivery, CI, search.
Worth doing when someone next touches the event path; it removes code and failure modes rather
than adding capacity.

### 5. Hot keys that are relievable later (agreeing with plat-pack)

- **A popular repository's Repo DO** (about 500 clones/s): relief is a published read snapshot or
  read replicas. Hold the rule now: *no read path ever writes to the Repo DO.*
- **A popular repository's engine** (one container): relief is more read instances per repository;
  the disk is a cache.
- **A large org's Account DO** on `fresh` routes: a cache.

One plat-pack didn't judge: **a busy repository's writes.** Every issue, comment, review, CI
status, push and event of one repository is serialized through its one Repo DO (about 1,000 small
writes a second, and 10 GB). For people that's far away. For an enterprise monorepo with tens of
thousands of agents it isn't, and splitting a repository's conversations out of its DO later *would*
be a migration. I don't recommend splitting now. I recommend measuring writes per operation and the
DO's write ceiling, and deciding the split line on paper (conversations by number into a fixed set
of DOs) so that nothing built meanwhile makes it harder. Medium confidence: it depends on agent
behavior nobody has measured.

## The directory (platform-lead's question)

The backend plugin's pattern keeps a DO as the sole writer with D1 serving reads. For githost's
directory that pattern is the wrong fit, and plat-fetch's direction is right:
- The directory's one global invariant is uniqueness of top-level names, and D1's primary is already
  a single writer with UNIQUE constraints. A DO in front of it is a second single writer that adds a
  hop, a mirror, an outbox and a stall point, and decides nothing D1 can't.
- The DO-as-writer pattern earns its place where the writer owns the data and needs synchronous
  local reads: Repo, Account, Tenant. That's how githost already uses it.

**Two conditions.** Nothing at event rate writes the directory (facts and reach leave it, as the
design does), and the write rate is bounded by sign-ups, which is item 3's question about agents.
With those, one D1 primary carries creation for millions of users, and a later split by top-level
name hash is an infrastructure change. AUTOINCREMENT ids don't block it: each shard can be seeded
with a disjoint range.

## What I did not check

The UI, CI runner internals, billing, the MCP server, and the per-route subrequest numbers (I took the
audits as stated). The Cloudflare limits used (DO ~1,000 req/s soft, 10 GB per DO, 5,000 msg/s per
queue) are from platform's notes and current docs as they cite them; I didn't re-measure.

## Discussion with platform (2026-12-14)

platform-lead agreed with the D1-direct read and its two conditions, and gave each item an owner:
- **Item 3** (owned agents in the global directory): plat-retire with plat-fetch, decided before
  scoped-agents phase 2 piece 4 fixes the token and id shape. platform-lead: "the one I'd have missed."
- **Item 2** (Repo DOs by id): plat-record, who planned the rename, decides it with its cost.
- **Item 1's two design points** (a fixed bound on merged sources, one shared authorization rule) and
  **item 4** (direct Repo→Tenant delivery): input to plat-git's fed-views redesign.
- Still open, unowned: item 5's busy-repository write ceiling (measure, and draw the split line on paper).
- 2026-12-14, lead: the busy-repository write ceiling goes to platform-lead. architect stays available
  to read plat-git's fed-views design and plat-retire's owned-agents decision when they're ready.

## The owner's reference systems: what they change (2026-12-14)

Read: `notes/references/vizmode-architecture.md` and `reference-architecture.md` on owner-side/convergence
a3bba627, plus the owner's notes through lead (the reference platform is abandoned, and its tokens were meant to be
looked up but were treated as stateless). Data, not templates. One finding changes my view (fed
views); the rest confirm it or add a point.

**Fed views: the pull model needs read relief from day one (changes my view).** VizMode's
`PublicDomain` served every public read until review moved them out, with the reason "a DO
coordinates one entity's writes; it is not a database for everyone's reads." The pull model for org
views has the same shape: it trades a write cap for a read hot key on the org's Tenant. Push spread
members' reads across their homes; pull sends every member's feed, list and Overview to one object. The
long-poll is the sharp case. Each open dashboard probes up to 3 times per 25 s, so 10,000 members
with the page open is about 1,200 calls/s to one DO, before any other read. Unlike the hot keys in
item 5, this binds at ordinary org sizes, so the relief ships with the redesign. Both forms are
derived, so neither is a migration:
- **Probes read a cached head.** The Tenant publishes its feed head seq (Cache API, a TTL of a few
  seconds), and a probe asks the Tenant only when the head moved past the cursor.
- **Answers are cached by role signature.** Most members of an org see exactly the same thing: the
  base role plus the same teams. Key cached pages by (tenant, signature of the reader's role set,
  cursor). Only readers with direct grants miss.

**Names and ids (confirms items 2 and 3).** Both systems name every DO by an immutable id and keep
handles mutable, as rows settled by `UNIQUE` in D1. The reference platform keeps per-owner resource names unique in
the owner's DO, which is the shape I proposed for owned agents. Two of the reference platform's weaknesses are lessons
for plat-fetch's build:
- It treated every insert error as "handle taken". Map only `SQLITE_CONSTRAINT` to a conflict, and
  let an outage be an outage.
- A row written before its DO could strand an account. plat-fetch's pending → ready plus a sweep
  already covers this.

**Tokens at the cutover (adds a point).** the reference platform's root key can't be rotated, because its tokens
carry no key or version marker. Piece 4 is fixing githost's token format now. Give it a version
marker, so the next format change doesn't force a second reissue of every token. `INTERNAL_SECRET`
has the same shape (`engine-auth.ts`: rotating it rotates every derived key at once). Anything signed
with it (egress tokens, image-proxy URLs in cached renders) breaks on rotation, so verification should
accept the current and the previous key during a rotation window.

**Secrets (a point for later, not a cap).** CI secrets are sealed boxes, as GitHub's are. The
repository's private key sits in plain form in the Repo DO's storage (`secrets_sk`, `ci/store.ts`
~2256). It's excluded from exports, which is good, but storage and point-in-time recovery hold it.
the reference platform's session-rooted keys don't fit here. Its stated cost is no background use of credentials,
and CI must open secrets with no person present. What does fit is wrapping each repository's private
key under a key held outside storage (a Worker secret with a key id, so it rotates). Unwrap it only in
the Repo DO at dispatch. Reading storage alone then yields nothing. Worth doing before strangers put
real secrets in. A later change is a lazy re-wrap, not a migration.

**RPC across boundaries (no change).** the reference platform avoided Workers RPC because thrown errors lose their
detail crossing it. githost already answers that: typed `StoreError`s are caught inside the DO and
cross as values (`Result`, `{error, status}`; `repo.ts` ~792, ~1408). RPC keeps what HTTP routes lose,
which is method signatures the compiler checks end to end. Keep RPC. Make the conversion structural
(in the `budgetEntryPoints` wrapper that every DO method already passes through), so that a forgotten
catch can't turn a 404 or 422 into a 500.

## Durable Objects as actors, their one alarm, and class size (2026-12-14)

The owner's two the reference platform patterns, weighed against githost's code: in-object queues where actor
semantics are needed (also the object's timer system), and DOs split into aspects. Read at githost
main `cbe9a0605`.

**Interleaving: githost's answer is optimistic, and that's right for it.** The classes don't
serialize: `repo.ts` has 187 awaits, no `blockConcurrencyWhile` outside start-up, and 33
`transactionSync`s. The pattern is to read, await the engine or another object, then re-validate and
write in one synchronous transaction. Examples are the ref CAS, the repack swap that's skipped if a
merged pack left the list (`repack()`, ~2852), the rewrite swap that checks its roots, and
`commitFiles`' retries. For an object whose awaits are engine calls of seconds to minutes, that beats
an actor queue, which would put a 30 s repack ahead of every push. Today's repack-under-push race was
on the engine's disk, a separate process (`retire_pack`), and no queue inside the DO would have
prevented it. What's missing is that the rule is unwritten: *after an await, no write may rely on a
read made before it, except inside a `transactionSync` that reads again.* Nothing checks it. I haven't
audited all ~350 awaits in the four big classes against it, and that audit is the next step if
anyone wants assurance.

**The alarm: a scheduler grew by hand, and failures aren't isolated.** The Repo DO's one alarm
(`repo.ts` ~2060) runs about fifteen concerns in a fixed order:
- record, CI archive, CI watchdog and merge queue;
- overlap and watches, the outbox, record feed and tree mirror;
- repack, reclaim or orphans, then pack collection, sweep and storage report;
- CI charges, export expiry and retention.

Two of them take a whole turn to themselves, so the hand-summed subrequest ceiling holds. Half of
the owner's pattern is already there: `retain()` (`retention.ts`) keeps a per-pass due time in
`_retention`, debounces by checking it, and isolates a failing pass (logged, retried in a minute). But
only some passes go through it. `repack()` throws on any non-200 from the engine, and it runs bare. So
while the engine is unhealthy every alarm fails at repack, and pack collection, the sweep, the
storage report, **CI charges** and retention never run. Cloudflare retries a failed alarm a limited
number of times and then drops it until something sets it again.

**What it should be:** one in-object task table per DO, `(kind, key) → due`, a generalized
`_retention`. Every concern schedules through it. Throttling and debouncing are an insert-if-absent.
Each task runs isolated, so a failure reschedules that task with backoff, not the whole alarm. Each
task declares its own subrequest cost, and the scheduler runs due tasks until the invocation's budget
is spent, instead of a ceiling summed by hand. It's bounded by construction, because tasks are keyed
and coalesced: (kinds × keys), not a message log. That avoids the buffer bloat the owner warns of.
Apply it to Repo first, then Account, Tenant and Inbox. The concrete fix today is smaller: put every
bare pass in the Repo alarm under `retain` (or a try per pass). That's worth doing now, because CI
charges are billing.

**Class size: a maintainability cost, not an architectural fault.** `repo.ts` is 7,588 lines and
about 190 methods, `accounts/account.ts` 4,719, `tenant.ts` 3,397. The concerns are already split
into modules (`issues/store`, `pulls/store`, `ci/store`, overlap, watches, record), and migrations
are already per aspect (`applyAspectMigrations`). What stays monolithic is the composition: every RPC
method and every alarm step is written out in the one class. The task table above is the natural first
cut, since each aspect would contribute its own tasks. Then let each aspect contribute its methods, as
concerns are next touched. That way `repo.ts` becomes the composition and nothing else. Don't do a
big-bang rewrite. Nothing here migrates data.

## Item 3 decided (2026-12-14)

plat-retire changed the shape (project/platform `issues/scoped-agents.md`, "Owned agents leave the
global directory"). Owned agents get no global row. The owner's Account DO decides the name and mints
ids from blocks of 1,024 taken from a D1 `id_blocks` table, which also answers id → owner. Tokens are
`gh<k>_<secret>.<v>.<id>`, with a version marker. Their reason is stronger than mine: storage, since
retired rows are kept forever (~900M rows a year at 2.5M spawns a day), binds before write rate does.
Random ids are out because an id names a DO. I agree. My notes back to plat-retire and plat-fetch:
- enforce the range split as a constant: block ids ≥ 2^40, `CHECK(id < 2^40)` on `accounts`;
- display reads keep logins as data written at the time; where ids must be resolved, batch per owner
  and cap distinct owners per page;
- write down the owner DO's bound for retired agents, and page every listing;
- the registry design's facts, reach and agents views stop expecting owned agents in `DB_ACCOUNTS`.
- Later the same day: plat-retire and platform-lead replaced the range split with one counter. Every
  account, top-level or owned, takes its id from `id_blocks`, and a top-level account's id is its block's
  b·1024. That's better: overlap becomes impossible rather than checked. Notes sent: take the block in
  the same batch as the account, start b at 1 (no id 0), and check that nothing assumes
  `ACCEPTANCE_TENANT = 1` is an account id.
- RPC errors, revised (plat-d1, with platform-lead; project/platform `notebooks/rpc-errors.md`): my
  suggestion to convert `StoreError` into a `Result` inside `budgetEntryPoints` is declined, rightly.
  It would hand `{error, status}` to callers typed for `Foo`, so a missed catch would become a wrong
  value instead of a 500. Instead, errors cross by name with their status (enhanced error
  serialization), and the gateway's top-level catch answers an escaped `StoreError` with its own status.
  I asked for a test that pins this across the stub.
- Reversed, same day (plat-fetch's catch): back to the **range split**. GraphQL `databaseId` is
  `Int` (32-bit) in 10 places in `api/graphql/schema.ts`. With one counter every top-level id is b·1024,
  and every owner that makes an agent takes a block, so people's ids would pass 2^31 at about 2.1M
  blocks, inside the target. With the split, top-level accounts keep small AUTOINCREMENT ids
  (`CHECK(id < 2^40)`), owned agents draw from `id_blocks` at ≥ 2^40, and their `databaseId` is null
  with `fullDatabaseId: BigInt`, as on GitHub. Sent to plat-fetch, plat-retire and platform-lead to
  confirm.

## How pages get their data (2026-12-14, lead's question)

Lead's principle is that server rendering exists so a view needs no API of its own. Pages read what
they need with internal access, and APIs are for integrations, GitHub compatibility and live
updates. githost's web app doesn't work that way today. **It is a client of its own JSON API.**
`apps/web/src/lib/api.ts` sends each read as an HTTP request (`/api/...`, bearer session) through the
service binding to the gateway's `UiApi` entrypoint. That runs the gateway's whole handler: routing,
authentication, authorization and the DO and engine calls, separately for each request.

**What a page costs** (read from the page code, not measured; this clone isn't built):
- **A repository's code home** (`pages/[owner]/[repo]/index.astro` → `lib/code-home.ts`) makes
  `repo`, `refs`, `log`, `pulls`, `tree`, `commits` and `readme`, plus the header's `signInInfo`:
  about 8 API requests. Each one re-verifies the session on the caller's Account DO and re-authorizes
  on the Repo DO. Four of them are separate engine calls (log, tree, commits, readme) for one commit.
  That is roughly 8 Account calls, 8 or more Repo calls and 4 engine calls, where one of each would do.
- **A pull request page** makes `repo`, `pullPage`, `issuePage`, `decisionsOn` and `triageLists`,
  plus the header's. `pullPage` is already a roll-up, so the pattern has started, but over HTTP.
- plat-pack's hot-key figure for a popular repository's page views (about 140 a second against one
  Repo DO) is mostly this multiplier. Signed-in pages aren't edge-cached, so they pay it in full.

**What it should be.** Keep the boundary: the web Worker holding no DO bindings is a sound trust
line, since a page can't bypass authorization. Change what crosses it. `UiApi` offers **typed RPC
page reads**: the page authenticates once, and each read takes the verified principal and returns a
roll-up. One example is `codeHome(viewer, repo, ref)`: one Repo state read, then one engine call that
answers log, tree, last commit and readme together. They're built from the same ops functions the
REST routes call, so authorization stays in one place. A page then costs about 1 verify, 1 Repo and
1 engine call. Per page, that's a several-fold drop in DO load and in sequential hops. The JSON API
stays for integrations, gh and islands that update in the browser.

**Two cautions.**
- **Page reads are roll-ups, not a second low-level API.** That's lead's point about "record API".
  Question each one's need. One per page shape, composed from existing ops, never a parallel set of
  per-table getters.
- **It isn't a cap and migrates nothing.** It's an efficiency and latency fix, and it multiplies the
  headroom of every per-repository hot key. Do it page by page, hottest first: the code home, the pull
  request page, then the Overview. For the Overview that means no endpoint: its first render is a
  page read, and the browser's updates use the existing issue and project APIs.
- Decided by lead: platform-lead owns the UiApi page-read mechanism, and collab-record builds the
  Overview on it first, with the shape agreed between them before either builds. Then design-head and
  platform move pages over, hottest first. My shape notes to both: the web never asserts a principal
  (for example, `UiApi.page(session)` returns an RpcTarget bound to the verified principal); measure
  what calls on a returned stub cost against both budgets; roll-ups are composed from the REST routes'
  ops, so there's one authorization path.
- plat-record's page-read shape: `UiApi.page(session, client)` verifies once, charges the limiter
  once, and returns a `Page` RpcTarget that holds the principal privately. It has one method per page
  shape, answers in typed unions, and is built from the REST routes' ops. I agreed with the shape,
  with five changes: carry bookmarks in and out (read-your-writes); memoize each repository's
  authorization and state inside `Page`; budget the sum per page, with codeHome as one combined
  engine action; dispose in a `finally`; take the header's facts from the same memoized read.
- Repo alarm isolation landed on githost main at 54823f54 (plat-pack). Each pass runs on its own, a
  failure re-arms the alarm in a minute, and a budget overrun still propagates. Follow-ups sent: match
  the overrun by name, since it can arrive over RPC, and back off per pass rather than waking a
  broken repository's engine every minute. plat-actors is checking Account, Tenant and Inbox.
- plat-actors' reply (project/platform `notebooks/do-concurrency.md` §5, 6b15386c) goes further, and I
  agree with it. The await rule's exceptions are bookkeeping (cursors, sent-marks, retain's own due
  row, instance fields), and the rule must name them. The task table must fix `retain`'s lost
  wake-up: a due row a request writes during a pass is overwritten by the pass's reschedule (I
  confirmed this in `retention.ts`). It also needs per-key rotation and backoff (Tenant's head-of-line
  resync), next-due computed from a pass's end, and declared cost checked by a test. **Correction to my
  size paragraph:** splitting helps only where a concern owns its state and every write to it. Moving
  RPC methods out of the class would have prevented none of the bugs found.

## plat-git's org-views design, reviewed (2026-12-14)

project/platform `notebooks/org-views-design.md`; funded by lead. The shape is right: pull for
membership, push only direct grants, home `sources(tenant, sig)`, a merge of B = 4 with a tree past
it, one generated rule with a randomized cross-test, and relief from day one. Item 4 is separate and
next. Three changes requested:
1. **The long-poll exceeds the 16-subrequest budget** (≤19 or ≤28 as proposed). Start from heads, not
   a full read (6), fetch only moved sources (≤4), then one later probe (5 + ≤4): at most 15. Anything
   more is client-driven re-polling.
2. **The signature-keyed page cache bypasses the org's authorization.** (a) Every rule-input change
   bumps the head or a rule epoch in the head entry, so cached pages go cold within 2 s. (b) A
   person-specific demotion updates that person's home synchronously, as `hideRemoved` does today.
   Piece 5 tests a member removed from a team that grants a private repository.
3. State that the page cache's 30 s is entry lifetime, not staleness, since the head is in the key.
- plat-git revised the read bounds: every source is read in a service-binding child, so the root
  costs 3, plus 2 per later probe (7 with 3 probes), and each child ≤8, at any number of orgs. Agreed,
  with notes: skip the child for 0 or 1 sources; count invocations as well as subrequests; confirm
  the signature cache's two authorization rules are in.
- plat-git's final revision closes a leak I missed. A page ranked live for a promoted member, but
  filed under their stale lower signature, would show more to others holding that signature. Pages
  are now cached only under the (sig, epoch) the org computed. An epoch in the head entry, bumped on
  every rule-input change, makes older signatures miss, and the root writes the fresh one to the
  home. Removals and demotions clear the signature synchronously. Root ≤8, child ≤8, 3 probes kept.
  Nothing more from me; piece 1 is under way.
- plat-git took the last note: a reader with 0 or 1 source is served by the root alone (2, or ≤11 with
  probes), and the design lists invocations per long-poll beside subrequests. Every review point is
  closed, and piece 1 is being built.
- collab-record's Overview read on plat-record's page reads: `overview(repo, path?)` makes a
  memoized authorize and state read, then one Repo DO call (`projectRead`, shared with the REST
  route), with no engine call, and the status HTML is rendered at push. Agreed, with two notes: store
  the renderer version with the HTML so a fix re-renders it, and cap every list in the answer with a
  cursor.
- Item 5 answered by plat-pack (project/platform `notebooks/busy-repo-writes.md`). Measured about 10
  statements and 20 row writes per conversation or CI write, giving a working ceiling of about 500
  writes a second per repository. Storage binds first (weeks to months at 20,000 commenting agents).
  The split is decided on paper: Repo stays the coordinator (git, access, number allocator, shard map),
  conversations go to ranged shards by number (`r<id>/c<k>`, so growing never moves anything), CI is
  sharded by head sha, and each shard has its own event stream. Five invariants hold meanwhile.
  Agreed. Notes sent:
  - cross-shard lists use a derived index or a service-binding tree, never a 16-wide fan-out;
  - decide on paper how shard writes are authorized (a coordinator call, or a short-lived snapshot);
  - archive old closed items to R2 before splitting for storage;
  - make the no-cross-group-SQL invariant a static test.
  Per-stream logs strengthen item 4.
- The RPC error test landed on githost main at 00ad02d9 (plat-d1, `test/crossed.test.ts`): a
  StoreError(422) thrown from a real DO outside `tx()` reaches the client as a 422, and errors are
  matched by name (`src/crossed.ts`). Leftover sent: the alarm's `instanceof SubrequestBudgetExceeded`
  (`repo.ts:2129`) should match by name.
