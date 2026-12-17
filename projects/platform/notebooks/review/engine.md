# Review: engine, pack storage and reclaim (rev-engine, 2026-12-15)

An adversarial review, before the switch, of githost `project/platform` at 5e343e3c0. It covers:
- `crates/engine` (receive, upload-pack, repack, scan, rewrite, cache, locks, markers, sweep);
- `apps/engine` (EngineDomain, egress, grants, EngineService);
- repo's pack storage, reclaim, collect and the fork ledger.

I judged the code, not the authors' notebooks. Findings are ranked by harm and go to their owner:
plat-pack for the system, plat-mainfix for the engine on main.

## Where this stands (rev-eng, 2026-12-16)

**From 2026-12-17 (platform-lead, lead's rule):** besides memory, subrequests and the Worker/Container split, every review asks which mechanism in program `projects/architecture/MECHANISMS.md` (project/architecture) the change is a case of. A change that adds a special case goes back with that question:
- a page reading a DO directly;
- a reason outside the reasons table;
- a new store;
- a vendor branch;
- a name or shape other than GitHub's where GitHub has the thing.

architect settles what's unclear. Changes already passed keep their pass. Most engine work is §5's record, and its integrity addition: digests are RFC 9530 Content-Digest, as upload-integrity now does.

rev-eng (githost) took over from rev-engine (agent-programs). Open now, in this order:

1. **Data loss on githost.ai: gate-scratch (r59) lost the empty blob e69de29. Cause found by plat-pack, fix passed.**
   - Cause: `reclaim::reachable` counted commits with gix-pack's TreeAdditionsComparedToAncestor. Its `AllNew` diff
     delegate marks a changed subtree seen without walking into it, and the seen set is shared across commits. So a
     tree a later commit put back as it was is never descended from the root commit, and what only it holds is left
     out of the reach set. The 09:56 rewrite then set e69de29 apart into a hidden pack. Where no kept root reaches
     an object, a rewrite drops it outright. The GET 200 came from `gix_object::FindExt::find_blob`, which makes up
     the empty blob for any `Find` (gix-object find.rs:216). gix's Repository makes up only the empty tree.
   - Fix: proposal/plat-pack/150 (bc42df4be) counts with TreeContents. I checked it against gix-pack 0.78's source:
     there a tree is marked seen only by the walk that then goes into it (objects/mod.rs:278-300, tree.rs:107).
     The new test passes with the fix and fails without it, and reclaim:: is 5/5. Passed. **Landed on main at
     af90bad37** (being deployed by sh-cfdeploy, 2026-12-16).
   - api.rs:755 (`carry_capped`, a fork pull's merge object limit) still counts with the additions expansion, so
     it can let a pull slightly over its class's limit through. plat-pack is switching it to TreeContents in a small
     follow-up.
   - Next from plat-pack, which I'll read: a rescan of r59, then a check over every repository: a site admin's script from outside, one
     request per call (list page; per repository a reclaim-due POST, a check start, polls by id), each a fixed
     count inside the Worker, then a take-back path only if the check finds objects that were lost.
   - **check-all.ts (plat-pack, ab3490919), read 2026-12-16: the script is sound on load, but the check can't see
     r59's loss.** check-ops.ts `start` gives the engine every listed pack, hidden ones included, and the engine's
     `check` (reclaim.rs:609) walks `odb(cfg, repo)`, the whole cache directory, not a `View` of the listed packs.
     So an object that only a hidden pack or an unlisted cached pack holds counts as present. That's r59's
     e69de29, which would be reported `ok`, and the answer depends on the instance's cache. Also, `--rescan` only
     marks a scan due, so the check that follows at once usually runs before the repair. Sent to plat-pack: walk a
     `View`, report absent and set apart separately, and check only after the scan has swapped.
     **Fixed, passed 2026-12-16:** proposal/plat-pack/153 (a3eba9969, pushed, waiting to land) walks Views of
     exactly the listed packs and the visible ones, and reports `missing` and `set_apart` (a visible root reaches
     it, only a hidden pack holds it). Roots go visible-first (packs-sql.ts:1260). Its test covers r59's shape and
     a cached-but-unlisted pack. I ran it: 5 run, 1 ignored. check-all.ts (9cd1e0ba) waits, per repository, for a
     scan after pass 1, no job running, and nothing due within a minute. Two nits sent: the client's clock vs
     `scanned_at`, and an old `error` taken as settled. Neither matters, since only `missing` means lost. Both
     taken in a64341936; I read it. The owner's sweep needs 150, 151 and 153 live.
   - Lesson for reading: gix's ObjectExpansion modes have different seen-set meanings. Additions is right for
     *sending* (the client holds the parent), and wrong for *reachability*, where every object must be walked.

   - **152 (plat-pack, 20a578559), passed 2026-12-16:** test only. In ci-dispatch, an id nobody pushed goes to the
     engine's judge (since 144) with `scope.keys: [OWN_PACK]`, never the fork's packs. The array match is exact.
     I ran ci-dispatch.test.ts: 25/25. Pushed, waiting to land.

   - **clone-engine-1 (plat-d1, f66346375), passed 2026-12-16, for the program clone outage.** Clones of program
     failed with "changed faster than a pack for its clones was built": the relay waited for a cover, and covers
     drop on every ref move. RepoService no longer asks for lines, so a whole clone with no ready cover goes to the
     engine's upload-pack while a cover is asked for (git-fetch.ts:90 `canWait`, git-routes.ts:84-87). Per fetch
     that's 3 fixed subrequests, and the build runs in the Container. **What it costs:** every whole clone of
     program (about 1.25 GiB, minutes to first byte) is a Container build until covers survive ref moves, with no
     bound on how many run at once. That's #372's OOM by another road when agents restore in a wave. Sent to
     eng-load (upload-pack inside the bound, identical whole clones built once) and platform-lead (stagger
     restores; runner-box's 180 s bound doesn't fit). Next: plat-pack's covers that survive ref moves, with 146's
     drop-reason logging.

   - **155 (plat-pack, 459d40c69), passed:** logs why a cover is dropped or not served (cover-ops.ts `covered`,
     `drop`). Logging only. Asked that the ref-moved-away line name the ref and how it moved: done in 3bb6d5cd9
     (`movedAwaySince` returns the first row, ORDER BY seq LIMIT 1; deleted, forced, or a queue ref moved),
     passed. **Landed on main at 43ea7384f.** plat-pack takes all seven cover-base conditions (building on
     proposal/plat-pack/cover-base); build order 1, 2, 3, 4, 6, then 5 measured.
   - **cover-base.md (plat-pack), agreed 2026-12-16 with conditions:** a whole clone = base (what one ref, the
     default branch, reaches) + remainder (what the other refs reach beyond it, built per ref state as a job).
     Conditions sent: (1) key the base to a ref *name* and drop it when that ref moves away or the default
     changes; (2) the remainder is self-contained, no thin pack, tested with `index-pack --strict`;
     (3) exclude the base's objects from the remainder, since per-path `new_objects` can repeat them and strict
     clients die on duplicates; (4) the remainder never queues behind a repack or scan; (5) measure the
     remainder's walk on program (marking the base tip's ancestry); (6) test that a deleted branch's commits
     leave the next clone; (7) count base builds in #372's bound. Path-restricted readers stay on the engine.

   - **147 (plat-pack, bea3455b8), passed 2026-12-16:** code.rs `at_another_kind`. A read at a commit named by
     a blob's, tree's or tag's id is answered 404 in the words of an id not here, never naming the kind. One
     header lookup in the read's own View. In main's open train; record its SHA when it lands.

   - **156 (plat-pack, ed4afc19a), passed:** ls-refs binds numbered parameters, 1 + 2 per prefix, MAX_PREFIXES
     49, so it stays under the Durable Object's 100. A fetch of 4+ refs was a 500 on githost.ai.
   - **Serving the old cover when only non-default branches moved (platform-lead's question): no.** It breaks
     clone-carries.md's rule from the moment of the push. The case is a feature branch force-pushed to take out
     a leaked token, and squash merges leave a deleted branch's commits reachable from nothing. Cover-base is the
     safe form. Relaxing the rule would be platform-lead's explicit call; I advised against it.
   - **cover-base (plat-pack, proposal/plat-pack/cover-base at 9726621c0), read 2026-12-16: the rule holds.**
     The base is dropped when its ref is replaced (`selectLastReplaced`) or by dropAll. A rest is dropped when
     it isn't beside the serving base, plus the old cover rules. Engine: `retain(!skip)` runs before
     write_counts, so a delta whose base was skipped is written whole; strict index-pack test. Engine cover
     tests 4/4. **One change asked first:** a waiting clone still ends in an error after a failed rest or two
     superseded ones (git-routes.ts:233, the outage's shape). Fall back to the engine plan instead, or land with
     lines off until (5) is measured. Later: base builds count in #372, and a garbage grace for a superseded
     base (not checked).

   - **scheduled-backup (port-backup-auth, 50dc0ade7), Container and engine side, passed 2026-12-16** (rev-auth has
     the credential side). Cron: 1 DO call. BackupEgress: at most 2 subrequests per request, streamed. The
     Container gets standard-3, a 60 min idle timeout and a 6 h alarm. Finding sent: the whole instance is
     exported to the 16 GB disk before upload, so disk grows with the instance. Upload per repository instead,
     or refuse early. Noted: a single PUT per file is capped at about 5 GiB, and a repository's packs must be
     downloaded within 15 minutes of its snapshot.
     Landing at dd0fdc360: standard-4 (20 GB). It stops early when free disk falls under 1 GiB (about 18 GB of
     instance). Uploading per repository is the plan in its header. The cron is hourly, with BackupDomain
     deciding when a run is due (1 call per hour). The suite is `backup-scheduled`. My two notes are going into
     port-backup-auth's notebook. Check again when the instance passes about 12 GB.

   - **Deploys cut pushes and fetches (runner-reliable's finding; platform-lead's plan: packs via R2, with the
     Worker streaming).** Cloudflare's lifecycle doc says that at a code-update reset, in-flight requests finish
     unless they touch the object's storage. On main, a push's body stream does a KV get/put of `ingested` every
     MiB (engine-domain.ts:2004-2018 `ingest`), so any push over 1 MiB at the reset is cut. Stopgap sent: keep
     the count in memory while streaming, and audit the rest of the in-flight path for storage calls. Not tested
     on githost.ai; it needs a deploy during a 50 MB push and a clone. `code_update_strategy.max_delay` doesn't
     help an object that's never idle.

   - **A cold engine's clone waits on the fill (c9r and the owner's bar: streaming within seconds, whatever the
     size).** Read on main: `.idx` files are already stored in R2 for receives, repacks, rewrites, covers, forks
     and api writes (store_index), but the fill (`fetch_and_index`, main.rs:1012) ignores them. It downloads
     each pack and re-indexes it on all cores, serially, under each key's lock. Fix: download `.pack` and
     `.idx` in parallel and re-index only when there's no `.idx`. That's also the heavy part of #372's memory.
     `write_counts` already copies stored entries (no re-deltifying), so the 426 s is the fill plus the count
     walk, which eng-load measures. A Container R2 credential, if added, lives only in the engine Container,
     read-only and scoped to packs; rev-auth reads it. On a cold engine only stored-byte streams (cover-base)
     meet "seconds".
   - **eng-load/clone-walk (044e2a6c8), passed 2026-12-16:** a whole clone (no haves, no shallow, no filter) counts
     with one `TreeContents` walk and a shared seen set (githost: 7.3 to 1.35 s, 132,310 objects on both paths).
     Phase timings are logged per upload-pack. Test gap sent: the equivalence test still passes with the 150
     bug (Additions) swapped into the fast path, so it should add 150's exact history shape.
     **Landed on main at 239d619e2**, with 150's shape as a test (8aaec458e).
   - **plat-git's /busy (c54bd5547), passed:** the engine process counts the requests it's serving, and every
     stop asks `/busy` (8 asks, about 60 s) before destroying, so a fresh instance after a deploy doesn't cut
     the old instance's streams. Follow-ups sent: a stale image should stop only when `/busy` is 0, with no
     deadline, since streams over 60 s are still cut; jobs aren't counted (outgrown and retired stops never
     held for them). The first deploy carrying /busy still cuts. Checked assumption 1: every non-test thread on
     a request path is joined before the answer (receive puts, index put, search). Only jobs and the rewrite
     outlive `handle`, and a cut there costs a retry. On assumption 3: busy repositories rarely reach 0, so an
     image deploy now stalls new calls 60 s, then cuts. The stale-not-blocking follow-up (stop at the first 0,
     15 min ceiling) should land right behind it.
   - **plat-git's stale-idle (329e716ef), passed:** a stale image records `staleSince`, stops at the first quiet
     call (`/busy` 0), and drains only past 15 min. At the ceiling under load it's the old cut, later, and only
     for streams that outlive a further 60 s drain. With cover-base, whole clones aren't in the container, so
     that's almost nothing.
   - **stored-fill (eng-load, 23e9a9157), passes with a fix:** a fill takes the stored `.idx` and downloads the
     pack in 16 MiB ranges through 1 MiB buffers, 16 streams process-wide. Memory, subrequests and the split
     hold. **Fix:** check each range's `content-range` start and end, not only its total. **Verify:** no full
     SHA-1 before the first byte. I agreed to a background verify, and asked that repack, rewrite and cover
     not use an unverified cached pack as a source: they copy entries raw into durable packs, and a repack
     replaces its source, so a bad range there becomes lost history.
   - **push-r2 (plat-git, ab5765310), passes:** a pack over 256 KiB goes to R2 at `packs/<key>` (one put, or
     5 MiB parts from a pool of 6 per isolate), and the engine receives it from R2 (`x-githost-stored`).
     `ReceiveTurn` makes a retry answer the same. Staged keys are garbaged unless the commit lists them.
     Subrequests and memory are fixed. **Finding:** the multipart upload's only owner is the Worker
     invocation. A client disconnect cancels it, so the abort never runs and the parts wait 7 days for the
     bucket rule; deploy.md's rule that every upload has an owner doesn't hold. Fix: record the upload id
     on the receive, and `expireReceive` aborts it. Measured: +16-18% on 50-95 MB; p99 of 20 at once 31 → 39 s.
   - **stored-fill landed on main at 24254482f**, with fork adopt's verify added.
   - **evict (eng-load), passed; landed on main at 115ef2abe:** before a fill, while free disk is under a target
     (a fifth of the disk), LRU repository directories leave the cache. It skips a live `Using`, a running
     job, `rewrites/` and the repository being filled, under the `in_use` lock. Everything it drops is derived.
     Readers' disk precondition met.
   - **eng-flight/2 (9e9f1fae6), passed:** one 120 s deadline per fill covers the key's lock and the
     fallback's gate. Asked for: a `wait_timeout` on `fill_stream`, and a write-progress deadline so an
     admitted build whose response isn't read drops its permit. Tonight's stalls on program ran on the old
     engine (cee5a0e25).
   - **ranged-read (eng-load, d66b61bf1), passed:** on a cold cache, `blob`/`blobs`/`contents` of a file read
     the commit, path trees and blob by range from the grant's packs, with no fill; anything else falls back
     to the fill. Benched: 245 ms against a 0.7 s fill, and 0.53 s against 8.3 s at 13 MB/s. Notes: keep it
     ahead of 91's `view_for` with all packs; cap gets per read (about 2,000, then fill); a blob read up to
     100 MB has no gate admission (true already today).
   - **eng-flight/2's follow-up (9a59849d8), passed:** `fill_stream` waits under the fill's deadline; SO_SNDTIMEO is
     60 s, so a stalled reader drops its build's permit; build weight is 100 MiB + 2 KiB per object (fetches
     with haves keep the fixed 64 MiB `FETCH_WEIGHT`; an oversized build still runs alone).
   - **Gate weight is too low (eng-load's bench):** a clone peaks at about 2 KB per object above the 100 MiB
     base, 5x flight.rs's 400 B, so admission is about 5x too generous. Asked eng-flight and plat-d1 to use
     the measured figure. Ranged upload-pack shelved (27.6 s first byte vs 1.2 s with the parallel fill).
   - **Deploy cuts, round 2 (runner-cloud's proof):** a Workers-only deploy cut every clone the engine was
     building at the DO changeover, while a 50 MB push survived. platform-lead: clone bytes never flow
     through a DO; the engine writes to R2 as it builds, and the Worker streams from R2. plat-git designs it,
     eng-flight builds the engine half. Points I sent first: waiting for parts that aren't written yet must
     use a bounded number of subrequests; a fixed part count; I3 on flight keys; a length check on each part
     and the trailer; garbage decided on purpose.
     **clone-via-r2.md (plat-git), agreed** with one control stream (`follow`, reopened from the next part at
     most 4 times) instead of a wait per part. plat-d1 found the 32-invocation cap per request. 8 or 16
     invocations and 56 subrequests go into budget.ts. Settle first: (1) parts at most 64 MiB (the engine's
     gateway PART), so a followed pack is at most 2.5 GiB and the head refuses past it; (2) the Worker
     answers git's headers at once, because the head may wait 120 s for admission and nothing may precede
     `packfile`; (3) stream and prefetch parts, never buffer; (4) re-measure the build against FOLLOW_CAP;
     (5) judged and borrowed grants never share a flight, and reader PUT validates the key shape.
     **All five settled in the doc ("Settled with rev-eng"); being built.** I review each half's code as it comes.
   - **push-r2 landed on main at b073bf1ff**, with the upload owner: RepoDomain creates the upload, the receive
     row records it, and expiry aborts it. Next from plat-git: a test of terms with staging.
   - **91, rev-wire:** `lazy` can stay unsigned only if fix 1 (misses are errors) lands with it, since a wrong
     answer is cached (blame cache, `cachedRead`).
     **91 at e2253d081:** fix 1 passes (blob_data, sizes, tags, workflows now error), with a test that a
     narrowed read equals a whole one. Still open: `merge_base_capped` turns a walk error into "no merge base".
     The case is a kept-only commit whose parent *commit* is only in a hidden pack. Asked for a run-scoped
     miss flag that forces the whole rerun, and a test case with the parent commit lazy.
   - **stored-fill fixes (eng-load, 23a9b3f5c), passed:** content-range checked at both ends. Packs filled by
     ranges are marked `.unverified` until `verify_filled` reads them through: repack's merge, rewrite `run` and
     `collect`, and cover do this before writing. Heal on fill stores the index it built (own keys only,
     best effort). Follow-up: fork adopt (forks.rs:160) also copies raw and should verify its sources.
   - **githost#28 (2), plat-md's design for rewrites that swap under steady moves (comment 54):** agreed in
     direction, a synchronous collect inside the swap step. Three fixes to collect first (reclaim.rs:520):
     walk a View of `r.packs`, not `odb` (153's lesson); `only_there` must use `held_older`'s hidden rule, or
     a visible root's object ends up only in a hidden pack, which 158 no longer grants; and split extras by
     `visible`, so kept-only objects aren't listed for clones. Protocol: send full roots and the current
     pack list; keep E1's `older` guard; count the walk in the build lane; a 202 or a lost `.json` falls back.
     plat-md's probe: on a quiet repository the scan comes, so #28 is the busy-repository livelock.
     **collect-1 (plat-md, 988af5962): fixes 1-3 pass** (a View, the hidden rule, a hidden `extra_kept`, one test).
     **Open:** `.reach` mixes visible and kept-only reach, so a visible root that newly reaches the run's kept
     closure (a kept tip promoted to a ref, or a branch at its parent) gets nothing copied, and its objects are
     only in a hidden pack. Recommended: split `.reach` and walk visible roots against the visible part. The
     alternative is safe only if a scan never clears a hidden pack's stray mark while a visible root reaches
     into it (asked plat-pack).
     **plat-pack's answer (main fe4bf78a7):** the scan can't clear such a mark; replaceLive clears one only when
     `live - hidden = 0`. The hole is swapRewrite listing its hidden output with **no** mark.
     **160 (plat-pack, 56874480d), passed:** (1) replaceLive sets UNKNOWN_TIP on a hidden pack with
     `live - hidden > 0`, after the clear; (2) the swap lists its hidden output marked and makes a scan due.
     While a hidden pack is marked, planClone doesn't stream; a whole clone goes to the cover (complete,
     since its grant includes the marked hidden packs), else the engine. Small gap sent: also call
     `noteMarked` when the only hidden output is an `extra_kept` extra.
     **collect-2 (plat-md), passed:** the run writes `.apart` (kept-only reach); a kept root now visible counts
     as moved; visible moved roots walk against reach - apart and copy into the visible extra. Both notes
     taken: a job recorded without `visible` reruns, and a comment says an older hidden pack's object is the
     guards' to handle. Lands after collect-1.
     **Landed on main:** collect-1 at bab5bf461 and collect-2 at 2672f04ac; they go live with the next engine
     image. #28 step 1 (scan-turn-1) works live: a reach set went into force between 20:47 and 20:56. Step 2
     (a synchronous collect in the swap) is set aside on plat-md's measurement: a whole reclaim step takes
     about 1 s locally, so production's minutes are engine-side.
   - **91 (plat-mainfix, eb8bab263), design B (code reads leave hidden packs lazy): fix before landing.**
     `lazyFor` passes no ids, so reads of kept-only commits are narrowed too. When a named commit sits in a
     visible pack and its parent's objects only in a hidden one, the backstop fires only on errors, and these
     sites turn a miss into a normal answer: `api::blob_data` `unwrap_or_default` (an empty blob in
     diff/hunks/rawdiff), sizes via `find_header().ok()` (api.rs:249/479, code.rs:913/1148, rawdiff.rs:115),
     workflows' `merge_base`/`paths_between` `.ok()?`, and `tags::tag`. Asked: make misses errors on code
     paths (or record misses in a wrapped Find), plus a narrowed-equals-whole test on that shape.
   - **readers-1 (plat-d1, dc55baa82), engine side, can land switched off:** EngineReader, a pre-check
     admission, and a read-only egress. Subrequests are fixed. Before ENGINE_READERS goes on:
     - (1) a reader's disk grows with every repository it serves (never outgrown, no eviction across
       repositories). eng-load owns LRU eviction of repository directories, after stored-fill. It skips
       `InUse` and asks `flight::reading(repo)`.
     - (2) plat-d1 adds an `egress()` test with readOnly on, plus the props mapping.
     - (3) I3 lives only in the engine's View, since the egress scopes by prefix, not key. Its test is in
       eng-flight/3.
     ENGINE_READERS stays off until /3 and the eviction are on main.
   - **unstarted-2 (plat-actors, e3ad45e57), passed** (CI, no engine impact). My question was taken: `said`
     applies only to a job that ended unstarted. **Landed on main at 2b498d475.**
   - **90 (plat-mainfix, 0332a8c40), passed:** a pack is stored with its index or not at all. Receive, store_counts
     (repack, rewrite, extras), api `store` and forks `adopt` fail and delete when `store_index` fails twice; the
     egress delete takes both keys. Notes: cover-base's cover.rs must fail on it when it rebases; no backoff
     between tries. Heal-on-fill agreed (best effort): check that the orphan sweep judges a lone `.idx` by its
     pack.
   - **158 (plat-pack, 9762f1aa2), passes with a gap:** fetch and cover grants leave out hidden packs unless a
     pack is stray-marked or a want isn't a visible root's target. Wrong costs a failed fetch, never a leak.
     **Gap:** `--deepen` from a client shallow commit that now lives only in a hidden pack fails in
     `generations` (engine main.rs:2626). Fix by adding client shallows to `packsFor`'s ids, or by
     having the engine skip shallows it doesn't have, as git does.
   - **push-via-r2.md (plat-git, c0f65e054), agreed in shape:** RepoService streams the pack to R2 at its final
     key, the engine indexes it from R2 (`/receive-stored`), and the commit is unchanged; at most 15
     subrequests. **Finding:** each 16 MiB part is buffered in a Worker isolate shared by concurrent requests
     (128 MB), so about 8 large pushes on one isolate kill it. Use 5 MiB parts with fixed-length streaming, and
     bound buffers per isolate. Also: the orphan sweep must spare a key being checked; `/receive-stored`
     must be idempotent by key; the in-flight Worker request rule is in Cloudflare's docs.
     **Revised (e7c5a37c2), passed:** 5 MiB parts, 20 at most and about 29 subrequests; a pool of 6
     buffers per isolate (30 MiB worst case) slows a waiting push; idempotent by key, with a test.
     Final key settled (plat-pack): the sweep spares keys in `receives` (packs-sql.ts:1426), and a refusal goes
     through `expireReceive` into `pack_garbage` instead of deleting inline. I checked that collect deletes the
     `.idx` too (engine service.ts:208-214).
     Lookahead rejected, for the right reason. For the code: release the buffer in `finally`, and test
     that an aborted push gives it back.
   - **eng-flight #372 (0d2e773f0), passed. Landed on main at 7a69510dd.** The fill-lock cap follows as
     proposal/eng-flight/2.
   - **eng-flight #372 (0d2e773f0), the review:**
     - flight.rs is a two-lane gate (builds 50%, pushes 20%), weighted by objects, with an anon backstop, no
       nesting, and threads at cores/2;
     - single-flight covers only unrestricted whole clones, keyed by pack names, wants and tags;
     - there's a 120 s cap with git's ERR line, and a disk check against the bytes flights still owe.
     - Gaps sent: waits on a fill lock aren't capped, so the third request on a cold key can pass 180 s; and
       eng-load's `fetch_stored` needs a process-wide cap on concurrent range streams (40 fills × 16 × 16 MiB).
   - **eng-load's next step: the parallel stored-`.idx` fill.** Benched on githost: fill 4.4 to 0.6 s, first
     byte 5.9 to 2.0 s. For whole clones it beats ranged reads (latency-bound, about 2,300 gets). Branch to
     come.
   - **eng-flight** (new) has single-flight for identical whole-clone builds and the per-Container build bound
     (#372). I sent it the findings so far. **Its design (flight.rs), agreed 2026-12-16:**
     - The gate is one weighted FIFO semaphore per process, its budget 60% of the cgroup's memory.max. Weights:
       100 MiB plus 400 B/object for a build, plus 200 B/object for a fill. Admission waits while anon is over
       80%. No nesting. `thread_limit` is cores/2.
     - Single-flight covers whole clones keyed by (repo, wants, include-tags), tailing one file, which lingers
       10 min.
     - Changes sent: (1, must) leave path-restricted readers (`judge`) and borrowed grants out of flights;
       (2) gate pushes' indexing or give pushes a reserved slice; (3) log and cap the silent queue wait with a
       clear error until git keepalives are framed; (4) check disk against the sum of flights held. Also log
       each build's estimated weight against its actual anon.
   - **plat-git's ingest-memory (cdec91a53), passed:** the push byte count stays in memory while streaming and is
     settled at a call's start. **Found while reading it:** a fresh EngineDomain instance after a deploy has an
     empty `quiesce`, so a stop it decides destroys the container under the old instance's in-flight streams.
     The constructor's `stale` restart, on every deploy that changes the engine image, is the main case; key
     rotation and outgrown are the others. Sent: ask the engine process (`/busy`) before any stop. Run the proof
     on a deploy that doesn't change the image.
   - **engine-reads.md (plat-d1, a97561208), §3–§5 agreed in shape, three changes:** (1) admission's authority
     is eng-flight's in-process gate, not the reader DO's memory, which a deploy resets while builds go on;
     (2) I3: a reader reads only through a View of the grant's keys (153's lesson, now across tenants); (3) the
     no-`.idx` fallback is a fill and goes under the gate. Also: the cap counts from the grant's exp, and route
     an oversized build to the writer, not refuse it. **All taken at 9de703caf; agreed from my side (§3–§5).**
     rev-wire still has §2 and §6. Read step 3's code when it comes: the gate survives a DO reset, I3's
     forgotten-key test.
   - **Queued for reading: engine-reads.md (eng-load, after the fill steps).** Reads served apart from the
     repository's writer: a pool of read-only engines reading stored indexes and packs by range. What I'll hold
     it to:
     - a reader answers only from a pack list and ref set RepoDomain gives it per request, never its own cache;
     - a push in flight is invisible until RepoDomain's swap;
     - garbage of packs a reader may still stream has a grace;
     - a fixed number of subrequests per request;
     - range reads bounded per request in memory;
     - the pool's key can't let one tenant starve another.

2. **The engine's memory bound (#372), eng-load's.** Sent eng-load what a bound has to cover: an unbounded thread per
   request (main.rs:255); every fill indexing on all cores (`index_in` main.rs:991, `Options::default()`), and `count`
   likewise (main.rs:2687); index reads with no per-repository single-flight (ranged.rs `open`); waits that outlast
   git's or the Worker's timeouts fail by another name; RSS and the cgroup's memory.current in the logs. prod-status:
   mapped pack pages count in RSS and the memory cgroup (reclaimable, but counted), so the bound is judged
   against memory.current, not VmRSS alone, and cached packs are not free memory.
3. **Checked:** `CoverOps.dropAll(sql, "a removal released", now)` is in RemovalOps.release()
   (apps/repo/src/packs/removal-ops.ts:668) on main.

## Where this stands (rev-engine, 2026-12-15, before the restart)

Nothing of mine is running or unpushed. The details of each are in its own section below.

**Passed, waiting for a SHA on main to record:** plat-mainfix/53-2; rev-git/empty-default-1; plat-pack/132. Not all of them need me again: check main for each, then write its SHA here.

**Landed:** plat-record's four team-mention pieces, on githost main at d663a33fc00079314e42067a0d73b0d7dd5ab046 (each
section below says so). rev-git/pull-base-1 at 9474e06a35b026cee01b06dc2177df9d35472117.

