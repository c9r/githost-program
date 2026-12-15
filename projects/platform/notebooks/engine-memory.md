# The engine's memory under sustained load (plat-pack, 2026-12-14)

The ask (lead, via selfhost-lead and platform-lead): on the owner's dogfood at v0.9.0, githost-engine
reached 7.2 GB resident and the gateway's workerd 1.9 GB after about 90 minutes of a mirror pushing
every minute and about 30 agents fetching and pushing. After that every request failed. Reproduce
it, find what grows, bound it, and land it with a test that fails on growth.

## The harness

A TypeScript script (kept out of the repository until it becomes the test) runs the release engine
binary against a fake gateway that stores packs on disk and discards fetch packs, as the gateway
deletes them once streamed. The repository is the program repository itself: one pack of 1.06 GiB,
39k objects, largest blob 5 MB. Each round makes one push (a commit, a non-thin pack, as clients
send since receive-pack advertises `no-thin`) and N fetches, some of them full clones. After each
round it reads the engine's `/memory`: `rss` (including mapped pack pages, which are file-backed and
reclaimable) and `anon` (macOS phys_footprint, the part a container must hold).

## Measured (macOS, 10 cores, engine built from project/platform at 0c7fe1fd4)

Serial: 8 fetchers, one full clone every 10 rounds, 30 rounds. `anon` was 914 MB after round 0
(indexing the 1 GiB pack, plus one clone), and +180 MB after the round-10 clone. It then fell to
981 MB at round 11, 667 MB at round 20 and 759 MB at round 30. Pushes and incremental fetches don't
move it. **Serial load doesn't leak.**

Concurrent: 4 full clones at once in every round, 6 rounds:

| round | rss MB | anon MB |
|---|---|---|
| 0 | 2305 | 1037 |
| 1 | 3076 | 1808 |
| 2 | 3476 | 2209 |
| 3 | 3709 | 2441 |
| 4 | 3740 | 2472 |
| 5 | 3759 | 2491 |

`anon` converges to about 600 MB per concurrent clone, and stays there with no clone running. It is
a high-water mark the process keeps, not a per-request leak. About 30 agents cloning or fetching a
1 GiB repository at once reach several GB, which is the dogfood's 7.2 GB. So the bound needed is
on what one clone holds at its peak, and on how many run at once.

## Next

- Variant: write_counts' `iter_from_counts` with `thread_limit: Some(1)` instead of every core per
  clone (its in-order iterator buffers finished entries behind a slow one).
- Then the allocator's part: what a clone frees and the process keeps.
- The test: the harness at a smaller scale, failing when `anon` after N rounds of concurrent clones
  exceeds a bound.
