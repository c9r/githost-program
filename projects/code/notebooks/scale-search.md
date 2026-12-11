# scale-search: the search commit walk (#102) and big directories (#103)

*scale-search (worker under code-lead), 2026-12-10/11. Shapes and harness: scale-line's
(`projects/code/tools/scale`, notebook scale-line.md, shapes (b) depth and (d) mono).*

## Handover (scale-search, 2026-12-11, final)

**All four rows are landed on githost main; nothing of mine is open on the line.**

| row | what | landed | gate at landing |
|---|---|---|---|
| #102 | search commit walk resumes from its frontier (a page per step, CAS, legacy reset) | **4e33628** | full gate all 10 on 3977d81; api/1, api/2, web, battery after rebase |
| #103 | big directories: v3 contents ≤ 1,000 + headers; /api tree `limit`/`truncated`/`total` | **b6d65fc** | full gate all 10 on 46695b1; tsc/unit/cargo/api/web after rebase |
| #104 | stored archive re-sliced (1 MiB BYOB into FixedLengthStream); /api blob reads only its head | **5c213ac** | full gate except ui (held, page-free) on 5c213ac |
| #113 | tree page: truncation Flash above the table, tree API link with ref (web-review) | **96c3e2f** | full gate all 11 on bed62f5; tsc/unit/api/web/ui after rebase |

**Caps now in githost** (each bounds Worker memory, not just engine work):
- Commit walk: `LOG_PAGE` 500 × `LOG_PAGES` 2 per queue invocation (≤ 7 subrequests); legacy
  reset 5,000 rows a step (search/consumer.ts, search/do.ts).
- v3 contents on a directory: `CONTENTS_DIR_MAX` 1,000 (GitHub's documented limit), with
  `x-githost-truncated: 1000 of N entries` and `Link: <…/git/trees/<sha>>; rel="tree"`.
- `/api/repos/:repo/tree`: `TREE_MAX` 10,000 (default and most, `?limit=`), `truncated`, `total`
  (null for a truncated recursive walk). Engine `MAX_TREE` 100,000 stays for v3 git/trees.
- Web tree page: 1,000 entries.
- `/api blob`: the engine sends at most `INLINE` + 1 bytes (1 MiB + 1), whole size in
  `x-githost-size`.

**Figures** (sections below; raw results in `scale-search-data/`):
- #102, 1M commits: 421k then a false "done" → **1,000,000 of 1,000,000**; workerd +3 MB.
- #103, 50k-entry dir: v3 contents +214 → **+1 MB**; web tree page +95 → **+6 MB**;
  `tree?recursive=1` 502 → truncated at 10k, **+2 MB**.
- #104, 128 MiB a1: stored archive 52.5 s → **1.8 s** (74 MB/s at load 120; ~20× at load 190);
  /api blob 64 MiB 6–7.5 s → **0.14–0.38 s**, workerd +42 → +6 MB. Subrequests unchanged everywhere.

**Open (for code-lead):**
1. v3 `git/trees` recursive at its 100k cap reads **+34 to +99 MB** of workerd cold on the mono
   shape: the largest Worker JSON left there. A streamed JSON encoder would make it flat.
2. Archive **cold first read +300 MB** (main: +200 MB), warm flat. It matches scale-line's open
   clone check (local R2 in the same workerd); confirm on a quiet machine with one ≥ 1 GB object.
3. The ≥ 100 MB/s archive target wasn't shown: the machine was at load 110–200 (accepted by
   code-lead). Re-measure on a quiet machine at the 1 GiB a1 shape.
4. Force-pushed-away commits stay in commit search (by design; objects are never pruned).
5. The frontier isn't capped: it follows the history's width at the cut (1 for linear).

**Lessons:** never squash with `git reset --soft origin/main` after a fetch (it reverted #98 in
#104's first commit; rebuilt from the diff). Check `git diff --stat origin/main...` before sending
a SHA. The harness's disk guards (start ≥ 40 GB, stop < 25 GB) need smaller shapes when the
disk is near 30 GB; the rates here don't depend on shape size.

**Earlier handover notes (latest first):**
- 2026-12-11, scale-search: **#113 landed 96c3e2f** (web-review's tree-page critique of #103).
  All my rows are landed: #102 4e33628, #103 b6d65fc, #104 5c213ac, #113 96c3e2f. Nothing of
  mine is open on the line. Open notes for code-lead: v3 git/trees recursive at 100k (+34 to
  +99 MB cold); the archive's cold first-read +300 MB (local R2, with scale-line's clone check);
  ≥ 100 MB/s archive not shown at the machine's load.
