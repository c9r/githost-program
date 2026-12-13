---
state: todo
assignees: [plat-git]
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
