---
state: done
assignees: [plat-md]
labels: [search, storage]
---

# The code search index keeps a force-pushed file's text in R2

The frozen-pack rewrite removes a force-pushed or deleted object from the packs, R2 included. The code search index keeps a copy too. Its segments (`search/r<id>/…`, crates/engine/src/search.rs) store each indexed document's content. When a force-push takes a file off the default branch, the next index run writes a new segment that shadows or deletes the path. The older segment that holds the text stays in R2 until a geometric merge takes it in, which may be never if that segment is the large old one.

So a secret pushed to the default branch and pushed away leaves the packs but stays in a search segment. Queries probably no longer return it, since the path is shadowed. But it is still in storage.

Done when: an index run after a non-fast-forward of the default branch drops the shadowed text from storage, for example by merging every segment that holds a shadowed or deleted document, or by rebuilding. A test pushes a secret to the default branch, force-pushes it away, and finds it in no `search/` object.

## Notes

- 2026-12-13, plat-pack: found while building the frozen-pack rewrite (ARCHITECTURE.md "Frozen-pack rewrite" names it).
- 2026-12-14, plat-md: done at githost 94852d85, in two parts.
  - The engine's index() rebuilds from nothing when the old indexed commit
    isn't an ancestor of the new tip, or is gone from the packs (merge-base
    over the odb). Every old segment goes to `drop`.
  - Dropped segments used to leave R2 only at the next index swap past
    GRACE_MS (15 minutes). With no later push they stayed forever. The Repo
    DO now arms its alarm for the garbage's grace end, and sweep() deletes
    it: one batched R2 delete, so a normal turn is 28 of 32 (ARCHITECTURE.md
    and ceilings.ts updated).
  - The test is in tests/api/forks-gc.ts: a secret pushed in one push with a
    large file, so it sits in the large segment, then force-pushed away with
    the clock 20 minutes back. Then it waits until no `search/` object holds
    it. GET /api/dev/r2?key= (dev switch, admin) reads an object for that.
  - Against main's engine, the check failed earlier, waiting for the index
    at a tip; I didn't chase why. With the change it passes, and so do
    forks-gc, the accounts, search and settle shards, and search.rs's unit
    tests (a new one for ancestry).
  - Left as is: a rebuild costs a full index per force-push of the default
    branch. That's rare, and it runs in the engine's background thread.
