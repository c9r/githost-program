# How a githost Durable Object is built: the convention

plat-actors, 2026-12-14. platform-lead asked for this convention to apply to every DO class as it's
reworked: plat-git applies it to Tenant (replication, fed views), plat-retire to Account and Inbox
(scoped agents piece 4), and I apply it to Repo (the actor queue).

The starting point is the owner's backend skills: backend-actor, backend-aspect and backend-domain. The
shape, and the list of what goes on the queue and why, are in architect's
`projects/architecture/do-structure.md` on project/architecture ("The shape" and "What goes on the
actor queue, and why"). This file doesn't repeat them. It says, concretely, what each aspect must
contain, how a class composes aspects, how each is tested, and the account of interleaving that
review checks. Where githost departs from the skills, it says why.

## 1. What an aspect is

**An aspect is a concern that owns tables: it is the only code that writes them.** It's a directory
under `apps/gateway/src/<class>/<aspect>/` (for example `repo/packs/`, `tenant/ingest/`), using the
skill's file names where a layer exists:
- `<aspect>.ts`: its types.
- `<aspect>-sql.ts`: its migrations array and every statement that writes its tables. Reads other
  aspects need are exported functions here.
- `<aspect>-ops.ts`: whatever orchestrates beyond one storage call. Its functions take the class's
  `Context` (`sql`, `storage`, `env`, the object's identity), not the class.
- `<aspect>-actor.ts`: its `<aspect>/<action>` messages and `receive`. This file exists only if the
  aspect has ordered or scheduled work.
- Its tests, as `apps/gateway/test/<class>-<aspect>.test.ts`. Tests stay in `test/` because the
  Workers pool runs there.

Its events go through the shared `emit()`, in the writing transaction, as they do today.

**An aspect imports its types explicitly: no ambient globals** (the owner's principle, via
platform-lead, 2026-12-14). Workers types, `Env`, other aspects' types: each comes from an `import
type` the file names, never from a tsconfig `types` entry or a `declare global`. A reader of the file
then sees where every name comes from, and the aspect composes without a global it assumes. What must
stay ambient (the module shims for `.sql`, `.wasm` and `.html`) says why in a comment where it's
declared. plat-md is moving today's ambient Workers types and `declare global`s.

**The composing class holds only composition.** That means the constructor, the migrations spread,
the actor union and its dispatch by prefix, the alarm (a drain, see section 2), and `fetch`: the
route tree that forwards each aspect's routes to its ops. Each aspect has its own routes and a typed
client (`<aspect>-client.ts`), as in the skills. `budgetEntryPoints` wraps `fetch` and the alarm, and
their `finally` arms the alarm from the queue. (Revised 2026-12-14: this said githost keeps RPC at the
boundary. `carrier.md` reverses that: HTTP routes and typed clients, with the claims credential
checked at the edge. A class moves as it's factored, and new methods are routes.)

**A departure from Cloudflare's guidance: fetch routes, not RPC.** Cloudflare's docs say that projects
with a compatibility date of 2024-04-03 or later "should prefer to invoke Remote Procedure Call (RPC)
methods" (durable-objects/best-practices/create-durable-object-stubs-and-send-requests, read
2026-12-14). githost follows the owner's backend-routing and backend-client instead, for these
reasons:
- one error model, `HttpError` over HTTP status and its round trip, where RPC would carry thrown
  errors whose class identity doesn't cross the boundary (which is why we match
  `SubrequestBudgetExceeded` by name);
- the sealed claims credential travels as an Authorization header, which the edge checks once
  (carrier.md);
- the same route serves another Domain, the gateway and a Workflow step alike;
- streamed bodies need nothing special.
The cost is a typed client per aspect, which the skills already require.

**A departure from Cloudflare's guidance: no ambient types** (the owner, 2026-12-14; plat-md).
Cloudflare recommends `wrangler types`, which generates `worker-configuration.d.ts`: runtime types
and an `Env` interface, all global, loaded through `compilerOptions.types`
(workers/languages/typescript, read 2026-12-14). It also says `@cloudflare/workers-types` stays "the
recommended way to type libraries and shared packages". githost uses that package's module exports:
- no tsconfig lists it in `types`; each file imports the Workers types it uses
  (`import type { DurableObjectState } from "@cloudflare/workers-types"`);
- `Env` is a named interface per Worker (gateway `src/env.ts`, web `src/cloudflare.ts`), as the
  backend skill says, so two Workers' bindings can't merge into one global;
- what stays ambient is only what can't be imported: the runtime's globals (`fetch`, `Response`,
  `URL`, timers, streams; gateway `src/runtime.d.ts`, each aliased from the package's exports), the
  `cloudflare:workers` module (`src/runtime-modules.d.ts`), and in tests the names the vitest plugin's
  own declarations use (`test/vitest-globals.d.ts`).
The reason: an ambient type is used without a visible source, so a reader can't follow it, and one
Worker's declarations leak into another's compile (web compiled the gateway's files against both
lib.dom's and Workers' Request, and skipLibCheck hid that web's `Env` named a `Fetcher` it never had).
The cost is an import line per file, and `wrangler types`' check of types against the compatibility
date, which we give up while it emits only globals.

Checked against the same docs, with no change needed:
- every SQL cursor is read synchronously, before the next await;
- `transactionSync` callbacks are synchronous;
- migrations are synchronous SQL in init, so they need no `blockConcurrencyWhile`;
- the alarm schedules its next run in `finally`;
- githost's subrequest budget (16, budget.ts) is its own, far inside Cloudflare's current 10,000.

**Ownership is checked.** architect's step 0 is a static test mapping each table to its aspect, with
today's violations as an allowlist that may only shrink. A change that touches a concern removes its
entries from the allowlist.

## 2. The actor queue: what goes on it, and how retry works

Rewritten 2026-12-14 (plat-actors) to the owner's rules as they stand. The code is
`apps/gateway/src/queue` (aspect `actor`, table `actor_queue`; `queue` is the merge queue's), and
its header says the same. These rules follow backend-actor:
- one queue table per object;
- enqueue is synchronous, in the transaction of the change that causes the work;
- the alarm is the only consumer;
- every fetch and alarm ends in `scheduleNextAlarm`.

**Only ordered or scheduled work goes on the queue.** Requests stay off it: pushes, commits,
conversation writes, ingest and reads are handled directly and re-validate (see section 3).

**The queue is append, claim and ack.** Nothing else reads it, tests included: there are no keys,
no coalescing and no pending(). Where work must not pile up, the owning aspect's own row holds a
mark ("wake due at", or dirty beside its cursor). A cause sets it and enqueues only when it goes
from unset to set.

**Every type declares its kind, why, and its cost** (`TypePolicy`, exhaustive over the Domain's
union).
- *May be dropped:* losing it costs nothing the next cause won't redo. Its receiver may throw. It
  clears or advances its mark in its first transaction, before any await that can fail, so a
  dropped message leaves the mark unset and the next cause re-arms it (architect, lead).
- *Must not be lost:* its receiver never lets a throw out. It records failures in its own rows and
  arranges its own continuation.

**A throw is consent to be dropped.** The message is held for its type's attempts (by default 6,
from 2 s, doubling), counted as it's claimed (a stale claim counts too). Then it is dropped and
logged loudly with its kind: `DROPPED must-not-be-lost …` is a bug, `DROPPED may-be-dropped …` is
routine. There is no dead-letter table and no requeue.

**A held message holds only its lane** (plat-retire, 2026-12-15, platform-lead approved). A lane is
the type's aspect, the part before the slash, kept as a generated column. While a message is held,
the rest of its lane waits behind it in order, and every other lane runs; the alarm comes for the
other lanes whatever the hold. Before, a hold held the object's whole queue: in sys-battery's audit,
auth's billing/stripe, tried for days while Stripe is down, would have kept an agent's session/stop
from its runner for as long. Order is promised within an aspect, never across aspects, so a
receiver that needs another aspect's work done re-reads it (the delete saga waits on
`ForksOps.telling`, `ReplicationOps.drained` and `AuditSql.drained`), or is enqueued by it. A shared
lane named for two aspects is the way out if a real order across them ever needs it; none does
today.
Each Domain's union was checked for an order across aspects that only held because of the old
hold (the lanes landing on githost main, 41c6304cb, lists them). AccountDomain, TenantDomain, InboxDomain and
RunnerQueueDomain: none, since their receivers that throw share a lane with what depends on them,
or never throw. RepoDomain: one, forks/head-gone before the purge's packs, fixed in the same change.

**At least once.** A receiver's writes commit at its awaits, and the message is deleted after. An
invocation that dies in between runs the message again. Every receiver reaches the same end when
run twice, and each Domain's tests show it.

**A saga is one message pointing at a job row** that records the parts done, with a rollback or a
stated forward-only nature. Each saga states whether it holds the queue or yields between steps,
which request handlers can see its partial state and why each is correct, and whether it lives in
the queue or in a Workflow (lead's note, notes/review-domain-module-2026-12-14.md).

**Versions: a contract ships before its use and is retired after its last user** (lead, architect).
During a gradual deploy or a rollback, old code meets what new code wrote or sent.
- A new message type's receiver ships one deploy before anything produces it. A type is retired
  only after its producers have been gone a deploy. An unknown type is then a bug; the drain bounds
  it and drops it as `unknown-type`.
- The same holds for routes, between the gateway and a Domain and between Domains. A new route, or
  a new field a route requires, ships one deploy before any caller uses it. A route or field is
  removed only after its callers have been gone a deploy.
- The edge validates its input, so a skew that slips through answers 400 `type: "contract"`, never
  a 500.

**Read every RETURNING.** In workerd, a mutation's cursor that is never read leaves its statement
open, and the next `transactionSync` fails with a bare "internal error" (found 2026-12-14). So
"RETURNING on every mutation" (backend-sql) also means reading every result with `.toArray()` or
`.one()`.

**githost departs from the skill**, each departure with its reason, as lead accepted them for
0785973e4:
1. The drain stops before a message whose declared cost exceeds the invocation's remaining
   subrequest budget, and caps itself at 50 messages. The charter fixes subrequests per invocation.
2. Bounded attempts and drop, per the owner's rule, instead of retry forever.
3. `scheduleNextAlarm`'s `also` keeps today's `_retention` passes armed while classes move onto
   the queue.

## 3. The interleaving account: what review checks

Every aspect's `-ops.ts` (or `-actor.ts`) has a header comment titled "Interleaving". It lists each
`await` on anything other than this object's own storage, each `waitUntil`, and each
`blockConcurrencyWhile` in the aspect:

```ts
// Interleaving
// - await engine tree-delta (mirrorPass): RPCs that run meanwhile and write this aspect's tables:
//   commitFiles (advance). After: applyPage runs only if due()'s target is unchanged
//   (re-read in the transaction).
// - await PACKS.put (commitFiles): meanwhile editRepo (default branch), the mirror page.
//   After: advance only if headRef() and tm.current() still hold (re-read in the transaction).
```

For each await, say three things:
1. What it awaits.
2. Which handlers (RPCs, the alarm's messages, response tails) can run meanwhile and write tables
   this code reads before the await.
3. What it re-reads after, inside the `transactionSync` that writes, or why nothing needs to be
   re-read (the write is keyed and idempotent, or guarded by a version or seq).

**The rule** is the one in ARCHITECTURE.md: *after an await, no write may rely on anything read
before it unless it reads it again inside the `transactionSync` that writes*. That covers the
object's own bookkeeping as much as its data:
- Cursors and job rows: write them with a compare or a generation.
- "Sent" marks set before a send: undo them if the send fails.
- Schedule rows: move them only earlier.
- Instance fields: don't hold one across an await. Pass state as an argument instead.

**`waitUntil` is only for work whose loss costs nothing.** It's cancelled 30 s after the response and
promises no completion. Anything that must happen is an actor message, written in the causing
transaction.

**`blockConcurrencyWhile` is only for initialization in the constructor that makes no external I/O.**
SQLite calls are already synchronous and atomic, so wrapping them does nothing. External I/O inside it
stalls every request, and a throw or 30 s resets the object. Account's and Tenant's constructors wrap
a bare `alarmBy` in it today; that wrapper goes when each is reworked.

**An await whose account can't be given is a finding, not a gap to paper over** (lead, 2026-12-14).
Report it in the class's notebook, and fix it or file it. Review checks the account against the
code: a new await without an entry, or an entry the code doesn't do, doesn't merge.

## 4. How each aspect is tested alone

- **Its ops against a real DO SQL context.** Use `runInDurableObject` on the class, calling the
  aspect's functions with the instance's `Context`, without going through the class's other aspects.
- **Its interleavings constructed, not timed.** Patch the instance's binding (`test/interleave.ts`
  `patchEnv`) so that, inside the await, the competing call runs on the same instance, and assert the
  invariant. Every entry in the interleaving account that names a competing writer has such a test,
  and the test fails without the re-check. `test/do-races*.test.ts` show the pattern.
- **Its messages through the drain.** Enqueue them, run the alarm (`runDurableObjectAlarm`), and assert
  state and the next scheduled time, including a receiver that throws: it reschedules with backoff, and
  the next message runs.
- **Its subrequest cost.** The declared cost is checked against the counted invocation, as
  `test/alarm-budgets.test.ts` does today.

## 5. Order of work

This follows architect's table: ownership test, actor queue (Repo first), replication, fed views, own
work as messages, runners, piece 4, then the rest. Each concern is factored when its work touches it,
never as a rewrite. Code that's being deleted (the Tenant's repair machinery, the event router) isn't
factored first.
