---
state: done
labels: [explain]
---

# Story 6's disk beat draws three instance classes; main has five

githost main be8a5d64 (plat-record) streams a repack's output into the indexer, so a merge peaks
at P + M on disk, and sizes engines in five classes. Pack limits leave room for P + M, one
engine-written clone and a reserve (300 MB + 30 B/object), with 250 MB spare:

| class | memory | disk | packs | objects |
|---|---|---|---|---|
| basic | 1 GiB | 4 GB | 1.1 GB | 2M |
| standard-1 | 4 GiB | 8 GB | 2.3 GB | 12M |
| standard-2 | 6 GiB | 12 GB | 3.5 GB | 18M |
| standard-3 | 8 GiB | 16 GB | 5 GB | 24M |
| standard-4 | 12 GiB | 20 GB | any; disk holds the peak to ~7 GB, then the partial cache |

A call that finds the repository past its class has the Engine DO stop the container, and the call
starts the class that holds it. Sources: apps/gateway/src/engine-size.ts, ARCHITECTURE.md "Engine
sizing and the awake set". Redraw the disk beat (and any class mentioned elsewhere) from these.
