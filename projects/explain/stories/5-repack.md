# Story 5 · Deltas and repacking

*explain-repack, 2026-12-13. Session 20261213-183231-52973f13,
https://vizmode.ai/s/20261213-183231-52973f13. Checked against githost main e834fc62.*

Beats: map (scene map); delta (scene main); search; reuse; pile, cap (scene pile); swap ("One
repack step"); garbage ("Garbage in frozen packs"); recap. (See "Progressive-disclosure rework".)
Component Rewrite (a frozen pack scanned and rewritten) added. Components: DeltaChain (a delta rebuilding a blob from its base; a chain v1 ← v4),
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
