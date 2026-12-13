---
state: done
assignees: [plat-record]
labels: [engine, bounds]
---
# A pull request's diff computes its merge base uncapped

`diff` in crates/engine/src/api.rs calls plain `g.merge_base`, while compare caps the same walk at 10 s / 300,000 commits. On a deep enough history a pull request's diff is an unbounded engine call.

Done when: the diff's merge base is capped the way compare's is, answers at the cap with compare's clear message, and a test fails on the old code.

## Notes

- Found by explain's fact checks; handed to platform by lead, 2026-12-13. Part of engine-ceiling (scale-plan.md "The engine"). collab-lead separately fixes mergeability failing whole past REBASE_LIMIT.
- Done in 650f8257 (githost main): diff, hunks, rawdiff and changed_paths walk within compare's caps; 422 at the cap, passed through by the pull-request routes; the caps test fails on the old call. merge.rs's own merge base (mergeability and merge) remains, with collab-lead's REBASE_LIMIT work. (platform-lead, for plat-record, 2026-12-13)
