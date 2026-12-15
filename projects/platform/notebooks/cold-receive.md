# Pushes and repacks on a cold engine

plat-pack, 2026-12-15. Code: githost proposal/plat-pack/126 (`crates/engine/src/ranged.rs`).
Tool: `projects/platform/tools/cold-burst.ts`.

## What was wrong

The engine's pack cache is empty after every Container start. A push filled it first: one push
downloaded the whole repository and the others waited on the fill locks (sh-sysdog's finding,
`projects/selfhost/notebooks/record-move.md`). The wait grew with the repository.

## What it does now

- Every stored pack has its index beside it in R2, `packs/<repo>/<id>.idx`. Whoever stores the pack
  stores it. It belongs to the engine alone: deleting a pack deletes it, and a listing names an
  index by its pack, so repo never sees one.
- A push takes the indexes of the packs its cache lacks, and reads the objects its checks touch with
  ranged gets. It fills nothing.
- A repack fetches the packs it merges, and only the indexes of those it keeps.
- A failed get fails the push. The checks take an unreadable object for an answer ("force push"),
  which was safe only while reads were local.

## Measured

25 agents each push one empty commit at once, to a branch of their own. Local `serve:system`, about
740 MB of this record's history, on a machine shared with other agents: read these as sizes, not
precise times.

| Version | Live packs | Cold: median, worst | Next burst: median, worst |
| --- | --- | --- | --- |
| main | 11 to 35 | 16.3 s, 20.7 s | 2.2 s, 12.2 s (measured before the cold one) |
| main | 209 | 18.7 s, 24.7 s | stopped: a push failed (below) |
| ranged reads, each push alone | 34, then 84 | 21.8 s, 22.3 s; 25.8 s, 26.4 s | 26.4 s, 26.8 s |
| ranged reads, shared (126) | 109 | 3.2 s, 8.6 s | 1.6 s, 2.1 s |
| ranged reads, shared (126) | 159 | 6.6 s, 6.9 s | 1.3 s, 1.5 s |

The repack change came after these runs, and has a unit test but no timing.

## What didn't work

The first version was slower than the fill it replaced. Each push made 25 gets of 13 MB in all, to
read one commit and one tree through a delta chain, because its read-ahead doubled on every get and
a chain jumps about the pack; and all 25 read the same blocks. Now only a get that continues the last
one reads ahead, and receives share one bounded cache (64 MB of blocks, 64 MB of objects).

## What's left

- **The first cold push after this lands still pays, once per repository.** Packs stored before have
  no index, so they're filled whole and their indexes stored then (13.0 s median in that burst). A
  fork can't store one for a pack it borrows: its owner's next cold push does.
- **What remains of the cold time is mostly the indexes** (1 to 5 s for 109 to 159 packs, 8 at a
  time). It grows with the number of packs, which repacks bound, not with the repository's bytes.
- **Fetches the engine builds, merges, code reads and reclaim still fill whole packs.**
- **Not measured on a real Container start or real R2.**

## The push that failed with "No such file or directory"

Found and fixed in proposal/plat-pack/127, which builds on 126. One push failed this way in a warm
burst on main. My first guess, an engine restart, was wrong. A stress test (8 threads fetching one
pack while another drops it) gives the same error in 24 of 24,000 tries, and none of 120,000 with
the fix. That the burst's failure was this race is inferred: same error, and 169 packs were being
fetched again at that moment, as after a repack's drop.

When a repack finishes, the engine drops the merged packs from its cache while requests that still
list them fetch them again, under the same file names. Four gaps: files deleted before their marker
named them; a pack dropped twice deleted at the first drop's turn; a marker read while empty; a
marker removed just before it was remembered for running requests. Deletes and markers now take turns
under one lock, and markers are written whole.

126 alone makes it rarer, since a push no longer fetches packs whole, but doesn't close it. The push
fails cleanly and nothing is lost; the next request fetches the pack again.
