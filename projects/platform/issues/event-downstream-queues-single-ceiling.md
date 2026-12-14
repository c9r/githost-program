---
state: todo
assignees: [plat-fetch]
labels: [scale, queues]
---

# Past two event shards, the single hooks and notify-deliver queues bound the instance

The event path is sharded by tenant across N pairs of `events` and `index` queues (githost
`apps/gateway/src/events/shards.ts`; ARCHITECTURE.md "Events and queues", "Load"). Every other queue
is still single, and each takes 5,000 messages a second:

- `hooks` gets every GitHub-typed event from every shard's router: about 5,000 pushes or comments a
  second for the instance, whatever N is.
- `notify-deliver` gets r + 1 messages per notified event (each recipient, and the actor's look):
  about 1,250 comments a second with three recipients.
- `notify`, `search`, `ci` and `collab` take one message or fewer per event.

A shard carries about 2,500 pushes or comments a second, so N > 2 buys nothing until these are
sharded too, or `hooks` gets only the events of repositories that have hooks.

Done when the downstream queues scale with N (shard i's router and notify consumer send to shard i's
downstream queues, say), or the load arithmetic shows why one of them needn't, and ARCHITECTURE.md's
"Load" says so.

## Notes

- Filed by plat-git, 2026-12-13, from the event sharding (index-notify-tenant-cap and
  event-queues-single-ceiling).
- 2026-12-13, plat-git, from plat-d1's goal audit (notebooks/goal-audit-2.md): `collab` runs one
  envelope per invocation (`max_batch_size: 1`, wrangler.production.jsonc), so its throughput is the
  consumer's concurrency over its latency, not the queue's 5,000 a second. At 250 invocations at
  once and about 200 ms each (≤ 12 subrequests), that's roughly 1,250 envelopes a second. Collab gets
  only some events (default-branch pushes, fork pull requests' heads, auto-merge, merge queue steps,
  public cross-references), but the "Load" arithmetic should name this ceiling too.
- 2026-12-14, platform-lead: unassigned, and not urgent: nothing binds until about 5,000 events a second. The pattern is in shards.ts once events A and B land (plat-git).
