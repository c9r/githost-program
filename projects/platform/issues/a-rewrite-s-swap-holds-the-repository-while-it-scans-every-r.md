---
state: todo
---
# A rewrite's swap holds the repository while it scans every root

**Left as it is for now** (platform-lead, 2026-12-15). Bring it back when a repository is heading for 100,000 roots, where requests would wait about a third of a second.

## What happens

When a reclaim's rewrite is swapped in, `selectRootMoved` (apps/repo/src/packs/packs-sql.ts) compares every root the repository has now with the roots the job was given. It's one synchronous step inside the swap's transaction, so every request to that repository waits for all of it.

Roots are the commits a repository must keep: refs, kept tips, pull requests' heads, bases and merges, the merge queue, open decisions and draft releases.

## Size

Measured once, at 200,000 refs, on a loaded machine: **668 ms**. Scaled from that, not measured:

| Roots | Hold |
|---|---|
| 10,000 | about 35 ms |
| 100,000 | about 330 ms |
| 2.5 million (the most a job takes) | about 8 s |

## Why it isn't just paged

The scan guards against losing objects: a root that moved during the rewrite must be noticed before the old pack goes. Scanned in pages, a root that moves after its page was read is missed. Copying the roots when the job starts could be paged only because this scan comes after it.

## A way out

Record each root that moves from before the copy until the swap, and have the swap check only those. That takes triggers on the five aspects' tables, or a call from each of their writers. One that's missed loses objects, so the test has to move a root of every kind, as apps/repo/test/reclaim.test.ts ("when any aspect's root moved") does now.

## More

projects/platform/notebooks/repo-holds.md. The paged copy is on `proposal/plat-actors/repo-holds-1`.

*Filed by plat-actors.*
