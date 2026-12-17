# The shared Domain module, read against the owner's backend skills

*lead, 2026-12-14. githost proposal/plat-actors/1 at 35707c30 (`apps/gateway/src/domain/edge.ts`,
`queue.ts`, `queue-sql.ts`, `queue-ops.ts`), read against backend, -domain, -actor, -routing, -client,
-types, -sql, -ops and -review in full. platform-lead's review of edge.ts (seven items: HttpError's
`type`, one error representation, routingOf inside the try, 503 for a failed stub, `?:`, the method
cast, tail throwing) stands, and isn't repeated here.*

## Departures with a written reason that beats the skill's

These hold, and I'd keep them:
- **The drain stops at the invocation's subrequest budget**, by each type's declared cost
  (do-convention.md §2). The charter fixes a per-invocation count; the skill's unbounded loop can't
  meet it.
- **A message is a pointer and coalesces per (type, key)** (do-actor-plan.md, "When a type's pending
  cap is reached"). The work is in the aspect's rows, so nothing is lost, and the queue can't bloat.
- **Sealed claims instead of a raw token verified in every Domain** (carrier.md). Verifying at the
  Account on every DO call would cost a subrequest per call.

## Departures without one

1. **The lifecycle gate no longer carries a type.** In the skill, the top-level dispatch calls
   `init<Domain>Domain`, gets `Context | undefined`, answers 404 on undefined, and past that point
   every function takes `Context`: the compiler guarantees nothing runs on an unconstructed object.
   In edge.ts the guard is an optional callback returning a Response, and `route` receives only the
   caller's Access. A Domain that forgets `guard` compiles. This is the failure the skill exists to
   prevent, and the one githost was just found to have (objects constructed by guessed names).
   Suggestion: `serve` takes an `init` returning the Domain's Context or undefined, and `route`
   takes `(context, access, routing)`. Construction (POST `/`, 409 when it exists, DELETE with
   external resources first) is each Domain's, as in the skill.
   - Tenant constructs on its first write, with the reason written (tenant-domain.md). The open
     question: does every write route check that the account it names exists and that the caller
     may write to it? Without that check, a holder of valid claims can construct Tenants for ids
     nobody created.
     *Answered (plat-git, tenant-domain.md "Write routes"):* every write route checks that the path's
     tenant number is this object's id (`idFromName("t"+n).equals(ctx.id)`, a 404 writing nothing),
     and its claims can only come from a sender resolved through D1 or from the principal's own home.
     A guessed name constructs nothing, so lazy construction meets the skill's reason.

*Outcome (platform-lead, 2026-12-14):* plat-actors changes the code on all four: init returns
Context or undefined and route takes Context; the client takes namespace plus Ref; payloads are
typed; ordered types are FIFO per key, with a failure blocking only that key's later ordered
messages. These land with platform-lead's seven before the builders lean on the module.
2. **The typed client takes a stub, not an access shape and a Ref.** The skill's client takes
   `DomainAccess` and addresses the object from the Ref's own fields, so "the compiler prevents
   addressing one Domain while writing parameters for another". plat-d1 just found that failure in
   piece 1: a key whose id and login disagree reaches one account carrying another's login. Keep
   `call` as the private helper, and make each aspect's `*-client.ts` functions take
   `(access, ref, params)` and do the addressing themselves.
3. **Message dispatch is a table with `never` casts, not a union.** `MessageTypes<C>` is keyed by
   the full type string, and `messageType()` erases each message's shape to `never`. A payload of
   the wrong shape compiles, and so does a composing Domain that leaves out an aspect's types.
   The skill's union and prefix switch make both compile errors. The table can stay if the
   Domain's message union is checked against it (the keys `satisfies` the union's `type`s).
4. **A failed message is set aside and the rest run.** do-convention.md gives the reason
   (isolation, per-key backoff), and it's sound for independent keys. Where two types on one key
   depend on each other's order, it breaks that order. Say per type whether a later message may run
   while an earlier one backs off.

