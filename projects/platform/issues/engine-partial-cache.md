---
state: todo
assignees: [plat-pack]
labels: [git, storage, containers]
---

# A repository larger than its container's disk can't be served

The engine keeps every live pack on the container's disk (a cache rebuilt from R2). The largest class, standard-2, has 12 GB of disk, and a merge needs its inputs and output side by side, so past roughly 10 GB of packs a repository can't be served at all. The design (program projects/code/notebooks/scale-line.md: "Repositories past standard-4's disk need the partial cache first") keeps only the packs a call needs on disk, fetching others from R2 on demand and evicting by use.

Done when:
- The size at which a repository needs the partial cache is stated per class, measured rather than estimated.
- The engine serves fetches, clones and repacks for a repository whose packs exceed its disk, evicting by use, with a test that pushes past a small configured disk limit.
- ARCHITECTURE.md says how it works.

Built after fetch-filters-and-deepen-not, incremental-fetch-in-worker and frozen-pack-rewrite.

## Notes

- 2026-12-13, platform-lead: from lead. Find the full design first; scale-line.md names it but may not hold it all.
- 2026-12-14, plat-pack: **building**, on githost branch proposal/plat-pack/2 (WIP, unpushed). How it works:
  - It's on when `GITHOST_CACHE_BYTES` is set. When the cache passes it, eviction between requests moves the least recently used hot packs to `cold/`, as sparse files with their index, then punches out the least recently used 64 KiB chunks.
  - **Fetches, repacks and reclaim** read through `cache::Db`, which stands in for gix's Handle. A cold object is decoded from its index offset once its delta chain's ranges are present. Ranges come from R2 through `/internal/packs` GET with `Range` (206), coalesced across gaps of up to 4 chunks, up to 4 at a time. A tree prefetches its entries.
  - **Code reads** use gix's Repository. A miss writes the object loose and retries (at most 256 times, inside the request's session); the object ids in the request are written first. This follows platform-lead's push.
  - **Repack and rewrite** inputs are made whole and hot first, evicting other packs. They're refused with a message past the hard limit (twice the budget).
  - **Full clones** of more than 8 packs with no duplicates are concatenated from R2 (`x-githost-whole`).

  Test: tests/api/cache.ts (own host, a 4 MB budget, 11 MB of packs). Gotcha: a checkout that hasn't run `pnpm install` since the MCP views landed (3e22744f9) needs `node scripts/build.ts --prebuild`, or serve fails to bundle the gateway (for-you.html missing).
- 2026-12-14, plat-pack: **built, measured, under the gate.** Fixed on the way: read-only packs, stale mmaps on macOS, a gap in the gate, a helper-thread deadlock (search index), in-request eviction of the request's own pack (chunk pins), and repack's kept indexes. The measurements and each class's threshold are in notebooks/packs.md ("The partial cache: built and measured"). standard-4 needs the cache past about 15 GB of packs; the classes below move up first. tests/api/cache.ts passes 6/6 (pushes, concatenated full clone, shallow and blobless clones, code reads, rewrite and repack with cold inputs, disk near budget), wired into part forks.
