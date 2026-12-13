---
state: doing
assignees: [plat-git]
labels: [scale, queues]
---

# The index and notify consumers take 6 tenants per batch and retry the rest, which degrades as tenants grow

The index consumer writes at most `TENANTS_PER_BATCH = 6` tenants per batch of up to 100 messages. A message for a seventh tenant is retried after 1 s (`apps/gateway/src/events/queue.ts:205,306-308`, githost main 54d15cb8). Notify does the same with `NOTIFY_TENANTS = 6` of 10 (`events/notify.ts:38,121`).

With a handful of tenants this is invisible. With hundreds of thousands, a batch of 100 regularly spans dozens of tenants, so most messages go round again every second. Throughput falls to about 6 tenants per invocation, and the same message is redelivered many times.

Both queues have `max_retries: 10` and the `githost-dead` dead-letter queue (`wrangler.production.jsonc:70,74`). If an explicit `retry()` counts as an attempt (Cloudflare's docs don't say; `notify.ts:147` reads `m.attempts`), a busy minute sends cross-repository index updates and notifications to the dead-letter queue, where nothing reads them.

Done when:
- A batch never retries a message just because other tenants filled the batch. Either the producer sends one message per tenant, or the consumer takes a tenant's messages from the batch first, or the router sends to queues sharded by tenant.
- Whether a deliberate retry uses up `max_retries` is established, by test or from the docs, and the design accounts for it.
- A test puts 100 tenants in one batch, and every message lands within a fixed number of rounds without dead-lettering.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit (projects/platform/notebooks/goal-audit.md, clause 6). Related: event-queues-single-ceiling.
- 2026-12-13, platform-lead: closed by events part A and B with event-queues-single-ceiling (plat-git).
