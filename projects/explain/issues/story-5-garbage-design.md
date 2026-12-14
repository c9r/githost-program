---
state: todo
labels: [explain]
---

# Story 5's garbage beat waits on platform's design for unreachable objects

A merge drops duplicates and never unreachable objects (ARCHITECTURE.md, repack section), so
unreachable objects in unfrozen packs are collected by nothing; the frozen-pack rewrite
(projects/code/notebooks/scale-line.md) covers frozen packs only. Lead routed it to platform-lead
(plat-pack holds the frozen-pack rewrite). When platform says the design is settled, story 5's
garbage beat follows it.
