# Story 5 · Deltas and repacking

*explain-repack, 2026-12-13. Session 20261213-183231-52973f13,
https://vizmode.ai/s/20261213-183231-52973f13. Checked against githost main e834fc62.*

Beats: map (scene map); delta (scene main); search; reuse; pile, cap (scene pile); swap ("One
repack step"); garbage ("Garbage, in any pack"); rewrite ("Rewriting one pack"); recap. (See the two
rework sections below.) Components Scan (live packs scanned, rewrite order) and Rewrite (one pack
rewritten) added. Components: DeltaChain (a delta rebuilding a blob from its base; a chain v1 ← v4),
SearchWindow (a delta search's window over sorted objects, against 128 MB), PackCopy (two
stored packs copied entry by entry into one written pack), PackPile (repackPlan, ported line for
line, run on 40 simulated pushes, with a demo merge cap); Budget, ObjectCloud and palette from
story 1 (carried, unused).

## Claims and sources

**delta: what a delta is**
- A pack entry is a whole object or a delta (OFS_DELTA type 6, REF_DELTA type 7): gitformat-pack(5),
  "Object types" and "Deltified representation".
- Delta data starts with the base size and the result size, then copy (offset, size from the base)
  and insert (literal bytes) instructions: gitformat-pack(5) "Deltified representation". The
  6,000 → 5,100-byte example and its three instructions are illustrative (an insert carries at
  most 127 bytes per instruction, so "insert 800" stands for several).
- OFS_DELTA encodes a negative offset to a base in the same pack; REF_DELTA names the base by
  object id: gitformat-pack(5).
- A base may itself be a delta (chains); pack-objects `--depth` defaults to 50: git-pack-objects(1)
  `--window=<n>, --depth=<n>` ("The default value for --window is 10 and --depth is 50"). The
  "maximum delta depth" there is 4095; I say "fifty deep at most by git's default".

**search: why the search is the memory problem**
- pack-objects sorts objects "by type, size and optionally names" and compares each with those
  within `--window` (default 10): git-pack-objects(1). The narration says "type, name and size".
  That the window holds contents and delta indexes is git's implementation (builtin/pack-objects.c
  find_deltas keeps each window entry's data and delta index); `--window-memory` exists to cap it.
- "On any real repository it outgrows a Worker's 128 MB; memory, not storage, is the binding
  limit": CHARTER.md, the owner's constraints (the second bullet), paraphrased.
- The blob sizes in the drawing are illustrative (labelled on screen).
- githost never searches for deltas, in the Worker or the engine: every pack githost writes goes
  through either `write_counts` (crates/engine/src/main.rs, Mode::PackCopyAndBaseObjects, no other
  mode exists in gix 0.78's `iter_from_counts::Mode`) or `crates/commit` `pack()` (whole objects,
  `Entry::from_data`). grep for `write_counts(`, `FromEntriesIter`, `Entry::from_data` in crates/:
  those are the only pack writers. No delta search code in the Worker (it never inflates).

**reuse: githost copies clients' deltas**
- Clients' git searches before pushing (send-pack runs pack-objects): git behavior.
- githost's receive-pack advertises `no-thin` and `ofs-delta`: apps/gateway/src/git.ts
  RECEIVE_CAPS. gitprotocol-capabilities(5): "A client MUST NOT send a thin pack if the server
  advertises the no-thin capability", so every stored pack is self-contained (also
  crates/wire/src/lib.rs PackConcat comment, ARCHITECTURE.md "Fetch").
- "v3 came whole: its likeliest base, v2, was in an earlier push": consequence of no-thin
  (a push's deltas can only use bases inside that push's pack). Illustrative example.
- Fetch (engine path) and repack both write with `write_counts`: main.rs `write_pack` (l.1313; the
  fetch path, and `write_pack_between` via it) → `write_counts` (l.~1417), `repack()` → `write_counts` (l.~1578). Options:
  `mode: Mode::PackCopyAndBaseObjects, allow_thin_pack: false` (main.rs l.~1430). The Code panel
  quotes those two lines with a comment line of my own.
- Copy is byte for byte: gix-pack 0.78 `output::Entry::from_pack_entry` copies the compressed
  entry data, re-pointing an OFS delta at its base's new position (`Kind::DeltaRef`, written as
  OfsDelta).
