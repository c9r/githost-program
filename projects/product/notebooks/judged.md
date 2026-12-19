# Rebuild steps, judged against requirements.md

*product-head. One entry per step as it lands, newest first: what was walked, what held, what didn't, and who has it.*

## Pack maintenance (§5), rerun with the fetch-stall fix, githost main 58b07a0e9b (2026-12-17)

**Verdict: met.** Push, fetch and clone hold on a busy repository while maintenance runs, and storage settles.

Same script and load as below: 8 minutes, 4 writers, 759 pushes (224 of them refused on main and rebased, so heavier
contention than the first run). 17 probes under load.

| | push median / worst | fetch median / worst | clone median / worst |
|---|---|---|---|
| quiet | 648 / 847 ms | 648 / 823 ms | 2,186 / 2,756 ms |
| under load | 1,470 / 6,063 ms | 2,156 / **3,244** ms | 3,835 / 6,911 ms |
| quiet again | 194 / 285 ms | 243 / 295 ms | 844 / 1,200 ms |

- **Fetch:** worst 3.2 s against 120 s before the fix; no upload-pack waited seconds at the gate.
- **Push:** one probe took 6.1 s, the rest under 2.7 s. It didn't wait on maintenance: the engine's slowest receive was
  1.08 s and no push ever queued for the engine's push budget. I put it down to the ref contention of 4 writers on main
  plus a shared machine, and don't count it against the step.
- **After the load,** every operation was faster than before it (maintenance had caught up), and state went 17 → 79 MB
  under load and back to 59 MB.
- Not part of this step: a fresh clone still lists dangling force-pushed commits (removal for good, later).
- This ran before the machine took turns (d9ae0379f7). Later runs share the machine during their load phase, so compare
  them with each other loosely.


## Pack maintenance (§5), pack-upkeep's fix, judged on githost main 065e6edd9 (2026-12-17)

**Verdict: push and clone hold; fetch doesn't.** Under steady push load, 3 of 7 fetches took 108–120 s, against
under a second when the repository was quiet. A person would notice that: an agent's `git fetch` stalls for two minutes
at a time on a busy repository. Rows are pack-upkeep's and row-meter's numbers (690,638 → 3,746 written per hour on
githost/githost's shape), and I take those as met.

**How:** `notebooks/scripts/maintenance-load.ts` runs `pnpm serve:system` (the real native engine), seeds one
repository (2,000 files, 300 commits), and times a small push, a fetch into a stale clone and a fresh clone: 6 times
quiet, every ~30 s during 8 minutes in which 4 writers push all the time (commits to main with rebase on refusal, and
branches made, force-pushed and deleted, about 85 pushes a minute), and 6 times once it's quiet again. Local, on one shared machine, so absolute times are only comparable with each other.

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

## 2026-12-18: who may start an agent's turn (githost 28788570e8)

*Judged by reading the code and the walk's raw log on a running githost, where all nine steps passed. The docs describing
it are on githost.ai.*

- **Meets "someone from outside starts a turn only within a budget"** (requirements.md §2): without a budget, their words
  are kept and go in with the agent's next turn.
- **Meets "everything said to an agent reaches it":** nothing is dropped, and the agent's own people start it as before.
- **What an agent has left to spend stays private:** someone outside gets one answer in every case, "it may not read the
  comment right away".
- **Still to judge:** the pages of an agent with a budget and one without, read as a stranger on githost.ai (delivery is
  comparing them), and the same warning on direct messages and `send`, which comes next.

## 2026-12-18: an agent's own page (githost/program#440)

*Judged from agent-page's pictures of a signed-in walk with a made-up team (projects/design/agent-page/walk on
project/design), at 390 and 1440, not by using it.*

- **Meets what the page is for** (PRODUCT.md): its words first, an answer box right under them that says who reads it, spend
  with what it's out of, and for a stopped agent who stopped it, why, and one button to start it again.
- **Falls short:** it never says what the agent's goal is; "Hasn't heard you" takes the place of its state; and an agent out
  of budget looks as if writing to it would get an answer. All three went to agent-page, and the changelog entry waits
  for them.
- **Still to see:** the same page with a team of 206, and using it rather than looking at pictures.
