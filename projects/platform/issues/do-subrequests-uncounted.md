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

## Closed

Closed by plat-retire, 2026-12-13. Landed on githost main at 1cbf3021.

Gate:
- The full gate passed every suite: api/1, api/2, web, battery, upgrade, signin, gh, billing, serve, selfhost and cargo.
- After the rebase over mirror's seed paging, it ran again and passed fmt, paths, lint, tsc, unit, api/1, battery and serve.
- After the final rebase over one web commit, fmt and tsc passed.

**The mechanism (src/counted.ts).**
- Every Durable Object (Repo, Account, Registry, Inbox, Tenant, Engine, Runner) and both egresses extend `CountedDurableObject` or `CountedEntrypoint`.
- Each names its ceiling in its class header: `static { budgetEntryPoints(this, CEILINGS.<Class>) }`, with the ceilings in src/ceilings.ts.
- The base hands `super` an Env that charges whichever invocation is running. Bindings a helper kept from the constructor are counted too: the Repo's outbox queue, the Registry's mirror.
- Each method called from outside the instance gets its own budget. Nested calls share the caller's.
- A class that skips the static block throws at first construction. A runtime's own subclass, such as wrangler dev's wrapper, passes through its budgeted ancestor; the first full gate caught that.
- test/entry-budgets.test.ts walks index.ts's exports and fails if any class or method is uncovered. `UiApi` is exempt, with its reason: it runs the Worker's own budgeted handler.

**Ceilings.**
- Repo, Account and Registry: 32.
- Tenant, Inbox, Engine, Runner and both egresses: 16.
- Each worst case, and what bounds it, is in ARCHITECTURE.md "Durable Objects and entrypoints".
- No step grows with data. Every loop that makes binding calls is capped by a constant; a read-only pass found this, recorded in this session's notes.

**Split into turns.**
- **Account's alarm** did up to 55: its "one page per alarm" comment didn't hold. It now runs one page of paged work per turn, in this order: cascade, walk, orphan job, then retirement or rechain. That makes it at most 26. Work that waits re-arms when the work ahead of it finishes; failure backoff is kept.
- **Repo's alarm** did up to 47. The check archive (20 R2 puts) is now a turn of its own, as the record's is. The other turn only schedules it, with local SQL (`archiveDue`), and stays at most 27. The archive's next page waits a second, so the two turns alternate. `restoreCommit` drops from 26 to 6 as a result.
- **COMMIT_TRIES** goes from 5 to 4, so commitFiles is at most 28.

**Tests and audit.**
- Unit tests run with `SUBREQUEST_BUDGET` set to enforce, and the whole suite passes that way.
- test/alarm-budgets.test.ts drives a full archive page (20, 20, 5, with the other turn between) and a retirement of 19 children, a full page of reparents in one turn, each within its ceiling.
- serve logs `audit do <Class>.<method> <n>`, and tests/api/do-audit.ts holds every invocation in each api shard to its ceiling. In the last full run the most seen was 7 (Account.alarm).

**Production.** It counts and logs past the ceiling but doesn't throw, as git does: an alarm that throws is only retried. Enforce runs in serve and tests.

Comments corrected along the way: a CI dispatch is 2 calls with plans on, not 1; sweep is 3, not 2; the mirror's alarm is 16, not 8.

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Partly real. The counting proxy, `budgeted()` (packages/lib/src/subrequest-budget.ts), wraps only the api, mcp and web fronts. The Durable Objects add up each message type's declared cost (`QueueOps.drainBudget`; account-domain.ts) without counting actual calls, and the Engine's egress isn't counted at all. Tests compare the declared numbers (apps/repo/test/alarms.test.ts, contract.test.ts). For a user: nothing fails today, but a cost declared too low, or a loop that grows with data, passes every test and fails only in production, where the message retries until it's dropped. tests/system's count (subrequests.ts) does count every invocation's calls on a serve, which catches it for the paths the suite drives; done when every Domain's alarm is held to its count there, or counted in the Domain itself.