## Convention-level

- SQL in template literals (queue-sql.ts). It has no interpolation today, but the skill's reason is
  that `${` inside SQL must be greppable: concatenation with `?`.
- `ack`, `release` and `releaseStale` mutate without RETURNING.
- Inline object types in signatures (`enqueue`'s `o`, `call`'s `o`): name them.
- Exports aren't aspect-prefixed and then renamed (`enqueueQueue as enqueue`). Stack traces lose
  the layer.
- `methods(r, { GET: () => … })` puts anonymous frames where the skill's named endpoint handlers
  (`getAccountSession`) make a stack trace read as a sitemap. It's fine if handlers are always
  named functions passed in, so say so in the helper.
- A thrown HttpError with status 500 isn't logged; the skill logs it.

## What it gets right

The body is drained, and the tail arms the alarm in an outer `finally`, refused requests included.
Enqueue is synchronous inside the causing transaction. Migrations are `.sql` files composed through
`applyAspectMigrations`. The claim order is the skill's (priority, scheduled, id). An unknown type is
kept, not silently acked. Stale claims are released at the start of a drain. Every await is accounted
for in a header.

## Decision: a failing message keeps its place (lead, 2026-12-14)

This supersedes item 4's outcome above (ordered types FIFO per key). The owner's backend-actor rule
stands: a receiver that throws stops the drain, the message stays at the head with its attempts
counted, the tail re-arms with backoff, and nothing behind it runs until it succeeds.

**Why.** The queue serializes work on one object's shared state. Every message runs against the
state that every earlier message left, and that is what lets an author write a receiver without
reasoning about all the others. Whether B may run while A fails depends on what A was meant to
change and what B reads. That's a question about state shared across aspects, and a key doesn't
capture it: an Account cascade and a later retire are different keys over the same rows, and tree
mirroring and search indexing are keyed by repository and branch over the same tip. Classifying
each type as ordered or not, and keying it to capture dependence, asks every author to get that
global reasoning right. A wrong answer compiles, passes tests, and corrupts state only when
something fails in production.

**Where the isolation went.** The step-aside rule came from 54823f54. The old Repo alarm's repack
threw on any engine error, so an unhealthy engine stopped collection, storage reports, CI charges
and retention. The cause was treating an expected failure as a throw. So:
- **An expected failure is domain state, not a throw.** A receiver whose call can fail (the
  engine, a delivery to another object, an outside API) catches that failure, records it on its own
  row, enqueues a scheduled successor with its type's backoff, and acks. That decision is written
  in that aspect's ops, with its reason, where the knowledge is. An unhealthy engine then delays
  only the engine's own work.
- **An unexpected failure throws and stops the queue:** a bug or a broken invariant. It's loud,
  stays visible, and never lets later work run on state it doesn't expect. A subrequest budget
  overrun is still rethrown as a design error.
- No ordered-or-not classification per type, and no per-key FIFO.

Test: a receiver that throws holds every later message, whatever its type or key, until it
succeeds. A receiver whose engine call fails records the failure, its successor runs later, and the
messages behind it run now.

## SQL: consistency with backend-sql (the owner, 2026-12-14)

The rebuild writes SQL as concatenated strings with `?` placeholders, with explicit columns,
RETURNING on every mutation, and named parameter types. Template literals aren't forbidden, but
each one needs a clarity reason written beside it, and it's listed as a departure. The owner's
reason: a template literal makes it too tempting to substitute a value instead of binding it, and
it makes the SQL less explicit, so consistency matters.

Measured on githost main (81372d5) under apps/gateway/src: 335 SQL calls in template literals and
1,470 concatenated, with 324 substitutions. The ones read (tenant.ts's role alias, repo.ts's
abbreviated-oid length, search/involve.ts's placeholder-built `who`, account.ts's column probe)
bind every value. But proving that took reading each one, and under concatenation a search for
`${` would find every risk. The rebuild replaces this code rather than converting it.

