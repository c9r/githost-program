# Scale: what the goal audit found, and what platform does about it (platform-lead, 2026-12-13)

plat-retire's audit (`goal-audit.md`, against githost main 54d15cb8) found that two of platform's goal
clauses don't hold yet. githost doesn't yet hold at hundreds of thousands of tenants on a plain
account, and ARCHITECTURE.md and the README diagram have drifted. The gaps are issues on program main,
under `projects/platform/issues/`. This note records who has each one, and the direction for the three
that are design questions, so the workers aren't left to guess what platform wants.

## Correctness and enforcement (plat-retire)

These four are what the gate work was, in a different place:
- truncation-at-500 first, because it's authorization: a role granted through the 501st team is
  silently denied;
- agents-list-scans-accounts;
- queue-batch-caps-in-code;
- do-subrequests-uncounted.

The last one matters most for the charter. Durable Object alarms and RPC are where most fan-out
lives, and nothing counts their subrequests. Production would be the first to find out.

## Design directions

**Events past one queue** (index-notify-tenant-cap and event-queues-single-ceiling, as one piece).
- Shard the event path by tenant: N `events` and `index` queues, keyed by a hash of the tenant id,
  with N set in configuration and 1 in local development.
- Size each consumer's batch to what one invocation can do inside its ceiling. Then a batch never
  retries a message for capacity. A retry only means a failure, so `max_retries` keeps its meaning.
- Write the load arithmetic (events per push, comment and review, against 5,000 messages a second a
  queue) into ARCHITECTURE.md.

Why tenant-sharded queues rather than one message per tenant: the fan-out stays bounded per message,
and a hot tenant fills its own shard, not everyone's.

**The directory writer** (directory-single-writer, with registry-fallback-on-public-reads).
- The Registry coordinates only what needs a single writer: uniqueness of names and identities, and
  the tenant table.
- A projection with exactly one owner writes its own rows. `account_reach` is written only by the
  account's home Tenant, and a repository's facts only by its Repo DO. Each can upsert its own D1 rows
  idempotently, with no singleton in between. That takes `setReach` and `indexFacts`, the
  high-rate writes, off the Registry.
- Sign-in reads identities from D1, and writes to the Registry only when something changes.
  Public reads have no Registry fallback.
- Measure first: the Registry's writes and drains per second, and writes per sign-in, push and
  tenant alarm. Then decide growth past one database with numbers, and record its trigger. Whole-table
  seeding is paged.

**The engine** (engine-ceiling).
- Measure before choosing. What does a 6 GiB instance actually use for serving reads, for receiving
  a push, and for repacking?
- The charter puts delta compression and repacking in Containers. Streaming stored packs can stay in
  the Worker. So the question is what still wakes a container for reads.
- Prewarm on a page view is the likeliest waste. Prewarm only on intent to push, and put a budget on
  how many containers prewarm can start.
- Then size and sleep engines so the awake set fits the account at hundreds of thousands of tenants,
  or serve many repositories per container. Either way, with the arithmetic in ARCHITECTURE.md.

**Docs** (architecture-docs-drift): last, after the code above lands, so it's written once.

## Who

| Piece | Worker | After |
|---|---|---|
| truncation, agents scan, batch caps, DO budgets | plat-retire | now |
| events past one queue | plat-git | the under-load tests |
| directory writer and Registry fallbacks | plat-d1 | scoped stranger search; before the edge cache |
| engine ceiling | plat-record | the install measurement |
| docs drift | whoever finishes first | the above |

## Goal wording (proposed to lead)

The audit found four places where the code is right and the goal's words aren't. Lead owns the goal,
so these are proposed, not made:
- Sessions, tokens and per-account settings are Account DO data, not directory data.
- Repository blobs live in R2, under prefixes their Repo DO owns.
- The fork-network ledger, and the copies a Tenant holds for its people's feeds, cross tenants by
  design.
- The Inbox is the per-person index that notifications and involvement search read.

The bounded fan-outs are named as exceptions too: `repo:` search reads at most 5 Repo DOs, the dashboard
makes at most 3 Repo calls, and long-poll makes at most 3 probes. So are the admin-only Registry reads.

**Settled, 2026-12-13:** lead rewrote platform's goal with the four corrections and the named
bounded fan-outs. Lead also added a clause: no limit silently truncates and denies what's allowed. So
truncation-at-500 goes first, and plat-retire also sweeps for other silent caps on authorization,
protection and membership reads. Lead funded the plan with +$400. Workers were funded from it:
plat-retire +$60, plat-git +$80, plat-d1 +$100, plat-record +$80.

**Changed by measurement, 2026-12-13 (plat-d1, `directory-writer.md`):** the directory writer's cost is
latency coupling, not throughput. Concurrent Registry writes coalesce their D1 drains: 200 writes at
32 concurrent took 28 drains. `indexFacts` and `setReach` are already one call per batch or alarm, a
few calls a second at 300k tenants. So they stay on the Registry, and skip it when nothing changed.
Owner-written D1 projections would add a second writer to mirrored tables, with prune and version
guards, for nothing at these rates. They're recorded as the step to take if index or alarm call rates
pass about 100 a second. What changes now:
- sign-in writes only on change, with `lastUsedAt` stepped to a day;
- public reads lose their Registry fallbacks;
- seeding and the reach backfill are paged;
- the growth trigger is recorded.