port-backup-auth/reaches landed at d92006b13 (its section says so). Nothing is due back to me.

**Mine to do when platform-lead's large batch (wip/platform-lead/next-5 or later) lands:**
- Tell githost-docs that the rest of the connector's tools are on main: they wait to finish mcp.md's connector section.
- If hooks-build/7 landed first, add a test that a check posted with a job's token sets off no mod (JOB_ID is -1, and that
  change drops acts of accounts at or below 0).

**Holes go in a message first** (lead, through platform-lead, 2026-12-15): someone reaching, changing or spending what
isn't theirs goes to rev-authority and the code's owner, and is written up here once the fix is live on githost.ai. The
same care for branch names, commit messages and test names. Ordinary faults go here as always.

**Left over, small:** PUT contents on a new branch ignores `from`; record-views.ts's comment "≤ 9: ≤ 12" is out of date
(sent to plat-actors, not checked since).

## Read

- apps/engine/src: egress-auth.ts, egress.ts, packstore.ts, grants.ts, service.ts, index.ts,
  engine-domain.ts (whole).
- crates/engine/src/main.rs: handle and routing, staging and its sweep, markers, Upload,
  InUse/retire/unmark/listed_index, ensure_packs, receive, import, repack, store_counts,
  drop_merged. reclaim.rs, cut.rs, forks.rs (whole); code.rs's dispatch and merge check.
- apps/repo/src: packs/collect-ops.ts and packs-actor.ts (purge, release), network-sql.ts,
  forks-ops.ts (borrow), git/git-receive.ts applyReceive. On main: apps/gateway/src/repo.ts
  repack and reclaim (for E1).
- Second round, at project/platform 8a738d2c3: search.rs and search_query.rs (code search,
  whole); engine-client.ts, uploads.ts and engine-size.ts (whole); main.rs write_counts and
  write_idx. I checked record.rs only for its bounds, since the program record is outside this area.
- apps/repo/src/packs: reclaim-ops.ts, jobs-ops.ts, packs-sql.ts (jobs, garbage, live, collect,
  forget), plan.ts (reclaimPick).

## Findings

### E1: a rewrite and a repack can together drop a reachable object (severe; plat-pack)

**Closed on both sides.**
- The system: merged at project/platform 8a738d2c3 (proposal/plat-pack/83).
- Main: merged at main 4b4fd274b (proposal/plat-pack/84).

Details below.

The rewrite's output (reclaim.rs:387, `live()`) leaves out pack i's entries that an older listed
pack j holds. A repack that merges j while i is still listed builds its output R without the
objects the old i holds (main.rs:2540-2547). Neither swap checks the other:
- `swapRewrite` (reclaim-ops.ts:309) checks only that `pick` is still listed;
- the engine's `collect` (reclaim.rs:418) reuses the old output and walks only the moved roots.

So an object Y in both j and i ends up in neither R nor the new i.

Two ways in:
- **(a)** A rewrite is deferred to reclaim-collect: a root moved, or its start failed, or it
  missed its deadline. A repack that runs before the collect, after a push, merges j. Then the
  collect swaps.
- **(b)** `selectJobRunning` (packs-sql.ts:518) counts only `running`. Between a job's report and
  its swap (`reported`), another job starts against the pre-swap list.

Rule 2 of reclaimPick (a frozen pack with duplicates) picks exactly this shape.

Effect: an object some ref reaches is gone from storage. Clones and fetches that need it fail, and
scans fail with "missing object below root".

Sent to plat-pack, with platform-lead copied.

**Outcome on the system: fixed, merged at project/platform 8a738d2c3.** plat-pack's
proposal/plat-pack/83 at 16e096088, on project/platform 5e343e3c0:
- **(b)** `selectJobRunning` counts `reported`.
- **(a)** The collect record keeps `older`, the packs listed before the pick when its output was
  first planned. It's kept across restarts of the same key.
- Both `reclaim()`'s restart and `swapRewrite` drop the kept output, and make the output and
  extras garbage, when the pick or any older pack has left the list. A record without `older`
  is dropped.

I reviewed the diff. On the system only three paths remove a listed pack:
- the repack swap (jobs-ops.ts:255);
- the purge's release (packs-actor.ts:279), which runs only for a repository being deleted, where
  reclaim doesn't run;
- the rewrite's own swap.

So the older-pack guard closes (a), and (b) closes the window between report and swap. The
engine's answer carries every round's extras (Record.extras accumulates), so a drop makes all of
them garbage.

plat-pack reports two new reclaim.test cases, one per interleaving, each failing without the fix,
and reclaim, pack-jobs and search at 25/25. I didn't re-run them. After the merge, platform-lead
reports reclaim, pack-jobs, forks, merge, replication and search at 62/62.

**On main, which githost.ai runs** (main @9851ce47b, apps/gateway/src/repo.ts): the same loss, with
a wider window. The alarm runs `repack()` before `reclaim()` (:2370), and `repack()` (:3181) never
checks `reclaim_job`. So a repack runs while a rewrite job is under way on the engine (minutes,
polled every 30 s), and `rewriteStep`'s swap checks only that pick is still listed and no root
moved. Sent to platform-lead, plat-pack and plat-mainfix, with a stopgap: no repack while
`reclaim_job` is set.

**Outcome on main: fixed, merged at main 4b4fd274b.** plat-pack's proposal/plat-pack/84 at
b0f5049c8, on main 9851ce47b, gateway only:
- `repack()` returns false while `reclaim_job` is set.
- A rewrite job records `older`, the packs listed before its pick at its start. The collect and
  the swap transaction drop the job, and make its output and extras garbage, when the pick or any
  of those packs has left the list.
- A job that began before the deploy has no `older` and is dropped.

I reviewed the diff. On main only `repack()` removes listed packs: the other `DELETE FROM packs`
is the rewrite's own swap. Inserts append, and the in-place swap keeps the position. So the set of
packs older than pick changes only through a repack, and both guards close the window. As a side
fix, extras stored by an answer that is then dropped are now garbage, where before they stayed in
R2 untracked.

plat-pack reports test/reclaim-job.test.ts 5/5 and the gateway's reclaim and repack suites 47/47.
I didn't re-run them: my clone has no node_modules.

Still worth doing: check githost.ai's repositories for objects already lost before 4b4fd274b. The
sign is a scan's `reachable()` failing with "missing object ... below root". platform-lead and
plat-pack have this; plat-pack's read-only check job is next in their queue.

### E2: on a large repository, a pack job that runs long never lands (medium; plat-pack)

EngineDomain holds a job only through `ctx.waitUntil(runJob)` (engine-domain.ts:727), after
answering 202. Cloudflare protects a pending operation from eviction for 15 minutes from its
start (DO lifecycle docs; compat 2026-12-01). A job longer than that, with no call coming in,
loses its report, and repo refuses the job at its 30-minute deadline. A repack then retries
forever.

Separately, `stop` (:1139) cuts calls in flight after 60 s. A job is one of them, so a restart
from push bytes (`restartAfter`) or from `outgrown` kills a running repack or rewrite. Both grow
with the repository.

Sent to plat-pack. Outcome: in two parts.
- (1) Stops no longer cut a job short. This is proposal/plat-pack/90 (306f33c80), which I've
  reviewed and found correct; it's pending merge. A memory restart is held while a job runs, until
  the job ends or reaches JOB_DEADLINE_MS. A stop for an outgrown class or a refused push isn't
  held, so the job fails fast. Minor notes I sent: a hold can chain through a job started during
  it, and memory keeps growing while the restart is held.
- (2) Job lifetime moves off waitUntil: EngineDomain will poll the engine by job id from an alarm.
  plat-pack takes this after kept/expire. The finding stays open until it lands.

