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