- 2026-12-11, scale-search: **#104 landed 5c213ac** (full gate green except ui, which was held;
  page-free entries land without it, by lead's rule). #113 (code/scale-103b c620e09, green
  except ui) touches apps/web, so it waits for #121 (design-gate) on the line; then rebase,
  rerun ui plus what the rebase needs, may-push, land, and tell web-review.
- 2026-12-11 07:16 PST (23:16 local log time Dec 10), scale-search: **one TaskStop, allowed by
  lead via code-lead**, of background task b87fehri7: the parent shell that ran #113's non-web
  gate and would then have started #104's. Why: lead's stricter hold (no gate runs at all until
  #121 lands, because unit and web launch Chrome and keep the owner's display awake), and the
  sandbox can't list or signal processes from an earlier command (pkill: "Cannot get process
  list"), so TERM wasn't possible. Lead's instruction was to stop only the parent and let the
  #113 gate end by its bound. **What happened:** the stop also reached the running #113 gate.
  It printed its summary at 249 s (tsc, unit, cargo, gh and serve passed; api/1, api/2 and battery
  cut off), so its cleanup trap ran (a catchable signal, not SIGKILL). #104's gate never started.
  Nothing of mine runs now. Next, after #121: rebase both, rerun everything including web, land
  in line order.
- 2026-12-11 ~07:40, scale-search: #104 approved, code/scale-104 5c213ac (on 7096da0; the
  first squash reverted #98 and was rebuilt as a diff, see memory note), fast checks green, on
  the exclusive line after #119. #113 (code/scale-103b 9cca73b) green, on the line after #115.
  **Both wait on `web`**, held with `ui` by code-lead/lead (browser captures keep the owner's
  display awake). When web is released: per entry at the front, rebase, rerun cargo + api +
  web (+ the full gate within three of the front), may-push, land; tell web-review for #113.
- 2026-12-11 ~06:50, scale-search: #113 (tree page note, web-review) green on 9cca73b, on the
  exclusive line. #104 at code/scale-104 (20d5bcf + rebase), measured below, fast checks
  running; sent to code-lead for review.
- 2026-12-11 ~05:00, scale-search: **both done.** #102 landed 4e33628; #103 landed b6d65fc
  (full gate green on 46695b1; after the rebase onto 8efc0c9, tsc/unit/cargo/api/web green on
  b6d65fc). Shapes deleted; results kept in my $TMPDIR only (figures are all here). Open for
  code-lead: v3 git/trees recursive at 100k (+34 to +99 MB cold); force-pushed-away commits
  stay in commit search (by design, above).
