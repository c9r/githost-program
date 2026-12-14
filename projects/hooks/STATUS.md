# Hooks: status

*(hooks-lead, 2026-12-13)*

**Current:** `pushed` reactions built on githost branch hooks/pushed (notebooks/pushed.md "Built"); unit and hooks e2e pass. Waiting on plat-fetch's sharding to add the `-1` shard, then the gate and landing. The CHANGELOG entry and the `.githost/` grant on write routes landed (d89de3bc, a4d92e08).

**Open work is in issues/** (this branch), by rank: effects-on-dollar (`pushed` reactions next), stranger-safety-review, docs-cold-test, staged-effects (deferred, see its note), selfhost-loader-switch.

**Landed on githost main:** round 1 (`push`), 520474c0..054b253d; hooks judge every write route, with the red team's fixes (two lockouts closed, the sandbox's output validated, linear globs, a 100-a-day cap on registering pushes), at 2556101c. Both 2026-12-13/14.
