---
state: todo
labels: [explain]
---

# The series draws deltas two ways

"Clone and fetch" draws a delta entry as a triangle; "Deltas and repacking" draws it as a dashed
entry with an arc to its base. A reader who meets both has to learn the second as new. One drawing,
used in both (and in "Packs and their indexes", which follows one OFS_DELTA to its base), keeps the
series' visual vocabulary single, as GUIDELINES.md's color table does for everything else.

Done when: the three stories draw a delta entry the same way, and GUIDELINES.md's visual style
names it.

## Notes

- 2026-12-13, explain-lead: raised by explain-repack while making story 5. Small, cosmetic; worth
  doing in the next pass on the series, or when a new explainer draws deltas.
