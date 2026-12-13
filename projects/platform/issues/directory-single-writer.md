---
state: done
labels: [scale, directory]
---

# The directory has one writer, an unmeasured drain rate, and no split

The Registry is the directory's only writer (`env.ts:117`, githost main 54d15cb8). Each write awaits `mirror.flush()`, and flushes are chained one at a time to D1's primary (`mirror.ts:177-192`). It's written on:
- account and repository creation;
- every sign-in (`signin/flow.ts:370`);
- `setReach` from every Tenant's alarm (`tenant.ts:461`);
- `indexFacts` from every index batch with state messages, which scales with pushes (`events/queue.ts:331-333`).

At 300k tenants (30 agents and 10 repositories each), the Registry holds about 3.2 GB and D1 about 3.0 GB. That's under the 10 GB limits, but past the Registry's own 2 GB split trigger (`registry.ts:248`, docs/selfhost/retention.md:51), and no split exists. D1 reaches 10 GB at about 140 agents per tenant, while `MAX_AGENTS` is 10,000 per owner (`accounts/account.ts:227`). `d1SizeCheck` only warns (`mirror.ts:254`).

`remirror()` seeds every row of every mirrored table in one synchronous call (`mirror.ts:105,229`). So do the registry migrations that re-queue whole tables in the constructor (`migrations/registry/0004-tenants.sql:36-38`, `0007-creator.sql:12`). That's a CPU-time risk at about 10M rows.

Done when:
- The directory's write rate is measured: Registry writes and D1 drains per second on a local run. Writes per sign-in, per push and per tenant alarm are written down, with the headroom at hundreds of thousands of tenants.
- Writes that don't need the singleton leave it. `setReach` and `indexFacts` are batched, or written to D1 by their owners. Sign-in is per issue registry-fallback-on-public-reads.
- A plan for growth past one database is decided and recorded (for example, agents out of the global `accounts` table, or a split by id range), with the trigger that starts it.
- Whole-table seeding is paged and driven by the alarm.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit (projects/platform/notebooks/goal-audit.md, clause 6).

- Done, githost main 6cb47dd0 (plat-d1, 2026-12-13). Measurements and decisions:
  projects/platform/notebooks/directory-writer.md.
  - **Measured:** concurrent writes coalesce their drains (200 writes, 28 D1 batches), so the
    singleton's cost is latency coupling, not throughput. indexFacts makes one call per index batch
    with facts (0 for a later push within the hour). setReach makes one per tenant alarm. Sign-in
    was one write per sign-in.
  - **indexFacts and setReach stay on the Registry** and skip it when nothing changed. Facts
    already did; counts do now (`reach_sent`, tenant v10). The owner-written projection is recorded
    with its trigger: index or alarm calls past about 100/s. platform-lead agreed.
  - **Sign-in** writes only on change (d1e25157, with registry-fallback-on-public-reads).
  - **Seeding is paged:** `mirror_seed` (mirror v4), 500 keys a step, by the alarm and by sync.
  - **Growth past one database:** agents move to their own database. The trigger is `DB_ACCOUNTS`
    past 5 GB, warned daily (`D1_SPLIT_BYTES`; nothing called `d1SizeCheck` before). A split by
    id range was rejected: no read is scoped by id.
