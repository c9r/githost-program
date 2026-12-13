---
state: done
labels: [subrequests, queues]
---

# Three queue consumers' bounds hang on config or exceed the budget

The audit found every consumer's fan-out bounded, but three bounds don't hold in code (githost main 54d15cb8, `BUDGET = 16`):

- **notify can exceed 16.** Deliveries are packed into `sendBatch` calls by count (100) and bytes (240 KB), up to `DELIVER_BYTES = 7 × 240 KB` per run. The first event bypasses the byte cap (`apps/gateway/src/events/notify.ts:40,247,252-272`). Packing mixed large and small deliveries can close about 19 chunks: 1 D1 + 6 Tenants + 19 sends, against the claimed 14. Over budget, the throw retries the whole batch, which can repeat until it dead-letters. `test/queue-budget.test.ts` uses no `involved` snapshots, so this path is untested.
- **search's `MAX_BATCH = 2` is never used** (`search/consumer.ts:16`). `consume` loops over every group in the batch (`:162-171`), at up to 7 subrequests each. The bound is only wrangler's `max_batch_size: 2`, which, unlike collab's, no test checks.
- **collab is at exactly 16**: commitRefs 4, plus syncForkPulls 1, 3 fork pull infos, tenant 1, readers 1, and 3 × (adopt + sync) (`pulls/forks.ts:118-178`). Its comments say 14, 15 and 11 (`pulls/consumer.ts:15`, `forks.ts:38,113`). `collabConsumer` loops over every message (`consumer.ts:66`), so batch size 1 holds only by config. `tests/api/audit.ts:453` does check that config.

Also: git and `/internal` are count-only in production (`wrangler.production.jsonc:109`, `SUBREQUEST_BUDGET: "count"`), so a regression past 16 there only logs.

Done when:
- Each consumer enforces its batch bound in code: take the first N messages and retry the rest.
- notify caps its `sendBatch` calls at a constant and retries the rest, with a test using large involvement snapshots.
- collab has headroom, for example `FORK_PULLS_FOLLOWED` at 2 or the fork re-sync as its own message, and one correct comment.
- Git enforces the budget in production, or the gate fails on any over-budget warning line from serve.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit (projects/platform/notebooks/goal-audit.md, clause 5). The collab part is collab's to take if it's theirs.

## Closed

Closed by plat-retire, 2026-12-13. Landed on githost main at 22a20cfa. The gate passed fmt, paths, lint, tsc, unit, api/1 and api/2. A rebase over the Web Push and mutes work followed, which overlapped only on CHANGELOG; after it, fmt, lint, tsc and the four queue test files passed again.

- **Batch bounds in code.** Search works at most `MAX_BATCH` (2) repositories and retries the rest. Collab handles the first message and retries the rest. notify-deliver already took 10. `test/queue-caps.test.ts` checks the search and collab bounds.
- **notify.** It sends at most `MAX_SENDS` (7) sendBatches. An event that doesn't fit whole goes back to `notify` with `resume_after`, the key of the last recipient it delivered to. Recipients are in key order, so each is reached once. The total is at most 1 + 6 + 7 + 1 = 15. `test/queue-budget.test.ts` has a new case: 50 people with involvement snapshots carrying a 100,000-character title. Each round is held to its ceiling, and every person is reached exactly once, in order. `DELIVER_BYTES` is gone.
- **collab headroom.** A fork's default-branch push sends its fork re-sync as its own `collab.fork_sync` envelope: 4, then 12, where the two together were 16. The comments say 12. tests/api/audit.ts has ceilings for both job kinds.
- **Git over budget.** serve's `SUBREQUEST_BUDGET` defaults to `enforce` (scripts/serve.ts), so in every gate suite that serves, a git or `/internal` request past 16 fails with a 500 and the suite fails. Production stays `count` on purpose: production enforces Cloudflare's own limit anyway, and a refused push is worse than a logged one (wrangler.production.jsonc). Nothing changed here.
- **Notify lowered to 12** (platform-lead asked for more headroom than 15 of 16). It now sends at most `MAX_SENDS` = 4 sendBatches: 1 + 6 + 4 + 1 = 12. `resume_after` already carries what doesn't fit, so the only cost is throughput: 400 deliveries per invocation, not 700. This landed at af030e5d. The test that nothing is lost now computes its run count from MAX_SENDS. Its gate passed fmt, paths, lint, tsc and api/1. Three failures came from load (two gates at once) and each passed on its own: agents-tree and cascade in unit, and api/2's overlap check, which passed in the core and collab parts rerun alone.
