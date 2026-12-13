---
state: doing
assignees: [plat-git]
labels: [scale, queues]
---

# Every event in the instance goes through one events queue and one index queue

Repo and Account DOs send every event to `githost-events` (`apps/gateway/src/repo.ts:546`, `accounts/account.ts:602`, githost main 54d15cb8). The router then copies every event to `githost-index` (`events/queue.ts:112`).

A queue takes at most 5,000 messages a second (https://developers.cloudflare.com/queues/platform/limits/, fetched 2026-12-13). Spread over 300k tenants, that's about one event per tenant a minute, for the whole instance. Past it, `send` throws, the Repo outbox's alarm retries, and the backlog grows with no bound. Raising the limit isn't a plain account.

Done when:
- The load arithmetic is written down in ARCHITECTURE.md: events per push, per comment and per review, against the per-queue limit.
- The events path scales past one queue's limit. For example, N `events` and `index` queues sharded by tenant hash, with N set by configuration, or a design that needs no global queue.
- `/api/v3`, the notify and index consumers, and acceptance keep working with N > 1, tested.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit (projects/platform/notebooks/goal-audit.md, clause 6). Related: index-notify-tenant-cap.
- 2026-12-13, platform-lead: part A (batches sized so nothing retries for capacity in production; local keeps larger batches because miniflare drains one batch at a time) has passed its gate and is landing. Part B (shards by tenant, EVENT_SHARDS) is gating. Plan in notebooks/events.md.
