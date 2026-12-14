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

**Ownership is checked.** architect's step 0 is a static test mapping each table to its aspect, with
today's violations as an allowlist that may only shrink. A change that touches a concern removes its
entries from the allowlist.

## 2. The actor queue: what goes on it, and how retry works

These rules follow backend-actor:
- One `queue` table per object.
- Enqueue is synchronous, in the transaction of the change that causes the work.
- The alarm is the only consumer.
- The tail of every invocation arms the alarm. That tail lives in the `budgetEntryPoints` wrapper,
  which plays the role of the skill's `fetch` `finally`.

**Only ordered or scheduled work goes on the queue.** The message type's comment says which, and why
(see architect's list). Requests stay off it: pushes, commits, conversation writes, ingest and reads
are handled directly and re-validate (see section 3).

**Retry and backoff live on the queue row** (settled with plat-git and platform-lead). A failed
message reschedules itself: `attempts + 1`, `scheduled = now + retryAfter(attempts, bounds)`, where
the bounds are the message type's own. The curve is the one function `retryAfter` in
`src/retention.ts`: it doubles from `baseMs` to `capMs`, with any jitter added there. The default is
a minute to an hour, and a replication delivery uses 2 s to 5 min. Because a failed message moves to
its new time, the others run, so isolation and per-key backoff come from the same row.
`retention.ts`'s `alone`, `failed`, `backingOff` and the `fails` column are interim, for today's
alarm passes. They fold into the queue once a class has one.

**Debounce and throttle mean enqueue-if-absent among *unclaimed* messages of that type and key.** A
request made while a message runs then enqueues a fresh one. That is the structural fix for the lost
wake-up that `retain()` had (do-retain-lost-wakeup.md).

**githost departs from the skill in three ways:**
1. The drain stops at the invocation's subrequest budget, using each type's declared cost, and
   re-arms for now. The charter requires a fixed count per invocation.
2. A message that waits on the engine is one bounded step that enqueues its successor, so nothing
   queued sits behind a long receiver.
3. Each type has a cap on pending messages. Most are keyed, so the cap is one per key, which avoids
   the buffer bloat the owner warns of.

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
