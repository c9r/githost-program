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
