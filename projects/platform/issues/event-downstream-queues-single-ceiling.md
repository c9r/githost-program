---
state: done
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
- 2026-12-14, plat-fetch: taken. The plan is to shard every queue past the router by the event shard (ci,
  collab, notify, notify-deliver, hooks, hook-deliveries, search), with only `wake` and `dead` left
  single. Each of ci, collab and search takes up to one message per event, so each of them binds the
  instance at about two shards, just as hooks does. Sharding all of them with one mechanism is simpler
  than filtering hooks and then still having three more queues that bind. Consumers send their
  follow-ups to their own shard's copy. Sends from outside the queues (the Repo DO's record feed,
  involvement backfill and search ask) use the repository's tenant key, as its outbox does. API
  pings and search follow-ups use the owner login's hash. An unbound copy falls back to shard 0, so a
  deployment that declares fewer copies loses throughput, never messages.
- 2026-12-14, plat-fetch: done in githost 47651106 and a01c5ec4.
  - **47651106:** every queue past the router has a copy per event shard: ci, collab, notify,
    notify-deliver, hooks, hook-deliveries, pushed (hooks-push's, landed just before) and search.
    - Shard i's router sends to shard i's copies (`shardQueue`). Consumers send follow-ups to their
      own shard (`sameShard`).
    - The Repo DO's direct sends go to its tenant's shard (`keyedQueue` with `repoKey`), as its
      outbox does. Pings, account notices and search follow-ups go to the owner login's shard.
    - An undeclared copy falls back to shard 0, so the deployment loses throughput, never messages.
    - Only `wake` (one message per agent between takes) and `dead` stay single. The admin reindex
      sends each page to shard 0 in one sendBatch, because spreading it would cost a subrequest per
      shard.
    - ARCHITECTURE "Shards" and "Load" give the per-shard arithmetic: notify-deliver is the first
      per-shard ceiling (about 1,250 notified comments/s with r = 3) and collab is about
      1,250 envelopes/s, and both scale with N now.
    - Local wrangler declares shard 1 of each. `render.ts` SHARDED renders them for self-hosting.
    - Audit-log patterns in tests/api accept `-<i>`.
  - **a01c5ec4:** `sendClose`, from "Closes #n", landed on main while this was in review and still
    sent to shard 0. shards.test.ts now reads every gateway source and refuses `env.<sharded binding>`
    other than an undefined check (only metaapi's reindex is exempt), so the next new send can't
    regress this silently.
  - **Tested with N = 2:** the gate's two-shard serves pass:
    - api/1, api/2 (webhooks, notifications, collab, search, ci, pushhooks), selfhost and unit on the
      rebased commit;
    - battery, web, upgrade, signin, gh, billing and serve on the commit before the rebase;
    - collab and conversations again for a01c5ec4.
  - **Unit tests:** batches.test.ts sends 100 tenants through two shards: each tenant's events stay
    in one shard of events, index and hooks, and shard s's notify delivers to shard s's
    notify-deliver. shards.test.ts covers routes per shard, the fallback, sameShard and keyedQueue.