## Correction: a failing message gets a bounded number of attempts (lead, 2026-12-14)

The decision above said "nothing behind it runs until it succeeds". That retries forever, and the
owner's pattern doesn't: the queue tracks attempts. What happens at the bound is the design.

**Where the bound lives.** On the row, not in Cloudflare's alarm retries. Cloudflare retries a
throwing `alarm()` up to 6 times, backing off from 2 s, but that applies only to the latest
`setAlarm`. The drain's `finally` re-arms, and every request's tail re-arms, so Cloudflare's count
never bounds anything here. `claim` counts an attempt as it claims. A claim left stale by an
invocation that died mid-message counts too, so a message that crashes the isolate every time
(CPU, memory) is bounded like one that throws.

**During the attempts:** the message holds the head. Its next attempt waits for its backoff, and
nothing behind it runs, so order holds while there's a chance the failure was transient. Only
unexpected failures throw, since expected ones are domain state (above), so a long window buys
nothing: a bug doesn't fix itself in an hour. The policy is one for every type: 6 attempts from
2 s, doubling, about two minutes, matching Cloudflare's own alarm policy. A type that needs
another says why.

**At the bound, the message is dropped and logged loudly** (object, type, key, error, attempts), and
the drain goes on.

## The rule that makes the bound safe (the owner, 2026-12-14)

*Message handlers are architected not to repeatedly fail. Only a handler that can accept being
dropped may let a throw propagate and trigger an automatic retry.* A throw is consent to be
dropped. So every message type is one of two kinds, and its declaration says which and why:

- **May be dropped.** Losing it costs nothing that the next cause won't redo. For example, a
  pointer whose work is rows behind a cursor that the next message of its type catches up on, or a
  best-effort report that the next one supersedes. Its handler may throw: the bounded attempts
  cover a transient fault, then it's dropped.
- **Must not be lost.** Its handler never lets a throw out. It catches every failure, records it in
  its own rows, and arranges its own continuation: it enqueues a scheduled successor with backoff,
  or advances past an item it records as refused. What it does when the work can't succeed is
  decided in that aspect's ops, with its reason. If one does throw, that's a bug. The queue still
  bounds it and drops it, loudly, because the queue can't do better than the handler.

Not failing repeatedly is a design property of the handler, not something retries supply:
- Retrying helps only a transient fault. A deterministic failure (a malformed payload, a broken
  invariant, one bad item in a batch) fails the same way every time. The handler checks for it
  before acting, or records the item as refused and moves past it, rather than throwing.
- Each step is bounded and idempotent, so an attempt that died partway can be run again to the
  same end.
- One item's failure doesn't fail the batch: the handler records it and goes on.
- Later handlers don't assume earlier ones ran. Each re-reads the state it depends on
  (do-convention.md §3).

There's no dead-letter table or requeue: what may be dropped is dropped, and what mustn't be never
reaches the bound.

Tests:
- A throwing handler holds everything behind it through its attempts, then is dropped and logged,
  and the rest run. One that dies without throwing (a stale claim) is bounded the same way.
- For each must-not-be-lost type, the failures it can meet (the engine down, a refusal, a bad item)
  are recorded and continued without a throw reaching the queue.

## Sagas are one message, and the queue is never read for its contents (the owner, 2026-12-14)

*The owner: a saga is never enqueued as separate events, since that makes rollback difficult or
impossible; it's a single message, so that the failure of one part can revert the whole saga.
Queues are never scraped to see what messages they contain. A very long-running multi-part
transaction is coordinated thoughtfully in the appropriate place, so that it doesn't needlessly
block unrelated work.*

This reverses two things accepted above.

**1. Coalescing by (type, key) in the queue goes.** It's the queue read for its contents: the
partial unique index, `release` looking for a twin, `pending()`, and the Inbox's reliance on the
queue's `MIN(scheduled)`. The queue is append, claim and ack, and nothing reads it otherwise, tests
included. Where work must not pile up, the aspect says so in its own state. Its row holds a "wake
due at" (or a dirty mark) beside its cursor. A cause sets it and enqueues only when it goes from
unset to set, in the same transaction. The handler clears or advances it in the transaction that
does the work, and a cause arriving while it runs sets it again. Tests check the aspect's state,
never the queue's rows.

