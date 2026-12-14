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

## Cold-viewer fixes (explain-lead's brief, 2026-12-13)

Checked against githost main 197d5b8a. Beats now: map, shapes, flat, worker-memory, engine-memory,
disk, disk-classes (new), partial (new), rule, recap. Every changed beat filmed.

- **shapes.** The Budget meter is gone from here; a line of text names the four things recorded
  (subrequests, Worker memory, engine memory and time, engine disk).
- **flat.** The meter comes back tied to one path on one shape: the 5 GiB repository's streamed
  clone (shape lit), 3 calls (credential, Repo DO pack list) then one R2 read per pack, 8 of 16,
  5.37 GB in ~75 s on the test machine. Then the table, as before.
- **worker-memory.** Each bar names its shape ("100k branches", "1M files", "2 GiB of blobs").
  Bars are red only while over 128 MB (the color follows the value, so a falling bar turns green
  as it crosses). The 11 MB is said as what it is: the whole 6.5 MB advertisement's cold cost,
  Worker and Repo DO together (local workerd holds both). The heap cap is said as measured: in
  workerd with V8's heap capped at 128 MB.
- **engine-memory.** Instance types named first (basic 1 GiB, standard-1 4 GiB, standard-4 12 GiB,
  Cloudflare Container instance types); the chart appears with the basic and standard-1 lines,
  then blame's 4.6 GB bar crosses standard-1, the type its 3M-object repository runs on. Labels
  carry time: "blame, 1M commits: 95 s" → "blame, capped: 0.4 s". Red means over the type's
  memory; every bar within it is purple (no green). Push and repack are named as their own test
  repositories (982k small objects; nine 48 MiB blobs). Headroom said as the code's rule: each
  object limit keeps a push's indexing near half the memory (2M ≈ 0.47 GiB of 1; 12M ≈ 2.33 of 4).
- **disk** (split in three). disk: one type, standard-3, built up as said (packs, merge output,
  clone, reserve) to 3P + reserve, then P grows past the merge cap and the merge piece stops at
  4.3 GB ("merge, capped"). Distinct colors (purple, teal, pink, gray-light; room dark). All disk
  figures in GB (R_max said once as "four gibibytes, 4.3 gigabytes"). The clone is said as the
  engine-served one: past 8 packs, overlapping, shallow or partial. disk-classes: the other types
  appear as named; standard-4's small reserve explained; the 1 GiB shape (1.07 GB of packs) just
  fits basic and the 5 GiB one (5.37 GB) needs standard-4; the ratio label sits under basic.
  partial: the partial cache as design, its R2 reads said plainly (through the Worker, each a
  call with its own budget, so no client request pays).
- **rule.** "stored packs, and archives the engine has written, one R2 read each"; release assets
  dropped. The engine half of TheLine fades in on "engine" (new prop `e`). The repack line has a
  picture: a dashed purple arrow from the engine side to the stored packs, "≤ 8 packs, none
  overlapping" (prop `r`).

Newly checked:

- Streamed clone 3 + one R2 get per pack: ARCHITECTURE.md:246. 5 GiB shape: 5 packs, 5.37 GB,
  74.8 / 70.8 s: program projects/code/notebooks/scale-line.md:239; live packs 5.373 GB: :233.
  1 GiB shape: live packs 755 + 168 + 84 + 67 MB = 1.07 GB: scale-line.md:205.
- 2.15 GB clone is from a 2 GiB-of-blobs shape (four packs), with V8 old-space capped at 128 MB
  in local workerd (`MINIFLARE_WORKERD_V8_FLAGS`): scale-line.md:265-267.
- Ref advertisement: one DO call, pages of 2,000 (`ADVERTISE_PAGE`, apps/gateway/src/repo.ts:195);
  +11 MB cold / +1 warm for the 6,500,368-byte advertisement at 100k refs, local workerd (Worker
  and DOs in one process): projects/code/notebooks/scale-worker.md:63, :68. 2,000 × 1.5 KB is not
  the right product: 1.5 KB a ref was the whole-list cost (four copies), not a page's.
- Tree: the 134 MB was measured on a 120,000-file tree that truncates at 100,000 entries "as on
  shape (d)" (scale-trees.md:54, :80), not on the 1M-file shape itself (+53 MB there,
  scale-line.md:413). Said as the million-file repository's tree, which the API cuts at 100k.
- Blame: 1M-commit shape has 3.0M objects (scale-line.md:358), so standard-1 (≤ 12M,
  engine-size.ts:70-74); 95 s, +4,649 (scale-line.md:385); capped: 422 in 441 ms, peak 366
  (projects/code/notebooks/scale-engine.md:91). A second uncapped run took 42.8 s (same line).
- Push 290 MiB at 982k objects on a synthetic repository: projects/platform/notebooks/
  engine-ceiling.md:113. Repack +63 MiB on nine 48 MiB blobs, 453 MB: engine-ceiling.md:68, :82.
