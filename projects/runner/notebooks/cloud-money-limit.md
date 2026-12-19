# The monthly limit on what cloud machines cost

*runner-lead, 2026-12-18. For whoever builds it: platform builds the limit, runner builds githostd's ending. The
requirement is requirements.md §3 on project/product. Read from Cloudflare's docs; no query was run on the real account.*

## How it counts

The time a machine runs, times githost's own hourly rate for its size. The rate is an instance setting. Its default is
Cloudflare's price for that size running flat out, so an idle machine is counted high and the limit stops early rather
than late. The page shows the number and its rate. It's a limit, not a bill.

That needs no CPU reading from githostd and no later correction that changes a total someone has already seen.

| Size | Memory, disk, vCPU | Idle, per hour | Flat out, per hour |
|---|---|---|---|
| standard-1 | 4 GiB, 8 GB, ½ | $0.038 | $0.074 |
| standard-2 | 6 GiB, 12 GB, 1 | $0.057 | $0.129 |
| standard-3 | 8 GiB, 16 GB, 2 | $0.076 | $0.220 |
| standard-4 | 12 GiB, 20 GB, 4 | $0.113 | $0.401 |

Worked out from the prices below; data sent out isn't in them. "Idle" is no CPU at all, the floor. If most sessions turn
out to sit idle on standard-4, flat out is over three times too high, and the default rate should come down from real use.

## What Cloudflare charges

Past the amounts included in the plan ([Containers pricing](https://developers.cloudflare.com/containers/platform/pricing/)):

- Memory: $0.0000025 per GiB-second, for the size started, as long as it runs.
- Disk: $0.00000007 per GB-second, the same way.
- CPU: $0.00002 per vCPU-second, only for what's used ([since November 2025](https://developers.cloudflare.com/changelog/post/2025-11-21-new-cpu-pricing/)).
- Data sent out, R2 included: $0.025 per GB in North America and Europe, $0.05 in Oceania, Korea and Taiwan, $0.04 elsewhere.
- Charged for every 10 ms running, from the start until the machine sleeps.
- The included amounts belong to the whole Cloudflare account, so they don't come off any one customer's figure.

## What Cloudflare reports

[The GraphQL dataset `containersUsageAdaptiveGroups`](https://developers.cloudflare.com/analytics/graphql-api/tutorials/querying-container-metrics/)
gives CPU seconds, allocated memory and disk in byte-seconds, and bytes sent, down to the minute. It counts the small
virtual machine around the container, which nothing inside can see. Cloudflare calls it the one to use for estimating a
bill. `containersMetricsAdaptiveGroups` is the container's own processes only, so it isn't the bill.

It's for whoever runs the githost: the real cost beside what was counted, so a wrong rate shows. Both datasets filter and
group by container labels, and
[`ctx.container.start()` takes labels](https://developers.cloudflare.com/containers/api/durable-object-container/).

Not checked, and needed for that figure but not for the limit:

- whether labels given to `start()` are the ones the usage dataset shows;
- how late its rows arrive. The docs pages read say nothing about it.

One labeled container on the real account and a few queries answer both.

## githostd's ending

At the limit a running session is told, has ten minutes to finish, saves its work with unfinished changes included, and
sleeps with the limit as its cause. Remote Control sessions too. Ten minutes is a guess: time the save of a large
checkout when this is built, and change it if it needs more.
