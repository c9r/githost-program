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

## What grows, and the fix (proposal/plat-pack/38)

A counting allocator in the engine (live heap and its peak) and logs per phase settled it:

- Live heap returns to about 1 MB after every round. Nothing leaks.
- Counting a clone's objects peaks at 22-39 MB. Writing its pack peaked at about 330 MB with one
  thread and over 600 MB with ten.
- The writing is gix's `iter_from_counts`. `gix_parallel::optimize_chunk_size_and_thread_limit`
  ignores the chunk size passed once it knows the count: it makes chunks of count/(threads*2),
  clamped to 1..=1000, so `chunk_size: 1` still meant up to 1000 entries per chunk. Each entry
  carries its object's compressed bytes, chunks run on every core, and the in-order iterator holds
  finished chunks behind a slow one. Most of a pack is resident at once, per clone.
- macOS's allocator (and glibc's) keeps the high-water mark, so concurrent clones stack it, and
  the process keeps it afterward.

The fix: `write_counts` looks up each count's location, sorts by pack and offset, and makes each
entry (`Entry::from_pack_entry`, else `from_data`) just before `FromEntriesIter` writes it, in the
request's thread. A clone now holds about one upload part plus its largest object. On the program
repository with the harness:

| | anon per round (MB) | peak | seconds per round |
|---|---|---|---|
| before, 4 concurrent clones | 1037, 1808, 2209, 2441, 2472, 2491 | 2586 | 7.8-11.9 |
| after, 4 concurrent clones | 208, 268, 279, 263, 267 | 284 | 4.7-6.3 |
| after, 8 concurrent clones | 372, 560, 500, 365 | 571 | 7.8-9 |

It is faster as well: the old chunking bought no parallelism that mattered against the upload.

The test, `crates/engine/tests/memory.rs`, runs the built binary against a fake gateway on a
synthetic 62 MiB repository (2,000 random 32 KiB blobs), with 4 rounds of a push plus 4
concurrent full clones, and samples `/memory` every 20 ms. Its bound is 64 MiB plus two upload
parts per clone (192 MiB); growth between the first and last round is held under 64 MiB.
Old code: peak 498 MiB, rounds 324/411/407/497, so it fails. Fix: peak 149 MiB, rounds
118/134/134/148, so it passes. It takes about 60-80 s in the dev profile.

Left as is: the two other `thread_limit: None` sites, the index traverse of a pushed pack and
`count()` (chunk 50). Counting measured 22-39 MB.

## Open

- The gateway workerd's 1.9 GB on the dogfood. Not measured yet: the harness uses a fake gateway.
  Each clone uploads its whole pack to the gateway's /internal/packs in 16 MiB parts, which the
  fix doesn't change, so whether workerd holds those parts is a question about the gateway, not
  about the engine's memory.
