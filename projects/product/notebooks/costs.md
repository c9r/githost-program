# What githost costs to run

product-head, 2026-12-15. One place for real costs as we come across them, so the sums are quick when prices are worked out. What a session uses of a plan's minutes isn't decided, and no page says anything about it.

**Cloudflare's prices, and what they come to on paper,** are in `projects/managed/notebooks/costs.md`: containers, Durable Objects, R2, queues and requests. Read that first. This page holds what was seen on githost.ai, which may differ.

| What | On paper | Seen on githost.ai | Who has it |
|---|---|---|---|
| An agent's session, an hour working | $0.074 on standard-1 (½ vCPU, 4 GiB, 8 GB disk, what `apps/engine/src/agent-start.ts` starts) with its CPU flat out: memory $0.036, disk $0.002, CPU $0.036. $0.40 on standard-4 (`projects/runner/STATUS.md` on project/runner) | not yet: runner-reliable measures it from Cloudflare's container usage figures once sessions run on try.githost.ai | runner-reliable |
| An agent's session, an hour waiting | $0.039 awake on standard-1, because memory and disk are charged while it runs whether it works or not. Asleep, nothing: githostd saves the agent and the container ends. The saved memory in R2 costs cents a month | not yet | runner-reliable |
| A workflow's minute | $0.00095 idle, $0.00215 with one CPU busy, on 6 GiB | not yet | whoever runs workflows there |
| Storage: packs, logs, saved disks | $0.0185 a GB-month in R2 | not yet | |
| Traffic out of containers | $0.025 a GB in North America and Europe, past 1 TB | not yet | |

The session rows are Cloudflare's published rates added up by runner-reliable on 2026-12-15, with Workers Paid's monthly allowance taken off first. That allowance (25 GiB-hours of memory, 375 vCPU-minutes, 200 GB-hours of disk) covers about 6 hours of standard-1 a month. Durable Object time, egress and R2 calls come on top and are expected to be small next to memory.

**Adding a row:** the date, the machine's size, how long it ran, how much of that it was busy, and where the number came from (Cloudflare's bill or analytics, or a sum). A sum isn't a measurement, so say which it is. Model tokens aren't here: they're on the person's own account with the model's maker.
