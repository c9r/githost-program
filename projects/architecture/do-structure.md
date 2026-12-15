# Factoring githost's Durable Objects (architect, 2026-12-14)

Lead's ask, after the owner asked whether githost's DOs are monolithic: factor them so each concern can
be understood, changed and tested on its own. Do it as part of the coming work (the actor queue,
direct replication, the event bus coming out), touching each class as it's reworked, not as a
separate rewrite. Read on githost main (`repo.ts` 7,871 lines, `accounts/account.ts` 4,731,
`tenant.ts` 3,397).

## Correcting my earlier judgment

I called class size a maintainability cost, not an architectural fault. Lead is right that this was
too easy. A class nobody can hold in mind is where unwritten rules go unchecked: the re-validations
after awaits, the alarm's unisolated passes, the bus's repair machinery growing inside `tenant.ts`.
plat-actors' refinement still stands, and it's the definition this plan uses: **a split helps only where
a concern owns its state and every write to it.** Moving methods into other files without ownership
would have prevented none of the bugs found.

## Where each class stands

- **Repo** is already half-factored by data. Its migrations come in 13 aspects (core, access, ci,
  collab, decisions, overlap, plans, provenance, queue, record, retention, search, tree), and several
  concerns live in modules (`ci/store.ts`, `issues/`, `pulls/`, `repo/`, overlap, watches). What's
  monolithic is the composition: every RPC method is written out in the class, and the alarm
  hand-orders about 15 concerns.
- **Account** has three real aspects (billing, runners, queue). Everything else is one `account`
  aspect with 12 migrations: tokens, sessions, the agent tree, org membership and teams, connector
  grants.
- **Tenant** is one aspect with 14 migrations and very long methods. It mixes ingest, feed, fed views
  and readers, resync and repair, repository search, principals, facts and reach. Its largest parts
  are about to be rewritten or deleted (fed views, the repair machinery).

## The shape

**An aspect is a concern that owns tables.** It is the only code that writes them. Each aspect is a
directory or module that contributes five things to its DO:
1. **Migrations,** as today (`applyAspectMigrations`, per-aspect versions).
2. **Its operations,** as plain functions over a context (`sql`, `storage`, `env`, the DO's identity).
   They are reached through the Domain's HTTP dispatch tree and its typed client (authority.md).
   Until a class migrates, it keeps one-line RPC delegates.
3. **Its actor messages:** `<aspect>/<action>` types with a receiver and a declared subrequest cost,
   unioned and dispatched by prefix in the composer. The alarm is the drain, which knows no concern.
4. **Its events,** through the shared `emit()`, in the writing transaction, as today.
5. **Its tests,** against the aspect's functions with a real DO SQL context (the Workers pool), without
   the rest of the class.

**The composing class holds only composition:** the constructor, the migrations list, the task
registrations and the RPC delegates. As a measurable target, each class file falls under about 1,000
lines, and each aspect is readable alone.

**Ownership is checked, not hoped for.** A static test, like `account-key.test.ts`, maps each DO table
to its owning aspect and refuses `INSERT`, `UPDATE` or `DELETE` on a table outside its owner's files.
Reads across aspects go through the owner's read functions. A short allowlist of named read-only
joins covers access checks that run before a read, as plat-pack's invariant 2 already requires for the
busy-repository split. It lands first with today's violations as an allowlist that may only shrink: a
ratchet, so every change that touches a concern leaves it better and the number shows progress.

**Starting point: the owner's actor queue and aspect/domain structure** (lead, 2026-12-14: they're
the starting point, proven on this stack for exactly these problems. Departures need specific
reasons.) Read from `.claude/plugins/backend/skills/backend-actor`, `-aspect` and `-domain`.

**What the actor queue gives githost, as is.** It's a `queue` table in DO SQL: type `<aspect>/<action>`,
payload, priority, scheduled time and attempts. Producers enqueue synchronously, in the same
transaction as the change. The alarm is the only consumer, and it isn't re-entrant, so queued work
never interleaves with other queued work. The tail of every invocation arms the alarm for the next due
message, or deletes it so the DO hibernates. That one mechanism covers what I had been specifying
piecemeal:
- **The timer:** a delayed message.
- **Debounce and throttle:** enqueue only if no unclaimed message of that type and key is pending.
  Because only *unclaimed* messages count, a request made while a message runs enqueues a new one, so
  plat-actors' lost wake-up can't happen.
