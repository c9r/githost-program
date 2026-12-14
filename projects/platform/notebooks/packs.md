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
