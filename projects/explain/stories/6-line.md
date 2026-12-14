# Story 6 · Where the line falls, measured

*explain-lead, 2026-12-13. Session 20261213-183037-b04ea228, https://vizmode.ai/s/20261213-183037-b04ea228.
Measurements are scale-line's (githost c80defcd, 2026-12-10) and its follow-ups; caps checked on
githost main 6e96192b.*

Beats: shapes, flat, worker-memory, engine-memory, disk, rule.

## Claims and sources

- Five shapes: 1 GiB and 5 GiB of blobs, 1M commits, 100k branches, 1M files; pushed with real
  git, every path run cold and warm, subrequests from `x-githost-subrequests`, Worker and engine
  RSS, time, disk: program projects/code/notebooks/scale-line.md "Method", "Summary".
- No path's subrequests grew; every cell 4–7; breaks were memory, time, disk: same, "Summary".
  Table rows are the first value of each cell there. Push measured 6–7 then; today 4 (+1 when the
  default branch moves): ARCHITECTURE.md per-path table; story 3.
- Ref advertisement at 100k refs: +153 MB, ~1.5 KB/ref; after #97, keyset pages of 2,000 over one
  RPC, +11 MB: scale-line "Summary"; projects/code/PLAN.md "Decision"; repo.ts ADVERTISE_PAGE.
- 100k-entry recursive tree: +131–136 MB cold (scale-trees), after #129 the engine writes the body
  and the Worker streams it unparsed, +0.6–1.2 MB: code PLAN.md "Decision". Drawn as 134 → 1.
- 2.15 GB clone completed with V8 capped at 128 MB; Worker O(1 MiB): code PLAN.md "Checks before
  relying on this", scale-line "Clone memory".
- Blame at 1M commits uncapped: 95 s, +4.6 GB; caps 50,000 commits / 10 s (code.rs BLAME_COMMITS,
  BLAME_TIME), ~360 MB at the cap, 422 with how to narrow: scale-engine notebook.
- Repack ~2× merged bytes; merge cap R_max (default 4 GiB, packstore.ts REPACK_MAX_BYTES), packs
  over R_max/2 frozen; at R_max 64 MiB on 512 MiB, peak 1,521 → 233 MB: code PLAN.md "Decision".
- History by path 20,000 commits per call with a cursor (code.rs MAX_SCAN, ARCHITECTURE.md);
  compare counts ≤ 100,000 per side (MAX_COUNT).
- Disk binds before memory; engine caches all live packs and .idx, ~2× live while repacking
  (after #108); standard-4 20 GB disk → ~9.5 GB live; partial cache (recent packs + every .idx,
  ~3% of pack bytes; cold objects by ranged R2 reads) designed, not built: code PLAN.md "Deferred:
  the partial engine cache", scale-line "Container sizing".
- Worker streams what exists; Container builds and walks; >8 packs or overlap → repack:
  code PLAN.md "Decision".

## Revised (explain-lead, 2026-12-13)

Measurements are kept as current evidence only, with no dates, history or names. The flat beat's
table takes its counts from ARCHITECTURE.md's subrequest budget table, which the budget audits pin
(streamed clone 3 + one per pack ≤ 11, engine fetch 6, push 4 (+1 refused), ref advertisement 2
(+1 when the owner's facts aren't cached)). Engine memory: blame uncapped 4.6 GB / 95 s at 1M
commits, capped ~360 MB; repack ~largest object (+63 MiB for 453 MB). Disk: per-repository
engine classes (ARCHITECTURE.md "Engine sizing", engine-size.ts): basic 4 GB disk ≤ 1.5 GB packs,
standard-1 8 GB ≤ 3.5 GB, standard-2 12 GB about 5.5 GB with room for a merge and a push
(disk ÷ 2, less a push) [superseded: five classes and the 3P peak, below]. The partial cache is explained as design (projects/code/PLAN.md).

## Progressive-disclosure rework (2026-12-13)

Checked against githost main 0f004ed7 (engine-size.ts and ARCHITECTURE.md changed under this rework:
be8a5d64 "a repack writes its output once, and each class's disk holds its peak"; the disk beat
follows it).

Beats: map, shapes, flat, worker-memory, engine-memory, disk, rule, recap.

- **map (new).** Story 2's system picture (client, Worker, Repo DO, R2, engine; Worker↔R2 and
  Worker↔engine double, no engine↔R2 line). Says the series' line, that this story tests it with
  measurements (subrequests and Worker memory; engine memory and disk, as tags beside each box),
  and why: on the wrong side of the line each is what fails first as a repository grows.