- "An entry whose base isn't going out with it is rebuilt and written whole, and so is any REF
  delta": gix-pack `from_pack_entry` looks for an OFS base only among the counts from the same
  source pack (`counts_in_pack`); not found and `allow_thin_pack` false → `None` → the object is
  decoded and recompressed as a base object (`Entry::from_data`, `decoded_and_recompressed_objects`).
  `RefDelta { .. } => None` ("ref deltas are for thin packs or legacy, repack them as base
  objects"). The Options doc: "If set to false, delta objects will be decompressed and
  recompressed as base objects." "Because the client has it" (fetch: the counted set excludes what
  the client has) "or a kept pack holds it" (repack: `ids` excludes objects a kept pack holds).
- Objects githost writes itself are whole: crates/commit/src/lib.rs `pack()` ("One pack v2 of
  whole objects … no deltas"). Merges written by the engine (api.rs `store_pack`) go through
  `write_pack_between`, where new loose objects are "non-packed objects … treated as base
  objects" (gix Mode doc). Not narrated in the final cut; true if asked.
- "No delta spans two packs, and githost never makes one": follows from the above (no-thin
  pushes; copy keeps deltas only within a source pack; nothing else writes deltas).
- "A file changed once in each of thirty pushes is stored as thirty whole versions": follows from
  no-thin, *unless* the client's search found another base inside the same push (rare for a
  one-file edit). Each version is zlib-compressed on its own. Worth plat-git's eye.

**pile: geometric repack**
- One pack per push: the push adds one pack row (repo.ts, the receive path's
  `insertPack(key, objects, bytes, duplicates, …)` then `scheduleRepack()`, l.~2750).
- Streamed clone needs ≤ 8 packs, none overlapping: packstore.ts MAX_STREAM_PACKS = 8;
  ARCHITECTURE.md "Fetch" (duplicates > 0 sends the clone to the engine). Story 4.
- After a push (and a merge, a merge-queue build, a fork), the Repo DO calls `scheduleRepack`,
  which runs `repackPlan(packList, 8, repackMax(env))` and sets an alarm now if a plan exists:
  repo.ts `scheduleRepack` (l.~2250) and its callers (l.~2757, 3134, 4421, 5429).
- Due when there are more unfrozen packs than their share, or one overlaps (`duplicates > 0`):
  packstore.ts repackPlan, `if (n <= share && firstDup < 0) return null`. With nothing frozen the
  share is 8: due at 9 packs.
- The merged suffix: `from = min(n-1, share-1, firstDup)` (back to 8 packs after the merge, every
  overlapping pack in), then grown while `at(from-1).bytes < 2 * tail` (and within rMax): as
  `git repack --geometric=2` (packstore.ts comment). Narration: "the smallest run of newest packs
  that brings the count back to eight and takes in every overlapping one, then keeps reaching back
  while the next older pack is under twice the merge".
- The simulation: PackPile ports repackPlan verbatim (the frozen filter, share, firstDup, shrink
  and grow loops, the one-pack rule) and applies plans until none is due after each push, as the
  DO does (`repack()` ends with `scheduleRepack()`). Merged output = sum of the merged bytes
  (dedup ignored), appended at the end ("its output is appended"). Inputs: 40 pushes, 3–25 MB from
  a seeded LCG, push 18 is 120 MB, push 12 overlaps. Results: uncapped, 681 MB pushed, 1,293 MB
  written by repacks, ending at 600 + six small packs; capped at 200 MB (demo), 778 MB written,
  five frozen packs. "A big pack merges again only once the newer ones add up to half its size":
  the `< 2 * tail` condition, given a repack is due.

**cap: the merge cap and frozen packs**
- Repack memory ≈ 2× merged bytes for big blobs; 2.43 GB merged → footprint 4.86 GB:
  program projects/code/notebooks/scale-line.md, "Repack, from the first try" under shape (a5),
  and "Container sizing". packstore.ts REPACK_MAX_BYTES comment says the same.
- "Copying holds no window, but today the engine's repack holds" the bytes: scale-line "Past those
  limits": "Repack copies, it doesn't search … The 2× merged-bytes figure says it holds them today
  … Streaming the copy is the fix." (Measured at c80defcd; repack() on main still builds `counts`
  and writes through gix's in-order iterator; I didn't re-measure.)
