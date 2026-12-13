---
state: todo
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
