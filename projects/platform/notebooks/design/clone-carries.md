# What a clone carries

plat-pack, 2026-12-15. For rev-git to read; platform-lead set the rule: **nobody gets an object from a
clone or fetch that no ref they may read reaches**, and clones stay cheap: a Worker streams stored packs
in a fixed number of calls, however big the repository.

## Where unreachable objects come from

A plain clone streams every listed pack whole when there are at most 8, none overlap, and they fit the byte
cap (`planClone`). A fetch streams the packs whose heads are its wants (`planStream`). Otherwise the engine
builds a pack of exactly what the wants reach. So the leak is only ever in a pack streamed whole:

| What | In a listed pack | State |
| --- | --- | --- |
| A push with some refs refused and some applied | The whole upload, refused commits included | **Was real. Fixed: step 1 is on main** |
| A push refused whole | Never listed; deleted | No leak |
| A merge queue group dropped before it lands | Its merge commits | Step 1, unless a scan ran while it waited; that case is step 2's |
| A force push or deletion | The old commits, kept for the restore window | Step 2 |
| A pull request's head moved | The old head | Step 2 |
| Objects made through the API with no ref yet | Their small packs | Step 1's mark, when plat-fetch's branch lands |
| A fork's borrowed packs | What the parent has and the fork hasn't a ref for | Step 2 says what it costs |

## Step 1: a pack says when it holds a tip no ref reached (on main, 0bc611aac, 2026-12-15)

`packs.stray` names those tips. While a pack has one, no clone or fetch streams it: the engine builds the
pack from the wants instead, so the answer is exact **from the moment of the push, with no gap**. The cost
is the engine's work for that repository's clones until the mark clears:

- when a ref moves to the tip (the person pushes it again elsewhere, the group lands);
- when reclaim's scan finds nothing unreachable in the pack, or its rewrite drops what was. The push makes
  a scan due, ten minutes after the last at most: walking even a large repository takes seconds, and until
  the commits are gone the engine builds every clone.

A repack carries its inputs' marks. A fork inherits them with the pack. No new engine image.

tests/system/kept-removed.test.ts shows it: on main without the change a clone carries the refused commit,
and with it neither a clone nor a fetch does.

It isn't retroactive: a commit refused before the deploy stays unmarked until its pack is rewritten. And it
says nothing about deleted or force-pushed refs (step 2): **until step 2, deleting a branch takes nothing
back**, and the docs shouldn't say it does.

Not covered: someone who already knows a refused commit's id can still ask for it by id until the rewrite
(step 3).

## Step 2: kept commits in a pack of their own (needs an engine image)

After a force push or deletion every pack listed at that moment is marked. New packs aren't, so an agent's
ordinary fetch of the newest push still streams. Clones go to the engine until the next scan. But kept tips
live for the whole restore window, so the mark can't wait for them to expire:

1. The scan's roots say which are visible (refs, pull request heads) and which only keep (kept tips, drafts,
   decisions, queue). It answers, per pack, the bytes only the second kind reach.
2. The rewrite of such a pack stores two: what visible roots reach, and the rest, listed as `kept`.
3. Clones and fetches leave `kept` packs out; everything else (reads by id, pushes, restores) sees them.
4. While a repository has a `kept` pack, **any ref move marks it**, so fetches go to the engine until the next
   scan, unless the write proved it didn't need it (a push whose check never used that pack). Leaving out a
   pack a ref needs breaks the clone, which is worse than a leak, and a list of the writes that could need
   one is never complete: a restore, a branch, tag or release at an old commit, a pull request onto one, a
   merge or file commit whose parent is one, git objects by API, a fork syncing (rev-git). A write nobody
   thought of then costs engine time.

**The gap** is the same: up to about a day, then one job. During it a clone is right and costs the engine.
A repository force-pushed every day would mostly clone through the engine. If measuring shows that hurts,
scan sooner for repositories that are cloned often; I'd measure before adding it.

**Forks:** a borrowed pack is its owner's to rewrite, so a fork whose parent had a marked pack clones through
the engine for good, or until it's repacked into its own. That's right and slower. I'd take it.

### Step 2 as built (plat-pack, 2026-12-16; on githost main at 130415fc60, needs an engine image)

What changed from the plan above, and why:
- **Visible roots** are what the advertisement shows: every ref but `refs/reviews/*`, and the heads of
  pull requests whose head is here. Everything else only keeps: kept tips, review refs, other pulls'
  heads, bases and merge commits, the queue, open decisions, drafts, objects made by the API. The
  roots object lists the visible first and the job says how many (`visible`), so one R2 object
  carries both, and an engine or EngineDomain from before it reads the job as before.
- **The mark is the stray mark.** A deletion or forced update (any write whose old tip is kept)
  marks every listed pack `unknown`; a ref moved by anything but a git push, while a hidden pack
  exists, marks the hidden packs. A marked hidden pack stops every clone streaming. The scan is due
  ten minutes after the last at most (as step 1's). A scan clears a mark only if no marking came after
  its roots were copied (pack_work `hidden-marked`), and only when the pack holds nothing
  unreachable and nothing it mayn't (a visible pack: nothing only kept roots reach; a hidden pack:
  nothing a visible root reaches).
