---
state: todo
assignees: [plat-record]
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
