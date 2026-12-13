# The directory writer: what writes the Registry, and what can leave it

plat-d1, 2026-12-13. Issues: directory-single-writer, registry-fallback-on-public-reads (program main).
Plan: scale-plan.md "The directory writer". Paths are under apps/gateway/src in githost.

## How a Registry write reaches D1 (mirror.ts)

- Triggers on each mirrored table queue the row's primary key (a JSON array) in `mirror_outbox`,
  in the same transaction. `flush()` drains up to 8 pages of 500 keys, chained one at a time, each a
  single D1 batch of `INSERT OR REPLACE` of the DO's current rows plus deletes. That makes it
  idempotent: D1 always gets the current row.
- **`flush()` drains the whole outbox in order, not the caller's keys.** A write after a large
  re-queue (a migration, `remirror`) pays for the backlog, and may return before its own key lands.
- A prune deletes D1 rows the Registry doesn't hold. A table another writer takes over must be
  marked `retired: true` in `REGISTRY_MIRROR`, or the prune deletes the new writer's rows.
- The `mirrored` marker is a `SignInSetting` row, written last by registry migration 0006.
- `d1SizeCheck` exists, but nothing in `Registry.alarm()` appears to call it (to confirm).

## The writes, by rate

1. **Sign-in (`signinResolve`): one write per sign-in, always.** `touchIdentity` stamps
   `lastUsedAt = Date.now()`, so every returning sign-in changes a row, flushes the mirror, and queues
   on the singleton on the critical path. Everything else in it is a read, except a claim. D1 has
   identities (primary key provider, issuer, subject; an index on loginLc) and settings, but not
   invites, and has no email index (that's `admit`'s `anyIdentityWithEmail` for an unknown identity).
2. **`indexFacts`: one Registry call per index-queue batch that has facts or visibility changes.**
   It scales with active repositories (`registryFacts` already throttles `pushed_at` to an hour step).
   The DO call and flush happen even when no row changes. It has one owner, the Repo DO, which has
   the DB_ACCOUNTS binding (every DO class does). To write D1 itself it needs a version column in D1
   for the `state_v`/`seq` guards, its own visibility, a delete on repository deletion, and the
   name on rename.
3. **`setReach`: one call per tenant alarm with due logins, ≤100 each.** Steady state is low, but
   tenant migration 0009 marks everyone due, so an upgrade pages every tenant's population through the
   singleton. Unchanged counts write no row, but the call and flush still happen. It has one owner,
   the account's home Tenant. The filter it needs (`accounts`, `account_tenants`) is already in D1.
4. **Whole-table re-queues** (registry migrations 0002, 0004, 0006, 0007; `remirror`/`prune`):
   rare but large. They drain in the alarm (8 pages per wake) and inside unrelated writes' flushes.

Everything else (creating accounts and repositories, deletes, retire/creator/revoke, settings,
invites) is human-rate.

## Registry reads still on public paths

- `signinSettings` (`GET /api/instance`) and `signinIdentities` (`/api/me/identities`) fall back to
  the Registry without the marker (registry-client.ts).
- The admin export reads identities from the Registry (api.ts, near `exportAccounts`).
- `auth/readable.ts` `searchNamed` queries DB_ACCOUNTS outside the request's session, so it
  ignores the bookmark (the same pattern appears at tenant-reads.ts, events/queue.ts and notify.ts).
- The template for "a Registry that throws": `noRegistry()` in test/signin-mirror.test.ts.
  tests/api/budget.ts has no route list: every recorded `GET` key, held to `CEILINGS`.

## Order

1. Measure: Registry writes and D1 drains per second on a local run, and writes per sign-in, push
   and tenant alarm.
2. Sign-in reads D1 and writes only on change (`lastUsedAt` stepped, as `pushed_at` is); the public
   reads drop their fallback.
3. `indexFacts`, then `setReach`, move to their owners' own D1 upserts, with the tables retired from
   the Registry's mirror.
4. Paged seeding; growth past one database decided with the numbers, and its trigger recorded.

## Measured: the Registry's writes and drains (local serve, githost main c7c622b6)

How: a scratch checkout logs every Registry RPC call (name, time) and every mirror drain (keys, ms).
A script then drives the operations below, and counts what reached the Registry while they ran and
in the seconds after (tenant alarms, index batches). The script is measurement only, never
committed. Local D1 is SQLite on this disk, so a drain's milliseconds here are a floor; the counts
are exact.