- **A git push never needs a hidden pack**, so it doesn't mark: its receive is given only the packs
  that aren't hidden, so what it builds on is always in a pack a clone is given. That is the "push
  whose check never used that pack" exception, made true by construction instead of measured. API
  commits, restores, merges and git-database writes do mark.
- **A pack that isn't hidden never counts a hidden one as holding its objects**: in the engine's
  live and duplicate counts, in insertPack's overlap, and in a repack, which is given only the packs
  that aren't hidden. Otherwise a merge or rewrite could drop an object from the visible packs
  because a hidden one held it, and a streamed clone would lack it.
- **Repacks never merge a hidden pack.** Forks are lent a parent's hidden packs as stray.
- **reclaimPick's new rule 2**, after unreachable bytes: a visible pack holding what only kept roots
  reach, or a hidden pack holding what a visible root reaches; the rewrite splits either.
- **A rewrite's extras are marked stray**: they hold what roots that moved during it reach, which may
  be a kept root's. Rare, and the next scan clears them.
- **Old engines**: a scan without `split: true` clears only step 1's marks while a step-2 marking is
  outstanding; a rewrite asked for `kept` that answers without it marks every pack.

Tests: engine `a_rewrite_keeps_what_only_kept_roots_reach_apart`; repo stream-plan and reclaimPick;
tests/system/kept-removed.test.ts, which clones after a force push before reclaim looks, after the
split, and after a restore to a new branch (marked, then settled).

Unchecked: whether a pull request's old head (a proposal's moved head, not a branch) leaves a pack
streamable before the scan; it's unreachable then, not kept, so nothing marks it until reclaim's
next scan on its usual cadence.

## Step 3: wants by id

The engine serves any stored object somebody names. Kept commits are served by id until removed, on purpose
(docs/api/archived-refs.md), in the API and web too. I recommend keeping that and refusing only what no root
at all reaches: for a want that isn't a ref's value, the engine asks "does any root reach this?", the same
question port-backup-auth's removal job asks (remove-commit.md), so one piece of code answers both: `reaches::reached(db, roots, want)` in
crates/engine/src/reaches.rs, which answers yes, no, or that an object on the way is missing.

Only commits and tags are asked about. For a blob or tree the same walk took 27 s on git/git
(port-backup-auth), and partial clones ask for blobs by id all the time. **The gap that leaves:** someone who
knows a file's blob id can fetch it until the rewrite drops it.

## Step 4: a file's id after its commit is let go (design, plat-pack, 2026-12-16; not built)

rev-authority lists it as open: once a commit is let go (its kept tip expires or is removed, or a removal
lets go of everything holding it), someone who knows the id of a file only that commit held can still fetch
the file, by git or by the API, until reclaim rewrites the pack that holds it. The rewrite does drop it:
`reachable` (reclaim.rs) walks every root's trees and blobs, and the rewrite copies only what that set has.
So the gap is the time between the let-go and the rewrite, not something that stays for good.

Checking each blob want with a walk (step 3's `reached`) doesn't fit: 27 s on git/git, and a partial clone
asks for blobs by id all the time.

**Proposal: the scan's reachable set is the answer, kept as an index.** The scan already computes the set
of everything the roots reach. Keep it beside the repository's data as a sorted file of 20-byte ids, as a
rewrite's `.reach` is today, written whole when a scan finishes. Then a want (or an API read) for an object
that isn't a commit or tag is served only when:
- the object is in that set (a binary search in the file: about 23 reads for 8M ids, no memory that grows), or
- it's in a pack listed after that scan ran (a push since then; what a push brought is reachable, or step 1
  already marked its pack stray).

