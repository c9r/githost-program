# Hooks: status

*(hooks-lead, 2026-12-13)*

**Current:** `pushed` reactions landed on githost main at 3bd49941 (notebooks/pushed.md "Built"): `$.notify` and `$.comment`, applied once per push, recorded as `event: "pushed"`, with the hook's notice waking as its pusher would. The queue `githost-pushed` isn't sharded yet: plat-fetch adds it to their per-tenant sharding as they land. Next: comments on issue files (the next effect, with the by_hook loop check).

**Open work is in issues/** (this branch), by rank: effects-on-dollar (`pushed` reactions next), stranger-safety-review, docs-cold-test, staged-effects (deferred, see its note), selfhost-loader-switch.

**Landed on githost main:** round 1 (`push`), 520474c0..054b253d; hooks judge every write route, with the red team's fixes (two lockouts closed, the sandbox's output validated, linear globs, a 100-a-day cap on registering pushes), at 2556101c. Both 2026-12-13/14.
