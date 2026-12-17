# Packs: the frozen-pack rewrite and the partial cache

*(plat-pack, from 2026-12-13. Issues: frozen-pack-rewrite.md, engine-partial-cache.md, fork-pack-survival.md.)*

## The frozen-pack rewrite (2026-12-13)

### What was true before

- A repack (engine `repack`) copies every object of the merged packs except those a kept pack holds. It drops duplicates, never unreachable objects, frozen or not. So a force-pushed secret rode along into every merge output, sat in R2 for good, and went out whole with every streamed clone (the Worker concatenates stored packs). The test's "before" step checks this: a clone of a repository whose secret branch still exists holds the secret.
- Receive's connectivity check used *every* `.idx` in the engine's pack directory, not the listed packs. Harmless while no pack ever lost an object. With a rewrite, a replaced pack refilled into the cache by a stale read could vouch for a dropped object. Now it uses the listed packs' indexes, and tips are checked against them too.

### What I built, and the decisions the design left open

The design is code's scale-line.md, "Frozen-pack rewrite". Differences from it, and why:

1. **Deltas whose base is dropped are written whole, not kept with their base.** The design kept an unreachable base as "the only garbage left behind". For a secret that's exactly wrong: edit the secret out of a file and the new blob is often a delta on the secret blob. gix's `iter_from_counts` already does the right thing with `allow_thin_pack: false`: a delta whose base isn't in the output is decoded and recompressed as a base object (gix-pack 0.78 `output::Entry::from_pack_entry` returns None, then `from_data`). So the rewrite is the repack writer (`store_counts`, shared) with a different id set. There's no delta search, and memory is about the largest object.
2. **Unfrozen packs are included.** Repack never collects unreachable objects anywhere, so restricting the rewrite to frozen packs would leave small repositories' secrets in storage until their packs froze. That might be never. `reclaimPick` looks at every scanned pack. (Widened the same day: see "The design, settled" below.)
3. **The swap check is roots ⊆ walked roots, not "ref-log seq unchanged".** Roots include pull request heads, bases and merged commits, which live in `reviews` and aren't all logged in `ref_log` (`newRevision` updates `reviews.head` directly), plus the merge queue's group heads. A root that disappeared is harmless. Only a new root can need a dropped object.
4. **Pushes that raced the swap.** A push checked by the engine before the swap and applied after it could reference a dropped object. Each `Update` from receive now carries `packs` (the list it was checked against). `updateNow` refuses an update that names a pack in `reclaim_gone` (the last 32 rewritten) with "stale info (packs were rewritten meanwhile; push again)". Other ref writers (commitFiles, merges, the v3 refs API) don't carry it. They write commits the engine built on reachable tips, or a SHA the caller names. A v3 ref creation to a pushed-away SHA in the milliseconds between its check and its apply is the residual window.
5. **When the scan is due.** `apply()` sets `reclaim_due` on a deletion, or on an update with old ≠ 0 that the engine didn't find to be a fast-forward. `Update.forced` comes from receive's protect check. Absent means unknown, which counts as forced, so server-side merges and commits also make a scan due. That's at most one scan a day; tightening it means marking those paths `forced: false`.
6. **One engine call for packs per alarm turn.** A repack, else one reclaim step (scan or rewrite). Repo's normal turn stays ≤ 27.

### The design, settled (2026-12-13, after explain-lead's gap via platform-lead)

The gap: scale-line's design assumed unreachable objects in unfrozen packs "get merged away". Merges drop only duplicates, so nothing collected garbage in any pack. The goal is that **an unreachable object leaves storage whichever pack holds it**, a force-pushed secret included, at fixed cost per alarm turn.

One mechanism, the scan-driven rewrite, for every pack, frozen or not. Merges are not taught to drop unreachables. A merge runs after most pushes without a fresh scan, and the reachability it would need is either a full walk per merge (a minute at 1M commits, on every push) or a stale scan's answer, which is the race the rewrite's root check exists to close. Keeping collection in one place keeps one swap rule.

