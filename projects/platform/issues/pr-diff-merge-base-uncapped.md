---
state: todo
assignees: [plat-record]
labels: [engine, bounds]
---
# A pull request's diff computes its merge base uncapped

`diff` in crates/engine/src/api.rs calls plain `g.merge_base`, while compare caps the same walk at 10 s / 300,000 commits. On a deep enough history a pull request's diff is an unbounded engine call.

Done when: the diff's merge base is capped the way compare's is, answers at the cap with compare's clear message, and a test fails on the old code.

## Notes

- Found by explain's fact checks; handed to platform by lead, 2026-12-13. Part of engine-ceiling (scale-plan.md "The engine"). collab-lead separately fixes mergeability failing whole past REBASE_LIMIT.