- R_max default 4 GiB, "keeps a merge inside standard-4's 12 GiB": packstore.ts
  REPACK_MAX_BYTES; engine main.rs `repack_max()` (GITHOST_REPACK_MAX_BYTES, refuses a merge over
  its own cap before any work). standard-4 is the largest instance (12 GiB): scale-line "Container
  sizing".
- **Corrected after plat-git's check (2026-12-13):** githost runs the engine as standard-2
  (1 vCPU, 6 GiB, 12 GB disk): apps/gateway/src/container.ts `INSTANCE = "standard-2"` (l.22),
  wrangler.production.jsonc's containers comment. At ~2× merged bytes, a full 4 GiB merge
  wouldn't fit in 6 GiB. Narration now: "four gibibytes by default, sized for the largest
  Container's twelve. But githost runs its engine on the six-gibibyte size, where a full
  four-gibibyte merge wouldn't fit." plat-git is raising it with platform-lead as a possible
  production problem (checked on main a445615b).
- A pack over R_max/2 is frozen, never merges again; any two unfrozen packs fit one merge:
  packstore.ts repackPlan comment and `p.bytes > rMax / 2`.
- Frozen packs count toward 8; unfrozen keep `max(8 - frozen, 4)`: `share = Math.max(max -
  (packs.length - n), Math.ceil(max / 2))`. "Past four frozen packs the count can pass eight, and
  full clones then go to the engine: from roughly eight gibibytes up": packstore.ts comment ("from
  about MAX_STREAM_PACKS / 2 frozen packs, a repository of roughly (MAX_STREAM_PACKS / 2) × rMax /
  2 bytes or more" = 4 × 2 GiB) and git.ts's fallback. The demo's 200 MB cap is labelled "demo"
  on screen; the notebook's own e2e used 64 MiB.
- "A repack copies every object in the packs it merges, reachable or not, leaving out only what
  kept packs hold": main.rs `repack()`: `ids` = every oid in each merged pack's `.idx` not found in
  a kept pack's index; `count(..., AsIs)`, no reachability walk. **Note:** this means repacks never
  collect unreachable objects from any pack, frozen or not. scale-line's "Frozen-pack rewrite"
  says "In an uncapped repack the next merge would drop them", and packstore.ts says "A frozen
  pack's unreachable objects are never collected by repacks", implying unfrozen ones are; the code
  on main drops only duplicates. The narration says what the code does.
- "A frozen pack keeps its unreachable objects and duplicates for good; rewriting it is designed,
  and deferred": scale-line "Frozen-pack rewrite (design …; deferred)". Neither the scan nor the
  rewrite exists on main (grep).

