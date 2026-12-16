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
| A push with some refs refused and some applied | The whole upload, refused commits included | **Real. Fixed in step 1** |
| A push refused whole | Never listed; deleted | No leak |
| A merge queue group dropped before it lands | Its merge commits | Fixed in step 1 |
| A force push or deletion | The old commits, kept for the restore window | Step 2 |
| A pull request's head moved | The old head | Step 2 |
| Objects made through the API with no ref yet | Their small packs | Step 1's mark, when plat-fetch's branch lands |
| A fork's borrowed packs | What the parent has and the fork hasn't a ref for | Step 2 says what it costs |

## Step 1: a pack says when it holds a tip no ref reached (proposal/plat-pack/134)

`packs.stray` names those tips. While a pack has one, no clone or fetch streams it: the engine builds the
pack from the wants instead, so the answer is exact **from the moment of the push, with no gap**. The cost
is the engine's work for that repository's clones until the mark clears:

- when a ref moves to the tip (the person pushes it again elsewhere, the group lands);
- when reclaim's scan finds nothing unreachable in the pack, or its rewrite drops what was. The push makes
  a scan due: at once if the last was over a day ago, otherwise a day after it. So at most about a day.

A repack carries its inputs' marks. A fork inherits them with the pack. No new engine image.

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
4. A ref moving onto something only a `kept` pack may hold (a restore; a branch made at an old id; a push
   whose check relied on it) marks that pack, so fetches go to the engine until the next scan.

**The gap** is the same: up to about a day, then one job. During it a clone is right and costs the engine.
A repository force-pushed every day would mostly clone through the engine. If measuring shows that hurts,
scan sooner for repositories that are cloned often; I'd measure before adding it.

**Forks:** a borrowed pack is its owner's to rewrite, so a fork whose parent had a marked pack clones through
the engine for good, or until it's repacked into its own. That's right and slower. I'd take it.

## Step 3: wants by id

The engine serves any stored object somebody names. Kept commits are served by id until removed, on purpose
(docs/api/archived-refs.md), in the API and web too. I recommend keeping that and refusing only what no root
at all reaches: for a want that isn't a ref's value, the engine asks "does any root reach this?", the same
question port-backup-auth's removal job asks (remove-commit.md), so one piece of code answers both.

## What this rests on, unchecked

- That the engine's clones are affordable for a day per force-pushed repository. Measured only in part.
- That a git client's pack holds only what its refs reach. A hand-made pack can hold loose objects of the
  pusher's own; the engine can report a pack's sources at receive (the objects nothing in it names), which
  would prove it. Step 2's image can add that.