- **Scan:** as built. It runs after a deletion or a possibly-forced update, at most once a day per repository, as one engine call. Per pack it now reports two numbers: `unreachable` (bytes of entries nothing reaches) and `live` (reachable and in no older pack). Duplicated bytes are then `bytes − live − unreachable`.
- **Trigger, in order:**
  1. Any pack with unreachable bytes, the most unreachable first. No threshold: one byte of a pushed-away secret is reason enough. The cost stays bounded because unreachable bytes appear only through a deletion or a forced update, a rewritten pack holds none afterward, and scans are a day apart. A pack is rewritten again only when more of it becomes unreachable.
  2. Otherwise, duplicates only, by the design's size trigger: a pack under half live, or more than R_max/2 duplicated bytes over all packs. Duplicates are a cost in bytes, not a secret, and unfrozen ones are merged away anyway.
- **Per turn:** one engine call for packs, a repack or one reclaim step (scan or one pack's rewrite). The Repo normal turn stays ≤ 27 and the ceiling at 32. A repository with garbage in k packs is clean k alarm turns after its scan, plus the 15-minute grace before R2 deletes the old packs.
- **What it costs:** a rewrite reads and writes one pack, at most R_max for a merge output, or a pushed pack's size. The heaviest realistic pattern is squash-merged agent branches. Their commits become unreachable when the branch is deleted, but they sit in the newest, smallest, unfrozen packs, so their rewrites are small. A frozen pack gets rewritten only when old history is force-pushed away or an old branch is deleted.
- **What stays elsewhere:** tmp/ fetch packs and archives (lifecycle, a day), and search segments (issue search-keeps-pushed-away-text.md).

### Measurements (local, this machine)

- tests/api/reclaim.ts, 200 KB cap. Deleted branch, 300 KB secret: scan, rewrite and collection in 5.6 s end to end. Force-push of one 420 KB pack (120 KB kept, 300 KB secret): 12.2 s. Fork case: 9.0 s.
- Not measured at scale yet. The scan's cost should be a full clone's counting phase (`TreeAdditionsComparedToAncestor` over every commit), and that's what to measure at the 1M-commit shape before relying on the daily cadence for huge repositories.

### Dead ends

- The roots query as one compound `UNION` failed in the DO: "too many terms in compound SELECT". Durable Objects' SQLite caps compound selects. It's now six plain queries merged in JS.

### What else holds a pushed-away object

- `tmp/` fetch packs and archives in R2, until the lifecycle rule (a day).
- Code search segments: issue search-keeps-pushed-away-text.md. A shadowed document's text stays in its old segment until a merge takes it in.
- An earlier PR revision whose commits nothing reaches loses its diff, as on GitHub.

### Forks (fork-pack-survival.md)

tests/api/forks-gc.ts already did what that issue asks: a parent repacks with a fork listing one of its packs, the clock moves past the grace, the parent's collection runs, and the fork clones whole with `fsck --strict` (streamed from R2). It runs in test:api's "forks" part. The rewrite takes the same path: the old pack goes to `pack_garbage`, and `collectPacks` releases it through the network ledger, which deletes only what no fork holds. reclaim.ts's third case checks that end to end: after the parent's rewrite and collection, the pack is still in R2 and the fork clones whole.

## The partial cache: design (2026-12-14, plat-pack, before building)

The goal (engine-partial-cache.md): serve fetches, clones and repacks for a repository whose packs exceed the container's disk, evicting by use, and state per class the size at which that starts. code's PLAN.md, "Deferred: the partial engine cache", is the source: keep every `.idx` and the recent packs on disk, and read cold packs' objects from R2 with ranged gets, one per run of objects.

Why not whole packs on demand: a shallow clone of a big tip, or an incremental fetch whose tree diff reaches old blobs, needs a few objects from every pack. Whole-pack granularity would need the whole repository on disk for exactly the requests that matter, so ranges it is.

**Mechanism**
- **Every `.idx` stays on disk** (about 3% of pack bytes). It says which pack holds an object and at what offset, and the next entry's offset gives its compressed length.
- **A cold pack is a sparse file** of its full size, with its header and trailer filled. A per-pack chunk map (64 KiB chunks) records which ranges are present. gix opens and mmaps it as any pack.
- **Reads go through a wrapper odb** implementing `gix_pack::Find` (what `count`, `iter_from_counts` and every code read take). Before delegating, it makes sure the entry's bytes are present, along with its delta chain: it parses the entry header, follows an OFS base by offset, and follows a REF base by the indexes. Missing runs of chunks are fetched with one ranged get each (`/internal/packs/<key>` with `Range`, one R2 get, fixed per call), written in place, and marked.
- **Eviction by use:** an LRU over chunks, kept under the configured budget (`GITHOST_CACHE_BYTES`; by default the class's disk less a merge, a reserve and the indexes). Space is freed by punching holes (macOS `F_PUNCHHOLE`, Linux `fallocate(PUNCH_HOLE)`). Eviction runs between requests under a per-repository write lock, so no in-flight read ever sees a hole. A single request may go over the budget while it runs; it is brought back under after.
- **Full clones without the disk:** when a clone wants everything and the stored packs don't overlap (which the reclaim settles), the engine sends their concatenation. Each pack's entries are copied raw from R2 to the outgoing fetch pack (OFS distances stay valid within each pack), with one header and one trailer. That's R2 → engine → R2 with nothing on disk, which takes the biggest request out of the cache's way. It needs plat-record's streamed multipart fetch pack (engine-clone-temporaries.md).
- **Repack:** its merged packs (≤ R_max) are made whole first, pinned for the call, and its output streams into the indexer as now. So the floor is still R_max of inputs plus R_max of output, which each class's disk already holds.
- **Reclaim scan and rewrite:** the walk reads every commit and tree. Through the wrapper that's ranges of commits and trees only, never blob contents. The rewrite copies one pack, made whole and pinned.

**Measuring "needs it at":** a tool that grows a repository through pushes, then runs a push, a repack, an engine clone, an incremental fetch and a shallow clone, sampling the engine's data directory (st_blocks) for the peak. It fits peak = P + M + C + reserve against plat-record's arithmetic, then states per class the P at which the full cache no longer fits. The test runs the engine with `GITHOST_CACHE_BYTES` at a few MB under a repository several times larger: clone (concatenated and engine-walked), incremental fetch, shallow clone and repack all answer correctly (fsck), while the cache's disk stays under its budget between requests.

**Order:** after the rewrite lands, after plat-fetch's fetch work (it touches write_pack and upload_pack), and after plat-record's streamed fetch packs.

Settled with platform-lead while building (2026-12-14):
- **Ranged gets per request:** coalesce missing runs across small gaps (fetch the gap too when it's under a tolerance), and fetch up to a small number of runs in parallel. Measure a cold shallow clone on the grown repository.
- **One request past the disk:** the budget is soft between requests, but the disk is hard. A request first evicts unpinned chunks of other packs within itself. If its own pinned need would still pass the disk less a reserve, it's refused cleanly with a message naming the size, never ENOSPC halfway.

## The partial cache: built and measured (2026-12-14, plat-pack)

Built as designed above; ARCHITECTURE.md "The partial cache" is the description. What building it found, in the order it bit:

- **Packs are written read-only.** A cold pack is punched and filled in place, so `to_cold` makes it writable. Before that fix, `open_cold` failed after the rename. The map still called the pack hot, so every later request died with ENOENT. `to_cold` now also finishes a half-done move.
- **macOS mmap coherence.** A gix `data::File` mapped before a chunk was punched kept reading zeros there after the chunk was written back with `pwrite`, though `xxd` read the right bytes ("Object type 0 is unsupported"). A cold pack's data is now mapped again after each fetch. Chunk 0 (the header the mapping checks) is never punched. Linux untested.
- **The gate's gap.** `session()` released the write gate and then took the read gate. In between, another request's Session drop could evict what `make_whole` had just made whole, so a repack's input came back cold. Now there's an atomic downgrade.
- **Helper threads.** `search::index_in_background` takes a session, then joins a thread whose `index()` takes one again. That thread wasn't marked as holding the gate, so it waited for the write gate while its parent held the read gate: a deadlock. It froze every push to the repository and surfaced as a silent `git push` timeout. `cache::within(repo)` marks a helper thread. The gate now logs who holds it when a writer has waited 10 s, which is how this was found.
- **In-request eviction must reach the request's own pack.** On a single-pack repository, a blobless clone needs more than the hard limit across its walk, but only one delta chain at a time. Decodes now pin their chain's chunks under the chunk map's lock. `relieve` punches any unpinned chunk, under that lock. It skips the current pack's pending runs and any other pack whose fetch lock is taken.
- **Exact byte accounting.** The last chunk is short, and a coalesced run spans present chunks: only newly present chunks are counted, at their real length (an underflow had reported 2^64 bytes fetched).
- **Repack reads kept packs' indexes** from wherever the pack is (`pack_path`), not `objects/pack`.

Measured with `tests/api/cache-measure.ts` on the battery's large repository (287.8 MB of packs, 59,469 objects, one pack), locally:

| | cache off | cache at 64 MB |
|---|---|---|
| push | 6.2 s (13–19 s on a loaded machine) | 7.1 s |
| engine disk, settled | 1.018 × the pack (293 MB, search segments 24 MB included) | 64 MB (+24 MB search segments) |
| cold shallow clone of the tip | — | 2.4 s, 4 ranged gets |
| warm shallow clone | — | 2.5 s, 0 gets |
| blobless clone | — | 73 s, 9,636 gets (117 s before readahead and filtered prefetch) |
| README at the first commit | — | 0.5 s |

From 1.018 × and each class's reserve plus a merge's output, the disk stops holding a repository whole past: basic 1.79 GB, standard-1 3.61 GB, standard-2 6.67 GB, standard-3 10.4 GB, standard-4 15.1 GB. Each class below the largest has a byte limit just under its figure, so the repository moves up a class first; standard-4 is the class that needs the cache. `cacheBytesFor` gives each class a budget of its disk less the reserve and a merge's output (standard-4: 15.4 GB), passed to the container as `GITHOST_CACHE_BYTES`.

Open: a history walk from cold packs (blobless clone, `log` over all history) costs about one ranged get per commit and per tree. Prefetching a commit's parents with its tree, or reading ahead across the commit region gc puts at the pack's front, is the next thing to try. Ranged gets in production go from the container to R2 through the gateway's `/internal` (one R2 get each), so their latency there, not locally, decides it.

## A pack is recorded with no duplicates only on a count (plat-actors, 2026-12-15)

A full clone streams the stored packs back to back when every one is recorded with `duplicates: 0`.
git refuses a pack that holds an object twice, so one wrong 0 is a repository nobody can clone. A
commit by the API, MCP or the browser recorded 0 though nobody had looked, and writing content the
repository already had was enough to break every later clone.

- **The rule now:** `PacksSql.insert` takes the overlap apart from the pack: a count with the packs it
  was made against, or `UNCOUNTED`. A listed pack the count doesn't name marks the new one. Follow
  every insert with `JobsOps.noteInsert`, or nothing schedules the repack that clears the mark.
- **Forks had it too (by reading, not reproduced with git):** `addPacks` copied the lender's counts,
  which are true of the lender's list only. A fork synced after its parent repacked lists both the
  old packs and the merged one.
- **What a commit's repack costs:** the plan takes an older pack in only when it's under twice what
  is merged after it, and the engine drops what a kept pack holds. So the mark clears without the
  large pack being rewritten. Simulated with the real `repackPlan`, one 1.1 GB pack and 5,000
  commits of 30 KB, a repack after each: the large pack never merged, 1.09 GB read in all, never
  more than 8 packs. Sizes only: no time, no concurrency.
- **Not built:** asking the engine which of a commit's objects exist before recording it, which would
  save most of those repacks. It waits on sh-sysdog's measurement on a copy of the record: the
  share of clones the engine builds at the record's real commit rate.

`tests/system/api-commits.test.ts` in githost clones with git after each kind of commit.

## Repack starved by a rest cover, and the substitution (plat-md, 2026-12-17)

**Found.** After reclaim on githost/githost (r23), `.pack` bytes stayed flat (4,389.5 → 4,424.9 MiB) and the
count rose (1,254 → 1,926), while program (r24) fell from 5.4 GiB to 294 MiB. sh-cfdeploy's R2 reading showed
exactly one repack between 23:48 and 02:42 on 2026-12-16/17, with no merge output among 696 new packs.
Cause: `held()` in jobs-ops froze every pack of the ready rest, the building rest and the building base,
and a cover's `packs` is every live key when it was asked. r23 has a rest asked for every ~1.5 min, so
repack always had nothing unfrozen to plan, and `noteRepack` doesn't re-arm when nothing is planned.

**Fix**, on main as 08aca21ed (cover-merge), then 7569d9f5b (cover-rewrite). This replaces plat-pack's
option (a), and folds in plat-pack's 146.
- `held()` holds only the reclaim collect's packs.
- `planned()` plans within the class of packs every bound cover agrees on (in it or out of it), largest
  class first. So a merge takes all of a cover's packs or none of them. It falls back to all packs only when
  no class has a merge due.
- `CoverOps.replaced(inputs, outputs)` runs in the swap's transaction, both for a repack and for a reclaim
  rewrite. A cover built from every input lists the outputs in their place. A rest built from only some of
  them is dropped (only a fallback merge can do that). A base is never dropped; if it spans the boundary, it
  loses base-alone serving for the affected wants until the next base, which fails closed (rev-eng's check).
- Tests (apps/repo/test/cover.test.ts, repos 981–984), including a steadily pushed repo with a rest asked
  for every round: at most 12 packs with the change, 47 without.
- Reviewed by rev-eng.

**To confirm:** asked sh-cfdeploy for r23's `.pack` count and bytes after the next deploy at or past 7569d9f5b,
once soon and once about an hour later. Expect the count to fall far below 1,926 and stay bounded.

## r23's scans lost to a queue message's size (plat-md, 2026-12-17, 04:00–05:00)

**Seen** (sh-sysdog): r23's scans were refused every half hour, "no report by its deadline", always at :04:05.093
and :34:05.093. Meanwhile the pack count climbed 2,195 → 2,606 → 2,874 in an hour.

**First guess, wrong:** the 30-minute deadline was too short. scan-deadline (deadline = 30 min + 1 min per 128 MiB,
at most 110) is on main anyway. It's harmless, but it isn't the fix.

**Cause:** the engine's own `scan r23 … in 8.2 s / 122.4 s / 17.6 s` lines show a scan takes seconds. Each refused scan's
swap started the next scan at once. That scan finished within two minutes. Then EngineDomain's
`PackJobQueue.send(report)` threw: "message length of 303983 bytes exceeds limit of 128000 bytes". A scan's report has a
row per pack (about 140 B), so it outgrows a Queues message past about 800 packs. The alarm retried every few seconds
until repo's deadline. Nothing past the scan ever ran, so no repack or reclaim did either.

**Fix, on main as a1e06d492 (report-r2):** a report over 100 KiB is put at `tmp/reports/<repo>/<job_id>.json` and a
pointer is sent; repo's consumer reads it back and deletes it. The consumer declares 3 subrequests.

**Audit of every queue send** (point 5 of rev-eng's review):
- the engine has only this one queue send;
- repo has six other queues. Five are bounded.
- The runner outbox's session-moved `sendBatch` was not bounded in bytes. outbox-bytes fixes it: batches up to 200 KB,
  and a move over 100 KB is cut.

**Lesson:** a message, a request body or a report that carries a row per pack, ref or anything else that grows breaks
the charter's bounded-by-construction rule in the same way as a growing subrequest count. Local tests never send
enough rows to hit the limit.

## r23 after the fixes (plat-md, 2026-12-17)

sh-cfdeploy's R2 readings of `packs/r23/`:

| When (Z) | Live on githost.ai | `.pack` | Bytes |
| --- | --- | --- | --- |
| 03:00–04:00 | before | 2,195 → 2,606 → 2,874 | |
| 05:19 | report-r2 (a1e06d492), just deployed | 3,176 | 4,550.4 MiB |
| 06:19 | report-r2, after an hour | 3,468 | 832.6 MiB |
| 06:47 | repack-turn (eb9affe9c), deployed 06:26 | **506** | 1,586.0 MiB |

Reading it:
- **report-r2:** scans swapped and reclaim's rewrites dropped 3.7 GB of garbage. The count kept rising, because reclaim held the job slot and repack never ran.
- **repack-turn:** once repack had turns, the count fell by 2,962 in 20 minutes.
- **Bytes rose 06:19 → 06:47.** Merged outputs are listed at once, while their inputs wait out COLLECT_GRACE (15 min) as garbage before collect deletes them. Expect bytes to fall back below about 1 GiB at the next reading.

Still open: 60% of r23's pushes carry ≤ 1 object (sh-sysdog). Those look like land.ts's queue renewals and heartbeats, which platform-lead is weighing fixing at the source.

**06:15–08:20, from sh-sysdog's engine logs:**
- The first repack after repack-turn merged 3,093 packs, and live packs fell from 3,459 to 388 by 06:30.
- From 07:20 the count crept up by about one a minute: 447 at 07:20, 499 at 08:00, 494 at 08:10.
- Each 10 minutes: 25–43 repacks merged 106–239 packs, against 330–640 receives. Most repacks merge 2–6 packs of a few hundred bytes each, which are land.ts's 0–1-object coordination pushes.
- So repack keeps pace, and the floor is set by the push rate.

**Since then:**
- **#83** is fixed on main (6f5493b51). A rewrite that turns a hidden pack visible now marks every visible pack after it as having duplicates until the next scan.
- **land-refs** moved land.ts's coordination to `refs/landing/` with batched landings (project/platform 1e5e61670, 08:11Z). It acts as each lander copies land.ts; no deploy is needed.
- **Next reading:** sh-cfdeploy's at about 09:20Z, comparing 08:20–09:20 with 07:00–08:00. It counts pushes per hour split into 0–1 objects and more, plus the live `.pack` count and bytes.

## r23's packs: hidden packs and a lost `kept: null` (plat-md, 2026-12-17, 09:30–11:40)

After land-refs, r23 still listed about 520 packs and the count crept up. The swap log line (f568e383a) gave the composition: 512–515 of them were **hidden**. Rewrites list what only kept roots reach (deleted or moved refs' history) as hidden packs, one or two each, and nothing merged them. A rewrite's collect hold was not the cause: "held" was 0 in 54 of 61 swaps.

**Two fixes:**
- **hidden-merge (b26600672).** When no visible merge is due, repack merges unmarked hidden packs among themselves, at most 64 a job, oldest first, given every pack. The output is hidden, has no cut and carries its inputs' marks. Marked hidden packs wait for a scan, so a merge never widens what a grant lists. rev-eng passed it.
- **kept-null (795e77a5d).** The engine's rewrite record had `kept: Option<Option<Extra>>`, and serde read a stored `null` back as absent. A rewrite that found nothing apart therefore reported no `kept`, and the Repo DO took it for an engine from before the split: `markUnknown("all")` plus dropping every cover. That's behind this morning's "a rewrite in doubt of what it kept" cover drops (10:02, 10:19), and plausibly the "hidden pack is marked" clone misses. Fixed with a deserializer that keeps a present null.

**Result:** both live at 11:33 (deploy 9255ae33e2d1). At 11:37:45 r23 listed **7 packs**, and clones stream from the stored packs (0.6 s after a push). Watch for drift: ≥48 listed, or hidden climbing.

Also on main today: #83 (6f5493b51), where a rewrite that unhides a pack marks the newer visible ones as having duplicates.