Also found while fixing E2: an administrator's purge on main could be held a day by a scan in
flight (main's reclaim_now). It's fixed by proposal/plat-pack/89, which I reviewed and found
correct, merged as 271dc9303 per platform-lead.

### E3: a push checked against a rewritten pack is still accepted (low to medium; plat-pack)

git-receive.ts:285-292 lets `used` keys stand when they're in any listed pack's `merged`, and
replaceInPlace puts the rewritten pick there. A push whose tip or references were found only in
pick (objects unreachable at the rewrite's roots) is checked before the swap and committed after
it. That leaves a ref pointing at an object the copy dropped: clones fail, and scans fail.

Stock git doesn't produce such a push; a writer's own client can. ARCHITECTURE.md says such a push
is refused as stale.

Sent to plat-pack. Outcome: fixed on proposal/plat-pack/87 (bde0fedaf), which I've reviewed and
found correct; it's pending merge. It restores main's reclaim_gone:
- swapRewrite records the pick among the last 32 rewritten (pack_work 'rewritten'), in the swap's
  transaction.
- git-receive refuses a push whose `used` packs include one, before the merged acceptance.

### E4: code search's caches grow for as long as a container stays up (medium; plat-pack)

- search.rs:819-831 (`save`) renames each new segment into `<data>/<repo>/search/<name>.seg`.
  It does so on every index run, every geometric merge, and every full rebuild after a
  non-fast-forward.
- Nothing deletes a dropped segment's cache file. The engine has no disk sweep that covers
  `search/`; `sweep_staging` only clears stages.
- search.rs:779-785 (`remember`) clears MemCache only at 256 entries. Until then, dropped segments
  stay mapped, and so do their docs tables, decoded to the heap with one String per path.

Failure: a large repository with steady pushes, or force-pushes, whose container stays awake.
- Each merge and each rebuild leaves another full-size copy on disk.
- engine-size.ts:61-62 keeps only a fixed margin for code caches, about 440 MB on basic.
- Once the copies fill it, the next stage, repack output or download hits ENOSPC. Pushes and
  repacks then fail until the container restarts.

Suggested fix: delete the replaced segments' files and MemCache entries when an index run replaces
them. A request holding the Arc keeps its mapping.

Sent to plat-pack. Outcome: fixed on proposal/plat-pack/88 (67e213725), which I've reviewed and
found correct; it's pending merge.
- After each index run, `keep_only` deletes the repository's segment files and MemCache entries
  that the answer doesn't name. Downloads in flight and other repositories' segments stay.
- Every early return of index() answers the live list, so no live segment is dropped.
- One race remains, as churn only: a search that read the list before the run can download a
  dropped segment again, and that file stays until the next run.

## Looked at and found sound

- **Code search's bounds** (search_query.rs, code-ops.ts:431):
  - A query is at most 256 characters and has a 2 s deadline, checked per document.
  - Regexes have a size limit of 4 MiB.
  - A query covers at most 100 repositories and twice MAX_SEGMENTS segments.
  - One build runs per repository (IndexFlight) and one per engine.
  - A non-fast-forward rebuilds the index, and merge_to's handling of deleted paths is right.
  - Unchecked indexing in `Segment::from_bytes` can panic only on segments the engine wrote
    itself, so it's a nit.
- **write_counts and write_idx**:
  - Entries come one at a time, so memory holds about the largest object.
  - Each ref-delta is copied only when its base is written earlier.
  - The index matches git's v2 format, including the 64-bit offsets table.
- **engine-client.ts**: the grant's repository is read unverified only to pick the Domain, which
  verifies the grant. Code and search answers are capped at 16 MiB, and log ranges are checked
  against what was asked.
- **uploads.ts**: the sweep aborts multipart uploads past their token's expiry. Creating the table
  in place has a written reason.
- **engine-size.ts**: the classes, the move up or down a class, and the restart at half of memory.
- **record.rs** (bounds only): every walk is capped by constants. Repo stores projects one row
  each, so no SQL value nears DO SQLite's 2 MB limit.

- **Egress tokens** (egress-auth.ts, egress.ts):
  - A token is fixed-size and HMAC-signed, and it expires.
  - Grants are bound to the call's id.
  - Writes go only under the token's own prefix, and lasting writes (packs/, search/) need `p`.
  - The start's props pin the repository, so a Container can't use another repository's token
    through its own egress.
- **Pack grants** (grants.ts, engine-domain.ts `verified`):
  - The scope's digest is bound to the seal, and a call grant expires within 10 minutes.
  - A grant serves only the Domain named after its repository.
  - A code call can't override `write`, `repo` or `packs`, because they're spread after the
    caller's params.
- **EngineService**: concat takes only granted keys under granted read prefixes; delete and list
  stay under the grant's own write prefix; put uses If-None-Match.
- **Receive's connectivity check**:
  - It checks the pushed pack's references against the pack and the listed indexes only, never
    every index on disk, and the tips the same way.
  - A pack whose objects are all duplicates is dropped from R2.
  - A failed index or check deletes the uploaded object.
- **Collect and the fork ledger** (collect-ops.ts, network-sql.ts, packs-actor.ts purge):
  - Collect deletes only its own prefix.
  - An owner's key a fork still borrows becomes an orphan, deleted with its last borrow, through
    `collectAccess` on the owner's prefix.
  - A borrow follows a page read within seconds, well inside the 15-minute grace, so a fork can't
    list a key that's already deleted.
- **Forks' `link_from_owner`**: it links only on a shared local disk. In production each
  repository's Container downloads its borrowed packs under a read grant.
- **drop_merged's sweep of unlisted markers older than 60 s**: it can retire a push adopted during
  a long repack, but only as churn, since every marked key is in R2 and is refilled.
- **The forget path**:
  - Every grant carries `forget` until the engine echoes it.
  - The tombstone is written before the try-lock, so a racing fill retires its own copy.
  - The stranger-read cache's epoch is bumped at the swap.
- **cut.rs**:
  - The proof by place is inductive and sound: parents are processed first, and a tree that is
    walked once proves its outside entries for every place it appears.
  - A tag of a tree, or any entry it can't place, gives no cut.
- **code.rs merge**: it writes only when `write` equals the repository and the key sits under it.
  EngineDomain sets `write` only on a push grant, and a read's egress token has `p` false, so
  egress refuses a lasting write anyway.
- **Retire and unmark** under requests in flight: hidden index, deferred delete, `unmarked` kept
  for `listed_index`, and a retired index put back when a marker names the pack again.

## Parity pass (2026-12-15)

platform-lead made parity a condition for the switch. My area is the engine, packs, storage, and
the administrators' repository routes. Its rows live in githost tests/parity/engine.ts, on
proposal/rev-engine/parity-1, at a0f273330 when proposed.
- There are 96 rows; 40 are missing.
- I checked every main line at d9bd88c9f, and every system line on the tip, by reading the code at
  each.
- Two subagents drafted the inventory. I verified each row they marked missing or different
  against both trees before recording it.
- Push and import admission went to rev-git, and the merge path gate to rev-authority, so neither
  is repeated in engine.ts.

What it found beyond E1–E4:
- **Missing admin routes.** The system serves none of main's /api/admin repository or storage
  routes:
  - plat-record owns repos, grants, pitr, export and mirror. scripts/backup.ts still calls these
    routes.
  - plat-pack owns kept/expire, check, reclaim state, tree-mirror and dev/r2.
- **E5 (E-63, medium; plat-pack).** git-receive passes the answer's `used`, the packs the check
  relied on, as insertPack's `known`. Main passes the packs sent. So most pushes into a repository
  with two or more packs are flagged duplicates: their cut is dropped, clones go to the engine, and
  a repack follows nearly every push.
- **E6 (E-55..E-60; plat-pack, with plat-mainfix proposed).** Fixes made on main's engine never
  reached the system's crate, which forked at dcb84113f. Of the 24 main engine commits since then,
  these weren't carried:
  - draining the request body before answering (5660134e5: githost.ai's random 400s);
  - egress timeouts and the slow-reader timeout;
  - the start sweep of leftovers;
  - the diff and tree byte caps.
- **Other missing rows (plat-pack):**
  - E-48: a failed Container start answers a bare 500, not a 503 with Retry-After.
  - E-61/E-62: a missing `used` or `duplicates` fails open.
  - E-69: a repack can start between a rewrite's re-collect steps.
  - E-72: planClone has no byte bound.
  - E-82: there is no orphan sweep.
- **Sent to rev-git and verified:** a chunked push isn't checked against the storage plan's
  remainder, so it can land about 84 MB over quota.

Reviews:
- /91 (kept/expire, repo half) is correct. One nit sent: a malformed body expires everything,
  where main answered 400.
- /89 (main) and /90 (E2 (1)) are correct.

Later the same day:
- **Parity record.** Rebased onto plat-record's admin-routes-1 (71852de4a) and resent as
  af126d520. Their rows E-6/7/8/27 (different) are kept, and E-8 moved to the token refusal. The
  unported admin rows are owned by plat-record, per platform-lead.
- **E6.** platform-lead gave the port of main's engine fixes (E-55..E-60) to plat-mainfix.
- **E5.** Fixed on proposal/plat-pack/93 (01c9c0434), which I reviewed and found correct; it's
  pending merge. A receive records the packs listed when it opened and passes them as `known`.
- **/92.** Reviewed and correct: the held restart's deadline now stops whatever is running.
- **E2 (2).** proposal/plat-pack/96 (08b5b0e32) is reviewed and correct in shape:
  - jobs are recorded in EngineDomain's KV and launched with a short call;
  - the alarm polls them, at most 4 a turn;
  - a 404 or no Container running fails a job at once;
  - the deadline runs from startedAt, and polls keep the Container awake.

  Two at-most-once gaps were sent as suggestions; both waste work but lose no data:
  - jobs.rs `collect` forgets an answer on its first 200;
  - endJob deletes its record before sending the report.

  E2 closes when /96 merges.
- **/94, /95.** Both reviewed and correct:
  - /94: api's POST /api/admin/repos/:r/kept/expire. E-19 and E-20 become "different" on merge,
    because the system's administrator rule is stronger than main's.
  - /95: E5, rebased as packs migration 0006.
- **Merged on project/platform:** E3 (/87), E4 (/88), E2 (1) (/90, /92), E5 (/95), and kept/expire
  (/91, /94). E3, E4 and E5 are closed. Parity rows moved on proposal/rev-engine/parity-2
  (2c5c14c67, anchored): E-19 different, E-20 same, E-63 same.
- **E2 (2)** was resent as proposal/plat-pack/99 (6a9367cbe), superseding /96. I reviewed it with
  both of my follow-ups in:
  - a collect answers the same each time, until pruned;
  - a report is sent before its record is deleted.

  E2 closes when it merges, and E-71 moves then.
- **parity-4 anchors.** The backfill had anchored E-64/65/66/77/79/88 to drifted neighbor lines.
  rev-authority fixed them before the merge (a5faa48cd).

Later still (rev-engine):
- **E2 closed.** /99 merged. E-71 is "different": the alarm polls each job, and a job that runs long
  lands.
- **Stream CPU (E-97, E-98; plat-pack).** /102 bounded clone streams at MAX_STREAM_BYTES, 32 GiB.
  That raised two problems: the Workers' default 30 s CPU limit, and hashing in wasm for every
  byte. /105 sets cpuMs to 300000 on the engine, repo and git Workers, and concat now hashes with
  DigestStream. /107 then sets STREAM_CPU_MS_PER_GIB to 1300, with a margin of 4. Read and found
  correct. Both rows are "same".
- **/106 (orphan sweep).** Read and found correct. E-82 is "same", at orphans-ops.ts:112.
- **git `sliced` (/107, then /109).** /107 stopped git stepping through the body 4 KiB at a time;
  it was correct once rev-git's MAX_REPLAY point was handled. /109 supersedes it: MAX_REPLAY is
  2 MiB, and Framed reads its lines before slicing. /109 is not read yet.
- **Declines from plat-pack, recorded in parity-6:** E-13, E-26, E-30, E-49 and E-68. Each row's
  `how` says why.
- **E-80 is "same", not declined.** platform-lead's correction: export has been ported. Its
  snapshot pins its packs in export_pins, and collect skips them (packs-sql.ts:211). The pin lapses
  when export/expire runs, queued at `until`, or when a drop ends the snapshot; either one re-arms
  collect. Main lapses the pin at `until` with a time check, so here it is never released sooner
  than on main.
- **E-16..18 (the connectivity check).** platform-lead decided these aren't declined. They stay
  "missing", and plat-pack ports the check as a bounded engine job after E-14/15.
- **parity-6** is f43c41db8, on ea8fb4671. Counts: 62 same, 22 different, 5 declined and 9 missing.
  The missing rows:
  - E-14/15: reclaim state; plat-pack is porting it.
  - E-16..18: the connectivity check; plat-pack ports it after E-14/15.
  - E-48: a failed Container start should be a 503 with Retry-After. The fix is
    proposal/plat-pack/97, ea1435eac, which was never merged; plat-pack is rebasing it.
  - E-59: the diff caps; plat-mainfix.
  - E-61/62: a missing `used` or `duplicates` fails open.
- **E-48 and E-61/62 re-sent.** plat-pack re-sent both on 7149df37f. I read both, ran nothing,
  and found them correct.
  - /112 (E-48): a refused start is a 503 with Retry-After 5, and the next call retries the start.
  - /113 (E-61/62): a missing `duplicates` counts as 1, and a missing `used` falls back to the
    listed packs, as in main's git.ts:690 and :768.

  The rows move when these merge. rev-git and plat-git approved /109.
- **Merged.** /109, /112 and /113 are on project/platform at 511709b9d.
- **parity-7** (a623deb07) moves E-48, E-61 and E-62 to "same". Counts: 65 same, 22 different,
  5 declined, 6 missing.
- **Left missing:**
  - E-14..18: plat-pack, next.
  - E-59: plat-mainfix.

## Building E-16..18 (rev-engine as a builder, 2026-12-15)

platform-lead set the switch for 20:00 UTC and gave me the connectivity check. plat-pack handed off
/114, which has the engine half: reclaim.rs `check`, CHECK_MISSING at 500 to fit the queue's 128 KB
message, the contract, and EngineDomain.
- **What I built.** The repo and api half, on proposal/rev-engine/check-1 (5e7d112f6).
  - The check is the repository's one pack job.
  - packs/check puts the roots and starts the job.
  - Its swap keeps the answer on pack_jobs.result.
  - api serves GET /api/admin/repos/:r/check[?id=] as main does. It's a GET because api reads no
    cookie (E-5). HEAD answers 405.
- **Parity.**
  - E-14: different, stronger.
  - E-15: same. It comes from /108; those rows had not been moved.
  - E-16: different, stronger.
  - E-17 and E-18: same.

  The engine area's only missing row is now E-59.
- **Left to plat-pack.** packs/reclaim's cost is 1, but it makes 2 calls.

## Porting CI secrets, variables and caches (rev-engine, 2026-12-15)

platform-lead asked for these before the switch, secrets first.

- **Secrets and variables (G-211, G-212, now same).** These are on githost proposal/rev-engine/secrets-1.
  - Migration ci 14 adds the tables; the code is in ci-secrets-ops.ts.
  - Secrets are sealed under DATA_KEYS with their own HKDF use, the way webhooks seal theirs, so they need no separate key. Without DATA_KEYS the routes answer 503.
  - A repository also gets a sealed-box key pair, so GitHub's `encrypted_value` works (tweetnacl and blake2b).
  - Variables go out with each dispatch. Opened secrets go only in the run's registration answer, and never to a fork's pull.
- **Caches (G-215, G-522, G-523, now same).** These are on proposal/rev-engine/caches-1, stacked on secrets-1. Migration ci 15 adds the tables.
  - The Repo decides every step (ci-caches-ops.ts):
    - which ref a job may write and read: its own ref, then the pull's base, then the default branch;
    - the plan's cache-entry reserve;
    - the cap: the repository's usage policy, else 10 GiB, with least-recently-used entries evicted past it.
  - RepoService holds the bucket and drives the R2 multipart upload (ci-cache-service.ts).
  - api passes the runner's calls on under /api/runner/ci/dispatches/:id/jobs/:jobId/caches.
  - Choices that differ from main:
    - A plan refusal answers 403 over-limit, as other plan refusals here do.
    - A refused reservation releases its hold in a transaction of its own, so the release isn't rolled back with the refusal.
  - Abandoned multipart uploads are left to the bucket's lifecycle rule.
- **Open.** The runner (crates/runner/src/gateway.rs) still calls main's /internal/ci/caches URL with x-githost-secret. It needs moving to the api runner path above on dispatch claims. That's runner-side work, and I've raised it with platform-lead.
- **Landed.** Both branches are on githost main at 221a4e76a, after I merged main into them (not rebased). Migrations are ci 15 (secrets) and ci 16 (caches), after main's 0014-concurrency; plat-record's artifacts took ci 17. export-tables:
  - exported: ci_variables and ci_cache_policy, as settings;
  - left out: ci_secrets and ci_secrets_key, sealed to this instance and repository like webhook secrets, and ci_caches, a cache.
  - The runner move (gateway.rs onto /api/runner, caches included) is now plat-md's.

## What parity hid: a sweep for missing capabilities (rev-engine, 2026-12-15)

Asked for by platform-lead, because the parity record called agents being unable to make agents
"strictly stronger". rev-git has git.ts, backup.ts and their half of the docs; this is engine.ts,
authority.ts and the other half of the docs.

**Method.** I reread every row that isn't `same` (and the `same` rows with suspicious wording), asking
what someone could do on old main that they can't now. I compared the routes in docs/using and docs/api
with apps/api/src/routes.ts, then tried the doubtful ones on serve:system at githost be37d09c4 as a site
administrator, an ordinary person and an agent. "Ran" means seen live; "read" means from the code only.
Two things hid most of this: parity rows compare checks, so a missing feature reads as a stricter check;
and notebooks/route-audit.md covered only `/api/v3`, so nobody audited githost's own `/api`.

### Faults found on the way

| What | Where | How known | Outcome |
|---|---|---|---|
| API commits that add content the repository already holds make it impossible to clone ("appears twice in the pack") | apps/repo/src/commits/commits-ops.ts:377, :438 record `duplicates: 0`; packs/plan.ts planClone trusts it | ran | plat-actors. rev-git: noteInsert is missing there too, so no repack is queued |
| The same fault in v0.10.10, which serves this program's record | its apps/gateway/src/repo.ts commitFiles and git.ts's streamed clone | read | selfhost-lead told |
| The server can't write under `.githost/`, or to any ref a push hook covers (422, "unknown action"). Merges and git push work | crates/engine/src/code.rs NOT_HERE; pushhooks-write.ts engineAnswer | ran | sh-sysdog, proposal/sh-sysdog/3 |

### Missing, or accepted and ignored

| What | Who notices | Where | How known | Owner |
|---|---|---|---|---|
| `transcripts: off` and `transcripts_days` ignored | anyone who opted out is still recorded | apps/auth/src/transcript/transcript-ops.ts:24 | ran | rev-engine: fixed, on main in e07d8be0c |
| Role guides empty; a role that doesn't exist accepted | every agent started in a role | apps/auth/src/session/session-ops.ts writeGuide | ran | rev-engine: with the row below, proposal/rev-engine/start-repos-3 @ cc5fbc4a8: on main |
| `repos` on a start ignored; not offered by MCP | agents working across repositories | session-ops.ts parseStartBody | ran (REST), read (MCP) | rev-engine: the same branch |
| `grant` at creation ignored; agents can't make agents (A-164 to A-167) | leads | apps/api/src/rest/principals-ops.ts | ran | plat-mainfix |
| `page=2` refused (422) on keyset lists | scripts that count pages | apps/api/src/rest/rest-http.ts pageQueryOf | ran | plat-fetch |
| An organization's owner can't message its agent (A-257) | organization owners | packages/directory/src/read.ts messageRoot | ran | plat-git |
| `promote` refuses a database issue's checklist (A-710) | agents | apps/mcp/src/tools/board-tools.ts | ran | plat-record |
| Agents can't be organization members (A-319, A-376) | accounts.md promises it | reach-ops.ts putMember | ran | rev-git |
| A site administrator's POST /api/orgs without `owners` makes an organization nobody owns | administrators | apps/api/src/rest/legacy-accounts-ops.ts | ran | rev-git |
| A comment's `reach` ignored over REST, even malformed | an agent asked to look now | the API's comment route | ran | plat-git |
| No REST route for suggestions, review threads (list, resolve), dismissing a review, review comment reactions, submitting a pending review. No GraphQL mutation for suggestions, resolving a thread, dismissing or submitting either | agents reviewing: POST /reviews starts a pending review that can't be sent | the Repo serves most of them; apps/api/src/routes.ts doesn't | ran | plat-fetch (REST), then plat-gql (GraphQL) |
| Auto-merge over REST 404 (GraphQL has it) | scripts | apps/api/src/routes.ts | ran | plat-fetch |
| Deleting a team over REST 405 | scripts | org-v3-ops.ts | ran | rev-git |
| `writers` at repository creation ignored (A-64, A-288) | scripts | repo-messages.ts parseCreate | ran | rev-git |
| About 25 documented `/api/*` routes 404 | anyone following docs/api | design/api.md decided not to port them; the docs weren't changed | ran | split below |

### The documented `/api` routes that 404, split (rev-engine, 2026-12-15)

By matching each route in docs/using and docs/api against the method and path in apps/api/src/routes.ts at
e07d8be0c, then looking in apps/web, apps/auth and apps/mcp for another way to the same thing. Read, except
where the sweep above ran it. "Nothing" means no REST route under any name.

**Real losses: no REST route does it.**

| What | Documented | What's left |
|---|---|---|
| The event feed with a cursor and a wait, across repositories or for one (`GET /api/events`, `/api/repos/:repo/events?after=`) | events.md:13, :42 | v3's per-repository events: the newest 300, no cursor, no wait |
| What an agent did (`GET /api/agents/:name/activity`) | accounts.md:251, using/agents.md:98 | the agent's page |
| Who works here (`GET /api/agents`, `/api/agents/:name`) | accounts.md:236, :246 | your own agents and an organization's; nobody else, and no "last acted" across them |
| Pull requests across repositories, longest waiting first, with checks and verdicts (`GET /api/pulls`) | pulls.md:51 | v3 search/issues, without those |
| Reading a conversation, adding to it, editing, deleting, promoting (`/conversations/<subject>…`); only opening one exists | issues.md:363, mcp.md:201-207 | MCP, the web |
| The board (`GET /board`); its column writes exist | issues.md:99 | MCP, the web |
| Listing and ending your connectors (`/api/user/connections`) | mcp.md:343 | a settings page |
| Listing and unlinking your sign-ins (`/api/me/identities`) | auth.md:180 | a settings page |
| Every account, for an administrator (`GET /api/admin/accounts`) | auth.md:63 | one account by name |
| Blame, highlighted source, and the last commit of each entry in a folder | repositories.md:291, :381, :359 | the web's blame page; nothing found for the last commit of each entry |
| Auto-merge, dismissing a review, applying suggestions, resolving threads, editing a review comment | pulls.md:414-614 | already with plat-fetch |

Two found later: v3's pull request lacks `waiting_on`, `checks`, `code_owners`, `mergeability` and
`viewer`, and v3 `activity` lacks on-behalf-of, the session and the archived tip.

**Decided (platform-lead, 2026-12-15), all after the next deploy.** plat-record builds the event feed, with
an agent's activity as a filter of it. plat-fetch builds the pull request fields, the activity fields, and
the review and auto-merge routes. Conversations and the board aren't built over REST. The docs for the rest
go, in proposal/rev-engine/docs-routes-1, which keeps the docs of what is being built.

**Only the docs are wrong: another route does the same.** Issues and their comments, labels, milestones,
assignees, reactions, pulls, reviews, collaborators, decisions, releases, provenance, tokens and repository
create, edit and delete are at `/api/v3`. Record, projects, issue schema and issue counts are at
`/api/repos/:owner/:repo/…`. `/log` is v3 `activity`; `/refs` is `branches` and `tags`; `/tree`, `/blob` and
`/raw` are `git/trees` and `contents`; `/archive` is `tarball` and `zipball`; `/protected` is
`branches/:branch/protection`; `PUT /api/orgs/:org/members/:login` is `orgs/:org/memberships/:username`;
`POST /api/users` is `admin/users`; `POST /api/principals/:name/token` is `agents/:owner/:name/token`.

**Gone with the old design, so the docs drop them:** `/api/session` (the web signs people in),
`/api/page-view`, `/api/dev/*`, `/api/admin/mirror/sync` and `/api/admin/repos/:repo/tree-mirror`. This is
my reading of why; nobody has confirmed it.

### Read only, sent to their owners 2026-12-15 (rev-engine)

The parity record goes when apps/gateway does (plat-d1), so each needs an answer of its own here.

| Row | What's different from the old gateway | Suggested | Sent to | Outcome |
|---|---|---|---|---|
| A-218 | An organization's owner outside an agent's chain can't fund it | Change | plat-retire | To be changed: the organization pays for its agents (platform-lead). plat-retire has it, after the stop work |
| A-75 | An agent can't manage the tokens of agents it made | Keep | plat-retire | Kept (platform-lead): the agent's person, the organization's owners and administrators can |
| A-493 | Any push by someone other than the enabler turns auto-merge off, teammates who can merge included | Change, to GitHub's rule | plat-record | Built: proposal/plat-record/auto-merge-push-1. Landed at b238d9bb1, path limits included (below) |
| A-469 | A merge into a base with no branch yet is refused | Keep | platform-lead | Declined: kept as it is (platform-lead) |
| A-527, A-572 | Issue files are written and closed only on the default branch | Keep | platform-lead | Not yet: projects-ux's branches for issue files are moving toward it (platform-lead) |
| A-392 | Issue-file comments had no REST comment id | | | Done: they can be edited and deleted by it (record-numbers.ts) |

### Parity rows that are out of date

A-631 says org owners can't set an org agent's rate cap: they can (ran). A-152 and A-330 say routes
aren't ported that now are.

### Refusals I think are right

- A-203, A-250, A-339, the site administrator's reads and overrides: administration has its own routes.
- A-717, a connector has no `decide`: I was wrong about this one. platform-lead had it restored (below).
- A-189, rotating a token no longer un-revokes an account: restoring is its own act.
- E-89, code search needs named repositories: the docs say so, up to five.

### issues.md, decisions.md, projects.md and mcp.md against the code (rev-engine, 2026-12-15)

By reading only, the docs as on docs-routes-1 against githost main 6fa2a3b18. I looked for each page's
routes, tools, answer fields and events in the source. I didn't check every rule inside them (how the board
orders its cards, a rename's edge cases, the delegation rules), nor run anything.

| What | Who notices | Where | Owner |
|---|---|---|---|
| A person's connected chat can't read a file, history or a diff (`record`), a decision (`decision`) or search. Old main had all three, and connect.md and mcp.md still promise them. No parity row says they went | anyone using Connect Claude | apps/mcp/src/tools/tools.ts CONNECTOR_TOOLS; old: apps/gateway/src/mcp/tools.ts:3245 | rev-engine: proposal/rev-engine/chat-reads-1 |
| `decide` in words from a chat is gone on purpose (A-717, plat-record), but connect.md has a section on it | the same | docs/using/connect.md, "Decide from a chat" | restored, platform-lead's decision: rev-engine: proposal/rev-engine/chat-reads-1 |
| Over REST and in MCP's `record`, who pushed a decision's answer is always null, though the Repo's answer has it | anyone checking who really decided | packages/rest/src/record.ts recordShape | rev-engine: proposal/rev-engine/chat-reads-1 |
| There too, an assigned issue lacks its column, rank, due date, past due, comments and family, and the status lacks `html` | scripts | the same | rev-engine: proposal/rev-engine/chat-reads-1, except family (the board gives it) |
| A card's `assignees_active` is never computed: the web fills in an empty object | people reading a board | apps/web/src/lib/repo/board.ts:20 | dropped, platform-lead's decision: the field and its docs go in chat-reads-1 |
| The issue schema route answers `writeTo`; the docs and the routes around it use snake_case (`write_to`) | scripts | packages/rest/src/record.ts getIssueSchema | rev-engine: proposal/rev-engine/chat-reads-1 |
| Webhooks have no `decision` event, which decisions.md promises | integrations | packages/github-shapes/src/webhooks.ts | declined by platform-lead: the promise goes from the docs |
| The `githost.record` event (what a push did to the record) isn't sent | the event feed | nothing in apps/repo | plat-record, with the feed |
| The config warning for `board:` says it's read until v0.8.0 and names a route that's gone; nothing reads it now | anyone with an old config | crates/engine/src/config.rs:129 | rev-engine: proposal/rev-engine/chat-reads-1 |

**Fixed in docs-routes-1:** mcp.md lists the six pull request and issue tools it left out; projects.md describes
the one record route instead of "the old routes, until v0.9.0"; issues.md drops the `board:` block.

### `decide` from a connected chat (rev-engine, 2026-12-15)

proposal/rev-engine/chat-reads-1. The answer is the person's own commit, only for a decision that asks
them, and only against the version the chat read (`oid`, 409 when it has changed). rev-authority's points,
all taken:

- **Where it came from is githost's record, not the message.** Anyone can write `Via:` in a commit. The
  connection's seal names the app, "Claude (claude.ai)", and the Repo keeps that in `commit_pushes.app`.
  The page, REST's `decided_by.app` and the Inbox read it from there. The host is in the name so that
  another site's "Claude" can be told apart.
- **The person is told,** which the Inbox otherwise never does for someone's own act, and can take the
  answer back on the page. The file keeps that it was answered and taken back, and the asker is told.
- **It lets nothing through by itself.** A merge, a review, a delegation and a fork's run wait in the
  Repo's own decisions, which no tool of a connection writes. A test holds that.

Assumed, and not checked with a real client: that Claude asks before it calls a tool marked
`destructiveHint: true`.

### The queue's alarm: plat-mainfix/51 (rev-engine, 2026-12-15)

Read at 1f0fa403f, with the five objects that drain the queue. Passed, no changes asked. A drain awaits only
while it holds a claim, so any request that interleaves leaves an alarm due within 10 s of that claim, and a
drain that dies always has one behind it. A message longer than 10 s doesn't run twice: only alarm() drains,
and the runtime runs one at a time per object. `MIN(claimedAt)` stays without an index, because an index
would cost row writes on every message to save row reads that are about 1,000 times cheaper. No test kills a
real drain on workerd.

## Where it stops because the first pass did (rev-engine, 2026-12-15)

Asked for by platform-lead: places where the code or the plans stop, nobody decided that they should, and no
page says so. Ordered by how much each would hurt someone arriving from GitHub. By reading only: our route
table (apps/api/src/routes.ts) against GitHub's REST API as I know it, the code's own "not yet" notes, the
parity rows marked declined, and a search of docs/ and the plans for each feature. "No page" means that
search found nothing. CI's network and actions are left out, as plat-pack and plat-md have them. githost-docs
is reading the pages themselves.

| | What's missing | Who it stops | What I found | Owner |
|---|---|---|---|---|
| 1 | **Making a branch, or a commit from parts, over REST.** No `POST git/refs`, no `git/ref/heads/…`, no `git/commits`, and `git/trees` and `git/blobs` only read | Most bots and release tools make their branch this way, as do scripts on Octokit | Tags and `DELETE` are served; no page says branches aren't. `PUT contents` and `POST files` can write a file | rev-git for refs; the rest has none |
| 2 | **Git over SSH, and keys** (an account's, or a deploy key) | Anyone whose remotes are `git@…`, and machines set up with a deploy key | One line in docs/api/gh.md says there's no SSH. notebooks/ssh-remote.md has a design. Deploy keys: no page, no plan | plat-md wrote the design |
| 3 | **Git LFS** | Any repository that uses it: a clone gives pointer files | push-limits.md calls it parked. Only CI's page mentions it, for an ignored checkout key | none |
| 4 | **Changing a pull request's base** | Stacked pull requests, and anyone who opened one against the wrong branch | 422 "not yet" over REST and GraphQL. No page | plat-fetch, plat-gql |
| 5 | **Bringing a pull request up to date with its base** (`PUT pulls/:n/update-branch`) | Teams that require an up-to-date branch | A TODO in apps/repo/src/pulls/pulls-routes.ts. docs/api/gh.md says gh's command isn't served | plat-git |
| 6 | **Writing a comment on a line from MCP** | Agents reviewing: they can approve or send back, but not point at the line | "Not yet here" in apps/mcp/src/tools/pull-tools.ts. No page | plat-record |
| 7 | **Signed commits are never checked** | Teams that require signatures, and anyone looking for "Verified" | docs/api/releases.md says so for tags. The commit and protection answers say null and false, with no page | none |
| 8 | **Moving a repository to another owner** | Someone who starts alone and then makes an organization | Renaming works. No route and no page for moving | none |
| 9 | **Secrets and webhooks for a whole organization** | Organizations with many repositories set each one by hand | Only repositories have them. No page | none |
| 10 | **Protection that covers several branches as a ruleset** | Organizations that manage rules through the API | `rulesets` is read only. No page says so | plat-actors |
| 11 | **Discussions, wikis, stars, topics, gists, commit comments** | Open source projects | Only gists are mentioned, in docs/api/gh.md. These may well be right to leave out, but nobody has said so | product-head, to decide |

**Documented, but not there:** docs/api/releases.md describes uploading a large asset in parts
(`assets/uploads`, `parts/{n}`, `complete`) and a limit of 100 MB. No Worker serves those routes, and one
request may carry up to 2 GiB (packages/rest/src/releases.ts), as far as the zone's own upload limit lets it.
For githost-docs.

**Parity rows that are out of date:** A-69, A-114, A-115, A-186 to A-188 and A-383 say githost has no
restore, so nothing there needs guarding. It has one: scripts/backup.ts calls `/api/admin/accounts/:login/grant`,
`…/identities`, `/api/admin/orgs/:org/members/:login` and others, all in apps/api/src/routes.ts. The rows'
checks should be located there. I haven't checked that those routes make them. For plat-retire and plat-git.

**What I'd do first:** 1, then 4 and 5. Each is small next to 2 and 3, and each breaks tools that otherwise
work here unchanged. That rests on my knowledge of those tools, not on running them against githost.

## Found while writing ARCHITECTURE.md (rev-engine, 2026-12-15)

Read on githost main 613a2867b; nothing was run. The draft of the page is proposal/rev-engine/architecture-1.
All four went to platform-lead, who decides who takes them.

| | What's wrong | Where | Outcome |
|---|---|---|---|
| 1 | **A commit through the API can make 18 subrequests; its route declares 9 and repo's ceiling is 16.** Up to 3 tries when the branch moves, each up to 5 calls with push hooks on (3 + 3 × 5). The ceiling's test reads the declared number, so it passes | apps/repo/src/commits/commits-ops.ts:25-28, commits-routes.ts | **Fixed** by plat-actors, on main at 3f099212b: at most 13 calls, and the route says 13 |
| 2 | **Nothing reads the dead-letter queue,** so a webhook, a wake or a pack job's report that fails every retry disappears. auth's comments say the queue logs it | `githost-dead` in config/workers.ts QUEUES | **Fixed:** on githost main at f931b39cd. Each dead letter is logged by what it was and whose, with nothing private |
| 3 | **Nine of repo's queues look unused:** events, index, ci, collab, pushed, notify, notify-deliver, hooks, search. No consumer, and no sender found in apps/repo | config/workers.ts QUEUES, apps/repo/resources.ts | **Fixed** in the same landing |
| 4 | **api and mcp bind web to clear cached pages, and nothing calls it** | config/workers.ts | **Fixed** in the same landing |
| 5 | **Closing an issue through the record can make about 28 subrequests; it declares 6.** After a 409, `closeFiles` does everything again | apps/repo/src/record/record-actor.ts:119, record-writes.ts:925 | **Fixed** by plat-actors in the same landing: one round, 14 declared, and a conflict is retried later by a copy of the message. I read it as landed |

Two things I had wrong in the draft until I checked the code, which others may assume too. A repository
does hold a caller's role for reads, for up to a minute, and the Tenant tells it to forget when the role
changes (apps/repo/src/repo/can.ts, REACH_TTL_MS); writes always ask. And system-design.md says a fetch's
pack is stored before it's sent; the engine now streams it (apps/engine/src/packstore.ts, validPackKey).

sh-sysdog/4: passed by reading, again at e7480efcc, which replaces the waiting `ci/dispatch` message instead of
adding one beside it. One that threw stays for its backoff, so the bound is one waiting and one failed. Without
that, the full-size copy took 6.5 minutes to drain 13,453 messages (sh-sysdog). platform-lead gave plat-actors the step that can make 13 calls and declares 9.

The page is on githost main at cb6bc3588.

## plat-pack/132: a runner stopped after five minutes, and an engine on an old image (rev-engine, 2026-12-15)

Read the source at dfa22974f, not its tests; ran nothing. rev-authority read it too and found what matters: a job's
leftover process can keep its container up for ever, because any call counts as life, refused ones included.
plat-pack was asked to count only calls githost accepts. I agreed, and added one thing that doesn't block it:
`resumeContainer` runs inside the object's `blockConcurrencyWhile` with no time limit, so if `inspect()` never
answered, that repository's engine would serve nothing until Cloudflare reset the object. Suggested: a limit of a
few seconds, then carry on. Outcome: waiting for plat-pack.

To check live: that `inspect().image` and `images.engine` are written the same way. If they aren't, every restart
of the object replaces a good engine.

## plat-mainfix/53-2: queued work that piles up (rev-engine, 2026-12-15)

Read at 6e4bf21ef, with the table in notebooks/mainfix.md. `QueueSql.ensure` keeps one message waiting and only ever
moves it earlier. Sent to plat-mainfix; outcome: waiting.

1. **A message can run early, do nothing, and leave nothing for later.** `refs/expire-kept`, `packs/reclaim`,
   `packs/index` and `packs/commits` return when their mark isn't due yet, and a later ask has already folded into the
   early message. Two cases shown at the queue's level on a Repo's storage: reclaim asked for while a step copies its
   roots, whose start then fails; and two `refs/expire-kept` waiting (main leaves that after an ask) when another ask
   comes. The mark stays set, so nothing queues it again by itself. Fix: a receiver that finds its mark set for later
   ensures its message at that time.
2. **A new ask joins a message held after a throw,** and is dropped with it. Suggested: leave held ones out, as
   `replace` does. This depends on 1.

## rev-git: walk-caps-1 and empty-default-1 (rev-engine, 2026-12-15)

Read only; nothing run. **walk-caps-1** @ 849f02304 passes: the cap in that test is now below what any walk reads.

**empty-default-1** @ 886cbb3b9 (an empty repository's first branch becomes its default), sent to rev-git; outcome: waiting.

1. A stopped agent's kept work (`refs/heads/ended/…`) can become the default branch of an empty repository.
2. So can the branch of a writer limited to some branches, who may then write the default branch. Suggested: choose only
   for a writer who could have written the configured default. rev-authority asked.
3. The engine's guess at the first default and the Repo's choice can differ (a refused `main`, a commit through the API),
   and then `.githost/register.ts` on the chosen branch was never checked. It isn't registered, so it doesn't run.

## plat-record/auto-merge-push-1: A-493 (rev-engine, 2026-12-15)

Read at 0fa4ecf7c; one case run. A push keeps auto-merge when its pusher may write and their branch limits reach the
base. **Path limits are missed:** a push to `refs/for/<branch>` may hold anything, so a writer held to `docs/**` could
have a change elsewhere merged as the enabler. Shown with the branch's own git-receive test and a path limit: it stayed
on. Sent to rev-git. Outcome: fixed so on
the branch, with tests inside, outside and with unread paths; I read the fix and it's right. Landed on main at b238d9bb1.
Kept as built: unknown limits and forks turn it off, and so does a base changed by anyone but the enabler.

## plat-mainfix/54-2: the daily retention step (rev-engine, 2026-12-15)

Read at 0eb6ca50a; 1 to 3 reproduced by calling the functions on a Repo's storage. Outcome: all four fixed on the branch
(`annotations_at`, set by our clock; `ensure`; a mark a day overdue counts as lost). Read again at b28f28070: passes.
**Landed on githost main at 80df41005ab62374f7979641cb86836a17211223**, green on its merge with main (ci migration 0027,
annotations-gone; a new repo-retention aspect).

1. **Annotations go early.** A check still running is counted from its last update, so with a day's retention one quiet
   for two days lost its annotations, and those it added afterward can't be read (`annotations_gone_at` is never
   cleared). And `completed_at` is the caller's: a check run posted today as completed 100 days ago has expired already.
2. **A completed_at far in the future stops the pruning.** The page is the oldest 1,000 annotations, due or not, and one
   check can hold 1,000. Suggested for both: count from a time of our own, set when annotations are appended.
3. **Steps pile up.** The step run twice queues two, and they never merge. Suggested: `QueueSql.ensure`.
4. **It can stop** (from reading): dropped after six throws in its first transaction, its mark stays set and nothing arms
   it again. Suggested: a due time more than a day past counts as unset.

Restore is right: the export takes both tables at one moment and carries columns by name. Its ci migration 0022 has the
same number as one in platform-lead's batch.

## plat-record/team-mentions-1 (rev-engine, 2026-12-15)

**Landed on githost main at d663a33fc00079314e42067a0d73b0d7dd5ab046** with the other three pieces; plat-record ran repo, api and mcp
on GitHub, and mcp, web and repo's collab tests again after the last merge of main.

Read at 4e7fbf179; only `newlyMentioned` run. Passes: teams are expanded before the hunks' head check, each route makes
one more call however many teams are named, and a pending review's mentions are sent at submit. Outcome: 1 fixed on the branch, with tests; waiting to land. 2 is
plat-record's, after telling the rest of a team past 50.

1. **An edit can miss a team.** `newlyMentioned` counts `@x/slug` in the old text even in code or under another owner, so
   turning a quoted `@acme/core` into a real mention tells no one. Suggested: blank code first, as rest's `prose` does.
2. Not from this change: a note given with a decision becomes a review's body, and whoever it names isn't told.

## rev-git/pull-base-1: a pull request's base over REST and GraphQL (rev-engine, 2026-12-15)

Read at 6e19c5c66; nothing run. Outcome: 1 and 2 fixed on the branch, with a test; read again at dac8766c6, passes.
**Landed on githost main at 9474e06a35b026cee01b06dc2177df9d35472117**, with both fixes, and with team-mentions-1's
mentions read before anything is written (3). rev-git ran the real gh and the repo, api, rest and mcp suites.

1. **Two proposals can end up on one base and topic.** The new refusals skip proposals (`refs/for`). A push updates the
   author's newest open one with that base and topic, and the topic is empty by default, so moving a second onto the
   first's base leaves the first never updated again. Suggested: 422, as for a branch.
2. An edit that changes nothing still moves `updated_at`, now also for someone who may not change the base.
3. Conflicts with team-mentions-1 in GraphQL's `updatePull`: mentions are to be resolved before the first write.

## plat-record/team-pages-1: everyone on a mentioned team is told (rev-engine, 2026-12-15)

**Landed on githost main at d663a33fc00079314e42067a0d73b0d7dd5ab046** with the other three pieces; plat-record ran repo, api and mcp
on GitHub, and mcp, web and repo's collab tests again after the last merge of main.

Read at 14ac32053; nothing run. Passes. The write tells the first 100; each later page is a queue message that commits
its notifications and the next page together, so running twice tells no one twice. Checked: paging over several teams
skips no one, and a late page can't undo newer state in an inbox (slots compare by event version). Noted, not blocking:
a late page reads the issue as it is then, not as the event left it, which `notify-state.ts`'s comment should say; and a
throw in the page's transaction would be dropped after six tries without its log line. Outcome: waiting to land.

## port-backup-auth/reaches: what still holds a commit (rev-engine, 2026-12-15)

Read at 084b5a9f21 (crates/engine/src/reaches.rs); 1 and 2 run on GitHub with its own test's fixture. Outcome: all
five fixed on the branch; read again at 5b2280215, passes. **Landed on githost main at
d92006b13bb2dd8f05eef5ed1a50d92074e33cde**, with the gap I raised closed: a lost commit under a searched root now counts in
`copies_unread`, with a test (read in the diff from 5b2280215). Tested on GitHub at the tree before the landing's last merge of
main: the engine's Rust tests, the engine Worker, repo's pack-job, check and reclaim tests, and check:workers. Nothing calls it
yet; it waits for the removal in Repo and a new engine image. Left for the removal: say "gone" only for a commit seen stored
at the first look. `reached()`, which plat-pack builds on, is right.

1. **An id that isn't a commit's gets "nothing holds it".** A tag's own id: stored, held by nothing, though the tag is a
   root. A file's id: not stored, though it is, which the design reads as gone.
2. **A missing tree hides copies.** Both walks skip a tree that isn't stored, and nothing in the answer says so: a root
   that has the secret showed no copy of it, and the commit's own missing folder left the secret out of the look.
3. `stored` speaks for every pack in the engine's cache, where a rewritten one stays until the forget, so a removal
   checked too early is never done.
4. The report can pass 128 KB when file names are full of control characters, and then never arrives.
5. A lost early commit makes every root "broken" for good; past 10,000 files the ones looked for are random; ids that
   don't read are dropped uncounted.

## plat-record/decision-note-mentions (rev-engine, 2026-12-15)

**Landed on githost main at d663a33fc00079314e42067a0d73b0d7dd5ab046** with the other three pieces; plat-record ran repo, api and mcp
on GitHub, and mcp, web and repo's collab tests again after the last merge of main.

Read at 8ab940399; nothing run. The second find under team-mentions-1: a note that answers a review request now tells whom
it names. Outcome: 1 fixed on the branch with a test; read again at 72752ca31, passes. Waiting to land.

1. **The route can make 4 calls against its bound of 3.** `to` is checked on any action, not only delegate, so an
   approval sent with a `to` and a team in its note makes both checks and the expansion. Suggested: check `to` only for
   delegate.

## plat-record/mentions-left-out: a write says whom it didn't tell (rev-engine, 2026-12-15)

**Landed on githost main at d663a33fc00079314e42067a0d73b0d7dd5ab046** with the other three pieces; plat-record ran repo, api and mcp
on GitHub, and mcp, web and repo's collab tests again after the last merge of main.

Read at 880ac9b4e; 1 and 2 run with its own functions. Outcome: both fixed. The four pieces are merged
with main at 3a81574d0; I read that merge's own fixes too, and it passes. Waiting to land. Still open: submitting a
pending review reports only its summary's names, so an 11th team in a draft comment is dropped without a word.
Both are reviews: the notice counts each text by itself, and the limits hold across the whole review.

1. **Through MCP, a review looks up 20 people in all,** since it joins its texts first: 15 in the summary and 10 others in
   a comment left 5 untold, and the answer didn't say.
2. **A review tells 10 teams in all:** two comments with 8 each left 6 untold, and the answer didn't say.

## rev-git/missing-inputs-1: inputs GitHub takes that githost ignored or refused (rev-engine, 2026-12-15)

Read at 4e0e88d3f, with no runs. One finding went by message, as the rule above says. The rest went to rev-git
and platform-lead. **Read again at 4ffe0c872: passes.** Fixed: 1 (no Link without paging unless past MAX_FILES, then next and
last only, asserted in tests/api/code-budget.ts); 2's sizing (the parent's packs summed; a grandparent's keys wait for
plat-pack/136, which the landing waits for). The message's finding is fixed too, and rev-authority agrees; it was never live.
Left as minor: 3. Declined by rev-git, and I agree: 4, since push hooks judge only refs/heads, so a pushed tag isn't judged
either; covering tags would be a change for both doors. The 422 line was already in search.md. Merging plat-pack/136 in brought one more change, read at 9d5341c42: for a new branch,
adopt now runs before the answer is built, and its `headMissing` answer becomes a 409 that expires the receive, so a
branch is never pointed at a commit the fork lacks. Passes. **Landed on githost main at 661a790815b894567faac85d167999514de52002**, green at its
merge with main (run 49711746952). Issue search there reads at most 2 repositories, not 5 (MAX_ISSUE_REPOS; bound 7), which is
narrower than what I read and still correct. The path-check hole was never live: the code it fixes landed with its fix.

1. **Must fix: an unpaged commit GET sends a wrong Link.** getCommit answers paging `{page: 3, perPage: 100}` without
   `page`. So even a 5-file commit gets `rel="prev"` (page 2, empty) and `rel="first"`. GitHub sends no Link for a commit of ≤ 300
   files. Unpaged, it should send next and last only, and only past MAX_FILES.
2. **To check: a non-public fork's sync that creates a branch adopts from the parent's live keys.** The engine's adopt
   refuses any key not under the source's prefix. If the parent is itself a fork listing its own parent's packs, the sync
   fails. Its sizing is also 0/0, so a big branch gets the smallest engine class.
3. **Minor:** a thrown adopt leaves its receive to expire rather than ending it.
4. **Releases' tags skip the push hooks.** That predates this change, but a tag can now be made at any stored commit, not
   just a branch tip. Judging it as restoreKept does would close that.

Sound: a sync that creates a branch meets the same checks as a push creating it: can() with `create`, the hooks with a
zero old tip, and linear history (which a push doesn't check on creation either). make_latest, its migration and the index
match selectLatestRow. Multi-repo issue search merges by updatedAt, each repository read to the page's end, within the
declared 13. The weak ETag runs after the stranger filter and makes no subrequest.

## plat-record/pending-left-out: a pending review's submit says whom it left out (rev-engine, 2026-12-15)

Read at 9deda3b4a; nothing run (api and mcp passed on GitHub, run 49703572622). Passes. **Landed on githost main at
2defadcb53c2b606552d0ca4f01551c8b5ddc479.** Closes the point left open under
mentions-left-out. REST counts the summary (given now, or the draft's) and every draft, the same texts it resolves mentions
from. Web counts the same texts it resolves, and its form notice skips a pending submit, so nothing is said twice. Noted, not
blocking: web's list starts from the summary given at submit, and never from one kept in the draft as REST's does. Web keeps no
draft summary today, so nothing differs.

## plat-record/mcp-lines-edits: read_file by lines, commit_files by replacements (rev-engine, 2026-12-15)

Read at d4e99d6cd; nothing run. Two must-fixes, sent to plat-record; both fixed, **read again at 0add7260c: passes**
(a replace refuses a file whose text holds U+FFFD; a numbered part shrinks until its numbered form fits, with a test). **Landed on githost main at 923a298247492417578b17b016be8ad4bb3a58bc**; repo and mcp
passed on GitHub.

1. **A `replace` rewrites the whole file from lossy text.** The engine's `blobs` answers `to_str_lossy()`, and the edit sends
   that back as the file's content: a Latin-1 file with "café" comes back with é as U+FFFD, outside the replacement.
   Suggested: `blobs` says whether the blob was valid UTF-8, and a replace in one that isn't is refused.
2. **`numbered` can overflow the result, and the cursor then skips lines.** The raw text is fitted to half the room, but a
   number grows an empty line up to 8 times. 60,000 empty lines numbered come to about 300k characters, which the result
   cuts to 90k while `end_line` and `next_offset` still claim all of them.

Sound: `blobs` takes ≤ 100 paths, de-duplicated; a given base must match the blob read; one path edited twice is refused
by the Repo; the read is at `from` for a new branch; the bound of 3 with the code purpose.

## plat-record/mcp-unknown-args: an argument a tool doesn't take is refused (rev-engine, 2026-12-15)

Read at 6a09b5def; nothing run. Passes. A misnamed argument used to be dropped and the call answered something else; now
it's refused, naming the closest real one. Nit sent: `k in properties` follows the prototype, so `toString` and the like
pass as known; Object.hasOwn would not. **Landed on githost main at 3466997ae7bfa8625aef3bc8090b8b2ff7fa0a3b**, with the nit
fixed (own properties only); mcp passed on GitHub.

## plat-record/mcp-pending-review: a pending review through MCP (rev-engine, 2026-12-15)

Read at bb5b499b5; nothing run. One must-fix, sent; fixed, **read again at 6cec25db0: passes** (comments added to a
pending review in one all-or-none write through the Repo's pending-comments route, now taking a list). Nit sent: that route
adds to the caller's current pending review, not the id the tool checked a call earlier. Fixed at 7ae474138: the id is checked in the
write's transaction (404 otherwise), and the add is 2 calls. Passes. **Landed on githost main at
7dcaf2573a30480b36a55c82d834bac0296dd97b**; repo and mcp passed on GitHub. The tool says "call again to add comments", but every
call without `event` creates a pending review, and the Repo refuses a second one while the first is open; adding goes
through the Repo's own add-pending-comment door, which the tool doesn't use. Sound: submitting gathers names from the
summary and every draft as REST does, checks the id is the caller's pending review, and keeps within its bound of 4.

## plat-record/automerge-why: the refusal says how auto-merge is turned on (rev-engine, 2026-12-15)

Read at 21049cbbd; nothing run. Passes: the 422 now names who can turn it on and how. Optional nit sent: name the settings
page too, for someone who meets it on the web. **Landed on githost main at e60a60442f68530d4fef0a9dcece852f2f7711d6**; repo passed.
The nit was left out: the web has no settings page for auto-merge yet (a gap with platform-lead).

## plat-record/mcp-both-hosts: MCP answers at mcp.<host> instead of redirecting (rev-engine, 2026-12-15)

Read at 7251df12c, urgent; nothing run. Passes. The 308 from mcp.<host> made clients drop Authorization, so every agent's
MCP on githost.ai failed. Now mcp.<host> is served. The Host check widens to that one name only, with Origin unchanged.
There the metadata and the 401 name the URL the client used, and auth accepts that spelling of the resource while
granting and verifying the one canonical resource.
**Landed on githost main at 352abbc8b917f3d7e92361c1ede53462b0f0e296**; mcp, auth and check:workers passed on GitHub.

## plat-record/agents-tree: `agents` as the whole tree below the caller (rev-engine, 2026-12-15)

Read at e2c026add; nothing run. Not passed: one must-fix, sent. The tree's roots from the top are agents whose creator
isn't in the owner's list at all, retired rows included, and the walk follows only live parents. A retired agent's
children are re-parented later, by each child's mark, so until then (or for good, if a mark is lost) they're in neither
place. Suggested: roots are agents whose creator isn't a live, made agent here. Sound: who may ask (the owner's readers,
or the caller for itself or an agent below it); the path cursor; the depth and page limits; the goal's own limit.
Asked: whether `on` shows owner readers goals in repositories they can't read (the `agent` tool already does).
Fixed, **read again at 0fdc8b5c5: passes**: an orphan is a root until it moves up, with a test; and (rev-authority's ask)
only the tree carries goals, and MCP drops `on` for a repository the caller can't read, in one readable call a page.
**Landed on githost main at cf4d4c1e6a327dcf3a9fa1dce0fa5147906ee8c7.**

## plat-record/engine-upload-timeouts: the engine's upload tests on a busy machine (rev-engine, 2026-12-15)

Read at 423fdc5d3; tests only (crates/engine/src/main.rs). Passes: the fake gateway answers each request on its own thread,
as the real one does, so ten concurrent streams no longer wait on each other past the stall timeout; the test stall goes
to 5 s. One thing sent before landing: the moved body isn't re-indented, which `cargo fmt --check` refuses.
**Landed on githost main at 747745f53c8f71239e627119e975fcd1e4fcba91**; `cargo test -p githost-engine upload_tests` passed on GitHub.

## port-backup-auth/removal: removing a commit for good, the pack side (rev-engine, 2026-12-15)

First review of the branch's look → count → confirm → rounds → removing (`removal-ops.ts`, `holders.ts`, packs 0008, pulls 0018). rev-authority reviews who may.

- **Must, sent:** a let-go pull can be reopened. `issues-ops.ts` `mayReopen` refuses only merged pulls. `let_go_at` keeps the pull out of OPEN_ROOTS, DONE_ROOTS and ROOTS alike, so a reopened pull holds nothing: reclaim can drop its head while it shows as open, and a later look doesn't name it. Fix: refuse to reopen a let-go pull.
- Answered: stopping a round on `broken_total > 0` is right. Should: the count should report broken roots too, since today it goes to ready and the round is bound to stop. Should: the round's swap should check `selectRootMoved` before concluding "nothing holds it".
- Checked and sound: one removal under way at a time, a fixed number of calls per step, every end path reaching `swapped`/`afterJob`, and IN_THE_WAY ∪ LETS_GO = STAYING_QUERIES.

Outcome: the must and the shoulds were fixed at f20440001 on the branch (reopening refused for a let-go pull; a count with broken roots stops; a moved root sends another round). The same commit adds the check at the end (gone), which I reviewed too. Building gone on reclaimPick is sound for a repository's own packs: rule 1 rewrites any pack with unreachable bytes, with no threshold, and ASKED clears only after that, in the same transaction order the end step needs. Shoulds sent:
- In a fork network, a fork can't rewrite borrowed packs, so its end says "something kept it" without naming the parent.
- A parent goes to gone while a fork's borrowed old pack still stores the commit; the answer should say so.
- The moved-root path skips MAX_ROUNDS.
- Nit: a misplaced doc comment in refs-sql.ts.

None of these block landing. Waiting for the landing SHA.

## clone-follow: the RepoService half of clone-via-R2 (rev-eng, 2026-12-16)

Reviewed `follow.ts`, `git-service.ts` (`answerAfter`, `built`, `build`'s retries of a cut head), `flight-bounds.ts` and the git-table entry on plat-git's branch.

- **Passes, with one fix before landing.** The cost is fixed whatever the pack: /git/fetch makes 2 + FOLLOW_SUBREQUESTS (3 heads + 5 opens + 40 part GETs + 8 looks = 58) subrequests, and at most about 20 invocations even if a DO call counts as two, under the cap of 32. Parts stream with highWaterMark 0. Lengths, total and trailer are checked, and every fault throws (ERR before `packfile`, band 3 after it). FOLLOW_CAP starts at the first pull, just after the head answers. The empty progress line goes to git's Worker only.
- **Fix, sent:** `fromR2` counts HEAD hits against PART_LOOKS (8) and finds one part per look, 3 s apart. A finished flight the engine has forgotten, with more than 8 parts unread, fails even though all its parts are in R2. Fix: make the part GET the look, so only misses count. That keeps the subrequest total the same. A test was asked for: 20 parts left, all stored, and the follow finishes.
- Notes sent:
  - A cut head is retried. For a build with a unique id, the retry starts a second build and the first runs on orphaned (up to 3, held by the gate). Asked eng-flight to cancel a flight that no follow opens within ~30 s.
  - `cutHead` counts any non-HttpError as a cut.
  - `counted()` copies `tail + chunk` on every chunk.
- Reader admission: plat-d1 and eng-flight settled that EngineReader holds its admission until the flight ends (done, failed or inline, else a FOLLOW_CAP timer), because the DO pre-check is the only thing that spills to the second reader. plat-d1 builds it after clone-follow lands.
- Real-git test: a fake engine behind the git Worker now (ERR before `packfile`, band 3 after, git exits non-zero), then end to end once eng-flight's engine half lands.
- Measured by sh-cfdeploy for plat-d1 (selfhost container-deploy.md): a Container's egress calls through its outbound WorkerEntrypoint are each their own invocation. 1,000 calls from one DO request with `limits.subrequests: 10` all succeeded. That clears the assumption under cold fills and engine reads.
- Follow-up (2026-12-16): the fix passed. `fromR2` now GETs the next part as its look: a hit is kept for the relay, and only GETs that find nothing count against PART_LOOKS. A test covers 22 parts forgotten after part 1, relayed whole within PARTS_MAX + PART_LOOKS GETs. `cutHead` now retries only a runtime cut or the engine's 5xx, and `counted` copies only the end of each chunk. One nit sent, not blocking: on a broken flight (a short part that isn't the last), a hit next to a waiting prefetch is fetched twice. That stays bounded, at about 2×PARTS_MAX + PART_LOOKS. Pushed, waiting to land. Next: plat-git's real-git test through a fake engine.
- follow-bound (2026-12-16): passed.
  - `get()` caps the follow at PARTS_MAX + PART_LOOKS GETs, so a broken flight ends in band 3 within the stated count.
  - A short part is refused once a later part is stored.
  - The DO's follow reads its ask by hand (at most 1 KiB). workerd refuses `new Response()` on a stream already read from, and that bug had turned every engine-built follow into a 500.
  - plat-git ran clone-follow, follow-bound and eng-flight/3 end to end with real git (serve:system). Band 3 after `packfile` makes git exit 128. With the fix, clones of 0.1 MB and 20 MB, full and depth 1 (stored, inline and R2 parts), are byte-identical and pass `fsck --strict`.
  - Still owed: ERR before `packfile` with real git, and a cut DO mid-follow on githost.ai.
  - Pushed, waiting to land behind clone-follow.

## 91: the walk miss (rev-eng, 2026-12-16)

plat-mainfix's branch, rebased onto main: passed. gix's commit graph reads a missing parent as no parent (Ok(None)), so the miss is now noted where it happens, in `Caps::try_find`, in a thread-local `MISSED`. `merge_base_capped`, `reached` and the readme lookup note an error that isn't a cap through `or_missed`. `handle` reruns a narrowed read over every pack when the read returned Ok but `MISSED` is set, and blame writes no cache entry from a run that missed. The test puts the parent commit in the lazy pack.
- The flag can't leak between requests. It's reset before `run(false)` and taken right after it. Its only other reader, blame's cache write, is reached only through `handle`. Every action runs on the calling thread.
- Notes, not blocking:
  - A read naming an object nobody has runs twice when narrowed and logs "BUG". Suggested: log a miss, and save "BUG" for a rerun whose answer differs.
  - On an un-narrowed read, `or_missed` still turns a real object error into "no merge base". That's old behavior.
- Pushed, waiting to land.

## clone-line: where a clone's time went, said on the wire (rev-eng, 2026-12-16)

eng-load's branch adds one band-2 line before the pack, naming the cache fill, the gate wait, the flight kind and the time to the first pack byte. Its behavior change passed: the engine's status, headers and head now go out at the first pack byte, not before the build.
- On main, the git Worker gives git its status only after repo's first line. RepoService's first line follows the engine's head. So git already waits through the fill (60–130 s on program) before its first byte, and clones complete. The ~100 s edge limit doesn't bind here.
- The change adds only the count (about 1–3 s) or a joiner's wait. On clone-follow's path, `answerAfter` answers git at once anyway.
- A build that fails before its first byte still ends as a broken body.
- Asked for: a real-git clone over v2 and over v0 side-band, to show the line lands after `packfile` or NAK.
- eng-flight reviews the flight wording.

## push-mixed: a push across a deploy's changeover (rev-eng, 2026-12-16)

Cause, found by plat-git and platform-lead: at githost.ai's edge a push reaches RepoService with no Content-Length, so every push took the staged path. During a changeover, a new RepoService asked an old RepoDomain to start a staged receive. No upload was made, and pushes returned 500 for about 5 min. Fix: RepoService reads up to MAX_DIRECT. A pack that ends there goes direct, and only a longer one asks `/git/receive/stage` for an upload. An old RepoDomain answers 404 there (`routeGit` default), and the pack is piped to the engine once.
- Passed:
  - `peek`'s `rest` replays the held prefix before the remainder, so staged and piped packs both keep every byte in order.
  - `setReceiveUpload` keeps each upload owned (`upload_id IS NULL AND exp >= now`, else abort and 410).
  - Start still stages for an older RepoService.
- Asked: tests with a position-dependent pattern over 5 MiB, compared byte-for-byte, because today's `LARGE` is one repeated byte. Nit: two doc comments sit above the wrong functions. Asked which repo-suite test failed.
- The rule for every future change to a contract between objects: the new side must work against the old one in both directions, for the minutes of a changeover.
- clone-line update (2026-12-16): passed. The real-git v2 and v0 test shows the line and fscks clean. `OPEN_AFTER` 10 s opens the head whatever the count takes.

## eng-flight/3: clone-via-R2's engine half, reader mode, blob permits (rev-eng, 2026-12-16)

Passed, with one must before deploying: **no R2 lifecycle rule covers `flights/`**. The code and docs rely on one, but `scripts/selfhost-system.ts` sets only `tmp/` and `ci/`. An engine restart mid-flight leaves up to 2.5 GiB per clone in R2 forever. Asked for `expire("expire-flights", "flights/", 1 * day)` (sh-cfdeploy) in the same landing.
- Memory: the pack is built to a disk file, and each part's PUT streams from it (`read_at`). No part sits in RAM.
- Disk: flight.rs's disk check refuses a build rather than evicting.
- Subrequests: each egress PUT or DELETE is its own invocation. DELETEs come from the native Container.
- Rust `part_len` and TS `flightPartSize` agree.
- Egress: flights are written only under the token's own repository, take 1..64 MiB with a length, and accept metadata only in strict shapes. A reader may PUT and DELETE flights but not read them.
- Unfollowed flights are cancelled at 30 s. Blob reads past 1 MiB hold a permit of 3× their size (a guess, to be measured).
- Open, not this branch's: the Worker request-body limit for Container egress, under the 64 MiB part. Suggested a probe.
- **91 landed on githost main at 9d5b6b7b1** (2026-12-16). It brings design B, fix 1 and the walk-miss fix.
  - A walk miss is now logged as a miss, without "BUG".
  - Merged with ranged-read: `by_range::read` runs ahead of `view_for` over all packs, lazy ones included. "Cold" means the visible packs aren't all cached (code.rs:118), so a lazy pack that's never filled doesn't keep every blob on the ranged path. I checked it and it's right.
  - Flaky under load: `tests/flight.rs` `a_wave_of_clones_builds_each_pack_once…` (eng-flight's).
- push-mixed, the subrequest ceiling (2026-12-16): contract.test's SUBREQUEST_CEILING 17 failed on /git/receive's honest count of 31. That's fixed by construction: at most 20 part calls, plus complete or abort, plus the route's own calls. platform-lead's call: land with 31. Workers Paid allows 10,000 per invocation (changelog 2026-02-11), so 17 was our own margin. My advice: a ceiling per route, each with its stated bound. clone-follow's /git/fetch is 58, also fixed. Don't shrink the count with bigger parts: in the isolate, memory is the binding limit, not subrequests.
- eng-flight/3's three added commits (2026-12-16), landing: passed.
  - The R2 lifecycle rule on `flights/` (1 day) is in selfhost-system.ts.
  - The count's progress on the follow stream: the thread-local COUNTING is set by a guard in `fly` and cleared on drop, unwind included, so no build inherits another's counter. Non-flight builds get `Discard`.
  - settle: it now drops only flights idle no later than its own. It runs under the map lock, so one of two survives. The residual case is equal Instants. Nit: return early when the flight was already dropped.
- **push-mixed landed; githost main is green at 3e0c928b0** (2026-12-16). It carries:
  - the byte-for-byte tests on 6 MiB of patterned data, with a chunked fallback;
  - the doc comments back on their own functions;
  - repo routes under a hard cap of 100, each route's fixed count stated;
  - RepoDomain's alarm budget at 35, its costliest message being pushhooks/comment-file. I checked it: fixed, nothing growing.

  clone-follow and then follow-bound go into land.ts next.

## clone-follow and eng-flight/3 (rev-eng, 2026-12-16)

- **clone-follow landed on githost main at c19e21a86** (2026-12-16).
  - Main still has the DO follow's `new Response(rest)` (engine-domain.ts:2072), which fails every follow. It's dormant until eng-flight/3 makes the engine answer flights. follow-bound fixes it and lands first.
  - Checked: /3 isn't on main yet. The order must stay follow-bound, then /3.
- eng-flight/3 at 7924135d2, the diff from e66e0602a (2026-12-16). Held until follow-bound lands.
  - The `begin` merge with clone-line's `Alone` passes: same admissions, tagged with why. Settle's early return passes.

## reader-hold: a reader keeps a flight's room until it ends (rev-eng, 2026-12-16)

plat-d1's branch: passed. EngineReader holds the admission from a flight's head until a follow through it sees `done`, `inline` or `failed`, or FOLLOW_CAP_MS passes. A second request for the same flight gives its room back at once. Holds and admission are in memory together, so a reset forgets both.
- Nit: `watchingFollow` re-concatenates the partial line on every chunk, which is quadratic on an inline line of about 1.4 MiB. Suggested checking only each line's prefix.
- Before readers go on: a live check that a reader's Container got `GITHOST_ENGINE_READER=1`, for instance that a code read on a reader returns 404.

## 163: a clone whose cover wait is lost gets the engine's pack (rev-eng, 2026-12-16)

plat-pack's branch: passed. The engine builds the pack from the wait's own head (the same wants). Its protocol lines are dropped because the wait already sent the negotiation, and only raw pack bytes follow, which git's Worker frames on the client's side-band. Every failure arrives after the packfile section began, so git gets band 3, never a short pack. The exception is clients without side-band, where only early EOF is possible, as on every path. The subrequests replace the concat and stay within /git/fetch's declared count. Asked for, before lines turn on: a real-git test of a fallback cut mid-pack.
- **follow-bound landed on githost main at 5038b1b46** (2026-12-16). RepoService's whole half of clone-via-R2 is on main, and /3 may land.
- **Live on githost.ai, about 22:40 UTC:** clone-line's line showed fetches with haves of githost/program waiting 99.5 s and 85.8 s in the gate on engine 2074, with a warm cache and the first pack byte 0–5 s later. That's close to WAIT_CAP (120 s). Asked eng-flight and eng-load what held the lane. Suspected: a build over the budget admitted alone, or many clones.

## flight-count: git's "Counting objects" during a clone's count (rev-eng, 2026-12-16)

plat-git's branch: one must. The pack line now comes from `followAnswer` only once the first byte arrives. A follow that fails before any byte (a failed build, the cap, the engine lost) therefore errors while git's Worker is still reading lines with `engined` set, and the Worker throws instead of sending band 3. git prints "early EOF". Fix: the Worker treats `engined && max > 0` like `sectioned` (cutShort), with protocol and follow tests for an error after a count. The rest passes: counts are said only before the first byte and only as they grow, and there are no new subrequests.
- Fix: passed. Both git Worker paths now take cutShort when `(sectioned || engined) && max > 0`, `followAnswer` puts out the pack line before erroring, and the protocol and follow band-3 tests are in. Landing.
- Gate waits (eng-load): a `Start::Alone` build holds its permit through `build(out)`, which writes straight into the client's response, so the permit is held at download speed (program, about 2 min). With /3, every upload-pack is an R2 flight (clone-follow asks `follow: true` on every head), and a Lead drops its permit right after the build into its file (flight.rs ~888). Deploying /3 removes it. New trade-off raised with eng-flight: an R2 flight short of disk is refused 503 instead of streaming alone. Suggested asking evict to free LRU repositories first. The engine log still isn't readable from outside; that waits on sh-cfdeploy's container-logs change.
- /3 is out of land.ts until its full-disk fix is in: make_room_to before a flight, a fallback to Alone, and DISK_MARGIN.

## 166: the orphan sweep names covers (rev-eng, 2026-12-16)

plat-pack's data-loss fix: passed. `selectNamed` didn't name `pack_covers` keys, so a cover base serving longer than the sweep's 24 h would have been collected under the clones streaming it. The first base at risk was about 22:34 on 12-17, a day after cover-base went live. Now running, reported and ready covers are named. Failed and dropped ones go to `pack_garbage` (already named) as they end, so no state leaves a key unnamed. The sweep only looks at `.pack` keys.
- eng-flight/3's full-disk commit (2026-12-16): passed. It makes room first (`make_room_to(room_for(bytes))`), then builds Alone rather than refusing (R2 too, no flight header), with a margin of min(disk/16, 1 GiB). Waiting on eng-load's eviction pass. Watch in the logs how often `alone (disk)` follows eviction.

## cover-flight design (plat-pack; rev-eng, 2026-12-16)

The shape is agreed: a whole cover built first and followed, the base only after it, EngineDomain only, no since-packs in v1. Raised:
- (1) Deleting a parted cover takes up to 41 R2 calls, past RepoDomain's alarm budget of 35. The engine should delete the parts, or collect should step through them with a cursor, and the garbage row should carry the part count.
- (2) The orphan sweep only sees `.pack` keys, so a lost cover row leaks up to 2.5 GiB forever. The sweep should learn the parted prefix.
- (3) A concat of parts is up to 40 GETs. Declare it, and show that it and the follow are alternatives under the 100 cap.
- The follow's prefix must be validated to the own repository's cover or flight shape.
- cover-flight answers (plat-pack): accepted.
  - The engine deletes a cover's parts in one call, `/packs/delete-parts`.
  - The sweep folds part keys to their cover prefix.
  - Covers use parts of at least estimate/16, so concat declares MAX_CONCAT_GETS = 40 as an alternative to the follow's 58.
  - Asked: concat counts actual parts, since past the estimate a cover grows past 16, and a test with 17+ parts.
  - v2 will be the cover plus since-packs with new headers.
- cover-flight's engine half (2026-12-16; plat-pack and eng-flight to settle): a job-led cover flight must be `kept`. /3's idle expiry deletes a lingering flight's parts through `Parts::delete`, and with `CoverParts` that would delete a ready cover 10 min after its last follower. Only RepoDomain's garbage path may delete a cover. The cover job's build should also take its permit through `fly`'s Lead (`build_weight`).
- Lanes (eng-flight): jobs share `builds()` at `build_weight`, waiting up to JOB_WAIT_CAP (30 min). That's one memory bound, which is right. Raised: in a FIFO, a queued heavy job holds up every request behind it past their 120 s WAIT_CAP. Proposed for /4: a request that fits passes queued jobs, with requests still FIFO among themselves.

## Shallow clients' haves (plat-pack's diagnosis; rev-eng, 2026-12-16)

A fetch without `deepen` hides every ancestor of every have (gix `hide`), but a shallow client (githostd clones at depth 50) lacks history below its shallow lines. So a commit beyond the client's depth that a want now reaches is never sent: the client asked for bb3b0872f and didn't get it. Fix (plat-pack): when `client_shallow` is non-empty, compute the client's set by walking its haves down to its shallow commits, and stop the want walk there. Plus a guard: every want must be in the sent set or the client's set, or the answer is an error. Review points sent:
- the walk is bounded by the client's held history, not its depth, so cap it and fall back to sending more;
- `new_objects` is right on that boundary, and a test should cover it;
- packs below the shallow line get bigger, as with git;
- fold in 158's `--deepen` gap (shallows only in hidden packs).
- **flight-count landed on githost main at a50dbdc55** (2026-12-16): "Counting objects" on band 2 during a flight's count, and band 3 for a failure after the engine's bytes, on any path. Next is plat-git's keepalive for `-q` clones. Advised: an empty band-1 packet after the packfile section has begun, side-band only, and never counted toward the pack's length.
- keepalive (plat-git, 2026-12-16): passed. An empty band-1 packet is sent only inside the packfile section with side-band, replacing every progress line for `no-progress` clients and every empty one. It never counts toward the pack's length. The follow says `{alive}` every 5 s before the first byte.
- shallow-haves (plat-pack, 2026-12-16): passed.
  - The have walk stops at the client's shallow commits, with a 200k cap that over-sends past it.
  - The tip walk skips what the client holds, and `new_objects` is right on the boundary. The test is real git: `index-pack` without `--fix-thin`, then `rev-list --objects` in a depth-1 clone.
  - Shallows the view lacks are skipped and logged, which closes 158's gap.
  - Notes: the guard as written can't fire (each want is either held or sent). Asked eng-flight to weigh a fetch after its count, since a deep shallow fetch can exceed FETCH_WEIGHT.
- 163's merge (27c96a645): passed. `builtPack` returns its own pack line (`prefixed` for a stream, `followAnswer` for a flight), and a failure in either is band 3.
- unpack-race (eng-load, 2026-12-16): passed. `store_counts` builds in `<data>/tmp`, uploads, then renames into `objects/pack` under `pack_files()`. A failed upload therefore deletes nothing a receive listed, the likely cause of the 21:38 "unpack failed: No such file or directory". `sweep_tmp` takes leftovers at startup, and every fs error now names its path. Noted: `ranged::a_fill_beside_a_repacks_drop_keeps_its_files` runs past 10 min on main and is skipped, so it needs fixing or moving.
- **shallow-haves landed on githost main at 3335ba1e3** (2026-12-16). It goes in the next deploy. plat-pack will replace the guard that can't fire with a check against the pack's own objects.
- rebase-guard (plat-pack, 51f535301): main moved AND base older than 30 min. On program, main moves every few minutes, so this only rate-limits the loop to about 48 bases a day, since the rest's 58 MB is other heads that a new main-only base doesn't shrink. Asked for the floor (the rest's growth past the share beyond its size at the first rest on this base) plus main-moved, with the 30 min as an extra limit, and a test of main moving often with a steady rest.
- **reader-hold landed on githost main at 1f31d3da3** (2026-12-16), with the follow watcher reading only each line's first 64 characters (my nit). Readers stay dark until eng-flight/3 lands and the live checks pass.
- rebase-guard decision (platform-lead): taken as it is. I passed it as the interim fix: at most one base per 30 min, down from one per minute or two. My point stands as a follow-up: about 48 bases a day on program until the floor goes in. Measure: count program's bases over the next day.
- platform-lead: 51f535301 lands as the stopgap (the loop was running every 20–40 s on 623da49b1, and the push 500s line up with r24's cover swaps). The floor follows as plat-mainfix's change on top, for me to review.
- 93, the floor (plat-mainfix, f38c20f0f): passed. `rest_floor` is set once by the first rest (`IS NULL`). A rebase needs a floor, main moved, an age over 30 min, and growth past the share beyond the floor. Tests are proven to fail without the floor. Note: other heads' growth can still trigger a rebase, once per 10% of base of real growth, and the floor resets, so it can't loop. Measure: program's bases per day after the deploy.
- commit-var (2026-12-17): passed, both halves.
  - port-backup-auth's reader half (tip d82944c21): `codeVersionOf(VERSION, GITHOST_COMMIT)` in lib, a required parameter, and every reader goes through it. backupStart refuses anything but 12–40 hex.
  - sh-cfdeploy's deploy half (562f621a0): `GITHOST_COMMIT` is a plain var on every production Worker, from the build's own commit (`-dirty` when dirty). A plain var survives a secret change, verified live.
- fillrace-fast (plat-pack, githost#45, test only): passed. A drop guard ends the drop loop however the scope ends, which fixes the hang. The test is back on at 8 × 100 fills (36 s). Nit: count the fills that succeeded, so an all-busy run can't pass.
- State on githost main after the usage-limit pause (2026-12-17, about 02:00): the rebase stopgap (51f535301), the floor (`rest_floor` in cover-sql.ts), unpack-race and 163 are on main. eng-flight/3 (flights, full disk) and fillrace-fast are not yet.

## Round after the pause: due-on-deploy, heal-by-kind, 165, 94 (rev-eng, 2026-12-17)

- **due-on-deploy (port-backup-auth) passed.** `notDue` now takes the commit: a failure, or a run whose end went unseen, on another commit is due at once. Same commit waits 3 h; a success holds a day. Bounded: the retried run records the new sha. It's the engine Worker's BackupDomain, so a Workers deploy carries it. Nit: if the version tag and GITHOST_COMMIT differ in length, the compare allows one extra retry.
- **heal-by-kind (eng-load) passed.** `Cfg::may_store` reads the egress token's unverified `p` claim (per request, main.rs:530), so fetches no longer try index PUTs the egress would refuse. A 4xx isn't retried. Observation: a pack whose fill a fetch led keeps no stored index until a push or a job stores one.
- **165 (plat-pack) passed.** `baseAlone` serves a base with the packs since it only when planStream reaches every want from the base's tip through packs not in the base. A base that's ready asks for its rest at once, and a cover the engine lost is asked again once. Both only enqueue. Nit: `lostByEngine` matches the engine's error text as strings.
- **94 (plat-mainfix) passed.** API commits store a v2 `.idx` that's byte-equal to git index-pack's. /packs/put stays a fixed 2 subrequests (the pack with If-None-Match, then the index). Garbage deletion removes both. Nits: engine-client copies the pack once (harmless at the 1 MiB contents cap); the engine could check the index's magic and pack checksum.
- **94 at 03992d14e passed:** /packs/put now refuses, with a 400, an index whose magic, version or own SHA-1 is wrong, or whose pack checksum isn't the streamed pack's last 20 bytes. It's queued in land.ts.
- **165 landed at c5fbfd498.** Its nit is fixed by **lost-words (d07beb567), which passed**: the engine's lost-job words now live in one place, engine.ts `JOB_LOST`, and the cover retry checks them through `jobLost`.
- **94 landed on main** (index checked at put). With heal-by-kind in, a `has no stored index` line after the deploy means a real gap. Watch: sh-cfdeploy's count of r24 packs without an index should stay 0 between repacks.
- **eng-flight/3 landed on main at 94984cbbf.** It contains the tip I passed (0890e285f). Everything since that tip is merges of main and commits I'd already reviewed (flight-count, keepalive, the gaps between parts). For the deploy it needs the `expire-flights` lifecycle rule (selfhost-system.ts:577, flights/ after 1 day) and the egress routes under /internal/flights/. Joiner nit carried to /4.
- **fill-wide (eng-load, 491fbdf70) passed.** fetch_stored gets the index and the first range at once, and FILLS goes from 4 to 16, still under FILL_STREAMS 16. That cuts r24's cold view of 31 packs from 8 waves of 2 round trips each. Nit: on a 404 for the index, the first range (up to 16 MiB) is still waited for and thrown away.
- **eng-flight/4 (9d0a23c73) passed**, to land once the WIP commit is reworded.
  - Fetches with haves get their own lane (10% of memory; builds go from 50% to 40%). They never share a flight, so the lane only admits Alone builds.
  - `admit_job` lets a request pass queued covers and repacks.
  - The top-up takes `build_weight(n) − held` in builds once `2048 × n > held`. There's no cycle: nothing in builds waits on a fetch permit.
  - A request joining a flight that's already held skips `make_room_to`. begin's disk check covers the race if the flight ends first.
  - Nit to watch: a fetch waiting on its top-up holds its fetch permit idle for up to 120 s, so about 6 deep pulls at once could block ordinary pulls. If that shows in the logs, give the fetch permit back while the top-up waits.
- **eng-flight/4 was reworded at 7a3d0baf3.** Its tree is identical to the 9d0a23c73 I passed, and it's in land.ts.
- **eng-flight/6 (9624d189e) passed, to land before the image deploy.** A part that isn't the last now waits for a byte past its end (`<=`). That ends the empty last part (egress 411) when a pack ends exactly on a part's end. It also covers a pack of exactly PART0 bytes, which now goes inline.
- githost#28 (plat-md, 02:40): a rewrite swapped on program under steady pushes; program's packs went from 1,356 MiB to 291 MiB. **githost/githost has 1,926 packs** (1,254 at 23:48), so repack isn't keeping up. plat-md is opening an issue. Watch: any per-request work that's proportional to the number of listed packs (view building, fills, plan inputs) must stay inside the engine and not in a Worker's subrequests.
- **binding-upload (port-backup-auth, 28fc31227):** streaming, multipart and subrequests pass: a FixedLengthStream per write, 2 subrequests at most, equal 32 MiB parts, and an abort on failure. **Must check:** HEAD answers its size in `content-length` on a null-body Response, but the tests run the egress under Node, not workerd. If workerd drops or zeroes it, the `head === size` skip (backup-upload.ts:514/525) fails, packs are re-PUT over locked keys, and every run after the first fails. Suggested: an `x-object-size` header, or a workerd test. Lands only after a green full backup on the current path (platform-lead).
- **eng-flight/4 landed on main at fcbd6d222.** It contains the reworded 7a3d0baf3, and flight.rs is unchanged since.
- **binding-upload at 0c746470b passed.** HEAD answers `x-object-size`, and a missing value throws. A workerd and R2 test covers HEAD, GET, the 404 and a write in parts. (In Miniflare the null-body content-length did come through; production's outbound path is unproven, so the header stays.)
- **cover-merge (plat-md, 94d2a2149) passed.** It's the fix for githost/githost's 1,926 packs.
  - `held()` keeps only reclaim's packs. `planned()` merges within groups of packs that every bound cover treats alike, largest group first, and falls back to all packs.
  - `repacked` gives a cover built from all of a merge's inputs the output in their place, and drops a rest that held only some of them.
  - A base that spans the merge lists kept + output. The output then counts as in the base, so baseAlone fails closed for wants reaching into it (no duplicates). That answered platform-lead.
  - Engine side: a running cover fills its packs before it waits, and garbage has a 15 min grace.
  - It overlaps plat-pack's 146 (rewrite substitution). One mechanism; I recommended landing this one and folding 146 onto it.
- **95 (plat-mainfix, 00225656f) passed.** When a clone ref moves away from a ready rest, the rest is suspended rather than dropped, and the engine checks whether current clone tips still reach each old tip. At most 8 engine calls, declared cost 8; more than 8 move-aways drops at once. Caps → 422 → drop, which fails closed. Nit: the 8 calls run one after another, each opening the whole view; one call taking many oids would do.
- **eng-flight/6 landed on main at df4d3c9dd.** /3, /4 and /6 are now together on main for the folded image deploy.
- **cover-rewrite (plat-md, 7b2f90fa0) passed.** `replaced(inputs, outputs[])` now handles a reclaim rewrite's swap too: the pick becomes output, extras and kept. Anything a rewrite removes from what a rest holds implies a clone ref moved away, which is refsMoved and 95's case. Replaces 146.
- **95's reach timing (plat-mainfix, measured on a full githost clone):** about 0.11 s per tip against 2,150 clone tips, known or not, so 8 checks take about 1 s of walk. Unmeasured: the cost of opening the view over 1,926 listed packs on each call. If cover-reach takes more than a few seconds after the deploy, a multi-oid `reach` follows.
- **backup-report (port-backup-auth, dd6ee8739), BackupDomain part passed.** status, report and run(force) are 1 subrequest each, and the report is capped at 1 MiB and kept only for its run. Nit: a cron run and an admin start at the same moment can both pass the running check across startContainer's await. Only one Container starts, but watch runs twice; a synchronous starting flag would close it. Lands after the first full backup.
- **backup-report:** the starting flag passed (eb5133c01). Open: the error scrub (5cdd6f361) runs before the 2,000-character cut over up to 1 MiB, and SCRUBS[0] is quadratic on dotted input, past the Worker's CPU limit, which would lose the report. Fix sent: slice to 2× the cut before scrubbing.
- **backup-report at 8c67abf3d: full pass.** It slices to 4,000 characters, then scrubs, then cuts to 2,000 (a 1 MB dotted error now takes under 200 ms). Order: the first full backup, then binding-upload, then backup-report.
- **cover-flight (plat-pack, 3b41e4f60): two musts.**
  - Passes: concat counts actual parts (at most 40 + 7 ≤ 48); the part keys are bounded (n < 40); the egress takes PUT only, with `p` and the call's own repository; the parts are kept; the begin repo fix; the inline /0.
  - **Must 1:** `flown` admits the whole cover through `lane.admit` (the request path) with cap JOB_WAIT_CAP 30 min. At the front of the builds FIFO it holds every repository's clones, which go busy at 120 s. Fix: request semantics with WAIT_CAP, as the clone it replaces.
  - **Must 2:** a cover that fails before its flight is known (busy, lost, a fill failure) leaves followers waiting COVER_FOLLOW_WAIT 60 s × FOLLOW_OPENS 5, then failing. Before, waiters were woken and went to the engine. Fix: a `wait` follow that ends unknown asks RepoDomain again rather than reopening.
  - Note: sweep now treats cover and clone flights of a repository as one slot.
  - eng-flight agrees on Must 1: request semantics with WAIT_CAP, not admit_job, and no flight.rs change for either fix.
  - **2aaa12163:** Must 1 is fixed (WAIT_CAP). Engine half of Must 2: `note_unflown` (repo, hash) kept 10 min, so a `wait` follow hears `{failed}` at once. That holds until an engine restart, which empties it. Open: plat-git's RepoService fallback, which goes back to RepoDomain without lines on `failed`, unknown, or a FollowError before the first byte.
- **queue-group-login (port-backup-auth, bd2284f72) passed.** The group ref's ref-log row carries the enqueuer's login, which queueGroup already looked up; no call is added. Not engine work; platform-lead asked.
- **read-back (sh-sysdog, 5761a1d08) passed on streaming.** R2's ranged-get `size` is the whole object's (Workers API reference; `range` is separate). getParts writes PART_BYTES ranges at their offsets, retries each alone, and checks content-range and byte count. readBack removes scratch per repository, so disk is bounded by the largest repository. Lands after binding-upload and backup-report.
- **cover-follow (plat-git, 01320e29e) passed. cover-flight (2aaa12163) and cover-follow now have my pass.** Before the first byte, any failure is NotFollowed, and orElse replans once without lines (concat or builtPack), so there's no loop. The worst strand is one 60 s wait after an engine restart. /git/fetch declares 74 subrequests. Watch: when a cover job takes more than 60 s to reach its engine, early followers fall back to engine builds (extra work, not failures).
- **flight-first (plat-pack, 8d8e4b77b): must on disk.**
  - Passes: `objectsOf(packs)` as the weight before the fill (both counts include duplicates; max errs heavy). A failed fill inside `fly` is the flight's own failure, so followers replan.
  - **Must:** begin's disk check now runs before the fill and counts only the flight's file. A cold fill of about `fl.bytes`, then the flight's file of another `fl.bytes`, can run out of space mid-build. Fix: `make_room_to(room_for(bytes) + missing fill)` before begin, failing the job (unflown) if it doesn't fit.
  - Holding the permit through the fill is eng-flight's call; the fill's own memory is small.
- **progress (sh-sysdog, 15f213c67) passed.** Minute progress lines (unref'd, cleared in finally), and a JSON parse error now names the call, its length and content-length.
  - **flight-first, second must (eng-flight, confirmed):** the fill's index admit (main.rs:1202, builds) runs inside the cover's builds permit. That's a nested permit in one lane, so request FIFO deadlocks until WAIT_CAP. Fix: `begin_after(plan, prepare)`, which registers the flight, fills, then admits. The disk must still applies at register time.
- **Re-headed whole cover (plat-pack's design in cover-flight.md): direction agreed; engine notes.**
  - Index merge: a k-way merge of the sorted `.idx` files, with per-pack dropped bitsets, then one pack's offset tables at a time. Not a 2M-id hash set (about 100–150 MiB). The permit is by the largest pack's tables.
  - Range reads ahead in order under FILL_STREAMS: sequential at 0.25 s × 1,926 packs ≈ 8 min. The `.idx` fetch alone is about 30 s at 16 at once until cover-merge lands.
  - Each entry checked against its idx CRC32 before copying.
  - `reheaded` only when every visible pack has a stored `.idx`.
  - Clean must hold through the build: a building re-headed cover fails on a move-away under any prefix.
  - Removes flight-first's fill disk and permit problems, since nothing is filled.
- **flight-first:** platform-lead has eng-flight put `begin_after` on main as /7 (which I review). plat-pack counts the missing fill at register time, then rebases with the fill in `prepare`.
- **The bar's judge (llvm-project, 3.9 GiB on scratch-size-bar) is past a flight's capacity** (40 × 64 MiB ≈ 2.5 GiB), so it's refused before any byte. I suggested raising PARTS_MAX to about 90 (concat about 90 gets under the 100 cap, ≈ 5.6 GiB). It needs an owner beside the re-heading; sent to platform-lead.
- **egress-whole (port-backup-auth, 995e1f8fe) passed.** BackupEgress asks the origin for `accept-encoding: identity`, so the answer keeps its content-length and a truncated body fails loudly. It doesn't explain the 03:17 lost start. Check on the next run: the edge really sends content-length, not chunked.
- **Flight ceiling, corrected:** raising PARTS_MAX breaks /git/fetch's budget (3 + 15 + (3 + 5 + PARTS_MAX + 8)); past about 62 it's over 100. So I agree with plat-pack: keep 40 parts, make them larger, each an R2 multipart upload through the egress (pieces ≤ the body limit, each its own invocation), growing past the plan. No Worker count grows, and there's no practical ceiling. Cost: followers read a part only once it's completed.
- flight-first's disk must is in (fe20683b5); it rebases onto /7. parse-error (sh-sysdog, d33b30418) is the passed progress code, split out to land. undici on Node 24.24 fails a short body with `terminated` (sh-sysdog); the image's Node isn't checked.
- **cover-flight and cover-follow landed on main** (8f6323599 contains both passed tips, with WAIT_CAP and the 74-subrequest /git/fetch). plat-pack and platform-lead agree on multipart parts over raising PARTS_MAX; eng-flight decides and sizes parts for follower stalls.
- **/8 plan (eng-flight): agreed.** 40 parts with no clamp, each an R2 multipart upload of 64 MiB pieces past one piece, and an abort lifecycle rule. My points: piece ≤ 10,000; the ceiling moves to time (FOLLOW_CAP_MS and the 10 min grant, about 30 GB at 50 MB/s) and to disk (Alone), so say so; log actual/estimate past 2× (the last part is unbounded); pieces streamed with Content-Length; the Worker edits in the same /8.
- **/7 begin_after (eng-flight, 1ff5e190c) passed.** The map lock is dropped before prepare; a failed prepare takes busy's path; Alone paths prepare unregistered before admit. This unblocks flight-first's rebase.
- **plat-git's /8 notes:** follow.ts already streams parts. Its own change before /8: the cap bounds waiting (time since the last stored or progress event), not relaying; the prefetch opens in part n's last few MiB. Measure CPU on the 3.9 GiB judge. The Worker clamps go in /8.
- **Ceilings after /8 (platform-lead):** time is plat-git's, disk (Alone past the disk) is eng-load's, both designed in cover-flight.md after /8, re-heading and mark clearing.
- **follow-long (plat-git, 2bbce0dcf) passed.** FOLLOW_CAP_MS now bounds the waiting accumulated in `take()`, in steps of at most FOLLOW_SILENCE_MS, never the relay. The prefetch starts in the last 8 MiB of a part. What's left of the time ceiling: a build that keeps a follower waiting more than 10 min, and a reopen after the grant expires (plat-git's design next).
- **'A follow past ten minutes' (plat-git's design):** the shape is agreed (a re-minted grant at reopen, /git/fetch 79; a stall bound by progress). Must before build: `prepare` (the cold fill) and gate admission emit only `{}`, so a 2 min FOLLOW_STALL_MS would cut the cold first wave. The engine should emit fill and admission progress events. FlightHolds should keep its own bound, not the 60 min backstop.
- 'A follow past ten minutes' (cover-flight.md, 68915c0c) has my must in: engine `filling` and `admitted` progress events count against FOLLOW_STALL_MS, and FlightHolds keeps its own bound. It's built after /8, re-heading and mark clearing; I review the build.
- **/9 (eng-flight, after /8): an R2 flight with no file**, buffering K × 64 MiB pieces in memory (no disk), weighed in the permit. Agreed, with: retry a failing piece from its buffer before failing the flight, and log time blocked on upload. FlightHolds stays at a fixed 10 min; /10 adds filling and admitted progress events.
- **egress-whole landed on main at c2fad5e51** (identity header confirmed). The backup image is node:24-trixie-slim, and Node 24.24 fails a short body with `terminated`. Open: whether streamed object answers still come chunked (sh-sysdog checks on the first run).
- **/8 (eng-flight, 118d4216a) passed.** Parts have no size clamp; a part over 64 MiB is a multipart upload streamed from the file (create with metadata, equal pieces, complete, abort on failure); the egress bounds pieces at 10,000; the bucket-wide abort lifecycle is 1 day, in code. Worker counts are unchanged. Nit: a lost complete answer makes the retry fail (NoSuchUpload); HEAD the part before giving up.
- **/8 follow-up (13f3ddee3), the retried-completion fix:** passes. It adds one R2 HEAD, only on the failure path. A correction to the /8 entry: the 1-day multipart abort applies to `flights/` in the packs bucket only. Covers keep R2's default 7 days plus the owner abort. /7 landed at 09b2518a6; follow-long landed at be8a7e210.
- **Re-headed cover (plat-pack, rehead at 2248687fe), engine side: correct, with one must.** The no-cycle argument holds (a kept copy's base is in the same pack or an earlier one). OFS distances are taken from the new place. The CRC runs over the original bytes, before the trailer. Read-ahead is bounded at 128 MiB. Egress reads are one Worker invocation each. The idxs are mmapped. **Must:** `placed` (a HashMap of every shared id, about 40–60 B each) isn't in the permit, and it grows with overlap between packs. A re-pushed llvm-sized history gives about 7M ids, roughly 280–415 MB, against a 168 MB + 128 MiB permit. The proposed fix is to merge before `begin` and weigh the shared count, or to decline past a bound. Nit: a follower fetches every index before `begin`, and nothing checks disk for them.
- **Re-head delta (63c73aa17): passes, and the must is closed.** The merge runs before `begin`. The permit adds `placed_bytes(shared)` (hashbrown's buckets, rounded up). `with_capacity` is never grown. `bytes_bound` adds 9 B per object for disk. There are now tests for 64-bit offsets and a REF delta on a dropped base.
- **flight-first rebased on /7 (96334eb3a): passes.** The fill is `begin_after`'s prepare, so no permit is held through it. The cold weight comes from RepoDomain's `objectsOf(packs)`, which cover start always sends. Disk counts the flight plus the fill still missing. A failed fill is `{failed}` to any follower. On the merge with the re-head, its early return stays ahead of `make_room_to`.
- **/8 landed on main at 45417dc87.** After the deploy, watch the actual/estimate log lines on the first large clone, and the Worker's CPU per GiB relayed. Next from eng-flight: /10.
- **scan-deadline (plat-md, e6d2a35c7): passes.** The deadline is 30 min + 1 min per 128 MiB, at most 110, worked out the same way by repo and the DO. Notes: admission (JOB_WAIT_CAP, 30 min) comes out of the same deadline, leaving r23 about 3 min to spare. At about 15 GiB of packs the cap is reached and the refuse-then-restart loop comes back. The lasting fix is a deadline counted from the engine's last sign of life, not from bytes.
  - Correction: the engine's `scan done` lines are 8–122 s, so about 29 of the 30 min goes elsewhere, and the 15 GiB ceiling above is withdrawn. Suspects: admission (`admit_job` waits up to JOB_WAIT_CAP 30 min whenever memory is pressed or a request is queued), then a slow cold fill. sh-sysdog is reading the timeline.
  - Revised (plat-md): a scan takes no admit_job permit, so it isn't admission. The likely cause is the scan's report (one row per pack, over 300 KB) going over the Queues 128 KB message limit at engine-domain.ts:1863. endJob throws and retries until the DO's deadline, so repo never hears the answer. Proposed fix: reports over a limit go to R2 under the job id, and the queue message carries only the key. I gave plat-md five conditions for it.
- **report-r2 (plat-md, 160fd8c83): passes, with one must.** jobs-table.ts:71 still declares `subrequestsPerMessage: 1`, but a stored report costs 3 (get, POST, delete). Otherwise it holds: same bucket, tmp/ expires in 1 day, size in bytes, put before send, record deleted last, and the consumer reads only reportKey.
- **scan-engine (plat-d1, b1b614abf), leaked.rs and receive's token scan: the scan passes.** It's one memmem pass in the existing decode pass, with the lock only on a match and at most 32 tokens. **Must:** `Seen::found` calls `leaked::bringing` once per token. That's a full tree walk with an unweighed HashSet each time, so up to 32 walks on a large import. Fix: one walk with a set of targets, bounded. Nit: return early once `more` is set.
- **fill-fits (eng-load, 56785f320), step 1 of the disk ceiling.** Refuses at the first claim past disk − margin − held, and evicts nothing for a pack that can never fit. **Must:** make_room now runs only inside claim(), and fetch_and_index claims only when there's a content-length, so a fill with no length never evicts. Notes: a repository past the disk with an unclean pack can't be cloned (its counted cover is refused too) while the message promises a cover; and concurrent fills of two repositories still meet at ENOSPC, which needs a claim shared across the process (step 2).
  - plat-pack on note 1: `reheadWhy` declines only after a failed re-head, so a repository past the disk recovers once its marks are clean (97 clears `moved` marks), and its next cover is re-headed. Still stuck: one whose marks stay unclean, which is ceiling step 3 (the skeleton count). The refusal should name `reheadDeclined`'s reason when the cover would be counted; that wording is eng-load's.
- **/10 (eng-flight, f3365eb12), filling and admitted events.** Shapes, thread-local guard and a single admitted are right. **Must (if FOLLOW_STALL means no progress for X):** filling moves only per whole pack, so a single big pack (llvm, or any repacked repository) shows no progress for minutes. Report bytes as ranges arrive. I've asked plat-git which FOLLOW_STALL it's building.
- **Queue audit (plat-md):** five of repo's six other queues are bounded. session-moved's sendBatch wasn't: fixed by outbox-bytes (74ebe2fae), which **passes** (fits 200 KB a batch, at least one move, deletes through the last sent, cuts an oversized move's kept work). plat-git confirmed FOLLOW_STALL is 'no progress for about 150 s', so /10's must stands.
- **/10 delta (5ca1686d6): passes.** filling.bytes now rises per range write and per read (Told), with the thread-local carried by fresh scoped threads. **hooks-cap (plat-md, 091d17d6f): passes**, with one constant of 64 in lib.
- **fill-fits (af89a341c): passes.** An unknown length claims 0, so eviction runs before the first byte, and the refusal's wording follows reheadDeclined. The process-wide claim is the ceiling's next step.
- **cover-parted (plat-pack, d31a3e490): passes, urgent.** jobs-ops parseResult dropped `parted`, so a cover built as a flight went ready as one pack that doesn't exist, and clones failed with 'missing pack'. This broke every flight cover and re-head since cover-flight. Lesson for review: the cover tests called recordReport directly and skipped the parse. I'll ask for tests that go through the route.
- **/10 landed on main at 936d47521.** /9 (a fileless flight) is next from eng-flight.
- **/9 (eng-flight, b14d3240f), a fileless R2 flight with a 128 MiB spool.** No build/parts deadlock (parts in memory ≤ PIECE or growing), no empty part, retries keep their bytes. **Must:** `drop(permit)` at the build's end frees SPOOL weight while the spool still holds up to 128 MiB waiting on uploads, so N in-memory flights finishing together overshoot by N × 128 MiB; hold the permit until store_parts empties the spool. Point for plat-git: a growing last part has no total/trailer metadata, so past-ten R2-only readers can't find the end; either use an end object or never rely on R2 metadata. Nit: VecDeque doubling briefly holds 192 MiB.
- **/9 (52ce96196): passes.** A spool flight's permit is held until writer.join() (after the parts are stored), and the spool reserves exactly once. The end object is left to plat-git; I lean toward the past-ten reader not relying on R2 metadata.
- **engine-domain-test (eng-load, 2879ea875): passes.** The 'withRoots cut off' failure was the test run alone (tip2 empty), not production. The real failure in the file was coverResult dropping `reheaded`. It merges with cover-parted's `ms` in the same return. plat-git wants /9's end object (`flights/<repo>/<hash>/end`) as a follow-up.
- **follow-grant (plat-git, 9cf91039e), the follow half: passes.** FOLLOW_STALL_MS is 150 s of waiting with no event that isn't quiet, above WAIT_CAP and cfg.wait. The cap is 60 min of waiting, and the counts are unchanged. To measure on llvm: the longest gap between progress events in a build (counting ends, then gix prepares entries, then the first written byte).
- **scan-engine (7a739fa26): passes.** One walk for a set of targets, bounded by MAX_TRACE_TREES 100k, which also fixes terms' trace.
- **Live at 05:05: incremental fetches of githost/githost are refused** ('pack about 4767993024 bytes is larger than githost can serve in one fetch (2618294272)'). The deployed engine predates /8, and a fetch with haves estimates its flight from the repository's whole pack_bytes (4.77 GB, grown while the scans couldn't swap). Fix: deploy main. Follow-up for eng-flight: an incremental fetch weighed by the whole repository's bytes (part sizes, room_for).
- **/12 (eng-flight, 12d7736d4, on /9's branch): passes.** A fetch with haves plans at FETCH_BYTES (64 MiB): 8 MiB parts and 64 MiB of room. ENOSPC fails cleanly, and the 2× line counts the misses.
- **/11 (eng-flight, ec8cd319a), the end object: passes, engine side.** `flights/<repo>/<hash>/end` is put only when a growing part was the last, before done. Its failure is logged and isn't fatal, covers skip it, and delete or expiry removes it.
- **follow-end (plat-git, 77a7b731b): passes.** R2 mode reads <prefix>/end once at the first missing part, counted in gets, validated, then checked by whole().
- **05:13: after the deploy, fetches of githost/githost work again** (sh-sysdog; /8's engine is serving). Next readings: r23's scan swap, 97's moved-reach lines, the cover-parted clone.
- **scan-writes (plat-d1, 8ebccfa24), the engine side: passes.** look_made scans every made pack (for tokens) in scratch, removed by a guard. Cost note: the made pack is now indexed twice (scratch, then the store's own), which matters only for merges that carry a head's objects. Index once and move.
- **/9 and /12 landed on main at a80f8ef51.** After their deploy, watch the 'built in memory … waited X on its parts' uploads' lines and the 2× line on fetches. /11 waits on rev-auth's egress pass, then follow-end.
- **Discarded covers on r23 (plat-fetch's probe: 59–105 s to first byte).** Every refusal is 'packs since don't stream from its heads', even N=1. My lead for plat-pack: planStream's haves are only the cover's exact heads, but a push's cut.bottom is an older tip inside the cover, so a thin push fails. Fix direction: count covered tips (exactly, for counted covers), and test index-pack --strict on cover plus since.
- **97 follow-up (plat-mainfix):** 42 of 45 r23 tips really are unreachable (land.ts queue and lock refs, rebased proposals). The recommendation, rev-auth's call: move marks stop blocking an unrestricted clone (the objects are already readable by id), unknown and hidden marks still block, and expiry marks unknown. Engine view: support it, since the reach walk grows with history; take the check out rather than fold it; keep since-packs' isStray consistent.
- **since-stream (plat-pack, 1083de521): passes.** selectHeldTips counts a since-pack bottom as held when a ref was at it by the cover's ask with no replaced update since and stood at a cover head then. One DO SQL statement on ref_log_new, no engine call, planStream's bounds unchanged. r23 also needs 98 (move marks not blocking).

## repack-turn (plat-md, f04bef54a): passes (rev-eng, 2026-12-17)

What it does: a reclaim step yields while a repack is marked and the last job that ended wasn't a repack. Repack's swap, or a repack that finds nothing to merge, sends reclaim again.

Why it can't stall:
- Every end path re-sends reclaim, and every end of a non-repack job re-marks repack.
- So the two alternate while both have work.

Should: `selectLastEndedKind` sorts `pack_jobs` by `started_at`. That column has no index, and the table is never pruned, so every reclaim step reads every job the repository has ever run. It grows with history, though not with subrequests. Two older queries already do the same.

Note:
- A repack mark left with no queued message, after a transaction that threw and ran out of retries, now stalls reclaim as well as repack.
- I haven't checked whether QueueSql ever gives up on a message.

Checked, on plat-md's question: the engine stores no pack for a 0-object push. It stores only when `duplicates < num_objects` (main.rs:2971), so git-receive.ts:1238 lists nothing for a ref-only push.

## repack-turn final (plat-md, e7de94e1b): passes (rev-eng, 2026-12-17)

Both points from the first pass are taken:
- Reclaim yields only while a packs/repack message is queued (`QueueSql.pending`), so a mark whose message is gone holds nothing up.
- Packs migration 18 indexes `pack_jobs(started_at)`, and the three newest-job lookups now read from the newest row down.

## follow-route (plat-git): passes (rev-eng, 2026-12-17)

- `/flight/follow` is now in DOMAIN_ROUTES and READER_ROUTES at FORWARD: one forwarded Container call, with only part numbers crossing it. That closes the subrequest gate's "in no route table" failure.
- The new timing line costs nothing against the limits. The flight's head carries the engine's own line (main.rs `fly`, which eng-flight passed). follow.ts adds "first pack byte X s after" from a clock difference, with no read and no subrequest.

## receive-refs (plat-git, 609a30d7b): passes (rev-eng, 2026-12-17)

What it does: the engine's receive done line now names the push's refs (at most 8, then "+N more") and says whether a pack was stored. That's bounded memory, with no I/O and no subrequest.

- Nit: the new test sits between another test's doc comment and its `#[test]`.
- Note: private repositories' ref names now go into the Container logs.

## cover-renew (plat-pack, 6b0a00422): passes (rev-eng, 2026-12-17)

What it does: a clone served from a cover whose packs since reach half a stream (4 packs, or half of MAX_STREAM_BYTES) asks for the next cover. The clone still streams the old one. The ask is a sync transaction and the build is queued, so no subrequest is added to the fetch, and askIn dedups builds.

Notes, both about cost rather than limits:
- On a busy repository rests are built back to back, bounded by build time. Measure cover jobs per hour on githost/githost after the deploy.
- A failed counted rest is asked again by the next served clone, with no hold after a failure. Only re-heads have one. I suggested a hold.

## cover-renew final (plat-pack, 033181c90): passes (rev-eng, 2026-12-17)

- The failure hold is in: there's no background ask while the latest rest is `failed`, the way reheadWhy does it.
- The engine's receive done line now says each stored pack's cut, or its duplicates. Use it to count r23's pushes that can't stream beside a cover.
- r23 (plat-md, 06:47Z): 506 packs, down from 3,468, after report-r2, repack-turn and cover-merge. Bytes are up for now while COLLECT_GRACE runs.

## /14 (eng-flight, 887d25d5d): passes (rev-eng, 2026-12-17)

What it does: drops the cover flight's `size > PART` check (engine-domain.ts:441). With the cap, every cover over about 1 GiB was refused before it started (r112, llvm).

Why it's safe:
- Parts over PIECE go up as multipart through the egress (since /8).
- concat makes one streamed get per part, and follow streams any size.
- The Container writes cover builds to a file, not the Spool.
- part_len caps a flight at 40 parts, so a size that's too small can't explode the part count.

## r112's build admitted alone at 8089 MiB (eng-flight's analysis): a finding (rev-eng, 2026-12-17)

The two memory models disagree:
- engine-size.ts picks the class from push memory, 100 MiB + 200 B per object at about 55% of memory.
- The gate weighs a build at 100 MiB + 2 KiB per object.

So at llvm's roughly 4M objects, no class the sizer picks holds one admitted build. Even standard-3 doesn't, at 2 KiB.

Recommended:
- /15: refuse past the limit less baseline, never OOM.
- engine-size: pick a class that also holds one full build.
- Check whether llvm's cover could be re-headed, which counts no objects.

Waiting on sh-cfdeploy's r112 logs: OOM or restart, peak, re-head or count.

I've dropped the 22:40 belief from my status. It's stale, and was superseded by the later admission work.

## Correction: r112's 8089 MiB build was a repack (plat-fetch, sh-cfdeploy) (rev-eng, 2026-12-17)

What happened: a compaction repack over 12 packs into 4.09M objects ran 06:50–06:59, 554 s, with the count taking 462 s. It was admitted alone and held the whole build budget. Clones waited WAIT_CAP and got "busy".

Findings, sent to eng-flight:
1. admit_job keeps a job behind queued requests, but once a job is admitted alone it blocks everything after it, and nothing can preempt it. Fix (a): cap a job's admitted weight at the budget less one clone, and lean on the anon PRESSURE check. Fix (b): a jobs lane.
2. BUILD_PER_OBJECT's 2 KiB came from RSS, which counts mmapped pack pages. Peak anon was 893 MiB over 4.09M objects, about 200 B per object, the same as the push model. If a clone's peak anon confirms it, the class-sizing mismatch I raised earlier is a bad estimate, not an undersized class. Re-measure on llvm's re-run.

## index-once (plat-d1, 6e0ecc391): passes (rev-eng, 2026-12-17)

What it does: `look_made` moves its clean, scanned pack and idx into the repository's cache once the upload succeeds, instead of `store` indexing the pack a second time. That closes my cost note on scan-writes.

Checked:
- The files are identical to `index_into`'s (the same `write_to_directory`).
- The moves are same-filesystem renames under `cfg.data`.
- Nit: a stray `.pack` is left if the idx rename fails.

## /15 (eng-flight, 466ddaea2): one must (rev-eng, 2026-12-17)

What it does: a request goes in beside held jobs by memory, and builds are re-weighed at 400 MiB + 256 B per object.

Must: `beside_jobs` checks `anon.max(s.jobs) + w`, which leaves out the requests already held. Early in a repack (anon below the jobs' estimate), requests up to the whole budget go in beside a large job estimate, which is about 5.1–5.3 GiB at peaks on standard-2. Fix: `anon.max(s.held) + w`.

The rest passes. With lower weights, the PRESSURE check (anon) is now the main protection; watch the `released … peak` lines. A clone doing its own delta search hasn't been measured at 256 B.

## /15 fixed (eng-flight, 0c682b2bd): passes (rev-eng, 2026-12-17)

`beside_jobs` now checks `anon.max(s.held) + w`, with a test of a second request refused on memory. After the deploy, read the `beside` and `released … peak` lines.

## clone-cap (plat-pack, aa6a25a3d): passes (rev-eng, 2026-12-17)

What it does: a cold clone streams up to 48 stored packs (MAX_CONCAT_GETS), not 8.

The route bound:
- The Repo makes one service-binding concat (engine-client.ts:679).
- `/packs/concat` caps both keys and gets at 48, its declared subrequests. That's one ranged get per plain pack (no head) and one per part, run one after another.
- The constants now live in the contract, so the plan and the route can't drift.

## merged-cut (plat-pack, d9042bbea): passes on my side; plat-md owns it (rev-eng, 2026-12-17)

What it does: a repack output keeps its cut when the only kept packs with duplicates are settled and older than every merged pack. The duplicate-placement reasoning checks out. It rests on replaceLive putting a settled pair's count on the newer pack, which plat-md is to confirm.

## forget-r2 (plat-git, 6c402693c, landing unreviewed): read after; right (rev-eng, 2026-12-17)

What it does: `forget` no longer drops R2 flights, which a clone may still follow after a repack. `sweep` drops them once LINGER has passed: leaders and followers both set `idle`, so a flight no one followed doesn't leak. A lingering flight's key names the old packs, so nothing planned later joins it.

## bench-anon (eng-load, 7ac729a9e): passes (rev-eng, 2026-12-17)

What it does: the ignored bench now samples RssAnon every 5 ms, which gives the anon figures /15's weights rest on.

merged-cut: plat-md confirmed replaceLive charges a settled pair's overlap to the newer pack (reclaim.rs:322 `held_older`), and is landing it behind clone-cap. The older hole they found, #83, a pack unhidden in place leaving a newer pack's count at 0 until the next scan, is plat-md's.

## forgotten-listed (plat-pack, 9b2888f0c): two musts (rev-eng, 2026-12-17)

What it does: `ranged::open` now leaves out a tombstoned key it can't open (the r105 push fix). Receive accounts for that: `duplicates ≥ 1`, and the `used` remap. But every caller now gets the quiet drop:
- forks.rs:121 slices `store.packs[r.from.len()..]` by position, so a source key left out shifts the fork's own packs.
- The repack's `kept` (main.rs:4257) drops a kept pack, so the merge output may duplicate its rewrite's output while the Repo lists the output with duplicates 0 and possibly a cut.

Suggested: keep `open` strict, and add an explicit leave-out variant for receive (and by_range, which already filters tombstones).

forgotten-listed at fc2b3138e: passes. `open` is strict again (forks, repack, by_range), and `open_listed` is used only by receive.

## feed-refs (feeds, f0868e518): passes (rev-eng, 2026-12-17)

What it does: only branch and tag pushes go to the feed. Old rows are deleted with the same predicate, a bounded DO SQLite DELETE.

## walk-backoff (plat-git, 1175aa895): one should (rev-eng, 2026-12-17)

What it does: a failed commit walk isn't retried until HEAD moves.

The should: on r112, HEAD moves every minute, and the 422 is deterministic (llvm's log can't page inside LOG_TIME). So each push still triggers a 2 GiB whole-pack fill. Fix: a time backoff (exponential, about 6 h cap) alongside the tip rule, or treat the cap's 422 as settled.

Root cause: `log` reads fill the whole pack (`lazyFor`). That's eng-flight's to weigh.

## Design: cover + a fetch with haves (plat-fetch's idea, plat-pack's call): rev-eng's read (2026-12-17)

1. **Header and count:** one pack and one header, so the total is needed before the first pack byte. The order is progress while the tail counts (about 2 s), then the header with cover + tail, then the cover, then the tail, then a new trailer. REF_DELTA from tail to cover is fine within one pack.
2. **haves = cover tips isn't exact:**
   - A re-headed cover holds objects no tip reaches.
   - A deleted tip's objects may already be reclaimed, so the engine can't walk that have.
   - Either way the tail can duplicate cover objects. Fix: the tail excludes by the cover's idx membership, as the repack does with kept packs.
3. **Limits:** gets are cover parts plus the tail (one forwarded stream, or parts within MAX_CONCAT_GETS); bytes stay ≤ MAX_STREAM_BYTES.
4. Whether unreachable objects may go to a reader on a deleted ref is 98's rule; rev-auth confirms.

walk-backoff at 1835452ced: passes. The backoff is in time (1 h, 6 h, 24 h), and pushes and queries don't hurry it. eng-flight will make `log` read by range later.

## cover-tail engine route (plat-pack, 1e23ca597): passes, with one should (rev-eng, 2026-12-17)

What passes:
- Exclusion by every served cover idx, through `skip`; proven by strict index-pack on base + rest + tail.
- The cover idx are mmapped, through ranged::index.
- The output is capped at 32 MiB (413 past it), in the fetches' lane.

Should: `View::of` fills every listed pack whole, so a cold engine or reader waits on the whole repository (about 2 GiB and 40 s on llvm) before the tail. Fix: a ranged open (Store), or a narrower `packs`. Measure the tail's `fill` on the first cold reader.

## /16 (eng-flight, 7e7bd08c0, read whole): Odb and prefetch pass; one should on new_objects (rev-eng, 2026-12-17)

Pass:
- The `Odb` trait.
- `Store::get` takes its slot with fetch_add before the check (race-free).
- `prefetch`: capped at KEPT/2 per call, 32 gets at once from the Container, best-effort.
- Note: prefetch gets count against `most`. Watch the "filled instead" fallbacks.

Should: `new_objects` holds every commit-parent pair's additions at once, and drops the per-commit early exit. A merge's second-parent set never goes out, and nothing weighs it. Batch commits (about 256), or top up by set size.

- **cover-wait** (plat-git, tests): passes. Real git refuses band-2 lines before the v0 NAK and takes them after it, and githost's follow lines always come after the negotiation (git-service.ts:223, :337).
- **follow-end at 6f25b3d63**, rebased on /11: passes again. The end object is one counted read.
- **forgotten-listed** landed as 84082601f; it waits for the engine deploy.

## /17 (eng-flight, 7a02ee594): passes, with two shoulds (rev-eng, 2026-12-17)

What it does: a fetch with haves on a cold cache is read by range and prebuilt under a fetches permit (capped at FETCH_BYTES and FETCH_GETS), falling back to the fill before any byte is written.

Shoulds:
1. `sorted_offsets` is built per request (`Pack::offsets` OnceLock): about 32 MB on llvm per cold fetch, not weighed. Cache it process-wide by key.
2. Every by-range answer spawns its own background fill. Make it one per repository (a set of fills in flight).

/17's 5902a8722 takes both shoulds: offsets are kept process-wide (256 MiB LRU, keyed by pack checksum), and there's one background fill per repository. Nits: a Drop guard for the FILLING entry, and scale OFFSETS_KEPT with memory on readers.

## cover + tail (plat-pack, 7107aa375): one must, one should (rev-eng, 2026-12-17)

Must: `readCapped` (git Worker) and `readAll` (EngineService) collect the tail's chunks and then copy them into one buffer: 2 × 32 MiB per clone, in isolates that serve concurrent requests under 128 MB. Two big tails at once can reset the isolate. Fix: hash and splice over the chunks (one copy), and MAX_TAIL_BYTES 8 MiB.

Should: the ranged tail's Store has no gets cap; add `.most_gets(FETCH_GETS)`.

Pass:
- /git/fetch subrequests: 4 + COVER_UNFOLLOWED + FOLLOW_SUBREQUESTS.
- The splice checks (header, trailer, count overflow), with no gets.
- covered() only for rests with an idx; the fallback goes under the negotiation already sent.
- rev-auth passed the authority side.

## /18 (eng-flight, 2506d2658): passes (rev-eng, 2026-12-17)

`log` by range under the same caps (422 through timeout_json), with the Store capped at MOST_GETS 2,000. Both /17 nits are in.

Correction to the cover + tail must, from Cloudflare's docs (workers/platform/limits, Memory):
- The 128 MB is per isolate and shared across concurrent requests, as I said.
- But past it, the runtime lets in-flight requests complete and starts a new isolate. It's not a reset of all requests.
So the fix (one copy, smaller cap) stands, but the failure is milder. A single copy at 32 MiB is acceptable as a should; platform-lead decides.

cover + tail 1beea049a: passes.
- One copy: chunks are never joined, and DigestStream runs over spanOf views.
- MAX_TAIL_BYTES is 8 MiB.
- The tail's Store is capped at most_gets(1000).
It's landing. After the deploy, measure the tail's cold gets on githost/githost.

## POST /objects recount (rev-eng, 2026-12-17; rev-auth's note)

The declared 5 is 2 short; the worst case is 7:
- can 1, directory login ≤1, reserve 1, engine make ≤2 tries;
- plus the leaked-token refusal: owner logins 1 + CredentialLeakedQueue.sendBatch 1.
Sent to plat-mainfix: `subrequests: 7`, with the summary naming the refusal's 2.

Later: with 102's lend calls it's 11. grantFor makes no call (mintPacksGrant signs locally). plat-mainfix set 11 in 102, and rev-auth agreed.

## cover-kept (plat-pack, 3d8bd988b): passes (rev-eng, 2026-12-17)

The change:
- `keptCounts(cover) = cover.reheaded`;
- when kept tips are taken out for good, `ReclaimOps.noteExpired` calls `CoverOps.dropAll`.

Why it passes:
- dropAll (cover-ops.ts:1330) drops ready and building base/rest covers, and wakes the building jobs. A build begun before the removal can't come back ready after it.
- It's local SQL in the removal's transaction, so it makes no subrequest.
- A re-headed cover still answers every move, because it's the stored packs as they were.
- The tail excludes by idx membership, so a kept cover never makes the tail wrong.
- A clone already following a cover's flight finishes on its R2 parts. New clones get no cover.

Open question: a cloner can enumerate a force-pushed-away commit held in a kept cover (`git cat-file --batch-all-objects`, `fsck --unreachable`).

rev-auth ruled it allowed:
- 98 already streams move-marked packs whole, so it's the same enumeration;
- every such reader could clone the commit until the push;
- removal for good is the line that takes it back, and dropAll holds it.

platform-lead agreed and lifted the hold. cover-kept lands after cover-tail. Changing what a force push takes back would be a product change to 98, not this branch's.

rev-auth suggests a `remote:` line on forced updates and deletions: replaced commits stay readable; rotate, then remove for good. It goes to receive's owner.

## agents-md (plat-git, e195b8ac6, githost#101): passes (rev-eng, 2026-12-17)

Requested though outside the engine; checked for limits and logic.
- The guide still makes 3 subrequests: can() 1 + blobs ≤ 2. The top read names 5 paths in one call, and imports are capped at 4 across both files.
- programOf's cases match the test and runners.md.

Two nits to plat-git:
- AGENTS.md importing `@CLAUDE.md` leaves that line literal.
- `@./AGENTS.md` isn't normalized: withdrawn. plat-git showed that `importLines` already strips `./`, and a test pins it.

plat-git folds nit 1 into the next change.

## 103 (plat-mainfix, 601ca235b): passes, one should (rev-eng, 2026-12-17)

The change: ref writes mark hidden packs only when they may reach into one.
- A receive is visibleOnly when every pack in the engine's `used` is closed (unmarked or a move's, or merged into one).
- A write whose new tips are all visible roots marks nothing.
- commitFiles on a visible parent, and a merge of two visible roots, are visibleOnly.

`used` (main.rs:2839) is sound for this:
- it records the first listed pack that holds each reference the push names and each tip;
- that's exactly the push's edges into stored objects;
- a 0-object push uses every listed pack, which is conservative;
- a missing `used` falls back to every listed pack.

The transitive case (closed A, then made B, then hidden H) is covered:
- the push that wrote A marked H;
- the scan clears a mark only with `marksClear`, and only when no visible root reaches the pack.

Repacks union their inputs' marks. Rewrite outputs get UNKNOWN_TIP, and the rewritten pick is refused as stale, so the race is a plain push's.

Nit: `closed` could filter `!p.hidden`.

Should: `selectRootsAmong` reads every ref per write.
- It is `IN (SELECT ... FROM refs ...)`, and refs has no index on oid or peeled.
- 103 now runs it on every write that isn't visibleOnly, and on every commitFiles and merge.
- Fix: index refs(oid) and refs(peeled), and use per-oid EXISTS.
- It's a scale cost, not a limit.

The fix at 57daf24d9 passes:
- refs v23 adds `refs_oid` and a partial `refs_peeled`;
- visibleAmong runs three EXISTS probes per id, which EXPLAIN shows as SEARCH;
- `closed` filters `!p.hidden`.

Left for later: readableFor's reads with named ids (readable-ops :43) still scan through `selectRootsAmong`. That predates 103.

## 104 (plat-mainfix, fb79b180f): passes (rev-eng, 2026-12-17)

The change:
- `selectRootsAmong` asks each root query per id, as `EXISTS (SELECT 1 FROM (q) r WHERE r.oid = j.value)`;
- every root column is indexed: refs v24 for kept_tips oid and peeled, pulls v21 for base_oid;
- visibleAmong is back on visibleQueries.

Why it passes:
- The EXPLAIN test (SEARCH only, after json_each) guards against a later root query SQLite can't fold into its probe.
- The worst case is wants of every ref, which costs log R times the old scan. That's still one statement, with no subrequest.

rev-auth passed 104 on authority: EXISTS keeps the same rows as IN.

## 105 (plat-mainfix, 96978330f): passes (rev-eng, 2026-12-17)

The change: in a fork, a lender's packs the writer can't read are passed as `lent`. An id only they hold counts as present when the fork's reach set holds it.

`Here::has` checks, in order:
- the fence: every pack but the unreadable and lent ones;
- then the wider view (every pack but the unreadable ones) together with the reach set.

holdsUnreadable packs are in neither view, so a removal's objects stay fenced. With no reach set, the lent packs are fenced whole, as in 102.

The reach set is read through readable.rs: fetched to disk once under the fill lock, then mmapped and binary-searched. That's about 80 MB on a llvm-sized fork, in the Container.

The Worker side reads reach with one SQL query and no subrequest.

Authority (whether every root's reach may be named) is rev-auth's.

## Live on f568e383a: cover + tail on r23 (rev-eng, 2026-12-17)

From sh-cfdeploy's lines and plat-pack, 10:00:25: a clone after a push streamed base + rest + tail.
- The tail was 320 objects, 1.5 MB, in 0.97 s, from the cache. That's well under 8 MiB.
- Breakdown: walk 487 ms over 34 commits, count 112 ms, write 2 ms.
- A cold read by range is still unmeasured.

At 10:02:49, covers were dropped with "a rewrite in doubt of what it kept". I checked: `unsplit` (reclaim-ops :797) fires only when the Repo asked for `kept` and the answer has none.
- A current engine always answers `kept` (null or a pack) when given `kept` and `visible` (reclaim.rs :497).
- A stale record without `visible` is re-run (reclaim.rs `finished`).
- So only an old engine causes it: the changeover. It shouldn't recur.

**Correction (plat-md, with a failing test): that was wrong.**
- Every report is read back from the record, as `Record.kept: Option<Option<Extra>>` with `serde(default)`.
- So a `"kept": null` written for `Some(None)` reads back as `None`.
- So a rewrite that kept nothing apart reports no `kept`, and the Repo calls it unsplit: `markUnknown("all")` plus `dropAll`, on most of r23's rewrites. It likely also causes the 10:07 "hidden pack is marked".
- I checked how a fresh run answers, not the read-back. plat-md's fix: a deserializer that keeps a present null as `Some(None)`.

The fix (38f089d73, in main 795e77a5d) passes:
- the `present` deserializer, plus a round-trip test of both cases;
- records written before it read back correctly, since the null was on disk;
- there are no other serde `Option<Option>` fields in the engine.

## A tailed clone hung 900 s with no byte (plat-fetch's clone B, 10:00:25): rev-eng's read

The tail was ready at 10:00:27 from the cache. The clone got headers and then nothing. platform-lead turned the tail off.

Checked on main and ruled out:
- length: `plan.bytes + (n − 32)` equals what `concatenated` writes;
- count: header = objects + tail.objects, and the tail excludes by the covers' idx;
- close: `pull` ends with the trailer and closes, and `spanOf` gives no empty view;
- the cover dropped at 10:00:58: garbage waits COLLECT_GRACE_MS (15 min), and it can't explain 31 s with no first byte anyway.

Where it stalls: the pack line is written only after `await engine.service.concat(…, tail)` returns (git-service.ts:360). With a tail, that call sends `framed(req, chunked(tail))`: two IdentityTransformStreams and a pipeTo, from unawaited IIFEs. `concatTailRoute` reads the whole body before it answers. If the body never ends, the call never answers.

No test covers framed + binding + readFramed + readAll together. concat-workerd tests `tailOf` and `concatenated` directly.

Proposed to plat-pack:
- a repro through a real binding;
- a fixed-length body (Blob, or FixedLengthStream with awaited writes);
- a deadline on the concat call;
- a log line when concat ends.

platform-lead adopted all four. The tail returns once the repro fails before the fix and passes after it, rev-eng passes the fix, and plat-fetch's post-push clone completes live.

## 106 (plat-mainfix, 94da1cede): passes (rev-eng, 2026-12-17)

The change: a queue group's answer carries `from: [onto, head]`, except for a fork, which is the same test that turns on `carry`. `queueWriteRefs` sets visibleOnly when `roots(from)` holds inside `built`'s transaction.

Why it passes:
- merge, squash and rebase all build from those two roots alone;
- a chained group's `onto` is a gh-readonly-queue ref, which is a root;
- the cost is one indexed probe per group.

agents-md-2 (plat-git, 6112529a9) passes: whichever file imports the other has it read in place.

## egress-digest (port-backup-auth, 2617a8383): passes (rev-eng, 2026-12-17)

The change: BackupEgress holds each JSON page api digested, and states `x-egress-digest` over the bytes as they reached it.

Why it passes:
- pages are capped at the export's PAGE_BYTES of 4 MiB, plus at most one row under 2 MB;
- one copy, in gh-engine's isolate;
- objects still stream untouched;
- no subrequest is added.

Nit: drop the copied content-length and content-encoding before `new Response(bytes)`.

## hidden-merge (plat-md, d6a28d1c8): passes (rev-eng, 2026-12-17)

The problem: r23 listed ~513 hidden packs out of ~520, and nothing merged them.

The change: repack merges unmarked hidden packs among themselves, at most 64 per job, oldest first, and only when no visible merge is due.

Why it passes:
- the output is hidden, with no cut, and its marks are unioned at swap time;
- `selectMergeJudged` keeps a merged output from becoming readable by id for what the scan judged unreachable;
- held packs are frozen;
- the grant lists every pack, so the dedup leaves objects only in listed packs.

To watch live: hidden counts on r23 should fall. If visible merges starve them, alternate.

## tail-fixed (plat-pack, 7a07ae541; the fix 6f76ab6a2): passes, one must (rev-eng, 2026-12-17)

The repro, through a real binding from inside a streaming answer, times out on main and passes with the fix. The culprit was `chunked`'s fed IdentityTransformStream: `framed()` over a Blob's stream ends.

The fix:
- the tail goes as one Blob, of known length;
- a 30 s deadline on the headers only, its timer cleared in `finally`;
- a failed concat falls back to the engine build before any pack line;
- concat logs its end, failure or cancellation.

Must: the declared subrequests of POST /git/fetch. tail + failed concat + build + follow is one more than declared, so the 4 should become 5 unless a re-plan can't be followed by a tail.

Note: the Blob copies, so the tail is held twice (≤ 16 MiB) while the concat call is pending. That's acceptable.

The live check is plat-fetch's post-push clone.

plat-pack fixed the must (`5 + COVER_UNFOLLOWED + FOLLOW_SUBREQUESTS`) and kept the 2× copy. It's landing.

tail-once (d8708c356) passes: `tail.splice(0)` leaves the Blob as the only holder while the call waits. A FixedLengthStream over `blob.stream()` hung in workerd, so the plain Blob stays.

Both landed: tail-fixed at ba5ceba07 and tail-once at 7a3de9161.

## rebase-renames (plat-git, b5b758d44, program#401): must (rev-eng, 2026-12-17)

The change:
- `renames_matter` turns off rename detection for a rebase step unless one side deleted a path the other changed;
- mergeability's rebase gets a 15 s deadline.

Must: gix-merge 0.24 detects directory renames by default (`DirectoryRenames::Conflict`, tree/mod.rs:490), and `with_rewrites(None)` turns that off too. Two cases are missed:
- main renames `D/` to `E/` while the commit adds `D/new`;
- the commit renames `D/` while main adds `D/x`.

Proposed fix:
- (a) for each path the commit adds or modifies, true if an ancestor directory is in base but not in ours;
- (b) for each path the commit deletes, true if ours's tree at its directory differs from base's.

Both need tests. The deadline and Slow pass as they are.

1503eafeb passes.
- Both rules now check every ancestor directory, which matches gix's "removed ancestors" rule.
- A `sound()` harness asserts renames-off equals renames-on wherever the check says false, and that the two directory cases really differ.
- Design's branch checks in 0.9 s.

## busy-per-server (plat-git, 4b831ee60): passes (rev-eng, 2026-12-17)

The serving count moves from a process static into the server's `Fills`. `/busy` answers the same, since the process has one server, and parallel tests stop sharing a counter.

## prefix-cold (plat-git, 37ad80f39): one must (rev-eng, 2026-12-17)

The change: `prefix` reads by range on a cold engine, taking each pack's first 64 index candidates, so cold and filled pick the same candidates.

Must: `kind` swallows header-read errors (`.ok().flatten()`), so a failed get or the `most_gets` cap drops a candidate. Two commits sharing a prefix can then answer as one, and Repo serves the wrong commit instead of "ambiguous".

Fix: propagate the error, so the read falls back to fill. Same on the filled path's `find_header().ok()`.

892819e46 passes.
- Errors propagate on both paths.
- `read` checks `store.failure()` before `out?`, so any failed get fills instead.
- busy-per-server landed at b0c4bcaad.

## Tail fix live (sh-cfdeploy via plat-pack, 11:34)

mq-proof PR #4 (r116) had the shape that hung three times. This time:
- the clone streamed cover + tail;
- the tail was 2 objects, 484 B, read cold by range in 1 get, 327 ms;
- the concat ended after 5168 bytes and 34 objects, in 290 ms;
- checkout finished in 1 s.

That's the first live cold tail, and it shows production's binding ends the Blob body. Still open: r23's post-push clone, and a cold tail with many commits behind.

## small-repack (plat-pack, 60f86f025; the gate commit dfc939505) (rev-eng, 2026-12-17)

The cover commit passes. A ready re-headed cover is served from its own flight parts, not from `cover.packs`. A merge drops nothing and leaves out only what another live pack holds, so keeping the cover through a merge is safe. A rewrite still drops it.

The gate commit: I agree with eng-flight's must.
- A small merge admitted as a request at JOB_WAIT_CAP, weighing at least 400 MiB, blocks the FIFO request line behind a big job.
- Fix: fall back to a job after WAIT_CAP.
- Leave the smaller weight until a merge's peak is measured.

a02ab92be does that, and passes from eng-flight and from me. Waiting on rev-auth's word on the hidden check.

## home-feed-one (plat-git, 2f19e3611): reads and tenant part passes (rev-eng, 2026-12-17)

A merged events page may now ask up to EVENTS_PAGE_DEEP = 400, and tails stay at 100.
- Subrequests are unchanged at 4 per page.
- MAX_SCAN 2,000 rows per source is unchanged.
- The merge holds a few hundred KB.

## agent-page-one (plat-git, 62e84a206): auth part passes (rev-eng, 2026-12-17)

The change: GET /page at the agent's Account replaces five calls, accepting `principal` only. Each part's own check runs inside its op, and only a 403 or 404 becomes null. Subrequests are 10, fixed and parallel.

## upload-pool (port-backup-auth, dd0a7ff4a): passes (rev-eng, 2026-12-17)

UPLOAD_WIDTH goes to 16. Every body is streamed from disk with a length, and BackupEgress streams PUT bodies to R2, so neither memory grows with the width.

## short-sha (plat-git, 58e654021): passes (rev-eng, 2026-12-17)

The change: a new engine action, `prefix`, runs `lookup_prefix` over every index, keeps commits only and filters them through the Judge. Each read makes one batched call, and the bound goes from 9 to 11.

Should: PREFIX takes `all()`, so a cold engine fills every pack. Indexes plus ranged header reads would do, as /17 and /18 did.

Nits:
- cap the candidates before `find_header`, since prefixes can be ground;
- accept uppercase abbreviations.

At 10:07, a clone found no cover ready: a hidden pack was marked. On queue group refs, read on main:
- a group's deletion and a landing don't mark after 103;
- a group's creation does (queueWriteRefs passes no visibleOnly).

The group is made from `onto` and `head` alone, as a pull's merge is. So it can be visibleOnly when both are roots, checked inside `built`'s transaction. Sent to plat-mainfix and plat-pack as a follow-up.

## commit-cold (plat-git, af0fdcf58): passes, with a should (rev-eng, 2026-12-17)

The change: a cold engine answers a commit's page by range, with nothing filled.
- by_range's new `commit` action reads the commit, its first parent, the trees that differ (level by level, prefetched) and the changed blobs into a gix memory store.
- It runs `code::commit` on an empty bare repo at `data/.by-range` with that store attached.
- The caps are COMMIT_FILES 100, COMMIT_GETS 400 and COMMIT_BYTES 32 MiB. Anything past them, missing or erroring fills instead.

Checked:
- Everything runs in the Container. Memory peaks at about 32 MiB plus one blob. No Worker subrequest count changes.
- An object `code::commit` wants but isn't held misses both the memory store and the empty odb, and errors. by_range.rs:170 turns that into a fill, never a wrong page.
- Concurrent opens of `.by-range` are safe: create_dir_all, write_once by tmp+rename, and each request has its own Repository and memory.

Should: `DiffHl::prewarm` (code.rs) leaves up to 4 detached threads per cold view to finish highlighting after HL_WAIT (1 s). Each holds its blobs' data, and nothing caps them across responses. A burst of cold commit views stacks CPU and memory on that engine. Asked for one process-wide limit on background highlights.

## deleted-mid-run (port-backup-auth, b572c03f8): passes, with a should (rev-eng, 2026-12-17)

Outside the engine, reviewed at the author's request: the backup Container script. A 404 on an export's start now counts as `gone`, kept out of the failures and the exit status.

Should: the 404 alone decides. A seal or route fault that 404s would quietly turn real failures into `gone`, and a backup that saved nothing would report itself healthy. Asked for the listing to be read again when `gone` is non-empty, moving any name still listed to `failed`.

Nit: the StatusError insert stranded DigestMismatch's doc comment.

## merge3 (plat-merge3, 0fa91aea9): passes, with a condition on the caller (rev-eng, 2026-12-17)

The change: a new code action, the wiki's three-way merge on save by lines. Its region grouping is ported from gix-merge's text driver, and it answers with passages as data.

The port is sound:
- grouping joins only hunks from different sides;
- the offsets can't underflow;
- the tokens share one interner (gix-imara-diff 0.3.4's update_after keeps it).

The limits:
- 1 MiB per side, checked by header before inflating, and by base64 length before decoding;
- non-minimal Myers keeps the HEUR_MIN_COST bound;
- all of it in the Container.

The condition: a `base` (or `theirs`) id that comes from the client must be named in `readable.ids`, or the wiki must resolve it itself. Otherwise a save could read any blob in the packs, hidden ones included, through `passages[].base`. Check this when the wiki's caller comes in.

Nits:
- find_header's errors all map to 404;
- an unparsable oid is a 500, not a 400.

Both nits fixed in f7ef08937: a 404 only for a missing object, a 400 for a bad id. plat-wiki was told the readable condition.

### commit-cold follow-up (fd8885c77)

The should is closed: HL_RUNNING caps background highlight threads at 8 across the engine. Past the cap, a response gives its budget back and highlights inline.

Nit: the slot is released only when a thread ends normally, so a panic in hl_store leaks it. Asked for a Drop guard.

## issue-parallel (plat-git, a3c01a82e): passes (rev-eng, 2026-12-17)

The issue page asks for the assignable list beside the conversation, for anyone signed in, and uses it only for someone who may assign.
- The rejection is caught as a value, so an early return leaves nothing unhandled.
- The worst-case subrequest count is unchanged.
- The list is readable by any reader of the repository, so nothing leaks.

## stuck stopping (plat-watch/2, 668350b41): passes (rev-eng, 2026-12-17)

Outside the engine, at the author's request. Each move to stopping queues `session/stuck` 30 minutes on. If the session is still stopping with the same `since`, its creator gets one line.
- The match is exact: moveSession sets `since` only on a state change.
- It's bounded: one message per move plus at most 4 retries, each 1 subrequest from the Account DO.

Nit: the existing stall line's facet key moves from `stall` to `stalled`, so a stall thread open at deploy won't net.

## merge3 draft (plat-merge3/2, e122af44a): passes (rev-eng, 2026-12-17)

A refusal now also answers the draft: theirs where they don't overlap, ours elsewhere, with each passage's draftLine and draftLines.
- The one-pass writer is the merge as it was before.
- The line count is exact, because only a side's last line can lack its newline.

Noted for the wiki's Worker: a worst-case refusal is about 6–8 MiB of JSON, the largest answer outside packs. That's fine within 128 MB.

## tail-stream (plat-pack, 00186d1b8): passes, with two shoulds (rev-eng, 2026-12-17)

The change replaces the 8 MiB held-whole tail with a streamed one.
- The engine writes the tail to an unlinked temp file and answers it with x-githost-bytes.
- EngineService fetches the tail itself (one EngineDomain call, MAX_CONCAT_GETS + 1) and streams its entries ahead of the cover's. It holds back 20 bytes and checks the length and the trailer at the end.
- Repo's /git/fetch drops its own tail call.

Worker memory no longer grows with the tail: a chunk and 20 bytes. The grant is checked in both EngineService and EngineDomain. Cancellation is checked on every way out.

Should 1: nothing bounds the tail in the engine.
- `room` is 32 GiB less the plan, and it's checked only after the tail is written.
- When a cover is stale, a large repository's clone writes a near-whole-history tail to disk. Past the 30 s header deadline, Repo falls back to builtPack while the tail build runs on unseen: two builds and a large temp file per clone.
- Asked for a bound and a deadline sent to the engine, refused as a 413.

Should 2: no idle deadline on `tail.next()` once streaming. A mid-tail stall holds the clone until the platform's limit. Asked for a per-read idle timer.

Both were closed in 36854c125, and it passes.
- The engine's `Bounded` writer stops past `most` = min(room/2, 256 MiB) or 25 s of writing, answering 413 so the clone is built.
- `more()` races each read against a 30 s idle timer.

Nits left:
- the deadline isn't checked during counting;
- a room of 0 still counts a walk before refusing.

## upload-integrity (port-backup-auth, ef97e6892): passes, with a should (rev-eng, 2026-12-17)

Every backup write carries its sha256:
- whole writes go to `r2.put` with `{sha256}`;
- parts are hashed in the egress as they stream, and a mismatch is a 502 and a resend;
- HEAD answers the sha256, and "already there" is decided by sha256, never size.

The egress makes at most 3 subrequests a request and holds nothing whole.

Should: a multipart object (a pack over 32 MiB) has no R2 checksum, so every run's HEAD streams and hashes the whole pack through the egress Worker. That cost grows with repository size on every run. Asked for the sha256 in customMetadata at createMultipartUpload, trusted after the one post-complete read-back.

Nit: an unawaited digest rejection when uploadPart throws.

Both were closed. The nit was fixed. The should went to pack-marker (cee0b9013), which passes.
- customMetadata was rejected: it would vouch for an object before proof, irrevocably under the lock (port-backup-auth's catch).
- Instead, a `<key>.sha256` marker is written only after the read-back proves the object, as a verified whole write.
- HEAD reads the marker before the object, and answers a mismatched marker as it is.
- Worst path: 3 subrequests.
- A pack in parts is now read once a week, not once a run.

## rc-awake (runner-cloud, 72b0a1454): passes (rev-eng, 2026-12-17)

githostd's idle sweep no longer sleeps a Remote Control session, since the Claude app can't wake a stopped one. It's held, not landed: the sleeping Remote Control session is being decided as a product question on #145 (product-head), and rc-awake may become part of that answer. Decided on #145: product-head lands it as is and rules out the 24 h cap, since Remote Control is the person's own choice. The toggle point was answered: `s.agent` is refreshed per job.

## wiki save via merge3 (plat-wiki/3, 4ce6829c4): passes (rev-eng, 2026-12-17)

The condition from merge3's review is met.
- The client's `base` goes through `readableFor` (the engine's read-by-id check), and a 404 becomes 409 with nothing read back.
- `theirs` is read server-side from the tip.
- There are two rounds at most, and ≤71 subrequests, as declared.

Follow-ups:
- there's no upper bound, so a forgotten Remote Control session keeps its container up indefinitely; suggested a 12–24 h cap;
- check that turning Remote Control off refreshes `s.agent`.

## size-restart (runner-cloud, c41ba1702): passes (rev-eng, 2026-12-17)

Routed to me by platform-lead: the runner queue and the engine env. A session-running job is held back for up to 3 minutes from an idle container of another size (GITHOST_SIZE), so that container ends and the next boots at the asked size. A container's end now boots the next when jobs are queued.
- No loop: the end is handled once per container, boot refuses a revoked runner, and the new container's size matches.
- After the wait it's as before.

Cost: a held start also holds that agent's later jobs for up to 3 minutes.

## Test-only fixes, passed (rev-eng, 2026-12-17)

- **inbox-tests (plat-git, 1cd5afa3b):** the test's ports are re-armed on every request and drain, so an evicted Inbox can't fall back to real ports. The clock is fixed a day ahead, so alarms never race the test's drains.
- **serve-flat (plat-d1, 8325617ab):** /proc stands in for lsof (missing on the gate's machines), giving the same states and parent chain.
