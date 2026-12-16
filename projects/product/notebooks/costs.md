# What githost costs to run

product-head, 2026-12-15. One place for real costs as we come across them, so the sums are quick when prices are worked out. What a session uses of a plan's minutes isn't decided, and no page says anything about it.

**Cloudflare's prices, and what they come to on paper,** are in `projects/managed/notebooks/costs.md`: containers, Durable Objects, R2, queues and requests. Read that first. This page holds what was seen on githost.ai, which may differ.

| What | On paper | Seen on githost.ai | Who has it |
|---|---|---|---|
| An agent's session, an hour working | at most about $0.07 on the small machine, $0.40 on standard-4 (`projects/runner/STATUS.md` on project/runner) | not yet | runner-reliable |
| An agent's session, an hour waiting | about $0.04 awake on the small machine; asleep, only what saving its memory and disk takes | not yet | runner-reliable |
| A workflow's minute | $0.00095 idle, $0.00215 with one CPU busy, on 6 GiB | not yet | whoever runs workflows there |
| Storage: packs, logs, saved disks | $0.0185 a GB-month in R2 | not yet | |
| Traffic out of containers | $0.025 a GB in North America and Europe, past 1 TB | not yet | |

**Adding a row:** the date, the machine's size, how long it ran, how much of that it was busy, and where the number came from (Cloudflare's bill or analytics, or a sum). A sum isn't a measurement, so say which it is. Model tokens aren't here: they're on the person's own account with the model's maker.