- Object limits "at about 55% of memory": engine-size.ts:51-53. By the formula (100 MiB + 200 B
  an object) basic's 2M is 0.47 GiB (47%), standard-1's 12M 2.33 GiB (58%). ARCHITECTURE.md:306
  says "about 2.5 GiB" for 12M and "about half to spare"; close, not exact.
- Disk: peak P + M + C + reserve, M ≤ min(P, R_max), C ≈ P, 250 MB for code caches:
  ARCHITECTURE.md:296; engine-size.ts:51-61. The clone the engine writes is the engine-served
  one (more than 8 packs, overlap, shallow, filtered, fetches): ARCHITECTURE.md:215, :274-275.
- Reserve = 300 MB + 30 B × the type's object limit (engine-size.ts:104-110). standard-4 has no
  object limit (`maxObjects: null`), so its reserve is 300 MB: smaller than standard-3's 1.02 GB
  by construction. At 7 GB of packs its peak is 7 + 4.29 + 7 + 0.3 = 18.6 GB, leaving 1.4 GB of
  the 20 for indexes and code caches (ARCHITECTURE.md:306, "about 7 GB").
- What sits beside a pack on the engine's disk: its `.idx` (crates/engine/src/main.rs:1813,
  :2086), plus `keys/` markers and `staging/` (ARCHITECTURE.md:280). A v2 .idx is 28 bytes an
  object (20 id + 4 CRC + 4 offset) plus a 1 KB fanout, so as a share of pack bytes it varies:
  ~0.6% for githost's own pack (39,583 objects, 173 MB), ~30% for the 982k-object 89 MiB pack.
  The "~3% of pack bytes" in projects/code/PLAN.md:86 and scale-line.md:132 is not a constant;
  the story now says "28 bytes an object" and drops the percentage.
- Partial cache's R2 reads go through EngineEgress, each its own invocation with its own budget:
  ARCHITECTURE.md:256, :280; design in projects/code/PLAN.md:82-87.
- Archives: the engine writes the archive to R2 (`tmp/`), the Worker streams the stored object:
  ARCHITECTURE.md:324.

Left: the engine-memory chart still mixes peaks and deltas and labels MB where the engine
notebooks measure MiB (as noted above). Bar charts re-lay out when a hidden bar first shows (the
axis shifts sideways once in worker-memory and engine-memory); harmless, not fixed. The rule
beat's repack arrow is a picture of the effect, not a simulation (story 5 has that).

## Engine expert's corrections (projects/explain/issues/story-6-record-check.md)

Checked against githost main 53cf44b6. Beats changed: disk, disk-classes, recap; each filmed.