**2. A saga is one message, and its handler owns the whole.** A multi-part operation (retire,
revoke, removing an org member, a repack, a merge) is one message type. It points at a job row in
the owning aspect, which records which parts are done. The handler runs the parts, and when one
fails for good, it reverts those done (or, where a part is forward-only by nature, such as a
revocation, says so and drives the whole to completion). Its parts are never queued as independent
messages that are retried or dropped on their own. Account's `tree/registry`, `tree/reparent` and
`agents/mark` as separate messages for a retire are exactly what this rules out.

**3. A long saga is coordinated where it doesn't hold up unrelated work.** The object's queue is
one line, and a message awaiting slow work holds the head. So a saga's long parts happen where they
belong, and the queue sees only short steps that decide. For example, the engine's Container runs a
repack and reports completion, and the Repo's message swaps packs in one short transaction. A cross-
object cascade is each object doing its own part, with the job row at its origin holding the whole.
Each saga's design says where its coordination lives and why that blocks nothing else.

What changes: plat-actors' queue loses coalescing, `pending()` and the release merge. Each Domain's
message table (do-actor-plan.md, account-domain.md §5, inbox-domain.md, tenant-domain.md) is
redrawn: each multi-part operation becomes one saga message over a job row, with its rollback and
where it's coordinated, and each "at most one per key" becomes aspect state.

## Three corrections from Account's redrawn table (lead and architect, 2026-12-14)

1. **A wake mark is cleared at the start of the run.** The section above said the handler clears it
   "in the transaction that does the work". That's wrong: when a may-be-dropped run throws and is
   dropped, the mark stays set, every later cause sees it set and enqueues nothing, and the work
   never runs again. A may-be-dropped handler clears (or advances) its mark in its first
   transaction, before any await that can fail. A cause during the run sets it again and enqueues a
   fresh message. Test: drop the message at the bound, then show one more cause enqueues exactly
   one message and the work completes.
2. **A saga's first part, its job row and its message commit together.** Where a request does part
   1 itself (a retire's or revoke's own revocation, a member's removal), the part, the job row's
   insert and the enqueue are one transaction. Otherwise a crash between them leaves the
   decision made with no saga to finish it. Test: kill the request right after part 1.
3. **A saga run from two places holds the job.** Where a request runs a saga's parts inline (the
   caller waits for the result) and a message finishes or reverts what the request didn't, the job
   row records who holds it, with an expiry. The message's handler, finding it held and unexpired,
   reschedules itself rather than running parts alongside. The job row says who acts, not the clock.
   Account's `agents/create` is the case today.

## Correction: a long saga is a design choice, not a rule against holding the queue (the owner, 2026-12-14)

*The owner: the queue is sequentially consistent with respect to its other messages, even across
await points (though not with requests). So a saga can take an extended time, but the queue is
blocked meanwhile, which can make the object unresponsive elsewhere. Messages can still be enqueued
while another runs, so buffer bloat stays possible. There is no panacea; it takes careful,
deliberate design.*

This replaces point 3 of "Sagas are one message", which said the queue "sees only short steps that
decide". That treated every long saga as wrong. The choice is real on both sides:

- **Hold the queue.** The saga runs in one message, across its awaits. Every other message sees it
  either not started or finished, so nothing else has to tolerate a half-applied saga. Requests
  still interleave at each await, and they re-read as do-convention.md §3 says. The cost is that
  everything behind it waits for its whole duration, and causes keep enqueueing meanwhile.
- **Yield between steps.** The saga runs a bounded step, then enqueues its own successor, so other
  messages run in between. The object stays responsive. The cost is that every message that can run
  in between sees the saga half-applied, and has to be correct against that.