| Operation | Registry calls | Drains | Latency (the write, incl. its flush) |
|---|---|---|---|
| create a person, c=1 | 1 write each | 1 each, 3 keys, 2 ms | p50 3 ms |
| create a person, c=32 (200) | 1 write each | **28 for 200 writes** (coalesced), p50 19 ms, max 125 | p50 32 ms, max 131 |
| create an agent, c=8 (50) | 1 write + 4 reads each | 22 for 50 | p50 41 ms, max 149 |
| create a public repository, c=4 (20) | 1 write + 3 reads each; then **5 setReach** and 1 indexFacts in the alarms/batches after | 11 | p50 204 ms (the write waits behind drains) |
| first push to a repository (20) | **1 indexFacts per index batch** (19 here: one-message batches) | 1 each, 1 key | p50 4 ms |
| a later push within the hour (20) | **0** (`pushed_at` steps by an hour) | 0 | — |
| a returning sign-in (from the code) | 1 write, always (`lastUsedAt = now`), so 1 flush | 1 | — |

What it says:
- **Concurrent writes coalesce.** `flush()` chains onto the drain in flight, and the next drain
  takes everything queued: 200 writes cost 28 D1 batches. So D1 round trips don't bound throughput;
  the Registry's own work does, and that's well under a millisecond per write here. The cost of
  the singleton is **latency coupling**: every write waits for the drain in flight plus its own, and
  for any backlog (a re-queue) ahead of it. Repository creation's 204 ms p50 at c=4 is that wait.
- **indexFacts and setReach are already batched**: one call per index batch with facts, and one per
  tenant alarm with due logins (≤100). Later pushes in the hour make no call. At 300k tenants and
  3M repositories with 10% pushing in an hour, that's about 83 facts/s, which is 1–5 calls/s once
  queue batches fill. Not a rate problem.
- **Sign-in is the steady per-request writer.** At 1M people signing in twice a day, that's about
  23/s on average and a few hundred at peaks. Every one is a flush, purely to stamp `lastUsedAt`.
- **The burst risk is migrations, not traffic.** Tenant migration 0009 marks every login due, so the
  first wake of each tenant after that deploy pages its population through `setReach`. setReach
  also calls and flushes when no count changed.

## Decided (plat-d1, 2026-12-13; platform-lead agreed on the first)

- **indexFacts and setReach stay on the Registry**, and skip it when nothing changed. Facts already
  do: a Repo DO attaches them only when description, default branch or the hour's `pushed_at` step
  changed, and a later push within the hour makes no call (measured: 0). Counts now do too: a Tenant
  keeps what it last sent (`reach_sent`, tenant v10) and resends an unchanged count only after a day.
  **Trigger for owner-written projections** (each owner upserting its own D1 rows, the table
  retired from the Registry's mirror, with version guards in D1): Registry calls from index batches
  or tenant alarms passing about 100 a second. That's 20–100 times what 300k tenants make.
- **Sign-in reads D1, and writes only on change** (`lastUsedAt` to the day). Identity keys drain
  ahead of every other table (`MirrorTable.first`), so an unlink is in D1 before it returns,
  whatever backlog there is. Sign-in trusts D1 for that reason.
- **No public read falls back to the Registry.** Every response that called it carries
  `x-githost-registry`, and tests/api's audit fails on any GET that did, apart from the
  administrator's export and sign-in settings.
- **Seeding is paged**: a cursor per table (`mirror_seed`, mirror v4), 500 keys a step, by the
  alarm and by sync.

## Growth past one database

D1 caps a database at 10 GB. From the goal audit's arithmetic: 300k tenants with 30 agents and 10
repositories each come to about 3.0 GB, and the database reaches 10 GB at about 140 agents a tenant.
Rows by kind at that shape: about 9M agents, 0.3M people and organizations, 3M repositories with
their facts and tenant rows. Agents are about 70% of `accounts` and the largest single kind overall.

- **Trigger:** `DB_ACCOUNTS` past 5 GB, half the cap. The Registry warns once a day from its writes
  and alarm (`D1_SPLIT_BYTES`; the check existed, but nothing called it before). At the audit's
  growth, 5 GB leaves the 5 GB to the cap, time to build and backfill the split.
- **The split:** agents move to a database of their own (`DB_AGENTS`), the Registry its writer, and
  the agent reads (`/api/agents`, mentions, chains) query it. People, organizations, repositories
  and tenants stay. That buys about 3× headroom for the rest. If agents alone later pass the
  trigger, they split by owner tenant (a stable hash into N databases), since every agent read is
  scoped to an owner or a tenant.
- Not chosen: a split by id range. No read is scoped by id range, so every lookup would touch every
  database.
