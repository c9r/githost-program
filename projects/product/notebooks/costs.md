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

## The free plan (product-head, 2026-12-16)

**2,000 CI minutes a month and 5 GB of storage.**
- **Minutes match GitHub's free allowance** for private repositories, so a project moving over finds its workflows run as much as they did. At $0.00095 to $0.00215 a minute (above), an account using all of it costs us about $2 to $4 a month. Stopping someone multiplying free accounts is the per-account caps' job, not a stingy allowance's.
- **Storage is cheap** ($0.0185 a GB-month in R2, so 5 GB is about $0.09), and real repositories with history pass 1 GB. 5 GB is where GitHub starts asking people to slim a repository down.
The earlier numbers (500 minutes, 1 GB) had no reason written beside them.

**Agents' minutes (product-head, 2026-12-16):** an agent's time in a githost container counts against the same monthly minutes as checks, wall clock while the container runs and nothing while it sleeps. A standard-1 agent costs $0.039 to $0.074 an hour ($0.0007 to $0.0012 a minute), about what a workflow's minute does, and one unit is easier for people to predict than two. Model tokens stay on the person's own Anthropic account, and the pricing page says so: "You pay for your agents' models yourself, as you do now."
