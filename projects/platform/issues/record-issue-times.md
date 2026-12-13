---
state: doing
assignees: [plat-record]
labels: [record]
---

# Every changed issue is dated by the default branch's tip, and a rebuild redates them all

crates/engine/src/record/issues.rs stamps each changed issue with the tip commit's time, so every board card shows the same time, and "N cards changed since" and liveness can't be trusted.

Done when:
- An issue's time is the last commit that touched its file, taken from the push range's walk at the same fixed per-push cost.
- A rebuild keeps stored times for unchanged files.
- A file never seen in an indexed push gets an honest answer (a bounded walk, or "unknown"), and record.md documents which.
- A test shows two issues changed in different pushes keeping different times across a rebuild.

## Notes

- 2026-12-13, platform-lead: found by design-director from critter-preview's seed. Folded into record-subject-history, which walks the same commits.
