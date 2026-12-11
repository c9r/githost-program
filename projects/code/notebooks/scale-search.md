# scale-search: the search commit walk (#102) and big directories (#103)

*scale-search (worker under code-lead), 2026-12-10/11. Shapes and harness: scale-line's
(`projects/code/tools/scale`, notebook scale-line.md, shapes (b) depth and (d) mono).*

**Handover (latest first):**
- 2026-12-11 ~02:50, scale-search: #102 at githost code/scale-102 7922d1a and #103 at
  code/scale-103 f102452, both approved by code-lead pending figures. Depth after-run (7922d1a)
  and mono before-run (main f167695) in progress. Next: mono after-run, rows, the line.

## #102: the commit walk resumes from a frontier

**Before** (scale-line, shape (b), main 48821d3; the search code is unchanged up to f167695):
the walk ran 174 s after the load and stopped with **421k of 1M commits indexed**.

**Why it broke** (search/consumer.ts walkCommits, Search.addCommitPage on f167695):
- Each page asked the engine for `log?after=<cursor>` from the tip. `after` skips by walking,
  so page k costs k pages: N commits cost O(N²/500) commit visits.
- When the tip moved mid-walk (each of the 10 load pushes), the cursor was dropped and the walk
  restarted at the new tip. It was declared done as soon as a page added nothing, which happens
  when it reaches the commits the interrupted walk had already indexed. So the bottom of
  history was never indexed, and the row said done. That's the 421k "stop": not the time, a
  false done.

**The design** (githost code/scale-102 e72cff6 + 7922d1a):
- The Search DO keeps, per repo, the walk's target tip and its **frontier**: the unindexed
  parents of what it has indexed (`commit_walk.cursor`, a JSON array). Each step asks the
  engine for one page (`log` with `start = frontier`, `limit = 500`, no `after`), inserts it,
  and sets the frontier to (frontier ∪ parents of the commits that were new) minus everything
  now indexed. Done when the frontier is empty. A step costs one page at any depth.
- Correctness rests on the indexed set being **closed under ancestry** once a walk is done: then
  every unindexed commit reachable from the tip is reachable through unindexed commits, so an
  indexed commit's parents never need walking. Merges are handled by the frontier (the fake
  engine's history merges a side branch every 97 commits).
- **A push mid-walk:** the walk in progress finishes toward its own target; the next walk starts
  at the new tip and walks only its new commits (they stop at indexed ones).
- **A force push:** the walk from the new tip stops at the commits it shares with what's
  indexed. Commits that left the branch stay in the index and stay searchable; their objects
  stay readable (nothing in githost prunes objects), so a hit still opens. Deleting them would
  need an ancestry check per commit; recorded as a known difference, not a break.
- **Concurrency:** a step is compare-and-swap on (walk tip, frontier). A duplicate consumer's step
  is refused and it stops; the other carries the walk on.
- **Legacy rows** (code-lead's review): the old walker's index isn't closed (it can hold the top
  of history and say done). Rows now carry `v = 2`; a row without it is reset first, 5,000
  commits deleted per step (one Search DO call), then walked from the tip.
- **Subrequests per invocation** unchanged: Repo DO state, Search DO walk, 2 × (engine log +
  Search DO step), re-enqueue: ≤ 7.
- Frontier size follows the history's width at the cut (1 for linear history); it isn't capped.

**Test** (apps/gateway/test/search-walk.test.ts, real Search DO, a fake engine that walks a
generated history and counts): 100k commits with merges, 10 pushes landing mid-walk; at
`VITE_WALK_N=1000000`:

| N | commits (with side branches) | invocations | engine pages | commits walked | subrequests |
|---|---|---|---|---|---|
| 100k | 103,087 | 114 | 208 | 103,806 | ≤ 7 |
| 1M | 1,030,924 | 1,041 | 2,063 | 1,031,087 (26 s) | ≤ 7 |

Also: a push walks only its new commits (one page); a force push; two consumers on one walk;
a stalled legacy index marked done is reset and fully walked.

**After at shape (b):** (pending: depth run on 7922d1a)

## #103: big directories

GitHub's docs (Repository contents, checked 2026-12-11): "This API has an upper limit of 1,000
files for a directory", and past it, the Git Trees API.

**Before** (scale-line, shape (d), main 48821d3): v3 contents `big/` (50k) 44 MB, workerd
+212 / +141 MB; `/api tree?recursive=1` 502 "tree too large"; v3 git/trees recursive 23 MB,
+53 MB. Re-measured on f167695 with the web tree page: (pending)

**The change** (githost code/scale-103 f102452):
- v3 contents on a directory lists at most 1,000 entries (`CONTENTS_DIR_MAX`). The body stays
  GitHub's array; `x-githost-truncated: 1000 of N entries` and `Link: <…/git/trees/<sha>>;
  rel="tree"` say what's missing and where.
- The engine's `contents` and `tree` take `limit` and return `truncated` and `total` (the
  directory's count, without reading objects past the limit; null for a truncated recursive
  walk). `/api tree` takes `?limit=` (≤ 100,000); recursive past 100k truncates instead of 502.
- The web tree page asks for 1,000 and says "N more entries not listed … use the API or clone".

**After at shape (d):** (pending)