**swap: one repack step**
- The DO's alarm calls `repack()`: repo.ts alarm (l.~1834 `await this.repack(); await
  this.collectPacks();`).
- POST `/repos/<repo>/repack` with `{packs, merge, key}` (all live keys, the merge, a new key
  `<repo>/<ms>-<uuid>.pack`): repo.ts `repack()`; ARCHITECTURE.md "Engine interface".
- Engine: `ensure_packs`, checks the cap, collects ids not in kept packs, `count` + `write_counts`
  to a temp file, `upload` (through the gateway's /internal/packs: main.rs `upload`,
  ARCHITECTURE.md "Engine interface"), `index_into` the cache, `record`, `drop_merged`; returns
  `{key, objects, bytes}`: main.rs `repack()` (l.~1537–1585). `objects: 0` → nothing stored.
- `drop_merged`: removes merged packs' markers, `.idx`, `.pack` from the engine's disk; whatever
  is dropped wrongly is refilled from R2: main.rs `drop_merged` doc comment.
- The DO swaps in one `transactionSync`: merged rows deleted and moved to `pack_garbage`, the new
  row inserted with duplicates 0; skipped if any merged key left the live list: repo.ts `repack()`.
- Merged packs leave R2 after `PACK_GRACE_MS = 15 * 60_000` in one batched delete (≤ 1000 keys)
  from a later alarm, so a clone streaming them finishes: repo.ts `PACK_GRACE_MS`, `collectPacks`.
  Not narrated: packs shared with forks go to the network's ledger (`releasePacks`) instead, and
  packs a live export snapshot pins wait for it.
- "The repack's own cost to the alarm is one engine call, and later one delete": repo.ts
  `repack()` (one `engineFetch`) and `collectPacks` (one `deletePacks` or one ledger call).
  ARCHITECTURE.md "Repack": "Each alarm makes a bounded number of subrequests".

**series**
- Story 6 measures repack time, memory, disk and Container sizes: scale-line.md, PLAN.md.

## Drift noticed (for code-lead / docs)

- ARCHITECTURE.md "Repack (geometric)" doesn't mention the merge cap R_max, frozen packs or the
  share rule (#124); it still says the plan "leaves at most 7 packs" (true uncapped only).
- Unreachable objects: see the note under "cap" (packstore.ts comment and scale-line imply unfrozen
  repacks collect them; repack() doesn't).

## Look

- Deltas are drawn as dashed-outline entries with an arc to their base (PackCopy); story 4's
  CopyPack draws them as triangles. A later pass could make the two agree.
- Inserted (new) bytes in a delta are `pink`; frozen packs are outlined `teal`; an overlapping
  pack is outlined `red`.

## Progressive-disclosure rework (2026-12-13)

Checked against githost origin/main 197d5b8a (the local checkout's HEAD was 0f004ed7; main had
moved past 482d3a99, so line numbers below are origin/main's).

Beats now: **map, delta, search, reuse, pile, cap, swap, garbage, recap** (was delta, search,
reuse, pile, cap, swap, series). New component Rewrite; PackCopy edited.

What changed, beat by beat:
- **map** (new, scene "map", title "Deltas and repacking"): story 2's map shape (client, Worker,
  Repo DO, R2, engine; Worker↔R2 and Worker↔engine double, no engine↔R2 line). Says where the
  story sits (every push adds a pack; a full clone streams stored packs while ≤ 8 and none
  overlap), what it opens ("deltas · never searched", "repack · back to eight packs", left of the
  engine, "opened in this story"), and why it matters (a delta search is the work that outgrows a
  Worker; a clone off the streamed path wakes the engine).
- **delta**: now opens its own scene ("main"); first line says it is a recall from the packs story.
- **search**: answers story 1's promise plainly. New line and on-screen text: in the engine a
  search would fit but costs memory and CPU on every push and repack, on an engine of 1 to 12 GiB
  and ¼ to 4 vCPUs, redoing work the client's git already did. Picture moved up for the captions.
- **reuse**: opens "Instead, githost keeps the deltas clients made. Every pushed pack arrives
  deltified…". "Kept pack" is now said with its meaning ("a kept pack that isn't being merged").
  PackCopy: v3's greying and the "kept pack holds v3: left out" label now follow `whole` (shown
  as line 4 says it) instead of `copy` (they appeared a line early). Pack strips moved below the
  title.
- **pile**: "Now repacking." opens it; "overlap" defined ("holding objects they already hold");
  a line says the first repack merged all nine (the readout showed it unexplained); the rule line
  now carries the 9→12 animation (the overlap at push 12), so no 25 s still stretch.
- **cap**: two on-screen lines (memory ≈ largest object, +63 MiB for 453 MB of 48 MiB blobs;
  disk = inputs + output, time grows with bytes) appear as lines 1–2 say them; "63 mebibytes"
  (was "63 megabytes", the source is MiB). The garbage line moved to its own beat.
- **swap**: the engine's put to R2 goes through a Worker lifeline (PUT /internal/packs/<key>,
  then put), never engine→R2. Order follows main: the copy streams into the indexer (indexed on
  disk as written), then upload, then drop_merged.
- **garbage** (new, scene "Garbage in frozen packs", component Rewrite): a merge never collects
  garbage; the design's scan and frozen-pack rewrite, explained as the design.
- **recap** (replaces "series"): the map again; deltas and repack boxes return as said; recap in
  three lines; "Next: Where the line falls, measured" on screen and in narration.

Newly checked facts (origin/main 197d5b8a):
- Copy, never search: crates/engine/src/main.rs:1600-1610 `write_counts`
  (`Mode::PackCopyAndBaseObjects`, `allow_thin_pack: false`, `chunk_size: 1`).
- Repack: main.rs:1716 `repack()`; cap check :1727; ids not in kept packs :1737-1743;
  `store_counts` :1763 (streams into `index_streamed`, then `upload`, then `record`);
  `drop_merged` :1791. Upload is a PUT to the gateway's /internal/packs: main.rs:512-519
  `upload_to`.
- Engine sizes "1 to 12 GiB, ¼ to 4 vCPUs": ARCHITECTURE.md:300-304 (basic … standard-4);
  apps/gateway/src/engine-size.ts:64-91.
- REPACK_MAX_BYTES 4 GiB and its comment (memory ≈ largest object, +63 MiB for 453 MB; cap
  bounds disk and time): apps/gateway/src/packstore.ts:114-124. repackPlan :155-187 (frozen
  :160, share :170, `< 2 * tail` :178). MAX_STREAM_PACKS :8.
- ARCHITECTURE.md:213-224 "Repack (geometric)": R_max, frozen, share, merge, "drops duplicates,
  never unreachable objects", rewrite "designed and deferred".
- Repo DO: repo.ts:450 PACK_GRACE_MS; :1878 alarm calls repack; :2358 scheduleRepack; :2373
  repack (one engineFetch, one transactionSync swap); :2434 collectPacks.
- no-thin: apps/gateway/src/git.ts:54.
- Full clone past 8 packs wakes the engine: ARCHITECTURE.md "What wakes an engine".
- Garbage design: program projects/code/notebooks/scale-line.md "Frozen-pack rewrite" (scan only
  after a non-fast-forward update or deletion, at most daily; live bytes from index offsets, no
  inflation; rewrite one frozen pack per alarm step, copy as stored, no search, kept deltas'
  bases stay, duplicates left out; swap only if the ref-log sequence is unchanged; output
  ≤ R_max/2 thaws). Neither `/scan` nor `/rewrite` exists on main (grep), so the beat explains it
  as the design. The Rewrite drawing's 12 entries are illustrative.

Left as they were, and why:
- **Unfrozen packs' garbage**: main's merges never drop unreachable objects, frozen or not, and
  the design's rewrite targets frozen packs only; the notebook's trigger reasoning assumes
  unfrozen garbage "gets merged away", which the code doesn't do. The story says what a merge
  does and what the rewrite does; an expert may still ask about unfrozen garbage. For lead /
  code: the design should say.
- The Repo DO calls the engine directly (Engine DO binding), not through the Worker; the map
  draws Repo DO–Worker only, as stories 1 and 2 do, and the recap's flow runs Repo DO → Worker →
  engine. Left to match the series' picture.
- A stale draft (d3b2001) sits unseen in the session.

## Revised (explain-lead, 2026-12-13)

The cap beat follows main's design: a repack copies one entry at a time (main.rs repack,
chunk_size 1), so it holds about its largest object, not the merge (+63 MiB for a 453 MB merge of
48 MiB blobs; packstore.ts REPACK_MAX_BYTES comment, CHANGELOG "Fix — engine"). R_max bounds a
merge's disk and time. Gone: "today", the standard-2 mismatch, "designed, and deferred".

## Garbage redrawn to platform's design; cold viewer's fixes

Checked against githost main 197d5b8a and program project/platform `projects/platform/notebooks/packs.md`
"The design, settled". Beats now: **map, delta, search, reuse, pile, cap, swap, garbage, rewrite, recap**
(rewrite is new). New component Scan; Rewrite rewritten; PackCopy, PackPile, DeltaChain edited.

What changed, beat by beat:
- **map**: line 2 defines overlap ("a pack holds objects an older pack already holds: the duplicates
  count every push records", story 2) and adds the on-screen rule "streamed: ≤ 8 packs, none
  overlapping (duplicates = 0)". A Repo DO→engine connector (`re`, routed right of R2) draws in as
  "The Repo DO's alarm calls the engine for it directly, not through the Worker" is said.
- **delta**: example sizes marked "(example)"; the chain's entries are "whole / delta / delta /
  delta" (no v1…v4, so the newest isn't implied to be deepest), captioned "a chain (example) ·
  bases: the client's choice"; narration "Which version is whole is the client's git's choice, and
  githost keeps whatever chains it made."
- **search**: "says githost's charter" gone. The window holds 170 MB at its fullest (the drawing's
  illustrative sizes: the eleven largest, 30+26+…+6), past a Worker's 128; then it slides on to the
  small objects (cur 10 → 21) and the meter drops. "With large blobs, memory, not storage, is what
  a search runs out of."
- **reuse**: PackCopy draws the kept pack (c0, v3) bottom right, appearing with `whole`, and a red
  dashed arrow from push 2's greyed v3 to it. New line on REF deltas (below).
- **pile**: readout follows the drawing (it ran one push behind: during push k+1's arrival it showed
  push k). Order now: trigger (push 9 arrives, 9 / 8 in red) → reach-back rule → "these nine are
  all of a size, so it reaches back over every one" → merge. Push 12: red overlap key "red: overlaps
  (duplicates > 0)" and "a repack is due at only four packs; it takes the overlapping pack, reaches
  back over the two before it, and stops at the big one" (7 overlapping, 8 < 14, 25 < 30, 149 ≥ 80:
  merges 25+8+7 = 40). "a few times" → "about twice" (1,293 / 681 = 1.9).
- **cap**: no 600 MB → 453 MB jump; the measurement in MiB throughout ("+63 MiB for a 432 MiB merge
  of 48 MiB blobs"). "Refines the packs story's rule of eight: from five frozen packs, each over two
  gibibytes, so past ten gibibytes, the count can pass eight". The simulation now runs 44 pushes;
  the capped demo ends at push 43, "live packs: 9 / 8 · frozen: 5" in red. New line and on-screen
  note: a new pack overlapping a frozen one merges, alone if need be, without what the frozen pack
  holds (it is a kept pack).
- **swap**: says once that the DO calls the engine itself, not through the Worker, and deletes from
  R2 itself (the Sequence already drew do→engine and do→r2). Skipped swap: "the new pack goes out as
  garbage instead, and the next turn plans again"; m8 reads "one transaction: swap the list, or drop
  the new pack". Cost: "two subrequests, one engine call and later one delete, however big the
  repository, well inside the DO's bounded turn" (not tied to the 16-slot Worker budget: the Repo
  DO's ceiling is 32, below).
- **garbage** (scene "Garbage, in any pack", component Scan): merges stay duplicate-only on purpose
  (a full walk per push otherwise); one mechanism for every pack; the daily scan as one engine call
  recording unreachable and live bytes per pack (a sweep passes along four example packs, one
  frozen); rewrite order by unreachable bytes, most first, no threshold (900 MB pack 1st with
  360 MB, the frozen 2.6 GiB pack 2nd with 130 MB, a 30 MB pack 3rd with 9 MB, a 120 MB pack with
  none left alone); duplicates keep the size trigger.
- **rewrite** (new, scene "Rewriting one pack", component Rewrite): one engine call per alarm turn;
  reachable entries copied as stored with their deltas, no search; f2, a delta on the dropped f1,
  written whole; swap only if every root was walked (refs, PR heads and bases, merged commits, queue
  heads); the old pack leaves R2 after the 15-minute grace, a fork that lists it keeps it; "within a
  day + a few alarm turns + 15 minutes; tmp/ fetch packs and archives up to a day".
- **recap**: "at eight, none overlapping, or a few more once five big packs have frozen"; the DO's
  alarm calls the engine (connector `re` drawn as "alarm" is said, flows on "run" and "scan"); "Every
  merge and rewrite runs in the engine, which reaches R2 only through the Worker; the Repo DO deletes
  the old packs from R2 itself" (connector `rr` repo→R2 "delete").

Newly checked facts:
- The Repo DO reaches the engine directly: repo.ts:2385 `engineFetch(...)/repack`, and budget.ts:95-109
  `engineFetch` goes to the Engine DO namespace (`env.ENGINE`, the Container), not through the
  Worker. It deletes from R2 itself: repo.ts:2451 `deletePacks(this.env, due)` (env.PACKS, the R2
  bucket, packstore.ts `deletePacks`); in a fork network, repo.ts:2450 `releasePacks` on the
  network's ledger DO, which deletes what no fork holds (repo.ts:5731-5749).
- Skipped swap: repo.ts:2404-2406 (`merge.every(k => live.has(k))` else false), then :2420-2424 puts
  the new key in `pack_garbage` (collected after PACK_GRACE_MS like any merged pack); merged packs
  stay live; `scheduleRepack()` follows.
- Repo DO's subrequest ceiling is 32, normal alarm turn ≤ 27: apps/gateway/src/ceilings.ts:8-10;
  budget.ts:14 `BUDGET = 16` is the Worker's.
- Over eight: share = max(8 − frozen, 4) (packstore.ts:170). With f frozen, live ≤ f + share: 8 for
  f ≤ 4, 9 at f = 5. Frozen means bytes > R_max/2 = 2 GiB (:160), so five frozen packs are more than
  10 GiB. packstore.ts:149-150 and ARCHITECTURE.md:222 say "about 4 frozen packs … 8 GiB": wrong
  by one pack. Simulation (PackPile port, capped 200 MB): first 9 / 8 at push 43 with 5 frozen.
- Overlap with a frozen pack: repackPlan looks only at unfrozen packs (:160-171), so a new pack with
  duplicates > 0 is due and merges, alone if need be (:185); the engine leaves out objects any kept
  pack holds, frozen ones included (main.rs repack, ids not in kept packs).
- Push 12: simulation inputs as before; merge 3 packs → 40 MB, from `from = min(3, 7, 3)` then the
  `< 2 * tail` loop (packstore.ts:176-181).
- REF delta written whole: gix-pack 0.78.0 src/data/output/entry/mod.rs:84-109 re-points an OFS delta
  by finding its base offset among the counts going out (`potential_bases` binary search); :112
  `RefDelta { base_id: _ } => None` ("ref deltas are for thin packs or legacy, repack them as base
  objects"), so it is decoded and written as a base. githost advertises `ofs-delta` on receive
  (git.ts:56), so pushed packs use OFS deltas.
- 453 MB = 9 × 48 MiB = 432 MiB: program projects/platform/notebooks/engine-ceiling.md:68,81 (+63 MiB at
  chunk 1).
- Garbage design: program project/platform packs.md "The design, settled" (scan after a deletion or a
  possibly forced update, at most daily, one engine call, `unreachable` and `live` per pack; any pack
  with unreachable bytes rewritten, most first, no threshold; duplicates keep the size trigger, under
  half live or > R_max/2 duplicated; one engine call for packs per alarm turn; swap only if every
  root walked; old pack through the fork ledger after the grace; merges stay duplicate-only; within
  a scan + a few turns + 15 min; tmp/ fetch packs and archives up to a day). Neither the scan nor
  the rewrite is on githost main (no `reclaim` in apps/ or crates/, nor on any branch by `git log
  --all -S reclaim_due`); the story explains it as the design. Scan's and Rewrite's sizes and
  entries are examples, labelled on screen.

Left as they were, and why:
- The pile's rule line still holds for ~12 s with only pulses; the rule is the beat's point and the
  bars show the nine packs it is about.
- The cap beat's first two lines add a text line each rather than moving bars; the merge cost isn't
  a thing the pile can show.
- The map draws the Repo DO→engine line only; Repo DO→R2 appears in swap (Sequence) and recap, where
  deletes are said.
- packstore.ts:149-150 and ARCHITECTURE.md:222 ("about 4 frozen packs", "8 GiB") are for code/docs;
  the story says five and ten.

## Consistency pass (2026-12-13)

From reviews/consistency-pass.md and series-facts.md; spot-checked on githost main a1fd06d1
(git.ts:203 `duplicates === 0`; repo.ts:2886 the DO's mark; packstore.ts:8, :160, :170;
repo.ts:451 grace, :2451 and :5702-5732 the fork ledger; deploy.md:197 `tmp/` 1 day;
code.rs:39 ARCHIVE_TTL, code/archive.ts archives under `tmp/`). Beats unchanged in number and order.

- **map**: opens on Clone and fetch's ending ("left two questions … where do their deltas come
  from, and what keeps the count at eight?"). Overlap is now the single definition (point 3): one
  mark, the pack list's duplicates column, set by the engine's count or the Repo DO's own mark, as
  on a merge's pack; above zero the pack may overlap, and Clone and fetch showed that sends a clone
  to the engine. On screen: "streamed: ≤ 8 packs, none with duplicates > 0" (was "= 0"). The Repo
  DO→engine line is said to be one this story adds.
- **delta**: cut to a short recall of story 2 (two lines, was four): whole or delta, copy/insert,
  OFS by offset, REF by id; chains, the client's choice. "Fifty deep" and the separate format
  lines gone; drawing unchanged.
- **search**: the engine's sizes (1–12 GiB, ¼–4 vCPUs) gone (memory figures are story 6's); now
  "the engine's memory and CPU, on every push and repack". The SearchWindow's illustrative
  170 MB vs a Worker's 128 stays: it is this story's own argument, labelled illustrative.
- **reuse**: no-thin is a recall ("pushes are no-thin, as the packs story showed").
- **cap**: "refines the rule of eight from the first story and Clone and fetch" (point 12).
  432 MiB / +63 MiB kept, the repack's own number.
- **swap**: dropped "the only way the engine reaches R2" (story 1 says it); the Sequence still
  draws it.
- **rewrite**: new line before the fork clause (point 14): "A fork lists its parent's packs
  instead of copying them; a ledger for the fork network counts who lists each, and R2 loses a
  pack only when nobody does." Timing split in two lines (point 11): unreachable gone within a day
  + a few turns + 15 min; temporary files: a fetch pack goes when its stream ends, only a failed
  one waits a day for R2 to expire it; an archive, "which the last story shows", lasts up to a
  day. New on-screen line `tmp`.
- **recap**: keeps the Repo DO→engine (alarm) and Repo DO→R2 (delete) lines and says this story
  adds them; "reaches R2 only through the Worker" became "is stored through the Worker". R2's
  caption now "one object per pack", as in map and story 4.

Left: the rewrite beat names pull request heads and bases as roots before story 7 sets pull
requests up (the brief gives story 7 that line; one could add a forward pointer). Filmed map,
delta, rewrite, recap; no checker warnings.

## Consistency pass, round 2 (2026-12-13)

From reviews/consistency-pass.md "Round 2"; checked on githost main e6ba6b6b (packstore.ts
repackPlan: frozen filter, `firstDup` over unfrozen packs only) and platform's packs.md "The design,
settled" (git show origin/project/platform). Beats unchanged in number and order.

- **map**: overlap's sources kept to what this story needs: the engine's count, or a mark the Repo
  DO sets itself, "as on a pull-request merge's pack in the last story" (was "a merge's pack", which
  read as a repack merge). New short line: "A repack writes zero." (repo.ts swap, duplicates 0). The
  overlap line split in two (the checker's length warning). The map now adds both Repo DO lines and
  says so: the alarm's line to the engine and, as "later the DO deletes the merged packs from R2
  itself" is said, the Repo DO→R2 "delete" connector (`rr`): "two lines this story adds to the
  picture". The recap already adds both and names each as this story's; unchanged.
- **pile**: "or when one is marked as overlapping older ones" (the duplicates mark).
- **garbage**: says which packs each rule governs. repackPlan looks only at unfrozen packs, so an
  unfrozen pack marked as overlapping merges at the next repack; frozen packs never merge, so the
  duplicates a scan finds there wait for the design's size trigger (under half live, or more than
  R_max/2 duplicated in all). packs.md: "Duplicates are a cost in bytes, not a secret, and unfrozen
  ones are merged away anyway." On screen "duplicates in frozen packs: rewritten when …"; the frozen
  pack pulses on "never".
- **rewrite**: roots glossed: "the refs, and the commits that pull requests and their merge queue
  hold on to; the last story sets pull requests up". On screen: "the refs · what pull requests and
  their merge queue hold on to". The pulse moved to "new#2" (the new root, not the new pack).
- **Repack memory** (cap): kept as is, the mechanism (one entry at a time, about the largest object)
  and the number (+63 MiB for a 432 MiB merge of 48 MiB blobs); story 6 refers back.
- **Captions and keys**: the shared pictures (map, recap) already use "one object per pack",
  "refs · pack list · ref log", "Container · .pack + .idx on disk". No beat shows a pack key; the
  Sequence's `PUT /internal/packs/<key>` is the URL path, not an R2 key, so it stays.

Filmed map, pile (line 2), garbage (line 4 on), rewrite (lines 3–4); no checker warnings.

## Third whole-series viewing, fixes

- **map**: "or a mark the Repo DO sets itself, as on a pull-request merge's pack in the last story"
  becomes "or a mark the Repo DO records, as for a pull-request merge's pack, which the merge lists
  with the mark set in The engine's other work" (one telling with stories 4 and 7).
- **rewrite**: "the last story sets pull requests up" and "an archive, which the last story shows"
  now name The engine's other work.
- garbage's frozen-pack duplicates line untouched (explain-lead is settling it with platform).

Filmed map and rewrite; no checker warnings.

## Frozen packs with duplicates (explain-lead, after the third whole-series viewing)

garbage's line "Duplicates are only a cost in bytes" was wrong: a marked pack keeps full clones on the
engine, and a frozen pack never merges, so its mark never cleared. platform-lead settled the design
(projects/platform/issues/frozen-pack-rewrite.md on project/platform): the next collection turn
counts a may-overlap mark exactly against the earlier packs' indexes, zero clears it, and a frozen
pack with confirmed duplicates is rewritten without them, the earlier copy kept, no threshold. The
beat now says that, as the design.
