# floor-rate: rate buckets, last use and role askers on the object floor

Step 3 of the rebuild (MECHANISMS.md §0, rule 3; bounds.md's step-3 rows). Three writers that exist only
as machinery. **Landed on githost main at f20c9d6248** (2026-12-17, merged with pack-upkeep's work by
platform-head).

## What changed (2026-12-17)

- **Rate limits in memory.** An Account's buckets (its own, each token's, and at an owner's Account
  the shared `owner:<resource>` bucket), an agent's leases on that shared bucket, and the secondary
  limit's hour of writes live in `apps/auth/src/ratelimit/ratelimit-memory.ts`, on `Account.Context.rate`.
  Caps stay a row (RateCap: config, written by PUT /rate only) but are read once a wake and updated in
  memory by `setCaps`. RateBucket, RateLease and RateWrite are gone; ratelimit 0001 was edited in place
  and 0002 removed (floor-schema agreed: its per-wake check takes one slow pass on a changed list).
- **Last use hourly.** `Credential.TOUCH_MS` is an hour; a connector grant's touch too (its idle end is
  30 days, so an hour is invisible). A runner keeps a minute, as its own `Runner.SEEN_MS`, because
  `Runner.choose` reads `lastUsedAt` as liveness (ONLINE_MS 3 minutes). That one is presence, which
  rule 3 says belongs in memory too; it's not this step's, and it's a write a minute per runner.
- **Role askers in memory.** `Tenant.Context.askers`, a Map by repository id; reach 0021 drops the
  table. Telling on a role change is unchanged, it just reads the map.

## Why each is safe (what reads it)

- Rate: every limit is enforced by one object alone. An agent's share of its owner's bucket is a
  lease the owner's Account grants; nothing across isolates or objects reads a bucket. An eviction
  starts windows over (errs generous, at most once a wake). An agent evicted loses its lease and asks
  again: its owner's bucket was charged for the lost part, at most LEASE (200) per agent wake, which
  errs strict on the owner's side by that much. docs/api/rate-limits.md now says the windows can restart.
- Last use: read by a token's page, "tokens ending" warnings (`usedAt`), and a connector's idle end.
  To the hour serves all of them.
- Role askers: this one is cross-object (a Tenant tells Repos to drop held answers). Losing the map on
  eviction means a role changed soon after a wake may go untold to a repository that asked in the
  previous wake; it keeps its answer to its end, ROLE_HELD_MS (60 s). That is the design's own bound
  for a read ("a read may keep the answer a minute", §2), writes always ask afresh, and a deploy
  restarts the Repos' held answers along with the Tenant. So I didn't take it to architect.

## Rows, before and after

Counted as Cloudflare bills them (row-meter's method: wrap `sql.exec`, sum every cursor's rowsRead and
rowsWritten after the request). Rate and touch statements only, per request, steady state (20 requests
after the first):

| Use | Before | After |
|---|---|---|
| POST /rate/charge, an agent's | 8 R, 2 W | 0, 0 |
| the same, a content-creating write | 32 R, 4 W (RateWrite count grows with the hour's writes) | 0, 0 |
| POST /verify, a token used again | 11 R, 3 W | 0, 0 |
| token touch | 1 W a minute per active token | 1 W an hour |
| role askers, per active repository-minute | 2 R, 1 W | 0, 0 |

Tests: `apps/auth/test/workerd/floor-rows.test.ts` (asserts 0 W per charge and per verify), and "notes
a repository that asks, a minute apart, without a row" in `apps/repo/test/tenant-domain.test.ts`.
The rest of an authenticated request is ~600 R, nearly all `sqlite_master` and `_migrations` scans per
request: floor-schema's part.

## Not checked / open

- The touch's before/after is arithmetic from the constant, not a timed test (workerd's clock in the
  test can't be moved for the DO).
- `pnpm gate:quick`: fmt, paths, plugin, brand and selfhost pass. cargo and build fail in
  `crates/githostd/src/harness.rs` (`libc::prctl`, Linux-only, on macOS) and u32/u64 mismatches; the
  branch touches no Rust, so they fail the same on main.