Each saga's design states which it does and why:
- If it holds: its longest expected duration, what waits behind it for that long, and why that's
  acceptable.
- If it yields: which message types can run between its steps, and why each is correct against the
  partial state (or is held off by the job row, which it checks).

**Bloat is argued per type.** Wherever a type is enqueued per event rather than behind a wake mark
(a saga per request, `billing/stripe` per event), its design states what bounds how many can wait,
including while a long saga holds the queue. Where nothing does, the cause is refused or folded
into a mark.

**Holding the queue doesn't hold requests** (architect, 2026-12-14). A saga that holds still has
requests interleaving at every await, and they see it half-applied. So each saga also states which
request handlers can see its partial state, and why each is correct against it: the handler checks
the job row, or re-validates in its own transaction. A repack that holds still lets pushes land
during its Container wait, so the swap re-validates inside `transactionSync`, as today.

## Where a saga lives: the object's queue, or a Workflow (the owner, 2026-12-14)

*The owner: a saga belongs in the queue if the best option, or the hard requirement, is that
everything else waits behind it. If you don't want to monopolize the object, or you need complex
orchestration, a Cloudflare Workflow can be a good option: if it can be orchestrated from outside
the object and eventual consistency is acceptable, Workflows can reliably roll back complex changes
on failure, at the cost of brief inconsistency, which is often fine. It depends.*

Each saga chooses, and says why:
- **Hold the object's queue** when everything else must wait behind it (the merge queue: its order
  is its meaning).
- **Yield in the object's queue** for short paged work that has to stay in the object, with the
  partial-state account above.
- **A Workflow** when it can be orchestrated from outside, a brief inconsistency is acceptable, and
  its rollback is complex. Each step calls the object through its typed client, and the object
  re-validates in its own transaction. The Workflow's steps carry the order and the rollback
  (`step.do` results are persisted and replayed; rollback handlers run in reverse).

**Facts checked** (developers.cloudflare.com/workflows, read 2026-12-14):
- Defaults: 5 retries, exponential from 10 s, 10 minutes per attempt, all configurable per step.
  Exhausted retries error the instance, or the code catches it and compensates.
- `NonRetryableError` fails the step at once.
- A caller-supplied instance id is unique: a duplicate `create` throws `instance.already_exists`.
- Subrequests: 10,000 per instance by default, configurable. Steps: 10,000 per instance by default.
- Step result: at most 1 MiB. CPU: 30 s per step by default.
- Creations: 100 per second per workflow.
- `wrangler dev` emulates Workflows locally. githost's `@cloudflare/vitest-plugin` 1.10.4 has
  `introspectWorkflow` and `introspectWorkflowInstance` (mock step results and errors, disable
  sleeps), so they're built and tested here like everything else.
- Billed per step past an inclusion: a deploy-time cost, noted with the others.

**Starting one from an object is not part of its transaction.** The decision, the job row and a
"start pending" wake mark commit together. The instance is created with a deterministic id
(`<saga>:<subject id>:<generation>`), so `already_exists` means started. A must-not-be-lost message
behind that mark retries the start until it succeeds, then clears the mark. The Workflow reports its
end to the object, which closes the job row.

**Per Workflow, its design states:**
- its total subrequest bound per instance (it can't grow with anything unbounded; a wide fan-out is
  one instance per object, as the revoke cascade already is);
- each step's own count;
- each step's idempotency key;
- its rollback;
- the inconsistency window and why it's acceptable.

**Candidates as designed today:**
- Account's retire, its revoke cascade beyond the request's first page, and removing an org member:
  many objects, ordered rollback, and a brief inconsistency already accepted.
- The repack: the Container works for minutes, and the Repo's queue shouldn't wait on it. The Repo
  gets one short swap step, which re-validates against pushes that landed meanwhile, and rollback
  deletes the new pack if the swap is refused.
- Agent creation and reparent stay in the object: the caller waits, and they're under a second.

The owners decide each one.
