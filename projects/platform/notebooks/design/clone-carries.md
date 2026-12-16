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

## Step 3: wants by id

The engine serves any stored object somebody names. Kept commits are served by id until removed, on purpose
(docs/api/archived-refs.md), in the API and web too. I recommend keeping that and refusing only what no root
at all reaches: for a want that isn't a ref's value, the engine asks "does any root reach this?", the same
question port-backup-auth's removal job asks (remove-commit.md), so one piece of code answers both: `reaches::reached(db, roots, want)` in
crates/engine/src/reaches.rs, which answers yes, no, or that an object on the way is missing.

Only commits and tags are asked about. For a blob or tree the same walk took 27 s on git/git
(port-backup-auth), and partial clones ask for blobs by id all the time. **The gap that leaves:** someone who
knows a file's blob id can fetch it until the rewrite drops it.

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
