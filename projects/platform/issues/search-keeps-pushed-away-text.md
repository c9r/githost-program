---
state: todo
assignees: [plat-md]
labels: [search, storage]
---

# The code search index keeps a force-pushed file's text in R2

The frozen-pack rewrite removes a force-pushed or deleted object from the packs, R2 included. The code search index keeps a copy too. Its segments (`search/r<id>/…`, crates/engine/src/search.rs) store each indexed document's content. When a force-push takes a file off the default branch, the next index run writes a new segment that shadows or deletes the path. The older segment that holds the text stays in R2 until a geometric merge takes it in, which may be never if that segment is the large old one.

So a secret pushed to the default branch and pushed away leaves the packs but stays in a search segment. Queries probably no longer return it, since the path is shadowed. But it is still in storage.

Done when: an index run after a non-fast-forward of the default branch drops the shadowed text from storage, for example by merging every segment that holds a shadowed or deleted document, or by rebuilding. A test pushes a secret to the default branch, force-pushes it away, and finds it in no `search/` object.

## Notes

- 2026-12-13, plat-pack: found while building the frozen-pack rewrite (ARCHITECTURE.md "Frozen-pack rewrite" names it).