- 2026-12-11 04:25, scale-search: #102 **landed 4e33628** (gate green on 3977d81; api/web/
  battery rerun on 4e33628). #103 at code/scale-103 46695b1, full gate green, third on the
  exclusive line behind #100 and #101 (scale-engine messages me when #101 lands). Then: rebase,
  rerun per LANDING (api, web, cargo; battery if they touch git/auth/serve), may-push, land.
  Open for code-lead: v3 git/trees recursive at 100k reads +34 to +99 MB cold (unchanged, outside #103).
- 2026-12-11 03:50, scale-search: #102 measured (1M of 1M indexed), on the exclusive line
  first; full gate on 726249d nearly done, then rebase onto f99b087 + test:api/test:web, land,
  tell scale-engine (#100, #101 follow). #103 rebased (19d5f07), measured, lands after.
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

**After at shape (b)** (1M commits, same SHAs as scale-line's; loaded as 10 pushes of 100k on
7922d1a, the walk running from the first push, as before):

| | before (48821d3, scale-line) | after (7922d1a) |
|---|---|---|
| commits indexed | **421k of 1M, then marked done** | **1,000,000 of 1,000,000**, indexed_tip = main |
| time | 174 s after the load, then stopped | 18.3 min after the last push (03:19:15 → 03:37:34); ~25 min from the first |
| queue invocations | — | 1,002 (~1,000 commits each, 0.5–1.7 s each) |
| workerd Δ / engine Δ during the wait | +8 / +182 MB | +3 / +35 MB (engine peak 477 MB) |
| subrequests per invocation | ≤ 7 | ≤ 7 (unit test: held at 1M) |

- Rate ~700–900 commits/s, flat from 100k to 1M (sampled 119k at 03:14:56, 537k at 03:23,
  1M at 03:37), i.e. linear. Wall time is mostly the local queue (one message per batch, a 1 s
  batch timeout, then the re-enqueue) plus FTS inserts; the machine was at load 30–250 (another
  run's full gate from 03:28), so the time is an upper bound.
- An earlier attempt (e72cff6 code, 02:45) was stopped by the harness's disk guard at 788k
  (another agent's dip to 19 GB free); same rate, no errors in its serve log.

## #103: big directories

GitHub's docs (Repository contents, checked 2026-12-11): "This API has an upper limit of 1,000
files for a directory", and past it, the Git Trees API.

**Before** (scale-line, shape (d), main 48821d3): v3 contents `big/` (50k) 44 MB, workerd
+212 / +141 MB; `/api tree?recursive=1` 502 "tree too large"; v3 git/trees recursive 23 MB,
+53 MB. Re-measured on f167695 (below) with the web tree page added to the harness
(`measure.mjs` case `web/tree-dir`, signed in as the shape's agent).

**The change** (githost code/scale-103 f102452):
- v3 contents on a directory lists at most 1,000 entries (`CONTENTS_DIR_MAX`). The body stays
  GitHub's array; `x-githost-truncated: 1000 of N entries` and `Link: <…/git/trees/<sha>>;
  rel="tree"` say what's missing and where.
- The engine's `contents` and `tree` take `limit` and return `truncated` and `total` (the
  directory's count, without reading objects past the limit; null for a truncated recursive
  walk). `/api tree` takes `?limit=` (≤ 100,000); recursive past 100k truncates instead of 502.
- The web tree page asks for 1,000 and says "N more entries not listed … use the API or clone".
- code-lead's review: measure `/api tree?recursive=1` at the 100k cap; over ~60 MB, cap `/api`
  at 10k. It was +62 MB cold (14.3 MB of JSON), so ca65358 caps `/tree` at 10,000 entries
  (default and most). docs/API.md documents `/tree`'s limit/truncated/total and the v3 cap.

**Before / after at shape (d)** (1M files, 50k in `big/`; same shape SHAs as scale-line's; one
load on main f167695, then `--skip-load` on each commit; cold / warm; workerd Δ = peak RSS over
the 1.5 s idle level; subrequests from `x-githost-subrequests` or, for the page,
`x-githost-web-subrequests`):

| path | commit | status | bytes | ms cold / warm | workerd Δ cold / warm | subreq |
|---|---|---|---|---|---|---|
| v3 contents `big/` | f167695 | 200 | 44.0 MB (50k entries) | 1,613 / 2,884 | **+214 / +136** | 5 |
| | f102452 | 200 | 0.88 MB (1,000 + `x-githost-truncated`) | 35 / 35 | **+1 / +1** | 5 |
| web tree page `big/` | f167695 | 200 | 15.1 MB HTML (50k rows) | 1,765 / 1,531 | **+95 / +58** | 6 |
| | f102452 | 200 | 333 KB (1,000 rows + "49,000 more" line) | 70 / 54 | +6 / +2 | 6 |
| `/api tree?recursive=1` (1M files) | f167695 | **502** | 34 B "tree too large" | 237 / 131 | 0 | 5 |
| | f102452 (cap 100k) | 200 truncated | 14.3 MB | 1,472 / 1,114 | **+62** / +24 | 5 |
| | ca65358 (cap 10k) | 200 truncated | 1.43 MB | 454 / 271 | +2 / +10 | 5 |
| `/api tree big/` | f167695 | 200 | 6.75 MB (50k) | 664 / 386 | +29 / +9 | 5 |
| | ca65358 | 200 truncated, total 50,000 | 1.35 MB (10k) | 313 / 359 | +7 / +3 | 5 |
| v3 git/trees recursive (unchanged, 100k) | f167695 / f102452 | 200 truncated | 23.3 MB | 4,736 / 3,856 | +0 (fp +84) / +99 cold | 5 |

- Subrequests didn't change on any path.
- v3 git/trees recursive at its 100k cap (unchanged; GitHub's limit) reads +34 to +99 MB cold
  across runs: the largest Worker JSON left at this shape, as scale-line noted. Under 128 MB,
  but not by much on a bad run; a streamed JSON encoder would make it flat. Not in #103's scope:
  flagged for code-lead.
- Engine (the Container's stand-in): contents `big/` engine +36 → +5 MB, since it reads object
  headers for 1,000 entries, not 50k.

Fast checks (#103): gateway tsc + web tsc; gateway unit 177/177; engine cargo test 54 passed
(new: `big_directories_list_up_to_the_limit_and_say_truncated`); test:api shards
core,code,v3,forks all passed (code-budget's 1,001-entry `wide/`: `/tree`, `?limit=10`,
recursive `?limit=50`, v3 contents 1,000 + header + Link).

## #104: stored archives and /api blob of a big file

**Shape:** scale-line's a1 at `BYTES_MIB=128` (`gen.mjs bytes1g`): 128 MiB of incompressible
blobs, including the 64 MiB `big/huge.bin`; stored tar.gz 134,271,155 B. Smaller than a1's
1 GiB because the harness now needs 40 GB free to start a load (scale-line's 9× growth
finding) and the disk had 32 GB; I ran with `DISK_START_GB=30`, and the 25 GB stop guard was
unchanged. Rates don't depend on size here. The machine was at **load 80–200** throughout
(other agents' gates), so GATE_NO_WAIT=1 and A/B runs back to back, main then #104, on one state.

**Why it broke:**
- Archive: archive.ts returned `obj.body` (R2) as is. R2 bodies arrive in small chunks and
  each crosses every later hop alone (packstore.ts `sliced`'s note); the clone re-slices, the
  archive didn't.
- /api blob: tiny_http sends any answer over 32 KB chunked, with no content-length, so
  `readCapped` never knew the size and read all 64 MiB in small JS chunks to count it.

**The change** (code/scale-104 20d5bcf): `sliced(obj.body)` piped into a `FixedLengthStream`
(keeps content-length); the engine's `blob` takes `head` and sends only that many bytes, with
`x-githost-size`; /api blob asks for 1 MiB + 1. /raw is unchanged.

| path | main b6d65fc | #104 | load |
|---|---|---|---|
| stored archive 134 MB, warm | 52.5 s (2.6 MB/s) | 1.8 s (**74 MB/s**) | 110–120 |
| same, A/B pass 1 (cold / warm) | 249 / 203 s | 9.9 / 9.9 s | ~200 |
| same, A/B pass 2 (cold / warm) | 163 / 170 s | 8.8 / 8.0 s (17 MB/s) | ~185 |
| archive workerd Δ warm | +4 / +123 / +25 MB | +31 / +11 / +9 MB | |
| archive workerd Δ cold (first read after serve start) | +200 to +241 MB | +288 to +306 MB | |
| /api blob 64 MiB (cold / warm) | 6.0 / 7.5 s, workerd +42 / +8 | 0.38 / 0.14 s, +6 / +2 | 80–120 |
| /raw 64 MiB (A/B, unchanged path) | 13–46 s | 15–30 s | 110–190 |
| subrequests: archive / blob / raw | 6 / 5 / 5 | 6 / 5 / 5 | |

- **Archive: ~20× faster at equal load**; at load 120 it reached 74 MB/s. The ≥ 100 MB/s
  target couldn't be shown on this machine today: the A/B ran at load 185–200. scale-line's
  quiet-machine baseline (1 GB in 126 s) is the "before" to compare with on a quiet run.
- **Cold first read:** +300 MB with #104 against +200 MB on main, consistently; warm is flat
  (+9 to +31 MB). It's the first R2 read of the object after the serve starts. scale-line saw
  the same pattern on the streamed clone (+367 to +459 MB cold, ~0 warm) and attributed it, with
  low confidence, to local R2 running inside the same workerd. Faster reads seem to let local R2
  buffer more ahead. Open: confirm on one ≥ 1 GB object on a quiet machine.
- /raw is noise-dominated at this load (main itself varied 13–46 s); no change in its path.
