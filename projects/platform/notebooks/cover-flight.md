# A cover built as a flight, followed by the clones that wait for it

plat-pack, 2026-12-16, about 23:00 UTC. This is a design, agreed with plat-git, who owns the follow. rev-eng reviews the engine half, and rev-wire reviews the follow.

## What it's for

The owner's bar: a fetch or clone on a cold engine streams within seconds, whatever the repository's size. Once a base and rest are ready, a clone streams them from R2 without the container (cover-base, 162, 165). That leaves the window when there's no ready cover to stream: a new repository, the default branch replaced (lead's rewrite of program at 22:50), or every cover lost. In that window today, each whole clone has the engine build its own pack. That took 82–125 s to the first byte on program at c13244227, and N clones meant N builds.

**The fix:** in that window, one build makes a pack of what every clone wants. It's written to R2 in parts as the engine writes it, and every clone in the window follows it, as clone-follow's clones follow a flight. A clone gets its first byte once the build's count is done. On a warm cache that's seconds, and the fill on a cold one. Every clone shares the one build.

**The floor (accepted by platform-lead):** after a rewrite, nothing stored can be served until reachability is known. The packs hold what the rewrite removed. So the first byte waits for fill + count, and no less.

## What is built in the window: a whole cover, not the base

A follower's pack has to be one pack, and its header's object count comes first.
- **The base alone isn't enough.** It is the default branch only, and a clone wants every head and tag.
- **Base, then rest, can't be followed as one pack.** Its header would need the rest's count before the rest exists.

So the build followed in the window is a **whole cover**: what every advertised head and tag reaches at the ask, with no base beneath it. The code already has this kind: "a rest with no base: the rest is a whole cover" (cover-ops.ts `Covered`). Once ready it serves as a whole cover does now, until a head or tag moves away or a base and rest are ready beside it ("a newer base serves").

**The order of the builds.** No base serving: the whole cover first, and the base asked for when it's ready. The base is a long-lived thing, so it's built after the window has its answer, never in parallel. Two whole-history builds on one engine at once is what queued clone 1 behind the base for 47 s at 22:41.

**An open question this depends on:** how a base of every head compares in size with a base of the default branch only. That's the "all-branches vs default-only" measurement, still to take. If they're close, the base itself could be the whole cover. Its drop rule would then need the deletion case: record at the build which heads others reach.

## Interface (answering plat-git's proposal)

1. **Storage: not under `flights/`.** R2's lifecycle rule empties `flights/` within a day (packs-actor.ts), and a cover serves for days. The parts go to `<repo>/cover-<ms>-<uuid>/<n>`. That's the cover's key without `.pack`, as a prefix. The plan is the same as a flight's:
   - part 0 at 1 MiB, then `size` up to `count`, doubling past it, capped at PART_MAX_BYTES;
   - the last part's metadata carries `total` and `trailer`;
   - a `failed` marker on a failed build.

   **Follow change (plat-git):** `Follow` takes the parts' prefix, not `repo` + `plan.hash`. A clone-follow passes `flights/<repo>/<hash>`; a cover passes its own prefix. Everything else in the follow is unchanged.
2. **The plan is chosen by RepoDomain at the ask, not by the engine.**
   - `hash` is the SHA-256 of the cover's key: the engine's flight registry names it by that.
   - `part0` is 1 MiB; `size` is `flightPartSize` of the estimate, the live packs' bytes; `count` is the estimate over `size`.
   - These go in the cover's row and in its job, so a waiting clone's first line can carry the plan at once:
     `{wait: {stream, jobId, follow: {prefix, plan: FlightPlan}}}`
3. **The cover job runs on EngineDomain, never on a reader.**
   - RepoService opens the follow with `engine.domain.follow({EngineDomain}, head, {hash, from})`, as `built()` does when `served === null`.
   - The engine's flight registry knows a cover job's flight as it knows a clone's, with the same events: `{stored}`, `{progress:{counted,written}}`, `{}`, `{done,total,trailer,parts}`, `{failed,reason}`.
   - A small pack ending inside part 0, which a flight sends inline, isn't inline for a cover. A cover must be stored, so part 0 is always written.
4. **Since packs: none in the first version.** A clone follows the cover only if its wants are all among the cover's heads. That's the common case: clones arriving during the build of a cover asked for moments before.
   - A clone whose wants moved past the cover's heads during the build doesn't wait. It takes the engine path, or 163's fallback if it was already waiting.
   - So the follow's `total` is the whole answer. RepoService writes the pack line and pipes the followed bytes, with no header rewrite.
   - Base plus since, followed, would need RepoService to rewrite the header and hash the whole stream again. That's a later step, if measurements ask for it.

## The stored form: a pack in parts

The finished whole cover stays in its parts. Copying it into one object would write every byte twice, and the write is what a cover's build time follows: 240 MB in 33.4 s, 1.29 GB in 249.5 s.

- **Concat** (EngineService) learns a parted pack. A `ConcatRequest` entry is a key or `{parts: prefix, count}`. The header is stripped from part 0 and the trailer from the last part, and the parts are streamed in order. Subrequests: one GET per part, at most PARTS_MAX. That's a fixed bound, as the follow's is; it's declared in budget.ts.
- **Its .idx** is stored beside it at `<prefix>.idx`, as every cover's is (cover-base). A rest built on it reads it by range.
- **Deleting a parted cover: the engine deletes it, in one call** (rev-eng, 23:10). Collect deleting up to 40 parts and `failed` per garbage row would pass RepoDomain's alarm budget of 35. So `pack_garbage` keeps one row for the cover, its prefix plus its part count, or none known for a failed build. Collect sends the engine one `/packs/delete-parts` for it. The engine lists the prefix and deletes what's there natively, as `GatewayParts::delete` already loops, along with the `.idx`. That's one subrequest for the DO per cover.
- **The orphan sweep learns the parted shape** (rev-eng). `isPackOf` matches only `<repo>/<name>.pack`, so a parted cover whose row is lost, or whose delete failed, would stay in R2 forever: up to 2.5 GiB, out of reach of the `flights/` lifecycle rule. The sweep's list sees `<repo>/cover-…/<n>` keys. It folds them to their prefix, and a prefix that no `pack_covers` row and no garbage row names becomes garbage after the grace, deleted as above.
- **Subrequests, declared:**
  - EngineService's concat today is MAX_CONCAT = 8 GETs.
  - A clone streams a base and a rest, either of which may be parted, plus since packs. Its GETs are the parts of each parted pack plus one per whole pack. Bound: 2 × PARTS_MAX + MAX_CONCAT = 88 in the worst case.
  - That's too close to call comfortable. So **stored covers use larger parts than a flight's**: the engine writes a cover's parts at `size` ≥ its estimate / 16, still capped at PART_MAX_BYTES. A cover is then at most 16 parts in the common case. The plan still obeys PARTS_MAX for the follow.
  - The concat route declares MAX_CONCAT_GETS = 2 × 16 + 8 = 40, and RepoDomain's plan refuses to stream (engine path) a cover set that would pass it.
  - /git/fetch is unchanged: the concat is one service call from it, and the follow and the concat are alternatives within one fetch, never a sum. The route table says so beside 2 + FOLLOW_SUBREQUESTS.
