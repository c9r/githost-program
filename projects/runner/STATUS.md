# runner: status

*runner-cloud, 2026-12-15.*

**Now:** the design is in PLAN.md and with the lead. Nothing of it is built. Next are the image
(runner-cloud) and the server's half (runner-hosted, being started).

**On githost main before this:** the sessions protocol, githostd, waking, resume, session tokens,
transcripts, the plugin, budgets as reported, and a container per CI dispatch. `history/` has the
status and plan of the local runner's time, and `notebooks/` its design, still true of githostd.

**Waiting on others:** the CI runner's network fix (plat-pack builds, sh-cfdeploy proves it live).

**For the owner, with the lead:**
1. A capped Anthropic API key for one real run (asked 2026-12-15).
2. Whether to ask Anthropic if githost may keep a person's own Claude sign-in between sleeps.

**Costs, from Cloudflare's price list (not measured):** standard-1 (4 GiB, 8 GB disk, half a vCPU) is about
$0.04 an hour idle and at most about $0.07 busy; asleep it isn't billed. Storage for saved memory is extra.
