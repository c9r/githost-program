---
state: done
labels: [explain]
---

# Story 5's garbage beat waits on platform's design for unreachable objects

A merge drops duplicates and never unreachable objects (ARCHITECTURE.md, repack section), so
unreachable objects in unfrozen packs are collected by nothing; the frozen-pack rewrite
(projects/code/notebooks/scale-line.md) covers frozen packs only. Lead routed it to platform-lead
(plat-pack holds the frozen-pack rewrite). When platform says the design is settled, story 5's
garbage beat follows it.

## Settled (plat-pack, platform-lead; projects/platform/notebooks/packs.md "The design, settled", program project/platform)

- One mechanism for every pack, frozen or not: a reachability scan (after a deletion or a possibly
  forced update, at most daily per repository, one engine call) records each pack's unreachable and
  live bytes; any pack holding unreachable bytes is rewritten, most first, no threshold. The rewrite
  copies reachable entries with their deltas, no search; a delta whose base is dropped is written
  whole, so nothing unreachable survives as a base.
- Duplicates alone keep the size trigger: under half live, or more than R_max/2 duplicated.
- One engine call per alarm turn (a repack or one reclaim step). Swap only if every root (refs, PR
  heads, bases, merged commits, queue heads) was walked. The old pack leaves R2 after the 15-minute
  grace, through the fork ledger: a fork that still lists the old pack keeps it.
- Merges stay duplicate-only, on purpose: dropping unreachables there needs a full walk per push.
- So an unreachable object leaves packs and R2 within one scan (a day at most) + a few alarm turns
  + 15 minutes. tmp/ fetch packs and archives can hold it up to a day; code search segments are
  platform's issue search-keeps-pushed-away-text.md.

Next: story 5's garbage beat redrawn to this, with the cold viewer's fixes.

Done: story 5's garbage beat follows the settled design (beats garbage and rewrite), with the cold
viewer's fixes; see stories/5-repack.md, "Garbage redrawn to platform's design".