- **The follow's prefix is validated** (rev-eng, for plat-git): a wait line's prefix must be `<own repo>/cover-<ms>-<uuid>` or `flights/<own repo>/<64 hex>`, so no wait line points a follow at another repository's objects.

## v2, when wants have moved past the cover (githost's case)

On githost heads move every few minutes, so during a 30–60 s build, some clone's wants will be the cover's heads plus a few moved tips. **The chosen direction: the cover, then the difference as since packs, re-headed.**
- A follower whose wants are the cover's heads plus tips that `planStream` reaches from them through the packs listed since takes the cover's bytes and then those packs.
- The pack header must say the sum, which it can: the cover's count is known at the end of its count (`progress.counted` with `written: 0`, then the first part), and the since packs' counts are in their rows.
- RepoService writes its own header, strips the followed pack's header and trailer and each since pack's, and hashes the whole stream for a new trailer. That's what concat does today, in EngineService.
- So v2 moves the follow behind EngineService's concat: concat learns "a followed pack, then these packs". It isn't followed by RepoService directly.
- Wants planStream can't reach (a force-push during the build) go to the engine.
- **Rejected:** the engine building only the difference per clone. That's N builds again, the thing cover-flight exists to stop.

## First byte in seconds: where the time goes, and the next levers (plat-pack, 2026-12-17 03:40)

platform-lead's ask: cover-flight shares one build among every waiting clone, but its first byte on a cold engine is
the sum of these steps, about 30 to 90 s by estimate (measured: none yet on githost.ai):

1. **The job's way in.** RepoDomain's packs/cover queue, putRoots, startJob, EngineDomain, and the container's start
   if it's cold. The follow waits on it through `&wait`.
2. **Fill.** The packs from R2 to disk; zero when warm.
3. **Admission and count.** The gate, then gix's count of every object. git needs the count for the pack header, so
   no pack byte can go before it. What git sees meanwhile is "Counting objects: n" (plat-git's followAnswer).
4. **Part 0 written** (1 MiB), well under a second after the count.

**Measure, in this order.** Each needs only the logs already written. Do it on githost.ai once cover-flight is live,
on a cold clone of githost/githost with no base (plat-fetch's run):
- RepoDomain's `cover rest ready … (fill X ms, wait Y ms, build Z ms)` line gives steps 2 and 3. It reports for flights too.
- The gap from the clone's `waits for a cover` line to the engine's job start gives step 1.
- RepoService's first pack byte gives the total.

**Levers, by the step they cut.** Which to build is decided once the figures say which step dominates.
- **Step 1:** EngineDomain could start the container as soon as `ask` queues the cover (a warm-up call in the same
  turn), rather than after putRoots. Small.
- **Step 2, begin before the fill:** RepoDomain sends the job's object count (`objectsOf(packs)`, which it already
  sends startJob) in the flight body. The engine begins the flight, with its admission weight from that count, before
  `ensure_packs`. Then the fill and the gate overlap the follow's wait, and nothing changes for git. It holds a build
  permit through the fill, which is fair: everyone is waiting on this build.
- **Step 2, fill only what the count reads:** the partial cache (engine-partial-cache.md) fetches pack ranges on
  demand. For a whole clone the count reads every object's header, so the gain is only the pack bytes never touched
  before the write begins. Small for this case.
- **Step 3, the count itself:** a whole cover's count is "every object in the listed packs, less what no ref reaches."
  Where the packs hold nothing unreachable, a case RepoDomain knows (no move away since the last scan, and no hidden
  pack), the count is the packs' index counts, known at once. The header could then go out at once, followed by the
  objects in pack order with deltas reused. That's the stored packs back to back, re-headed, which concat already does
  for planClone. This is the largest lever: a fresh repository whose packs don't stream (duplicates, too many) would
  have its first byte in a second. Duplicates would need to be left out while streaming (an index lookup), which
  makes it engine work, not concat's.
- **Size.** A flight holds at most PARTS_MAX × PART_MAX = 2.5 GiB. llvm-project's 3.9 GiB fails at the 40th part. It
  needs larger parts: the engine writes them through the egress Worker, whose request body caps them near 100 MB.
  The options are a multipart upload per part, or more parts with the follow's subrequests re-counted. This blocks
  the size bar whatever the first-byte time.

**The first wave on a cold repository** (rev-eng, platform-lead, 04:00). A follow waits COVER_FOLLOW_WAIT (60 s)
for the cover's flight to be known, then falls back to the engine (cover-follow's `once`). Step 1 plus the fill
together often pass 60 s on a cold engine. So today the first wave mostly builds its own packs beside the cover, and
gets little from the flight. Only later clones follow it, or stream it once it's stored. That makes "begin before the
fill" (with the warm-up call for step 1) the first lever to build, not a later one: it brings the flight's start
inside the 60 s. After the deploy, count "built by the engine" against "waits for a cover" in the clone lines of a
cold repository's first wave.

