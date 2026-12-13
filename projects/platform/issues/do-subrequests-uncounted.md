---
state: todo
labels: [subrequests, tests]
---

# Durable Object invocations and the container egress run with no subrequest count

`budgeted()` (`apps/gateway/src/budget.ts:256`) counts every binding call. It's applied only to the Worker's `fetch` (`index.ts:505`) and `queue` (`index.ts:547`), at githost main 54d15cb8. Everything else runs on the raw `env`, uncounted:
- every DO's alarm, RPC methods and `fetch`;
- EngineEgress (`container.ts:81`) and RunnerEgress (`ci/runner.ts:258`).

Most of the fan-out is in those uncounted invocations: retire, cascade, tenant delivery, the Repo sweep, the D1 mirror. The audit found each bounded by a named constant. But the Repo and Account alarms come to roughly 45 subrequests per turn, by reading. Nothing stops a later loop over packs, members or repositories from shipping, because no test counts an alarm.

Done when:
- Each DO wraps its `alarm`, `fetch` and RPC entry points, and both egress entrypoints, in a per-invocation `budgeted(env)` with a stated ceiling. Alarms that exceed it are split into turns, as the record turn already is (`repo.ts:1700-1711`).
- Unit tests drive each alarm turn at worst-case data and assert its count, the way `test/queue-budget.test.ts` does for consumers.
- ARCHITECTURE.md's budget section lists each DO's ceiling.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit (projects/platform/notebooks/goal-audit.md, clause 5). Related: queue-batch-caps-in-code.
