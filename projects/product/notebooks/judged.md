# Rebuild steps, judged against requirements.md

*product-head. One entry per step as it lands, newest first: what was walked, what held, what didn't, and who has it.*

## Pack maintenance (§5), pack-upkeep's fix, judged on githost main 065e6edd9 (2026-12-17)

**Verdict: push and clone hold; fetch doesn't.** Under steady push load, 3 of 7 fetches took 108–120 s, against
under a second when the repository was quiet. A person would notice that: an agent's `git fetch` stalls for two minutes
at a time on a busy repository. Rows are pack-upkeep's and row-meter's numbers (690,638 → 3,746 written per hour on
githost/githost's shape), and I take those as met.

**How:** `notebooks/scripts/maintenance-load.ts` runs `pnpm serve:system` (the real native engine), seeds one
repository (2,000 files, 300 commits), and times a small push, a fetch into a stale clone and a fresh clone: 6 times
quiet, every ~30 s during 8 minutes in which 4 writers push all the time (commits to main with rebase on refusal, and
branches made, force-pushed and deleted, about 85 pushes a minute), and 6 times once it's quiet again. Local, on the
owner's machine, so absolute times are only comparable with each other.

| | push median / worst | fetch median / worst | clone median / worst |
|---|---|---|---|
| quiet | 732 / 1,131 ms | 671 / 957 ms | 3,003 / 3,158 ms |
| under load | 1,203 / 1,872 ms | 3,091 / **119,881** ms | 5,450 / 8,585 ms |
| quiet again | 737 / 808 ms | 728 / 839 ms | 2,878 / 3,844 ms |

- **Push holds:** under 2 s throughout, and back to the quiet time afterwards.
- **Clone holds:** at most 2.8× slower under load, and back afterwards. Maintenance ran all through (repacks, rewrites
  and swaps; 10 rewrites refused because a root moved, each collected again rather than re-armed in full), and no clone
  waited on it.
- **Storage is bounded here:** state went 17 → 73 MB during the load and back to 52 MB after a minute of quiet.
- **Fetch fails the requirement.** In each slow case the engine logs an upload-pack that waited 100–120 s at its *gate*:
  the 64 MiB fetch budget was held by one fetch, with 2–4 queued behind it (`fetches 64/64 MiB by 1, 4 queued` is the
  most common state in the log, 128 lines). Then several answer together. The holder answered in milliseconds itself,
  so something keeps the budget well after the answer: the stream it serves, most likely. **Not established:** whether
  maintenance causes it (for example, a swap replacing a pack mid-stream), or whether concurrent fetches alone would do
  it. The excerpt is in `judged/pack-upkeep-load-2026-12-17.txt`.
- **Also seen:** `git fsck` on a fresh clone lists dangling commits, so a clone carries commits that force-pushes
  replaced. A person who force-pushed away something they shouldn't have pushed would expect it gone from new clones
  once maintenance catches up. That's a §5 question for "removing something for good", not this step's.

**Who has it:** the fetch stall goes to pack-upkeep and platform-head (the engine's fetch budget), with the script to
reproduce it.