- **Per-key backoff:** a failed message reschedules itself with its attempt count.
- **Isolation:** one message's failure retries that message, and the others run.
- **Outbound delivery:** `replication/deliver` is a message, so the sender's retry, backoff and bound
  live in its own queue (the owner's answer on the event path).
- **Self-dispatch through a bus:** ci, search, push hooks and collab become `<aspect>/<action>` messages
  in the Repo DO's own queue.

So "the task table" in the plans above **is** the actor queue, built per the skill.

**Correcting my earlier objection.** I argued an actor queue would put a 30 s repack ahead of every
push. That was wrong. Pushes are requests, not queued messages, and the queue serializes only queued
work. Requests still interleave at awaits ("DOs aren't actors"), so the re-validate-after-await rule
stays for request paths and for receivers that await the engine. The actor queue removes the races
among background work, which is where the alarm's hand-ordered passes are today.

**Where githost departs, and why:**
1. **The drain stops at the invocation's subrequest budget.** The skill's drain loops until the queue is
   empty. githost's charter requires every invocation to stay within a fixed subrequest count, so each
   message type declares its cost. The loop claims messages while the remaining budget covers the next
   one's cost, then re-arms the alarm for now. That replaces the hand-summed alarm ceilings in
   `ceilings.ts` with a check that's tested.
2. **Long engine work is in steps, behind priority.** Some messages wait on a container for seconds to
   minutes (repack, reclaim scan and rewrite, search indexing). A long receiver would delay everything
   queued behind it. Two things keep that bounded: the engine's work is already in bounded, resumable
   steps (one step per message, re-enqueued), and delivery and other foreground work take
   `PRIORITY_FOREGROUND`, so they run at the next claim. The skill's `activeStream` abort covers
   cancelling a step.
3. ~~RPC, not an HTTP dispatch tree, at the DO's boundary.~~ **Withdrawn 2026-12-14; see authority.md.**
   DOs speak HTTP through typed clients, as the owner's skills do. I had weighed compile-checked
   types and nothing else. githost's error, identity and routing problems are each a piece of HTTP's
   edge rebuilt worse over RPC. The alarm's tail `finally`, credential verification and error
   conversion all go in the Domain's single `fetch`.
4. **Bounded by construction.** Following the owner's warning about buffer bloat, each message type has a
   cap on pending messages (most are keyed, so it's one per key). Delivery's backlog is the event rows
   themselves, bounded as `events.md` says.

**From the aspect and domain skills, taken as is:** a directory per concern with types, `-sql`, `-ops`
and `-actor` files as the concern needs; a context passed to plain functions; per-aspect migrations
(already there); each aspect contributing its messages to the composer's union and dispatched by
prefix; the composing aspect as the only class; explicit construction and an existence gate (githost's
`initRepo` and `Account` creation already do this; keep them strict); and external resources first on
construction, last on deletion. Tests run per aspect against a real DO SQL context.

## The order, folded into the work already planned

| Step | The work that's happening anyway | The factoring it carries |
|---|---|---|
| 0 | none (cheap, first) | the table-ownership test, with today's violations as a shrinking allowlist |
| 1 | **the actor queue** (plat-actors, built per backend-actor), first in Repo | a shared queue module (`queue-sql`, `queue-ops`, a budgeted drain). Each of the Repo alarm's ~15 steps moves into its owning aspect as `<aspect>/<action>` messages and receivers (search, CI, record, packs, retention, outbox, merge queue, overlap and watches, tree mirror, billing). The alarm becomes the scheduler, and every concern is touched once. Then Account, Tenant and Inbox move theirs. |
| 2 | **direct replication** (event path step 2) | a `replication` module shared by Repo and Account (per-stream delivery task, ack cursor, retention guard), and an `ingest` aspect in Tenant (apply, rejected, notify at ingest). Tenant's gap, mark, resync and quiet-loss code is **deleted**, not factored. |
| 3 | **fed views** (plat-git, in flight) | Tenant's `views` aspect (sources, signatures, pushed direct grants, pull) and the generated `access-rule` module, each with its own tests, written in their own files as they're rewritten. |
| 4 | **own work as actor messages** (event path step 3) | CI, search, push hooks and collab's same-repository steps move from Cloudflare queue consumers into their Repo aspects' actor messages. Each concern's RPC methods move into its aspect when it's touched. |
| 5 | **runner unification** (after runner step 2) | CI's dispatch becomes the runners protocol. The CI aspect's methods leave `repo.ts`. |
| 6 | **scoped agents phase 2, piece 4** (id addressing) | Account's one aspect splits along what piece 4 touches: tokens and sessions, the agent tree, org membership and teams. |
| 7 | whatever's left | Tenant's remainder (repository search, principals, facts and reach) moves to its own files, a file move only. Then each class is composition only, and the allowlist is empty. |

Each step lands alone, behind the gate, under its own reviewer. No step is a rewrite: a concern moves
when its work touches it, and code that's being deleted (the repair machinery, the router) is never
factored first.

**How done is measured:** each class file is composition only (under about 1,000 lines), the ownership
allowlist is empty, each aspect has tests that run without the rest of the class, and ARCHITECTURE.md's
Durable Objects section lists each class's aspects and the tables they own.

## Who

The work carries its own factoring, so the owners are the workers already on each piece: plat-actors
(actor queue), plat-git (replication, fed views), platform for CI's own messages and runners, and plat-retire
for Account at piece 4. Step 0, the ownership test, is small. platform-lead should give it to whoever
starts first, ideally plat-actors, since the actor queue's prefixes depend on knowing which aspect owns what.

## What goes on the actor queue, and why (2026-12-14)

The owner's model: only what must be **ordered** or **scheduled** goes through a DO's actor queue, and
that's a feature. Everything else, requests above all, is handled directly, with re-validation where
it interleaves. Each piece of work, with its reason:

**On the queue: the Repo DO**

| Work | Ordered or scheduled? |
|---|---|
| `replication/deliver` (the event log to the Tenant) | **ordered:** seq order per stream, one in flight; foreground priority |
| record compute after ref moves | **scheduled:** debounced 1.5 s, so a burst of pushes computes once |
| search indexing (from the `githost-search` queue) | **scheduled:** debounced 10 s; one engine step per message |
| tree mirror after the default branch moves | **scheduled:** debounced; one engine page per message |
| repack, reclaim scan and rewrite, orphan sweep | **ordered:** at most one pack operation at a time, since each swap assumes no other pack operation ran; scheduled after writes; one engine step per message |
| pack collection after the 15-minute grace | **scheduled:** a delay |
| merge queue steps | **ordered:** the merge queue's order is its meaning |
| CI dispatch handoff to the Runner DO (from `githost-ci`) | **scheduled:** retry with backoff until the enqueue is acked, idempotent on the dispatch id |
| CI watchdog backstop, check-run archive pages, CI charge drain | **scheduled:** periodic, paged |
| push hooks' `pushed` reactions (from `githost-pushed`) | **scheduled:** after the push commits, retried up to 10 times |
| collab after a push: code owners, closing references, auto-merge | **ordered** after the push they read (enqueued in its transaction), and retried |
| delivery to *other* Repo DOs (fork syncs, cross-references) | **scheduled:** retry until acked |
| handoff to Cloudflare queues (`notify-deliver`, `hook-deliveries`) | **scheduled:** retry until the send succeeds, since a `send()` can fail |
| overlap and watches index steps, record feed pages, retention, export expiry, storage report | **scheduled:** periodic or paged |

**Off the queue, handled directly, with re-validation where it interleaves:**
- **pushes and ref updates:** git needs a synchronous answer; compare-and-swap in one `transactionSync`, refused as `stale info`;
- **API commits** (`commitFiles`): the same CAS, with retries in place;
- **issue, comment, review and label writes:** one transaction each, which enqueues its follow-ups in that transaction;
- **every read**, `access()`, `state()`, authorization and page reads;
- **imports' completion**, and the engine call inside a push (the request awaits it, then re-validates).

**The same test applied to the other classes:**
- **Tenant.** `ingest` is a direct RPC: applied at once, guarded by seq. Notification handoff after
  apply goes on the queue (**scheduled**, retry until sent). Direct-grant views to homes go on the queue
  (**ordered** per home). Fed views' pulls and every read are direct.
- **Account.** The revocation cascade and retirement pages are **scheduled** (paged). Event delivery to
  its Tenant is **ordered**. Token checks (`verify`) and every read are direct.
- **Inbox.** Settle turns and Web Push are **scheduled**. `deliver` and every read are direct.

Anything not on these lists stays off the queue. A new piece of work goes on it only with a reason
from these two words, written in its message type's comment.

## waitUntil and blockConcurrencyWhile (2026-12-14, from lead's reading of Cloudflare's DO docs)

**The rules for the factoring:**
- `waitUntil` is only for work whose loss costs nothing. It doesn't promise completion, and it's
  cancelled 30 s after the response.
- `blockConcurrencyWhile` is only for initialization that must precede every event and makes no external
  I/O. A throw or 30 s resets the object, and external I/O inside it stalls every request. SQLite storage
  calls are synchronous and atomic without it.
- Anything that must happen goes in the DO's actor queue, written in the transaction of the change that
  causes it.

**What's on main, and what changes:**
1. **`search/seam.ts` `enqueueIndex`** (a reindex send under `waitUntil`) has **no callers**. Search
   hears of pushes from the event router, which is fed by the Repo's durable outbox, so no index goes
   stale through it today. Delete it now. Under step 4, the reindex becomes a `search/index` message in
   the Repo's actor queue, enqueued in the push's transaction and debounced (`do-structure` table).
2. **`afterResponse`** has three uses: the image proxy's cache put, prewarm, and the rate limit's late
   charge on a job token (`api/v3.ts` ~489 → `Repo.chargeJobLate`). All three are acceptable as best
   effort. The late charge is rate limiting, not billing, so a lost one lets one call go uncharged.
   Rename the helper to say so (`bestEffort`), with a comment that forbids durable work in it. If a
   charge ever feeds billing, it goes in the queue instead.
3. **The Registry's constructor** runs a D1 migration (external I/O) inside `blockConcurrencyWhile`,
   and logs and carries on if it fails. It goes with the Registry. **Don't carry the pattern into the
   D1-direct design:** apply D1 migrations as the deploy's explicit sync step (`mirror-sync.ts` exists),
   and have writes check the schema version and fail closed, never migrate lazily in a constructor.
4. **The Account and Tenant constructors** wrap a bare `alarmBy` in `blockConcurrencyWhile`, which does
   nothing a storage call doesn't already do. Under the actor queue, a constructor that finds backfill
   work enqueues a **scheduled** message, and the tail arms the alarm. Until then, drop the wrapper.
- Placed by platform-lead: (1) and (2) go to plat-md alongside the sharding removal. (3) plat-fetch's
  design already applies D1 migrations in the deploy step and fails the deploy on error; it's being
  asked about the write-time schema check. (4) goes to plat-actors.
- (3) settled by plat-fetch (registry-design.md, "Who applies D1's migrations"). The deploy applies D1
  migrations before `wrangler deploy` and stops on failure (expand, then contract). Every directory write
  batch begins with a `schema_guard` insert that violates `CHECK (0)` only when fewer migrations are
  applied than the code expects, so a write against an old schema rolls back whole and answers 503,
  at no extra subrequest. Asked for a test of exactly that.

## The rebuild: fresh beside the old, cut over per Domain (architect, 2026-12-14)

Lead made the rebuild platform's top priority, and asked whether each Domain is rebuilt in place or
written fresh. **I recommend writing each fresh in the owner's shape, beside the old class.**

**Why fresh:**
- **Storage.** No real tenant's storage exists yet (nothing is deployed, and the battery makes fresh
  repositories), so moving it once is nearly free now.
- **Schemas.** The current schemas encode decisions being reversed: addressing by name, the bus
  outbox, mirrors, asserted actors. Fresh tables are designed once, each owned by one aspect.
- **Parallel work.** Repo is one 7,000-line class that parallel workers would collide in. Fresh
  Domains in their own directories don't collide.

**What makes it safe:**
- Logic, including GitHub's edge cases, is ported aspect by aspect. The existing HTTP tests and the
  acceptance battery are the specification, and each Domain passes both before its cutover.
- Each Domain is a new SQLite class beside the old one. Routing flips per Domain, and the old class
  is deleted only after the battery passes on the new one.
- Anything worth keeping is moved once through the existing export/restore.
- Each Domain publishes its typed client before its internals are written.

**Order:** Inbox and RunnerQueue, then Tenant, then Account, then Repo.

### Review: the Account Domain map (plat-retire's account-domain.md, 2026-12-14)

The aspect cut is sound: one writer per table, the account row split, alarm work as
generation-checked messages, phase 2 built in. Before the internals, I asked for seven contract
items:
1. the Access kinds each route accepts, with its check;
2. `verify` as the seal minter, with its seal contract reviewed by plat-d1;
3. explicit construction: only `create` writes to an unconstructed DO, and a test that a forged
   token's id reaches a 404;
4. the statuses and types each route throws;
5. each outgoing call classified as a request (typed client, service Access) or a queued,
   idempotent, generation-keyed message, bounded per drain step;
6. a login-rename route, or "out of scope";
7. the Repo-side `ownerView` cache kept, so a big org's DO sees one call per subject per window.

### Failure in the drain: superseded (lead, 2026-12-14)

My rule ("a failed message blocks its key; it steps aside once rejected") is superseded by the
owner's backend-actor rule, which I accept:
- **A receiver that throws stops the drain.** The message keeps its place at the head with its
  attempts counted, and the tail re-arms with backoff. Nothing behind it runs until it succeeds.
- **An expected failure is domain state, not a throw.** That covers an engine call, a delivery to
  another object, or an outside API. The receiver records the failure on its own row, enqueues a
  scheduled successor with backoff, and acks.
- **Only an unexpected failure throws:** a bug or a broken invariant.
- **There is no ordered/unordered classification, and no per-key FIFO.**

Why I accept it: a stopped drain halts one entity's work, which is visible, rather than skipping
work silently. The case behind step-aside (54823f54's repack) was a receiver throwing on an
expected failure, so the fix belongs in the receiver, not the queue.

**What this changes in events.md:** delivery to the Tenant is an expected failure on the sender's
side. A 5xx is recorded and retried by a scheduled successor. A 4xx (poison) is recorded in the
sender's `rejected` state, and the message is acked. The `rejected` table survives as domain state.

**One addition I'd keep:** when a head message's attempts pass a threshold, log it loudly with the
entity and message type. A halted drain is otherwise silent.

### What I check in each Domain review (2026-12-14)

When I review a Domain, I check it against the skill files themselves, and every departure needs a
written reason:
- **Access shapes:** `DomainAccess` and `ContextAccess`.
- **Clients:** addressed from the Ref, with `fromHttpErrorResponse` on every non-2xx.
- **Construction:** the gate is typed (`init → Context | undefined`).
- **Message payloads:** each one keeps its shape.
- **Messages:** each type declares whether it may be dropped or must not be lost; a must-not-be-lost handler never throws.
- **SQL follows backend-sql:**
  - concatenated strings with `?` placeholders;
  - explicit column lists;
  - `RETURNING` on every mutation;
  - named parameter types;
  - dynamic WHERE, ORDER and column lists built by concatenation from constants;
  - each template literal carries its clarity reason beside it.

**Superseded twice; the rule now (the owner's, via lead, 2026-12-14; program notes/review-domain-module-2026-12-14.md).**
The dead row and requeue are withdrawn, along with my threshold log. Handlers are designed not to
fail repeatedly, and a throw is consent to be dropped. Every message type declares its kind and why:
- **May be dropped.** The next cause redoes its work: a pointer behind a cursor, or a superseded
  report. It may throw. It gets six attempts from 2 s while holding the head, then it is dropped and
  logged loudly.
- **Must not be lost.** Its handler never lets a throw out. It records each failure in its own rows
  and arranges its own continuation: a scheduled successor, or advancing past an item recorded as
  refused. A throw from it is a bug, still bounded and dropped.

**Deterministic failures** (a bad payload, a broken invariant, one bad item) are checked for or
recorded as refused, never thrown and retried. Steps are bounded and idempotent, and one item
doesn't fail its batch.

**There is no dead-letter table and no requeue.**

**What I check in reviews:** each message type's kind and reason, and tests showing that a
must-not-be-lost type's failures never reach the queue as throws. Under this rule, events.md's
delivery is must-not-be-lost: a 5xx is recorded and retried by a scheduled successor, and a 4xx is
recorded as refused and advanced past.

**The Account contract (2e1961c7): approved for step 1,** with platform-lead's three fixes:
- receivers store the principal's id as data, never claims to run under;
- verify signs with the slot `INTERNAL_SECRET_SIGNS` selects;
- "the D1 claim", not "the Registry claim".

The first is one I should have caught: it contradicts plat-d1's point 1. My own four notes:
- **big-org `/view` fan-in:** keep it a pure read, with a metric and a recorded trigger;
- **key slots:** both are accepted at the edges;
- **`aud`:** an insufficient `aud` fails loudly, with a test;
- **dogfood tokens:** reissue them in the cutover runbook.

### The queue's contents are never read; sagas are one message (the owner's rules, via lead, 2026-12-14)

Source: program notes/review-domain-module-2026-12-14.md, the last section. These reverse parts of
this file, which stay above as history:
- **Item 4 above, "bounded by construction":** keyed messages, at most one pending per key. That is
  coalescing, which reads the queue. It is withdrawn.
- **The table rows saying "one engine step per message"** (search indexing; repack, reclaim and
  orphan sweep). Withdrawn.
- **The departure "long engine work as stepped messages."** Withdrawn.

The rules now:
1. **The queue is append, claim and ack. Nothing reads it for its contents, tests included.**
   - Where work must not pile up, the aspect's own row holds a "wake due at" or a dirty mark beside
     its cursor.
   - A cause sets that mark, and enqueues only when it goes from unset to set, in the same
     transaction.
   - The handler clears or advances the mark as it works.

   Debouncing (search's 10 s) is a "wake due at" on the aspect's row, not a scheduled message found
   by looking in the queue.
2. **A saga is one message, pointing at a job row in the owning aspect** that records the parts done.
   - The handler runs the parts. When one fails for good, it reverts the parts already done.
   - A part that is forward-only by nature (revocation) says so, and the handler drives the whole to
     completion.
   - Its parts are never queued as messages of their own.
3. **A long saga is coordinated where it holds up nothing unrelated.**
   - Its slow parts run where they belong: the engine's Container runs a repack and reports back.
   - The object's queue sees only short, deciding steps.
   - Each saga says where it is coordinated, and why that blocks nothing else.

**events.md under these rules:** delivery's backlog already lives in the event rows behind an ack
cursor, which is the "rows beside a cursor" shape. Delivery needs only a "wake due at" on the stream
row, with the same unset-to-set enqueue. Its retry with backoff is the handler setting that wake
later, not a keyed queue message.

**What I check in reviews:**
- no code or test reads the queue;
- each anti-pile-up mark is set and enqueued in one transaction;
- each saga names its job row, its rollback (or why a part is forward-only) and where it is
  coordinated.

### Review: Account §5 redrawn (a33d03f4, 2026-12-14)

The redraw follows the rules: seven sagas over job rows, wake marks for the single-part messages,
and nothing reads the queue. It is approved, with three findings.

1. **Module-wide: a may-drop message plus a wake mark can stall forever.** If the message is dropped
   at its bound while its mark is still set, later causes never re-enqueue it. The rule: a may-drop
   handler clears or advances its mark in its first transaction, before any await that can fail.
   The test: drop the message at the bound, then show one more cause enqueues exactly one message
   and the work completes.
2. **Part 1 of a saga, its job row and its enqueue commit in one transaction,** with a test that
   kills the request between them.
3. **`agents/create`:** the job row records who holds the job, with an expiry. The 60 s message
   reschedules itself while the request holds it.

**Corrected: hold or yield (the owner, via lead, 2026-12-14).** Rule 3 above ("the queue sees only
short steps") was too absolute. The queue is sequentially consistent with its other messages even
across awaits, though not with requests. So a saga may hold the queue, and every other message then
sees it either not started or done, at the cost of the object being unresponsive behind it. Or a
saga may yield between pages, which keeps the object responsive, but the messages that run in
between see it half-applied. There is no default. Each saga states which it does and why:
- **If it holds:** its expected duration, what waits behind it, and why that is acceptable.
- **If it yields:** which message types can run between its steps, and why each is correct against
  the partial state, or checks the job row and holds off.

Every type enqueued per event rather than behind a mark (a saga per request, billing/stripe) states
what bounds how many can wait, including while a long saga holds the queue.

Requests interleave with a holding saga's awaits, so request handlers must still re-validate
against the job row.

**What I check in reviews:** a hold-or-yield statement for each saga, with its reason, and a bound
on waiting messages for each per-event type.

**Account's sagas (e681a733): approved by lead and me.**
- **Hold or yield:** retire, revoke, rechain, remove-member and notice yield a page per run;
  reparent and agents/create hold.
- **The revocation window stays,** as decided on 2026-12-12 (agents-tree.md, "V2-2 revocation").
  - The revoke request revokes its first page of children synchronously, so a small subtree is
    exact on the next request.
  - The rest goes to `tree/revoke`, bounded at about depth (≤ 8) × one drain hop, and shown on the
    profile while the cascade runs.
  - Tests: three levels (the grandchild is refused on the next request), and a 20×2 tree where every
    agent is refused within a recorded bound.
- Lead's conditions replace the 60 s target I proposed. They make the window exact for small trees
  and state the bound per hop.

### Workflows as a saga's home (architect, 2026-12-14)

The owner offered a third home for sagas (via lead): a Cloudflare Workflow, for a saga that can be
orchestrated from outside its object, accepts brief inconsistency, and has a complex rollback.

**The limits that bear on it.** From Cloudflare's docs, modified 2026-12-04 to 12-11:
- subrequests are counted per instance across all its steps: 10,000 by default on Paid;
- 10,000 steps per instance;
- creation is 300/s per account and 100/s per workflow, with 429 beyond;
- 50,000 running instances per account;
- 1 MiB per step result;
- creating an existing id throws a plain Error whose message contains `instance.already_exists`;
- the docs don't say whether a DO call counts as a subrequest, so githost counts it.

**Judgment:**
1. **Retire, revoke beyond its first page, and remove-member go to Workflows.**
   - Each instance covers one subject. A level wider than a stated cap chains to a successor instance,
     so its subrequests never grow with a tree's width.
   - The object starts the instance from a wake mark. `already_exists` means it is already started;
     a 429 is retried by a scheduled successor. Neither throws.
2. **Repack stays in the Repo, coordinated with the Container.** Its slow part already runs outside
   the queue, and its rollback is simple. As a Workflow, every tenant's repacks would pass through
   the account-wide creation rate and instance pool, the shape the singleton sweep removed.
3. **Agent create and reparent stay in the object.**

**Decided: no Workflows for now (platform-lead, 2026-12-14).** plat-retire was right and I was wrong
on the Account three:
- **The criterion fails.** Retire, revoke and remove-member are forward-only, so the Workflow's
  criterion of a complex rollback doesn't hold.
- **The queue meets revoke's target better.** Foreground pages at drain speed beat an asynchronous,
  rate-limited instance start.
- **A revoke storm would hit the same shared creation cap** I cited against repack.

Repack stays in the Repo, as I argued. The point to revisit is a saga that gains a complex,
refusable rollback: likeliest, retire's repository hand-back. It would then state its Workflow terms
with the per-instance bound, chaining and creation-429 handling.

**Settled from cloudflare-docs (2026-12-14):**
- **Durable Object calls count as subrequests.** Durable Objects' "Automatic Retries" page says the
  runtime's retries "do not count toward the subrequest limit … Only the first attempt does." The
  first attempt does count, so githost's counting of DO calls is right.
- **The Paid limit has been 10,000 subrequests per invocation since 2026-02-11,** configurable up to
  10M. githost's BUDGET=16 is the program's own bound by construction, as the charter asks, and
  doesn't change.
- **Service bindings allow at most 32 Worker invocations per request.** The web's page read is one
  call, so it is well within that.

## One Worker per Domain: architect's read (2026-12-14)

> **WITHDRAWN (2026-12-14).** The owner rejected one Worker per Domain outright. Lead misread their
> question about one Worker serving auth, MCP and the API as asking for it. Build nothing toward this.
> The `cf` move and the Domain rebuild continue in the current Worker layout. Lead is asking the owner
> what split they meant. Kept below only as a record, along with the shared-library settlement that
> depended on it. The documented facts still hold: service-binding hops count as subrequests, and
> cross-script DO bindings and one `cloudflare.config.ts` per Worker are how Workers reach each other.

Lead's proposal: split the gateway into one Worker package per Domain as each Domain is rebuilt,
with a thin entry Worker in front. Platform designs the boundaries; this is my read, against the
skills and today's Cloudflare docs.

**The skill already says how one Worker reaches another's Domain, and it isn't a Service hop.**
- **The package shape:** a Domain package exports its DO classes and its `WorkerEntrypoint` from
  `worker.ts`. Its `index.ts` exports types and typed clients for other Workers (backend-domain,
  "Worker entrypoint files").
- **The call:** a typed client takes `DomainAccess { <Name>Domain, token }` and addresses the DO
  through the namespace binding (backend-client).
- **So:** another Worker binds that Domain's DO namespace *across scripts*, `script_name` in
  wrangler or `bindings.durableObject({ worker, exportName })` in `cloudflare.config.ts`, and calls
  the DO directly. That is one DO subrequest, exactly what the call costs today inside one Worker.
- **Service bindings (`AuthService`)** are for service-scope routes: OAuth callbacks, lookups in
  global D1, anything that addresses no Domain instance (backend-service).

**Subrequests (lead's first question).**
- **Docs:** "each request to a Worker via a Service binding counts toward your subrequest limit",
  and "a single request has a maximum of 32 Worker invocations, and each call to a Service binding
  counts". So yes, every service-binding hop counts, under the charter's count and the platform's.
- **Cross-script DO calls count as DO calls,** as they do today.
- **On the git path:** with the skill's shape the path is unchanged: the entry Worker calls the
  Repo DO directly, then the Engine DO and R2 as now. No service hop is added. A design that routes
  git through `RepoService` would add one per request for nothing, so the rule is that **Domain
  work goes to the DO via its namespace, never through the Domain's Service.**
- **Invocation depth:** the 32-invocation cap applies to chains of service bindings. A chain longer
  than entry → service → DO is a smell to flag in review.

**Configuration (lead's second question).**
- **One file per Worker:** `cloudflare.config.ts` has one `worker` per file (`defineConfig({ worker,
  containers })`). Several Workers mean one config per package.
- **Typed cross-Worker bindings:** a package exports its definition with `defineWorker(...)`.
  Another package's config imports it, and `bindings.durableObject({ worker: repoWorker,
  exportName: "RepoDomain" })` and `bindings.worker(...)` are then checked against its exports at
  compile time. That is the binding-parity test's job, done by the type checker.
- **Status:** `cf` is in beta. Wrangler's `script_name` and `services` express the same thing if
  the move lands later.
- **Locally:** one Miniflare instance runs several Workers, with cross-script DO bindings
  (`durableObjects: { X: { className, scriptName } }`), so it fits the serve decision (raw
  Miniflare, one instance).

**What it buys, and what it costs.**
- **Buys** (agreeing with lead):
  - independent deploys, so a Domain's deploy can't break git;
  - a bundle, startup and `limits` (`subrequests`, `cpu_ms`) per concern;
  - a smaller blast radius;
  - `code_update_strategy` per Domain, since it follows the Worker that defines the class.
- **Costs:**
  - **The deploy-order rule becomes load-bearing.** A receiver ships one deploy before any producer,
    and its typed client in `index.ts` is the contract. Producers pin it, and a skew answers 400
    contract.
  - **A Workers Queue has exactly one consumer Worker,** so each queue belongs to one Domain
    package, which fits "each object's own queue".
  - **Shared code is bundled into each package:** util, `HttpError`, the seal verifier. The sealed
    claims key reaches every package as a secret, derived by label as now.
- **No transfers.** Rebuilt Domains are new classes in new packages: there are no deployed users,
  so nothing needs a namespace transfer. The old classes stay in the gateway until each is cut over
  and deleted.

**Carrier.** This doesn't reopen HTTP-through-typed-clients. Lead's "service bindings and RPC"
should read: DO calls over typed HTTP clients through cross-script namespace bindings; Service
bindings for service-scope routes; and RPC only for the two recorded exceptions (the push-hook
sandbox, and web's `render`). The entry Worker stays thin: it routes and admits, and verifies
nothing a Domain's edge must verify itself.

**Order.**
- **The `cf` move doesn't wait.** It is toolchain, and the split uses its per-package config.
- **The first package is the first rebuilt Domain to land,** probably Account (plat-retire's), as
  `packages/account` with its own config. The gateway binds `AccountDomain` across scripts.
- **The gateway shrinks to the entry** as each Domain cuts over.

**The shared library (architect, settling platform-lead's lean).** One workspace package, not a
Worker, imported by every Domain package. This is backend-client's `@mypackage/util`.

It holds the generic machinery:
- queue, util (`HttpError`, routing, domain-fetch) and migrate. Each Domain still owns its queue
  table and its migrations; the library only runs them;
- the claims verifier and types;
- reach's pure rule.

It does not hold:
- **Env.** Each package has its own named `Env`, and library functions take narrow parameter types.
- **Any minting.** The Account seal and its key derivation stay in Account. Service-claim minting
  stays in each sender's own code, and the lint allows a package to mint only claims for its own
  domain.

Because packages deploy independently:
- the library's wire formats (the claims encoding, the `HttpError` body, message envelopes) change
  receivers-first, and the claims carry a version;
- reach's rule may skew between packages for one deploy. That is safe because the Domain holding
  the resource is the authoritative check, and the entry's `can()` is admission only.

`counted` and `CEILINGS` leave production with #2. Each package's budgets live in its tests and set
its `limits.subrequests`.

## Worker layout: on hold (2026-12-14)

Lead put the Worker layout on hold. The design will start from the owner's write-up of how the reference platform
structures its Workers. I stopped the inventory before it produced anything, and drafted no design.

**Facts read in Cloudflare's docs today, for whoever designs it.** These are not a proposal.
- **A Durable Object runs with its defining Worker's env and limits.** Whichever Worker defines a
  class holds every binding and secret that class uses. `limits.cpu_ms`, up to 5 minutes, applies
  per invocation to all DOs of that Worker's classes. The CPU a push needs is spent in the Repo DO
  and the engine Container, not in the Worker that receives the request.
- **HMAC verification needs the signing key,** so any verifier can also mint. If only one Worker
  should be able to mint, the seal has to be asymmetric. Workers' Web Crypto supports Ed25519 sign
  and verify, and ML-DSA behind `webcrypto_modern_algorithms`.
- **Zone routes can send a path prefix straight to a Worker** (`host/prefix/*`), but not an infix
  pattern (`*.git/*` is invalid). The most specific route wins, though `/*` has a documented
  specificity bug. A path prefix in the repository URL, which is ours to choose, would let git skip
  any entry hop.
- **Each call through a service binding is a subrequest,** with a cap of 32 Worker invocations per
  request. A call to another Worker's DO class (`script_name`) is one DO call.

**The owner's shape (`notes/worker-layout-2026-12-14.md` on program main):**
- services own their Domains;
- RepoService is the core that the API, MCP, web and git talk to;
- auth is air-gapped;
- the surfaces are thin peers over Service bindings.

The detailed design waits for the the reference platform write-up. One fact to carry into it: a Service binding is
no network hop, but each call still counts as a subrequest, and a request may chain at most 32 Worker
invocations. Each surface → service → Domain request is a fixed, small number of these, so the
charter's bound holds. Fan-out across services within one request is what the design has to avoid.

## Reading the reference platform's Worker split for githost (architect, 2026-12-14)

Read whole: `notes/references/reference-workers.md` on `owner-side/convergence`, and the owner's
`notes/worker-layout-2026-12-14.md`. Platform-lead designs the split in `carrier.md`; these are my
inputs to it. The reference platform's real gain is that secrets stay in the Worker that defines the classes using
them. Its real weakness is that its authority boundary is all five Workers together. githost should
keep the first and fix the second.

**1. Who may mint.** Two kinds of token, two signers.
- **User claims:** auth alone holds the Ed25519 private key, and auth's Account DO mints the seal.
  Every other Worker and DO holds only the public key, as a var rather than a secret, and verifies.
- **Service claims, S(domain, purpose, for):** each service signs its own with its own key, and
  verifiers know which public key belongs to which service. A compromised MCP can then claim only to
  be MCP. The reference platform's shared `SERVER_KEY` makes every Worker able to mint as anyone, and so does a
  shared HMAC.
- **Packaging:** a package's `index.ts` never exports a minting function. The reference platform exports
  `createToken`.

**2. Fronts through AuthService, or Domains checking claims? Domains check, every time.**
- **Every Domain edge verifies the sealed claims itself,** and answers only for the subject in the
  seal, never for one a caller names in a query or body. That is the authority decision already
  taken. The reference platform's `actorAccountPost` and `getPermission` are exactly what it rules out.
- **That makes calls from fronts to Domain DOs safe** over cross-script bindings, with no detour
  through AuthService. An extra hop per call would buy nothing a verified seal doesn't.
- **AuthService is for service-scope auth work:** exchanging a raw credential for a seal (once per
  request), sign-in, OAuth.
- **Service routes with no Domain still check a seal.** the reference platform's "only bound Workers can reach it"
  is what made one compromised Worker everyone.

**3. Revocation.** the reference platform's API never re-checks a grant, so a revoked key keeps working. githost's
seal lasts at most 60 s, with lead's conditions on the revocation window. That covers it, as long as
no surface caches a verdict beyond the seal's life. Workaround #7, the bot chain cached for 60 s per
isolate, is exactly that kind of cache.

**4. Plaintext crosses into fronts.** the reference platform's MCP receives decrypted credentials for every call.
In githost, CI secrets decrypted with `CI_SECRETS_KEYS` should go from the Domain that holds the key
straight to the runner's container, never through a surface Worker.

**5. Writes across Workers.** the reference platform's sign-up, org creation and bridge creation have no
compensation. In githost every write that spans services is a saga under the queue rules already
decided: a job row and a message that must not be lost, with rollback or a forward-only declaration.
No front stitches two services together the way the reference platform's web does.

**6. Handles.** the reference platform stores a handle in six places, and renames don't propagate.
- **Store ids and resolve handles once, at the edge,** against the single D1-direct authority.
- **Any denormalized handle is a display cache,** refreshed by an event. Nothing routes by it.
- **Derive reserved handles from the route table,** with a test. The reference platform's hand list misses two
  routes.

**7. Hops per page.** the reference platform's profile page makes six to eight sequential cross-Worker calls.
githost should give each page and API route a fixed budget of cross-service calls, asserted in its
budget test. RepoService should offer the reads a surface needs in one call, not a call per piece.

**8. Packages and configuration.**
- **Packages:** acyclic, following the call graph. auth depends on nothing but util.
- **Configuration:** one `cloudflare.config.ts` per Worker, importing the others' `defineWorker`
  for typed cross-Worker bindings, plus the binding-parity test. Dev never reuses production
  resource ids.
- **Contracts shared as strings are checked by a test.** the reference platform's auth hard-codes hub's operation
  names.

**9. Tests across Workers.** the reference platform has none. githost runs every Worker in the one-Miniflare serve,
and the pool runs cross-Worker contract tests with auxiliary Workers.

**Part 2 (kinds of account)** goes to plat-git and plat-retire, routed by lead. My one note: if
membership roles turn into permission rows, the role itself has to be consulted at check time, or a
change to a role's operations never reaches existing members. That is the reference platform's last weakness.

## Storage: R2, KV, or R2 with KV in front (architect, 2026-12-14, for the design's storage section)

The owner raised this as something to weigh. KV facts, from Cloudflare's docs today:
- **Consistency:** eventual. A change is visible elsewhere only after the reader's cached copy
  expires, 60 s by default (`cacheTtl`, minimum 30 s, lowered from 60 s in January 2026).
  **Negative lookups are cached too,** so a key read before it was written can read as missing for
  that long.
- **Limits:** a value is at most 25 MiB, with metadata at most 1,024 bytes. Writes are limited to
  one per second per key. There are no ranged reads, and a bulk `get` takes up to 100 keys, text or
  JSON only.
- **Use:** the docs recommend KV for read-heavy, cacheable, write-rarely data, and recommend
  Durable Objects where consistency matters.
- **Today:** githost binds no KV namespace. Its hot reads are the Repo DO's SQL and R2's `packs`
  bucket.

| What is read | Where it belongs | Why |
|---|---|---|
| Refs, the pack list a fetch starts from, push state | **The Repo DO's SQL** (already) | A ref update depends on it, so staleness is wrong by definition. Never R2 or KV. |
| Permissions, visibility, membership, seals | **DO or D1** (already) | The removed-collaborator and private-cache bugs show what a stale verdict costs. Never KV. |
| Packs and their indexes (`packs/<repo>/<id>.pack`, and the engine's index files) | **R2**, cached on the engine's disk. Nothing of a pack goes in KV (lead). | Immutable, but often over 25 MiB, and read with ranges (`packstore.ts` `readPack`). KV can do neither. The engine's warm disk is the cache. |
| Rendered or derived content (rendered Markdown, highlighted blobs, diff and blame pages for a commit) | **KV, keyed by content hash plus renderer version,** or the Cache API per location | The key names its input, so a stale entry is impossible and a miss just recomputes. Small, read-heavy, write-once: KV's design point. Visibility is checked before the cache read, never stored in it. |
| Images and similar assets: avatars, the image proxy's fetched images, critter art | **KV**, in web's `assets` namespace (the owner) | Small, read-heavy, written rarely, served whole: KV's design point. Key them by content hash (an avatar's URL names its hash), so a new image is a new key and the 60 s cacheTtl never shows a stale one. A proxied image is keyed by its source URL's hash plus a fetch date, and expires with `expirationTtl`. Only public images go here. Anything visibility-gated is checked before the read, as for rendered output. |
| Search segments | **R2** | Read by the engine, like packs. |
| Archives (`tmp/archive-*`), temporary fetch packs | **R2** (already) | Large and streamed, with lifecycle expiry. |
| CI live logs | **R2** | Readers expect the latest part, so they need R2's consistency. |
| CI logs once done, artifacts, release assets, transcripts | **R2** | Large, and Range requests from clients. |

**The rule for the design:**
- anything a ref update, a permission or a visibility decision reads stays in the DO or D1;
- KV for images and similar assets (avatars, the image proxy's cache, critter art), and for small
  rendered output keyed by content hash plus renderer version: a miss recomputes or refetches, and a
  miss never means absence (the owner; lead: nothing of a pack goes in KV);
- everything large or ranged stays in R2.

**One measurement before any KV front ships:** count R2 reads per clone, per page and per fetch on
hot repositories, and the latency they add (a count, not a local timing). The design should not add
a second store for a read that isn't hot.