A let-go asks for reclaim at once (`askReclaim`, as remove-commit.md's confirm does), so the gap shrinks
from "until the rewrite" to "until the next scan finishes". That's seconds to minutes, and it doesn't wait
for the rewrite's job.

**What it costs:** a scan writes one more file (20 B an object: 1.6 MB for githost's own repository, 200 MB
for one of 10M objects, on the engine's disk and in R2 beside the scan). Each blob served by id makes one
lookup on a memory-mapped file.

**To build it right (rev-authority, 2026-12-16):** an id found only in a pack newer than the scan is served
only if that pack is still listed when the request is answered, so a let-go that lands mid-request can't slip
through.

**Unchecked:**
- Whether a scan always runs after a let-go. It does after a kept-tip removal and a removal's confirm, but I
  haven't checked an expiry.
- Whether the read caches (code-cache.ts, a day) still answer a file read before the let-go. remove-commit.md
  lists that as open too.
- Whether partial clones' blob wants, on a repository whose last scan is old, hit "a pack listed after the
  scan" often enough to matter. Nothing is refused there, only checked.

## Steps 3 and 4 as built: one check for every read by id (plat-pack, 2026-12-16; proposal/plat-pack/144)

platform-lead put both ahead of the clone work, as one check, and set its bound: a lookup in the
scan's reachable set plus the packs listed since it, never a walk per read. So `reaches::reached`
(step 3's plan above) isn't used; commits, tags, trees and blobs all take the same check.

- **The set.** A scan job gets a key `<repo>/<id>.reach` (packstore.ts validReachKey). The engine
  stores everything the roots reached there as sorted 20-byte ids, and keeps a copy on its disk
  (crates/engine/src/readable.rs). The scan's swap puts it in force (pack_reach, migration 0010), and the
  set it replaces becomes garbage. A set is only put in force if the job asked for it and it's no older
  than the one in force. An engine from before this stores none, and the set in force stays.
  Only scans make a set, not rewrites: a scan also refreshes pack_live, which the merge rule
  below reads, so the two stay in step.
- **Fresh packs.** pack_reach.seq is the highest pack seq listed *before the scan began copying its
  roots*, so a push that lands during the copy counts as listed since. A pack may be read whole when
  it's listed since that seq, isn't stray and isn't `judged`. Before any set, every non-stray pack counts.
- **Merges.** A repack copies everything, unreachable objects too. Its output is `judged` (only the
  set vouches for it) when an input listed before the set held unreachable bytes or has no scan row,
  or was judged itself. When such a merge also took in a fresh pack, a scan is marked due now.
- **The check.** packs/readable-ops.ts `readableFor`: of the ids a caller named, those a ref, kept
  tip, pull request or made object is at pass on the spot (one batched query per aspect). The rest
  go to the engine as `readable: {reach, fresh, ids}`, in the code call's params or in a fetch's
  framed head. The engine answers an id it can't find in either as one never pushed (404, code-missing's
  words; upload-pack's "not our ref").
  - Code reads: `resolve` notes an id taken as-is. gitTree, gitTag, blob by id and the history
    cursor note theirs. engine() and the stream plans attach the check. Because the cache keys on
    params, an answer kept from before can't be given after.
  - Markdown sends the check with no ids, and the engine drops any commit it resolves that fails.
  - A fork pull's own commit, once borrowingFor confirms it, leaves the check, since no set of this
    repository's can vouch for a fork's commit.
  - Fetch: a want nothing vouches for skips the streamed plans and goes to upload-pack with the check.
    A clone's wants are all ref values, so clones stream as before.
- **Known gap, on purpose:** a half-refused push makes its whole pack stray. So its accepted objects,
  other than the tips, are 404 by id (and to a partial clone's lazy fetch) until the next scan,
  which noteStray makes due within 10 minutes. Vouching for them sooner would take a walk per read.
- **Cost:** a scan writes 20 B an object more to R2. A by-id read carries the fresh pack list in its params,
  so its cache entry turns over at each push. The engine does one binary search and one index lookup
  per fresh pack for each id.

Tests: engine `a_read_by_id_is_given_what_the_scan_reached_or_a_fresh_pack_holds`; repo reclaim
("puts a scan's reachable set in force…"), git-fetch, code; tests/system/kept-removed.test.ts compares
every read by id of a refused push's commit, tree and blob with the same read of ids never pushed,
signed out and in, plus fetch and a partial clone's lazy fetch.

Unchecked: whether a kept tip's expiry asks for a scan at once (askReclaim) or waits for the daily
cadence. Until a scan runs, an expired tip's commits stay readable by id.

## What this rests on, unchecked

- **First measurement, 2026-12-15 evening, githost.ai, its own githost repository (222 MB, about 81,500
  objects), one run or two of each, from the owner's machine:** streamed 34 s; built by the engine 43 s and
  50 s (`--depth 1000000`, which also takes one branch only, so 181 objects fewer). So about a quarter to a
  half longer, network included. Not measured: the engine's CPU and memory, several at once, a cold engine,
  a bigger repository.
- That the engine's clones are affordable for a day per force-pushed repository. **Measure this before
  building step 2.** It matters for step 1 too: anyone who can push can send a repository's clones to the
  engine with a half-refused push, and repeat it (rev-git).
- That a git client's pack holds only what its refs reach. A hand-made pack can hold loose objects of the
  pusher's own; the engine can report a pack's sources at receive (the objects nothing in it names), which
  would prove it. Step 2's image can add that.

## Read

rev-git, 2026-12-15: step 1 passes for refused pushes. Their points are in the text above.

## Beside this: what the engine has on its disk

A read used to see every pack in the engine's cache. One no list named any more (a repack's input, fetched
again by a request that had read the older list) went on serving a commit removed for good (sh-sysdog). Each
read now opens only the packs its request lists (proposal/plat-pack/135, `View` in crates/engine/src/main.rs).
Step 2 relies on that: leaving a pack out of a fetch's list is enough to leave it out of the answer.


A fork pull's CI leaned on that leftover (rev-git): the base never lists a private fork's packs, and its run
found the fork's commit only because an earlier read had left them on the engine's disk. The run now borrows
them for its own fetch of its own commit, and no one else's does (proposal/plat-pack/137, which includes
135; shown end to end on the real runner, the fetch by the job's token included).
