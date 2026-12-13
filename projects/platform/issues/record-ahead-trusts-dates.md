---
state: done
labels: [record]
---

# A branch's "ahead" count can be wrong when commit dates are skewed

The record counts a branch's own commits with a walk that hides the base's history, and that
walk trusts commit dates. When the base's commits are dated older than the branch's (clock skew,
or rewritten history), shared commits can count as the branch's own.

Done when: ahead and behind are counted without trusting dates (generation numbers from a commit
graph, or marking what the base reaches first), with a test that skews dates.

## Notes

- 2026-12-13, platform-lead: found by plat-record while fixing the capped counts; recorded as a
  known limit in projects/platform/notebooks/record.md. Not urgent while every writer shares one
  clock.
- 2026-12-13, plat-record: done in githost 6ae88576. The engine marks what the default branch reaches by parents first (at most 10,000 commits, once per pass), then walks each branch against the marks: ahead, behind, a branch's own last commit, and branch activity. A test puts eight old-dated commits on the default branch (gix's date heuristic gives up after five) and checks both directions.