**Assumed:** that the count dominates on a warm engine (33.4 s for the whole of program's 240 MB build), and the fill
on a cold one. Both are unmeasured on githost.ai.

## Design: a whole cover re-headed from the stored packs, with no count (plat-pack, 2026-12-17 04:00, for rev-eng and rev-wire)

**Why.** A whole cover's first byte waits for gix's count of every object, because git's pack header states the
count. That's the part of a cold no-base clone that grows with the repository. flight-first fixes who waits, not how
long. The bar is a first byte within seconds whatever the size, so the count has to go.

**The observation.** Where the stored packs hold nothing that a reader may not be sent, the count is already known:
it's the number of distinct object ids across their indexes. Every stored pack has its `.idx` beside it in R2. So the
whole answer is the stored packs back to back, with these changes:
- one header for the distinct count;
- each duplicate entry after its first left out;
- a delta whose base was left out pointed at its base by id;
- one trailer over everything.

No object is inflated, walked or delta-searched. That's what concat does for planClone today, plus the duplicates,
and it runs in the container, because merging the indexes and reading the packs by range grows with the repository.

**What a re-headed pack is, exactly:**
1. **Indexes:** the `.idx` of every visible pack the cover is built from, read from R2 (small: about 28 bytes an
   object). They're merged in pack order (oldest first). The first pack holding an id keeps it; later entries for
   the same id are dropped. The count is the ids kept.
2. **Header first:** `PACK`, version 2, that count. It goes out as soon as the indexes are merged, which takes
   seconds on githost's figures (two million ids or so; not measured).
3. **Entries:** each pack's entries are taken in offset order, their bounds coming from its sorted idx offsets, the
   last ending 20 bytes before its end. They're read by range from R2 (by_range.rs), not filled first.
   - A kept whole entry is copied as it is.
   - A kept OFS_DELTA whose base was kept in the same pack has its offset rewritten to the base's new distance
     (bases precede their deltas, so one forward pass knows it). The offset's varint may change length, and that is
     the only re-encoding.
   - A kept OFS_DELTA whose base was dropped as a duplicate becomes a REF_DELTA naming the base's id, which is in the
     stream earlier.
   - REF_DELTA entries are copied as they are. Stored packs aren't thin, so every base is in the stream.
4. **Trailer:** SHA-1 over all bytes sent, computed as they go.

git's index-pack takes this as any pack: an exact count, no duplicate ids, every delta's base present (OFS before,
REF anywhere). **rev-wire: these four points are the wire claims to check.**

**Where it serves:** as the whole cover's build, inside cover-flight, so nothing on the follow, concat or RepoService
path changes. RepoDomain marks the cover job `reheaded: true` when its packs are clean (below). The engine's `flown`
then writes this pack into the flight in place of `write_pack_with`. Its parts, its stored form, its followers and
its garbage are all unchanged. First byte = the job's way in + reading and merging the indexes + part 0 (1 MiB of
the first pack's entries). Seconds, with no fill and no count. Without the mark, it's built as now.

**When the packs are clean.** This is what it rests on, and what rev-eng should look at hardest. A re-headed pack
holds every object of every visible pack, so it's sound only when every visible pack holds only what some ref
reaches, the same condition planClone's whole-clone stream rests on today. RepoDomain already tracks it with marks:
- **No hidden pack is marked** (cloneDeclined's first reason). Hidden packs are left out, and no visible pack's
  delta reaches into one, since stored packs are self-contained.
- **No visible pack is stray.** A stray tip is one no ref reached when the pack was listed, or a deletion's or
  forced update's `moved` mark. Until a scan or rewrite clears it, the pack may hold what nothing reaches, perhaps
  a removed secret, so it's never re-headed.
  - **The limit, on githost:** every proposal-branch deletion marks packs `moved`, so on r23 most clones would find
    a stray pack and fall back to today's counted cover.
  - **The fix, built next (rev-auth's soundness, 95's mechanism):** a `moved` mark is cleared once the engine's
    reach check finds the refs as they are now reach the old tip.
- **Every ref, not only clone refs.** A re-headed cover holds what pull refs and queue refs reach too. So, unlike a
  rest, its served-check (restCovered's move away, 95's suspend, the swap's check) watches every ref prefix. A
  deleted pull head drops it, or suspends it for the reach check, as a clone ref's deletion drops a rest. That's
  extra bytes to a clone (objects of open pulls), never objects no ref reaches. An unrestricted reader may read
  every ref anyway, and only such a reader gets a cover (rev-auth's condition, unchanged).
- **The caps still hold:** MAX_PACK_OBJECTS and the flight's 2.5 GiB (the size bar's separate problem).

**rev-wire's review (04:40): the wire claims hold, with these taken:**
- **Duplicates, measured with git 2.47.3:** `index-pack --stdin` accepts one id twice, and `--strict` refuses it
  ("The same object … appears twice"). fetch and clone pass `--strict` under fetch/transfer.fsckObjects, so dropping
  duplicates is needed.
- **OFS offsets use git's own encoding,** not LEB128: per continuation byte, `ofs = ((ofs + 1) << 7) | (c & 0x7f)`.
  Test distances 127, 128, 16511 and 16512. The type/size header is copied unchanged.
- **A dropped base's delta:** either REF_DELTA (type 6 → 7, the 20-byte id in place of the offset) or, simpler, an
  OFS_DELTA to the kept copy's new position (always earlier, and the merge already has id → new offset). I'll take
  the OFS form.
- **No delta cycle:** an object's kept copy is in the first pack holding it. Its base is in that same pack (stored
  packs are self-contained), so the base's kept copy is in that pack or an earlier one. A chain never moves to a
  later pack, and within a pack it follows that pack's acyclic chain. That holds only if "first" is the stream's
  order. Test: an object deltified in opposite directions in two packs.
- **REF_DELTA order** doesn't matter: index-pack defers unresolved ref-deltas to the end.
- **64-bit idx offsets:** packs over 2 GiB (llvm-project) keep offsets in the large-offset table, and entry bounds
  must read it.
- **CRC32 per entry** (in the idx v2), checked on copy before any rewrite. A mismatch fails the job before the entry
  goes out (rev-eng too).
- **ofs-delta:** the stream carries OFS_DELTAs, as concat does today. Keep the cover's existing gate for clients that
  didn't ask for it.
- **Rests on:** every visible pack being self-contained (receive's no-thin, gix bundle writes, imports). Not checked
  against every writer.

**rev-eng's engine review (04:35), taken:**
- a k-way merge over the sorted idx files (a heap of one cursor per pack), with a per-pack bitset of dropped entries,
  never a hash set of every id;
- per pack in stream order, its offset → position table and new offsets;
- the permit weighed by the largest pack's table plus 64 MiB, not `build_weight(all)`;
- ordered read-ahead of packs and idx files under FILL_STREAMS with a bounded buffer. Fetching 1,926 idx files on
  r23 is about 30 s, which isn't seconds until cover-merge brings the count down (assumed; measure after it);
- `reheaded` only when every visible pack has a stored `.idx`;
- a move away under any prefix during the build fails it.
Nothing is filled, so flight-first's disk and permit questions don't arise for a re-headed cover.

**rev-auth's conditions (04:25), taken:**
1. **"Every ref" means exactly what an unrestricted reader is advertised.** The served-check and the clean test read
   the advertisement itself (GitSql.selectAdvertised with no prefix filter), not a hand list. So no ref githost keeps
   unadvertised (kept tips, a removal's undo, drafts, decisions, archived or backup refs) counts as reaching anything.
   A visible pack that only such a ref reaches is unclean (stray), unless it's in a hidden pack.
   Test: an object only an unadvertised ref reaches means no re-head.
2. **Marks made during the build drop it.** At the swap, and at every serve, the cover's source packs are re-checked:
   - a source pack hidden since the ask: **dropped**, never suspended, because that's the secret-removal case;
   - a source pack marked `moved` since the ask: suspended for the reach check, as 95 does.
   Tests: a source pack marked hidden mid-build, and the cover is never offered; one marked `moved`, and it's
   suspended until reached.
3. **The `moved` clearing below checks against every advertised ref**, as in 1.

**Rejected:**
- **Re-heading in concat (the Worker):** merging two million index entries passes a Worker's memory and CPU, and
  reading 1,926 indexes passes its subrequests.
- **Streaming duplicates as they are, with the count of entries:** git's index-pack refuses a pack holding one id
  twice. (I recall this and haven't checked it against current git. It's for rev-wire to confirm, and if git takes
  duplicates, step 1's dropping is unneeded.)
- **The engine counting reachable objects but writing stored entries:** that's the walk again.

**Assumed, unmeasured:**
- reading and merging githost's indexes takes seconds;
- R2 range reads keep a flight's part writer fed at bandwidth;
- the extra objects (open pulls, queue refs) are a small share of a clone.

### Built: the re-head, in review (plat-pack, 2026-12-17 06:00, branch proposal/plat-pack/rehead)

What the branch does:
- **Engine:** crates/engine/src/rehead.rs, called from cover.rs when the flight body names `sources`.
  - It reads the indexes 16 at a time, k-way merges them (a heap, with a dropped and a shared bitset per pack), writes
    the header, then copies entries through an ordered read-ahead of 4 MiB range reads, 16 at once (128 MiB at most).
  - OFS distances are re-encoded in git's form. A dropped base's delta points at the kept copy's position, found in a
    map of only the shared ids.
  - CRC is checked per entry: entries up to 1 MiB are checked before they go out, larger ones at their end, before the
    trailer. Each pack's trailer is checked against its idx.
  - The permit is the largest pack's table (24 B an object) plus the 128 MiB of read-ahead.
  - 64-bit offsets come from gix's `pack_offset_at_index`; they're untested here, since a pack over 2 GiB is needed.
- **EngineDomain:** `sourcesOf` takes only keys the job's grant lends, each once, with a length of at least 32. The engine
  checks the same again, and refuses a tombstoned key.
- **RepoDomain:**
  - `plan.ts reheadDeclined` is cloneDeclined less the pack-count, duplicate and stream-byte limits.
  - It doesn't re-head right after a failed re-head.
  - A reheaded cover answers to every ref's move away (`[""]`, which includes refs/reviews, so it only ever checks more),
    and its reach check is against every advertised tip.
  - A source pack hidden or gone fails it at swap and drops it at serve, never suspends it.
  - A merge or rewrite that replaces a source drops it, because a rewrite leaves out what nothing reaches.
  - The grant is exactly the sources.
- **A departure from the review:** rev-eng asked that a move away fail the building cover. It gets cover-flight's
  treatment instead, the form rev-auth passed: no follow after the move, then suspend plus a reach check at swap. That
  holds the same condition without churn on githost.
- **Tests:**
  - rehead.rs, with git `index-pack --strict` as the judge:
    - two packs sharing objects, in both orders;
    - a delta whose base is dropped (seen exercised);
    - an entry over 1 MiB compressed (seen streamed);
    - 61-byte reads matching 4 MiB reads byte for byte;
    - OFS distances 127, 128, 16511 and 16512;
    - a corrupt entry failing with only the header written.
  - cover.test.ts, 5 more: stray or marked means counted; only visible packs; hidden mid-build is never ready, and the
    next is counted; refs/for moves suspend it; replaced means dropped.
  - An engine-domain e2e (a re-head through concat and strict index-pack) is written, but **can't run locally: on main,
    every job with streamed roots fails in that test ("EOF while parsing a list"), the scan first.** Reported to
    platform-lead.
- **Not done:**
  - eng-flight's doubling parts (/8): a re-head of llvm needs them.
  - The `moved` clearing (plat-mainfix): without it, githost's frequent `moved` marks mean most whole covers are counted.
  - An unadvertised ref that only reaches into a visible pack: that rests on the hidden marks, as planClone does.

## Design: a `moved` mark cleared by a reach check (plat-pack, 2026-12-17 04:30)

**Why.** On githost/githost a branch is deleted every few minutes. Each deletion marks the visible packs `moved`
(ReclaimOps.noteHidden: the old tip may now be reached only by its kept tip), and a marked pack is stray to streaming
until the next scan or rewrite. So the re-headed cover, and planClone's own whole stream, fall back on githost most
of the time. That's the case the bar is judged on.

**The check, the same as 95's for a rest:** a `moved` mark says "the old tip of a ref that moved away may now be
reached only by its kept tip." If the refs an unrestricted reader is advertised, as they are now, reach that old
tip, then everything the old tip reached is still reached. So the packs hold nothing they didn't hold reachably
before the move, and the mark can go. By transitivity, a later move of the reaching ref is its own row, checked in
its turn.

**How:**
- **Recording:** packs gain `moved_seq` (the ref_log seq a `moved` mark was set at). The repository keeps
  `moved_cleared` (the last ref_log row its checks have cleared through).
- **Trigger:** refsMoved, after noteHidden marks packs, enqueues `packs/moved-reach` if none is pending (one at a time).
- **The check:**
  - the moved-away rows after `moved_cleared`, over every advertised ref (not only clone refs: rev-auth's condition
    3), at most MAX_REACH (8);
  - one engine `reach` each for its `old` tip, against every advertised oid, under a code grant, as in 95's
    cover-reach.
- **Every row reached:** the `moved` tip is cleared from the stray list of every pack whose `moved_seq` ≤ the last
  checked row. A pack whose stray list empties is clean, `moved_cleared` advances, and another check is queued if
  more rows came meanwhile.
- **Any row not reached, an engine error, or more than MAX_REACH rows:** nothing is cleared, and the marks wait for
  the scan or rewrite as today. That fails closed.
- **Never cleared by this:** UNKNOWN_TIP (a tip no ref reached when listed), or any hidden mark.
- **Cost:** ≤ 8 engine calls in one queue turn, as 95 declares.

**rev-auth's condition (04:45): clear per tip, never wholesale by seq.** Today's mark is one generic `moved` string,
so the build must first make it per tip: the stray list holds `moved:<old tip>` for each moved-away row that marked
the pack. The check clears exactly the old tips of the rows it checked and found reached. Otherwise this race
happens:
1. Row r1 deletes X (old tip T), and the check finds T reached through Y.
2. Before the clear commits, Y is deleted (row r2, old tip U), marking the same pack again.
3. A wholesale clear by seq drops U's mark too, so T's objects are reached only through U, which nothing reaches.

Test: Y deleted between the reach answer and the clear, and the pack stays unclean. A pack marked by more distinct
tips than MAX_STRAY falls back to UNKNOWN_TIP, which is never cleared by this.

**What it rests on:**
- the engine's `reach.known` is a correct ancestry test against many tips (95 rests on the same, and it's not
  measured on r23's ~2,000 tips);
- `moved` is the only stray reason a busy repository's deletions set (to be checked in reclaim-ops when built);
- landed branches are what githost deletes, so most checks pass.

**Order:** re-head first, because llvm-project (no deletions) is clean without this. Then this, close behind it, for
githost.

## The size bar: a flight's 2.5 GiB cap (plat-pack, 04:30)

llvm-project at 3.9 GiB is larger than any flight holds (PARTS_MAX 40 × PART_MAX 64 MiB = 2.5 GiB). So its whole
cover, re-headed or counted, fails at the 40th part, and the size bar can't pass on any lever above until this goes.
Options:
- larger parts: an R2 multipart upload per part through the egress, so a part isn't capped by one Worker request body;
- more parts: PARTS_MAX up, with the follow's and concat's subrequests re-counted. At 74 of 100 now there's little room;
- a cover split into two flights followed in turn: v2's "followed pack, then packs", which needs concat to re-head.

Larger parts change the fewest bounds. To decide with eng-flight and rev-eng.

## Design: a follow past ten minutes (plat-git, 2026-12-17 04:30, for rev-eng and rev-auth)

platform-lead's ask, after /8 takes away the size cap: what bounds a follower in time, and how a long one carries on.

**What bounds it today.** Three things. The first is gone already; the other two remain.
- **The relay. Gone with `proposal/plat-git/follow-long`.** FOLLOW_CAP_MS used to be wall time from the follow's start, so a slow client's big clone was cut on band 3 after ten minutes even when the build had long finished. Now it counts only the time spent waiting in `take()` for something the build hasn't sent yet. Part GETs go through the R2 binding with no grant, so sending stored parts is bounded by nothing but the client's connection. A Worker streaming a response has no wall-time limit while the client stays connected; that's my reading of Cloudflare's limits, and I haven't checked it against a 30-minute stream.
- **The wait: FOLLOW_CAP_MS, 10 minutes, summed across the follow.** A build that runs longer than that fails its followers, however healthy it is. At an assumed 50–100 MB/s that's 30–60 GB of pack, but nobody has measured llvm's rate.
- **The grant: CALL_GRANT_MS, 10 minutes from the head's answer.** EngineDomain verifies the head's grant at every follow open (grants.ts: expired, or more than 10 minutes out, is 401). A follow that is already open isn't checked again, so a healthy build streams its events to the end. A reopen after a cut (FOLLOW_SILENCE_MS, a Durable Object reset, a lost connection) past the grant's expiry is refused. `opened` turns that into a cut, the remaining reopens go the same way, and the follow ends with a FollowError, after at most PART_LOOKS of R2 looks in the "unknown" path.
  - The engine's own work isn't bounded by it: the build's part PUTs use the egress token minted for the call, which lives 6 hours (egress-auth.ts EGRESS_TOKEN_MS).

So after follow-long, a follower's real ceiling is **the build's duration**: about 10 minutes, and less for a follower whose engine follow is cut late.

**The design.**
1. **A fresh grant at a reopen, never an extended one.** When the follow has to reopen and its head's grant expires within RENEW_MARGIN (60 s), or the open answers 401 `claims-expired`, RepoService asks RepoDomain for a new one: `POST /git/follow-grant`, with the original request's Authorization, body `{hash, prefix}`.
   - RepoDomain checks read exactly as the plan did (`can()`), and checks the prefix is one of this repository's own (ownPrefix, the same check as the follow).
   - It then issues a call grant with the scope that flight needs: `read: [repo]`, and the plan's `keys` for a clone's flight; a cover's has none.
   - The flight's hash binds the follow to the same build, so a new grant can't widen what the follower reads.
   - A reader whose access was revoked mid-follow fails here, at the next renewal. A follow that never needs to reopen keeps relaying parts from R2 to the end, as it does today: the grant authorizes the call that starts it, not each byte.
2. **Counted, not open-ended.** A renewal happens only at an open, so there are at most FOLLOW_OPENS of them, one Durable Object call each. /git/fetch goes from 74 to 79 (`3 + COVER_UNFOLLOWED + FOLLOW_SUBREQUESTS + FOLLOW_OPENS`), still under the repo ceiling of 100. COVER_UNFOLLOWED's opens are already counted, so a cover's pre-byte follow adds none.
3. **The wait judged by progress, not a clock.** FOLLOW_CAP_MS becomes two bounds:
   - FOLLOW_STALL_MS (2 minutes): the build has said nothing new in that time (no part stored, no count risen). That ends a stuck build early, which a 10-minute cap doesn't.
   - **Progress has to include what comes before the first part (rev-eng).** A follower hears only `{}` through flight-first's `prepare` (a cold fill, minutes on a large repository) and the gate's admission (up to WAIT_CAP, 120 s). A 2-minute stall on `{}` alone would cut exactly the cold first wave that flight-first and /7 exist to keep following.
     - So the engine says what it's doing: `{"progress":{"filling":{"packs":k,"of":n,"bytes":b}}}` from the fill's own counters, and `{"progress":{"admitted":true}}` on admission (eng-flight, engine side).
     - The follow counts any of these as progress, says the fill to git as a progress line, and only then can a stall mean nothing moved.
     - Raising FOLLOW_STALL_MS above WAIT_CAP plus a fill bound instead won't do, since a fill has no bound.
     - **The shapes, as eng-flight writes them in /10, on /7's `begin_after`:**
       - `{"progress":{"filling":{"packs":k,"of":n,"bytes":b}}}`, each time a leader's fill moves;
       - `{"progress":{"admitted":true}}`, once, on admission to the gate;
       - `{"progress":{"counted":n,"written":b}}` while counting and building, unchanged;
       - `{}` as the keepalive.
       - Any `progress` event is progress; only `{}` means nothing moved. Today's `eventOf` reads an unknown `progress` as quiet, so /10 can ship before the follow reads it.
     - FlightHolds keep their own 10 minutes (eng-flight), so the follow's FOLLOW_CAP_MS never reaches the reader.
   - FOLLOW_CAP_MS raised to 60 minutes of waiting, as the backstop that bounds one request.
   - The reader's FlightHolds stop sharing FOLLOW_CAP_MS (rev-eng): a hung build mustn't hold a reader's permit for an hour. eng-flight keeps them at 10 minutes of their own.
4. **What doesn't change.** NotFollowed and the fallback for covers; band 3 for any failure after the first byte; R2 as the last resort once the engine forgets the flight.

**rev-auth's conditions on the re-mint (accepted; the built form goes to rev-auth):**
1. **Authenticate again in full.** `/git/follow-grant` opens the original Authorization as a new request would: signature, expiry, revocation, a retired account, a narrowed grant. Only then does it run `can()`. An expired or revoked credential ends the follow, so a long clone never outlives the credential that started it. Test: a token revoked mid-follow, then a forced reopen, is refused.
2. **RepoDomain works out the scope; the caller never supplies it.** The body is `{hash, prefix}` only. `read` and `keys` come from the caller's access now, derived as the plan derives them. If that differs from the flight's scope, the renewal is refused: never the old scope, never a narrower grant for a build that holds more. The new grant is bound to the hash and prefix, and EngineDomain checks both at the open. Tests: a reader narrowed mid-follow is refused at the renewal, and a grant minted for flight A doesn't open flight B.
3. **A cover's renewal re-checks that the reader is still unrestricted,** as the plan does before offering a cover at all.

**Found while building it (plat-git, 05:00): the renewal can't re-authenticate.** Principal seals and service claims live 60 s (lib claims.ts `CLAIMS_MS`). The Authorization RepoService holds is dead long before a reopen at ten minutes, so condition 1 can't be met as written. Only git's Worker holds the client's credential, and repo doesn't call auth. Options:
- **(a) git's Worker re-authenticates.** It keeps the request body to RepoService open, and RepoService asks for a fresh claim when it needs one. git's Worker verifies the client's credential again with auth and writes the new claim down the body. Faithful to condition 1, but it puts a second channel into the fetch protocol, and auth calls into git's budget.
- **(b) The follow drops to R2 once its grant expires.** Parts are read with no grant, and the end comes from the last part's own metadata (already supported). No new authority, but R2 polling replaces the engine's progress. Following a live build that way needs more looks than PART_LOOKS allows, and a failed build is seen only as looks running out.
- **(c) A `follow` grant minted at the plan, for FOLLOW_CAP_MS.** The engine already lets a `job` grant run past CALL_GRANT_MS. A `follow` purpose, accepted only by `/flight/follow` (and the reader's), would last up to FOLLOW_CAP_MS (60 min). RepoDomain mints it with the head, after the plan's own read check. It reads nothing the open follow couldn't already: the bytes were decided at the start, and the window is the one rev-auth accepted as a known limit for an open follow. Every reopen uses it, so there's no renewal call and no count change; /git/fetch stays at 74.
- **I recommend (c).** It's the smallest change, it keeps the engine's progress for the stall bound, and its authority is no more than the accepted limit. It does give up condition 1's "a long clone never outlives its credential": a revoked reader's clone could go on reopening for up to 60 minutes, not only streaming. That's rev-auth's call.

**A known limit:** a follow that's open and never reopens isn't checked again, as today. With the 60-minute backstop, that window grows from 10 minutes to 60. The bytes were decided at the start, and stopping a running stream on revocation isn't worth a mechanism (rev-auth).

**Order:** after /8, the re-headed cover and the mark clearing, as platform-lead set. follow-long goes first, being independent.

**Assumed, unchecked:**
- Workers keep a streamed response alive past 30 minutes while the client reads.
- A Durable Object's streamed follow (EngineDomain to RepoService) has no wall limit of its own while it streams.
- The build rate is 50–100 MB/s on llvm.
- `claims-expired` is the code openClaims gives an expired seal, which is what the renewal would test for. I haven't read lib's claims.ts for the exact code.

## Design: the disk ceiling, a pack larger than the Container's disk (eng-load, 2026-12-17 05:00, for rev-eng and eng-flight)

platform-lead's ask: what Alone(Disk) does for a 20+ GB repository, and what would let it stream without the whole
flight file on disk. The largest engine (standard-4) has a 20 GB disk.

**What happens today, read from main.** The flight file is the smaller problem; the fill comes first and is the real
ceiling.
1. **The fill.** upload_pack is handed a View that `ensure_packs` has already filled: every listed pack whole on the
   engine's disk, after evict.rs makes room down to a fifth of the disk. Nothing compares the repository's bytes with
   the disk. A 20+ GB repository evicts every other repository, downloads until the disk is full, and fails with
   ENOSPC minutes in. So no build of any kind starts: no clone, no counted cover, no repack.
2. **The flight file.** If the packs fit but a second copy doesn't (packs over about half the disk), `begin` returns
   `Alone(Disk)` after evicting again. A clone is then built and streamed in its own answer, with its permit held at
   the client's pace and nothing shared, so N clones mean N builds.
   - **A cover can't be built alone** (cover.rs: "the cover's flight couldn't start (disk)"). So such a repository
     never gets a counted cover, and every whole clone takes path 2.
3. **The re-headed cover (above) needs neither.** It reads indexes and entries by range and writes parts, with nothing
   filled. So a repository whose packs are clean has no disk ceiling at all once re-head lands. **What's left of the
   ceiling is the unclean case**: a stray or moved pack until it's cleared, a restricted reader, a fetch with haves
   against a huge history, and the repack that would make a clean base.

**Design, in three steps, smallest first.**
1. **Refuse at once, not after a doomed fill (now; small).** Before `ensure_packs` fills, compare the bytes still to
   fetch with the disk's total less the margin and what live Usings hold. If they can't fit, answer busy at once, in
   git's words: "too large for this engine's disk; retry once its cover is ready". Evict nothing for it. RepoDomain's
   plan already knows the live packs' bytes and the engine class's disk (engine-size.ts), so it can send such a whole
   clone to wait for the cover rather than the engine path. Test: a fill larger than the disk evicts nothing and is
   refused in under a second.
2. **An R2 flight with no file (with /8).** For an R2 flight the file exists only so the part writer can read what
   the build wrote; followers read the parts from R2, not the file. Instead the build writes into an in-memory part.
   When it fills, the part is handed to the uploader (a multipart upload per part, as /8 plans), and the build blocks
   once K parts are waiting.
   - Disk need: zero. Memory: K × the part size, weighed into the permit. At K = 2 and 64 MiB parts that's 128 MiB.
   - It removes Alone(Disk) for both clones and covers. Local (non-R2) flights, which local readers tail, keep their
     file.
   - Cost: a part's upload failing late can't be retried from the file. The flight fails and its followers fall back,
     as a failed part does today.
3. **A count that needs only the skeleton (for the unclean case; larger).** A whole clone's count reads every commit
   and tree but no blob's contents. It needs only blob ids, which come from the trees. The write copies blobs as
   they are. So the fill a counted build needs is the commits and trees; the blobs can be read by range in pack
   order during the write, as re-head reads them.
   - **Measured on githost's own 446 MB clone pack:** commits 4.5 MB, trees 11.7 MB, blobs 429 MB. The skeleton is
     3.6% of the bytes.
   - The commits are a prefix of the pack (bytes 0–9.8 MB), but the trees are scattered through it, interleaved
     with blobs to the end. So the skeleton can't be fetched as a prefix range, and 111k trees fetched one range
     each is far too many gets. So: **the repack stores a skeleton pack beside each large pack it writes**
     (`<id>.skel`, commits and trees only, self-contained), as it stores the `.idx` now. That's about 4% more R2.
   - A counted build then fills the skeletons and reads blobs by range: disk in proportion to the history's shape,
     not its bytes. That's about 1 GB for a 25 GB repository by githost's ratio; llvm's ratio is unmeasured.
   - The repack itself needs the same treatment to merge packs larger than the disk. It can stream its output
     through `Upload`, which holds one part in memory and writes no file, and read its inputs by range. That's for
     after 1 and 2.

**Order:** 1 now (it turns a minutes-long failure into an honest answer). Then 2 with /8, since both change the part
writer. Then 3 if the unclean case still matters once re-head and the moved-mark clearing are live, measured by how
often a large repository's clones fall back to the counted path.

**Assumed, unmeasured:**
- llvm-project's skeleton share is near githost's 3.6%. Trees are a larger share in a wide tree, so check it with
  `git verify-pack -v` before building 3.
- R2 range reads in pack order keep a write fed at bandwidth (the same assumption as re-head).
- No other path fills a whole repository before a build: fetch-with-haves and code reads fill through the same
  `ensure_packs`, so step 1 covers them too.

## Landed: a cover built for a tip that has since moved (plat-pack, 2026-12-17 05:57, main 4528c1fef)

The problem: r23 threw away finished covers. Every refusal was "the N packs since don't stream from its heads", even with N = 1. There were two causes:
1. A since-pack bottoms on the tip its push built on, such as a branch cut from an older main, and that tip is rarely the exact tip the cover was asked at. planStream took only the cover's heads as haves.
2. Move marks made since-packs stray. That's plat-mainfix's 98.

The fix for (1): `RefsSql.selectHeldTips` counts a bottom B as held when some ref other than a merge queue ref was set to B at or before the cover's `logSeq`, had no `replaced = 1` update in between, and at `logSeq` stood at one of `selectCoverHeads`. Forward-only moves make B an ancestor of a head the cover holds (rev-eng: exact).
- It's one DO SQL statement per `covered()`, using refs migration 0020 `ref_log_new`, with no engine call.
- `streamSince` in cover-ops.ts feeds both restCovered and baseAlone. planStream and its bounds are unchanged.
- The not-served log names the failing want or bottom, and why (`whyNot`). Once 98 lands, `whyNot`'s filter must become `holdsUnreadable` to match planStream.

Tests:
- In cover.test.ts, "a cover built for a tip that has since moved": branches from an older main stream, and each refusal case is refused for its own reason.
- In tests/system/git.test.ts, a branch from HEAD~2 is pushed after the cover, and the clone doesn't wait and passes `fsck --strict`.

## Cover + tail: a clone on a repository pushed every few seconds (plat-pack, 2026-12-17 09:00; landed: cover-tail main 84c256dc5, cover-kept main b173152d5)

**Problem (githost/githost, r23).** A clone after a push waited 36–80 s. sh-cfdeploy's lines (08:05–08:09) showed three separate causes, none of them the move mark:
1. **The packs since didn't stream from a ready cover.** "want e32ce657… heads no pack since": the push had no cut (duplicates), or a repack had merged it into a null-cut output.
2. **A branch deletion dropped the rest.** "probe/… deleted, its tip reached by no clone ref", 33 s after the rest was ready.
3. **A repack spanning a rest's packs dropped it.** "a repack merged some of its packs with others". This happens every 15–20 s on r23.

The wait loop's "moved on" is the same refusal as cause 1, seen again after each build.

**Design (agreed with platform-lead, rev-eng and rev-auth).** Stop depending on since-packs. When they don't stream, the clone gets base + rest from R2 plus a **tail**: what its wants reach beyond the cover's heads, built by the engine (`POST /tail`, crates/engine/src/tail.rs).
- **No object twice.** Anything a cover's stored idx lists is skipped, whatever the haves reach (`skip`, as a rest skips its base).
- **Plain deltas.** The tail is not thin: a delta whose base is skipped is written whole.
- **Bounded.**
  - At most 8 MiB (MAX_TAIL_BYTES), held once, in chunks, by RepoService and EngineService.
  - The concat splices the tail's entries under one header and trailer, after checking its own header and trailer.
  - On a cold cache the tail reads by range (eng-flight's Odb writer), capped at 1,000 gets.
  - Anything refused or failed falls back to the engine's build of the clone.
- **Authority.** The tail's grant is `packsFor`, the same set the engine's own build of that clone reads: never wider (rev-auth).
- **Only for a ready rest** whose covers have an idx (not parted, not re-headed). Never for a base alone: beyond the base is the rest's work, not a push's.

**Also in it.** A repack that spans a rest's packs keeps the rest: its packs become kept + outputs, as a base's already did. The outputs are never since-packs beside it, so what they hold comes in the tail.

**Step 3, cover-kept: landed at main b173152d5** (rev-eng and rev-auth passed; kept-removed 7/7 on top of /100).
- A deletion or forced update (its tip kept, readable by id under 98) no longer suspends or drops a counted rest. A merge queue ref's move still does, and so does any move against a re-headed cover.
- In exchange, a kept tip taken out for good (ReclaimOps.noteExpired), or a rewrite in doubt of what it kept, drops every cover. rev-auth's test: delete, keep the cover, take out the tip for good, and the next clone isn't streamed from it.

**Open.**
- The cold tail's log line (`tail rN: … by range, G gets of B bytes`) on r23, and plat-fetch's two-clone check after the deploy.
- tests/system/kept-removed.test.ts expects no clone to get a force-pushed-away commit. That expectation predates 98 and needs its owner. (It passed 7/7 with cover-kept, so the test as it stands doesn't catch the case.)
- **Why r23's hidden mark stood (corrected 10:20).** I first blamed the merge queue's ref moves. The main cause was an engine bug, which plat-md found. A rewrite asked to keep apart, with nothing apart, wrote `"kept": null`, and its report, read back from the record, dropped the field. The Repo DO took that for an engine from before the split (reclaim-ops `unsplit`) and called markUnknown("all") plus CoverOps.dropAll on most of r23's ~40 rewrites an hour. plat-md is fixing it. rev-eng says the queue also marks, but only on a group's creation, which is plat-mainfix's next fix. Marks set before the fix last until the next scan clears them.
- **First live tail (10:00:25, r23):** 320 objects, 1.5 MB, from the cache in 0.97 s (walk 487 ms over 34 commits, count 112 ms, write 2 ms). No fallbacks.
- **The tailed clone hung (10:00–10:45).** plat-fetch's clone B (r23, 10:00:25) got its headers and then no byte for 900 s. CI checkouts on mq-proof (r116, runs 14, 15 and 18) hung the same way. The cause: the client sent the tail to EngineService as `framed(req, chunked(tail))`, an IdentityTransformStream fed by writes and piped into a second one. concatTailRoute reads the tail to its end before it answers, and that end never came, so no line or error was ever logged.
  - It's reproduced in apps/engine/test/concat-tail-binding-workerd.test.ts: Miniflare, a real service binding, called both at once and from inside a response that's already streaming. On the old client both calls time out.
  - **Fixed** at main ba5ceba07. The tail goes as one Blob of known length. If the concat sends no headers in 30 s, the clone falls back to the engine build. EngineService logs one line at every concat's end, failure or cancel. /git/fetch now declares 5 + COVER_UNFOLLOWED + FOLLOW_SUBREQUESTS. tail-off (main eae2f3bb1) kept tails off in between.
  - tail-once holds the tail once per clone (platform-lead: one isolate's 128 MB is shared by concurrent requests).
  - **Dead end:** `framed(req, blob.stream())` through a FixedLengthStream failed in workerd, which reported the Worker hung.
  - **Lesson:** the tail shipped with every piece unit-tested on its own, and nothing ran the client, the binding and the route together. Test a new body shape crossing a binding through a real binding.
- **Proven live (11:34, 9255ae33e).** mq-proof's PR #4 checkout, the shape that hung three times, finished in 1 s through a tail. The tail was 2 objects and 484 B, read **by range in 1 get, in 327 ms**: the first cold tail measured live. The concat ended at 5168 bytes and 34 objects in 290 ms. Still open: r23's post-push clone (plat-fetch).
- **r23 meets the bar (plat-fetch, 11:34–11:38).** A clone right after a push had its first byte in 0.6 s and finished in 20 s. A cold one: 1.1 s, then 20.4 s. It was served from r23's **stored packs**, 6 streamed of 7 listed (down from ~520 this morning), not from a cover. With kept-null, 106 and hidden-merge live, r23's packs now stream as they are, so the cover + tail is the fallback for the moments they don't. The tail path itself is proven on r116.

## Who does what

- **plat-pack:**
  - the cover job writing parts (cover.rs on the flight writer) with a registry entry;
  - RepoDomain's plan at the ask, the wait line, the whole-cover order, and the garbage rows;
  - concat's parted packs.
- **plat-git:**
  - the follow taking a prefix;
  - RepoService's `waited` following a `follow` plan: the wait's progress, `followAnswer`'s count, the pack line, the bytes;
  - band 3 on a cut.
- **The switch:** lines on, after the system test and its real-git band-3 case. The two halves land behind it, built in parallel now.

## Assumptions, unchecked

- **The count is seconds on a warm cache for program** (≈50–60k objects). eng-flight's /3 counted progress will show it.
- **A follower's wants are almost always among the cover's heads at the ask.** This fails for a repository pushed to every few seconds (githost). Those clones take the engine path, as now.
- **R2 serves a part written moments before to a follower's GET.** It does for flights today.