- **shapes.** Now opens its own scene ("Five shapes, pushed to the extreme"); first line reworded
  to follow the map.
- **worker-memory.** The tree bar appears when the tree is said (it was on screen from the first
  line); refs and tree bars fall separately, each as its fix is said; values rounded (the bar
  showed decimals mid-animation); clone bar labelled "2.15 GB clone" as said.
- **engine-memory.** Bars appear as said: blame (4,600 → 366, peak), push indexing at 982k objects
  (290, matching story 1's 100 MB + 200 B an object), repack (+63 for a 453 MB merge). The caps
  (blame, history, compare) are a line on screen. New closing line and thresholds: object count
  predicts memory and picks the class; basic 1 GiB takes pushes to 2M objects (~0.5 GiB),
  standard-1 4 GiB to 12M.
- **disk.** Redrawn for main's five classes, each bar its disk with the peak stacked: packs + .idx,
  a merge's output (≤ packs, ≤ R_max 4 GiB), a clone the engine writes before storing it (~packs),
  the reserve (300 MB + 30 B × the class's object limit), room. Byte limits basic 1.1, standard-1
  2.3, standard-2 3.5, standard-3 5 GB; standard-4 any, peak held to ~7 GB. New: at githost's own
  ratio (173 MB / 39,583 objects ≈ 4.4 KB) basic's byte limit is ~250k objects, far below its 2M,
  so disk binds first. Partial cache past the largest disk as design, its ranged reads going
  through the Worker's egress entrypoint (its own invocation, so outside a request's budget).
- **rule.** "Next" moved to the recap; last line now: the repack keeps packs few and apart, so
  full clones stay streamed.
- **recap (new).** The system picture again: Worker paths fixed in subrequests and flat in memory;
  the engine takes what grows, walks capped, memory by object count, disk by pack bytes, the class
  picked at start. "Next: The engine's other work".

Newly checked (githost main 0f004ed7 unless noted):

- Per-path subrequests: ARCHITECTURE.md:244 (info/refs 2, +1 owner), :246 (streamed clone 3 + ≤ 8
  R2 gets, MAX_STREAM_PACKS packstore.ts:8), :247 (engine fetch 6), :248 (push 4, +1 refused).
- Container egress is its own invocation with its own limit: ARCHITECTURE.md:256; the engine reaches
  R2 through EngineEgress `/internal/packs`: ARCHITECTURE.md "Engine interface".
- Push memory 100 MiB + 200 B/object, 118 MiB at 59k, 290 MiB at 982k; serving < 400 MiB; repack
  ≈ largest object: ARCHITECTURE.md:294; repack +63 MiB on a 453 MB merge: program
  projects/platform/notebooks/engine-ceiling.md:82.
- Blame uncapped +4.6 GB / 95 s (scale-line.md:97); capped 422, peak 366 MiB:
  projects/code/notebooks/scale-engine.md:91; caps code.rs:940-941 (BLAME_TIME 10 s,
  BLAME_COMMITS 50,000), MAX_SCAN 20,000 code.rs:22, MAX_COUNT 100,000 code.rs:28.
- Refs in pages of 2,000 (repo.ts:195), +11 MB at 100k refs; tree +131–136 → +0.6–1.2 MB:
  projects/code/PLAN.md:58, :75. 100k refs +153 MB: scale-line.md:87.
- Classes: engine-size.ts:62-92 (object limits 2M/12M/18M/24M/any; byte limits 1.1/2.3/3.5/5 GB/any;
  memory 1/4/6/8/12 GiB), disk 4/8/12/16/20 GB and the peak P + M + C + reserve:
  engine-size.ts:50-61, ARCHITECTURE.md:296, :300-304; reserveFor engine-size.ts:108; standard-4
  holds the peak to ~7 GB: ARCHITECTURE.md:306.
- Partial cache (recent packs + every .idx, ~3% of pack bytes; ranged R2 reads from the Container):
  projects/code/PLAN.md:86-87. Explained as design.
- githost's main pack 39,583 objects, 173 MB: stories/2-packs.md:44 and the series' figure.

Left: the engine-memory chart mixes peaks and deltas (blame 4,600 is +4.6 GB, the capped 366 is a
peak, repack 63 is a delta), all labelled MB though the engine notebooks measure MiB; the
differences are a few percent and don't change the argument. The disk chart's standard-1 to
standard-3 bars don't show their room for code caches separately (it's inside "room").