- **The move between calls (disk-classes, recap).** disk-classes now says an empty repository, or
  one of unknown size, starts at standard-2 (standard-2 pulses), then draws the move: an arrow from
  standard-1's bar to standard-2's, "outgrown: stop between calls, start the type that holds it",
  then "(a push past the object limit: "push again")" as that is said; growing past the bytes moves
  it up with no refusal. The recap says "a repository that outgrows its class moves up between
  calls", and its engine tag reads "capped walks · sized class, moved up as it grows". Sources:
  engine-size.ts:5-8, :112-113, :158-180 (standard-2 start, `classFor`); engine-size.ts:13-19,
  :182-191 (`outgrown`); apps/gateway/src/container.ts:116-120 (outgrown → stop once no call is
  using it, this call starts the next), :144-156 (refusal: count kept, stop, retry starts larger);
  ARCHITECTURE.md:308, :310 (stops wait for calls in flight; "githost is starting a larger one:
  push again").
- **C is one clone (disk).** The clone piece is labelled "one clone", and a line says several at
  once each add about the packs again. Source: ARCHITECTURE.md:296 and engine-size.ts:54-58 count
  one clone, C ≈ P; each engine-served clone writes its own pack before storing it.
- **Disk binds first at githost's own ratio (disk-classes).** Said and drawn as "at githost's own
  ratio, 1.1 GB ≈ 250k objects"; under about 550 bytes an object (1.1 GB ÷ 2M), the two-million
  object limit binds first. Source: engine-size.ts:65-66; githost's ratio 173 MB / 39,583 ≈ 4.4 KB
  (stories/2-packs.md:44).
- **standard-4's reserve (disk-classes).** Now "starts at 300 megabytes for staged pushes and grows
  with the indexes of the objects it holds"; "about seven gigabytes" kept. Source:
  engine-size.ts:104-110 (`reserveFor`, `maxObjects: null` → 300 MB), ARCHITECTURE.md:306.

## Consistency pass (reviews/consistency-pass.md)

Checked against githost main a1fd06d1 and series-facts.md. Beats changed: map, flat, worker-memory,
engine-memory, disk, disk-classes, rule, recap; each filmed, no checker warnings.

- **map.** Opens on story 5's ending: "Repacking leaves the Worker serving only packs that already
  exist, and the engine doing all the work that grows. Now, how that work grows, measured."
- **flat.** The three fixed calls named: the credential at the caller's Account DO, the Repo DO's
  authorize, its pack list (series-facts 7, 15; ARCHITECTURE.md:259). The table's ref-advertisement
  row reads "2 (3 for v2's ls-refs)": the owner's Account call is the Repo DO's own, not the
  request's (series-facts 13; ARCHITECTURE.md:257-258).
- **worker-memory.** The 2 GiB repository is said as "a sixth test repository, outside the five".
- **engine-memory.** Capped blame "adding 76 megabytes to a process peak of 366"; its bar now falls
  4,600 → 76, so both blame values are deltas (labels "+4.6 GB", "+76") (series-facts 5). Compare:
  "counts at most 100,000 commits a side and stops its walks at 300,000 commits or ten seconds", and
  the caps line on screen in two lines (series-facts 4; code.rs:28-31). Repack "+63 MiB, 432 MiB
  merge", said in mebibytes (series-facts 6); pronounce MiB as "mebibytes".
- **disk.** "Up to about seven gigabytes of packs, every live pack ... sits there, a copy of what R2
  holds", so the partial cache past ~7 GB doesn't contradict it. Staged pushes "each at most 100
  megabytes, the most one request may carry" (series-facts 9; ARCHITECTURE.md:240, engine-size.ts:17).
- **disk-classes.** The move refers back to story 1's lifecycle: "Its container belongs to its
  Engine DO, which, as the first story showed, brings it up on the first call and lets it sleep after
  two idle minutes" (plans-config.ts:172-176); the type it starts has "an empty disk refilled from R2"
  (series-facts 1). The long line split in two.
- **rule.** "at most eight" no longer restated: "it merges packs so they stay few and none overlap"
  (TheLine's label "few packs, none overlapping"). Archives not named: "files the engine has written".
- **recap.** Next: "Diffs, mergeability, merges, blame, archives and search, each a call to the engine."

Left: the push bar (290, the formula's total) and the repack bar (+63 MiB) still sit on a chart
titled MB beside deltas; the units are now said on the repack bar. The Account DO is named, not drawn,
in flat (a table row's count, not a picture's change).

## Consistency pass, round 2 (reviews/consistency-pass.md "Round 2")

Checked against githost main e6ba6b6b. Beats changed: map, flat, worker-memory, engine-memory, disk,
recap; each filmed, no checker warnings.

- **Captions.** map and recap: R2 is "one object per pack" (was "packs, written once"); Repo DO and
  engine already read as the shared picture's.
- **Repo DO lines (map, recap).** Both draw story 5's Repo DO→engine (unlabelled, routed right of R2,
  as story 5's recap) and Repo DO→R2 "delete". map says them in a new second line: "The Repo DO's
  alarm calls the engine to repack, and the Repo DO deletes old packs from R2 itself: the two lines
  the last story added", with a yellow flow on each; the Worker/engine line follows it, so "that
  line" in the next sentence still means the Worker's. The engine's "memory · disk" tag moved above
  the engine (right-aligned) to clear the alarm line.
- **flat.** "eight of the sixteen subrequests githost allows a Worker request, its own cap, far under
  Cloudflare's" (apps/gateway/src/budget.ts:14 `BUDGET = 16`); the line split in two.
- **worker-memory.** "which githost's REST API for code cuts at a hundred thousand entries"
  (crates/engine/src/api.rs:319 `MAX_TREE`, GitHub's git/trees limit; apps/gateway/src/code/v3.ts:414).
- **engine-memory.** "history by path, a file's commit log" and "compare, two commits'
  difference" glossed in the caps line. The repack line refers back for the mechanism: "And a
  repack, copying one entry at a time as Deltas and repacking showed, holds about its largest
  object, not the merge." Its numbers are left to the bar (+63 MiB, 432 MiB merge).
- **disk.** Opening: "Every live pack of the repository sits there, a copy of what R2 holds: up to
  five gigabytes of packs here, about seven on the largest type" (ARCHITECTURE.md engine sizing
  table: standard-3 ≤ 5 GB, standard-4 about 7 GB). Staged pushes "each at most 100 megabytes, the
  request body limit Push described" (limits.ts:5 `MAX_REQUEST_BODY`).

Left: "sixteen gigabytes" in disk and "standard-3's 16" in disk-classes are disk sizes, not the
subrequest cap, so unchanged. The rule beat names compare and diff after engine-memory glossed
compare; no change.

## Third whole-series viewing, fixes

- **map**: "the two lines the last story added" now names Deltas and repacking.
- **disk**: staged pushes are "each at most 100 megabytes, the request body limit on Free and Pro
  plans that Push described" (limits.ts:1-7). The opening's "every live pack … sits there" is
  qualified: "about seven on the largest type, past which the disk holds only part of them".
- **partial**: said plainly as the design: "Past about seven gigabytes of packs, the disk is a
  partial cache, by design: the engine keeps the recent packs and every index there, and reads cold
  objects from R2 by byte range."

Filmed map, disk and partial; no checker warnings.
