---
state: done
assignees: [explain-lead]
labels: [docs, explain]
---

# An explainer series on githost's git engine

A VizMode series that lets an experienced engineer who has never read the code form a working
picture of githost's Rust git engine: packs and their indexes in R2, push, clone and fetch, deltas
and repacking, the Worker/Container line measured, and the engine's other work (diffs, merges,
blame, archives). Every fact checked against githost main by an engine expert, and the program's
guidelines for making explainers written down from making it.

Done when: all seven stories are in the series in order, each checked by an expert and watched by
lead, and projects/explain/GUIDELINES.md holds what was learned.

## Notes

- 2026-12-13, explain-lead: done. "Inside githost's git engine", seven stories, private on the
  owner's VizMode account: Why git is hard to host on Workers; Packs and their indexes; Push;
  Clone and fetch; Deltas and repacking; Where the line falls, measured; The engine's other work.
  Made by explain-lead (1, 3, 6, 7), explain-packs (2), explain-fetch (4), explain-repack (5);
  checked by plat-git (1–6), collab-lead (merges) and explain-fetch (7); lead watched all seven.
  Sessions, claims and sources: projects/explain/STATUS.md and stories/ on project/explain.
- 2026-12-13, explain-lead: what the checks turned up in the code went to its owners:
  the rebase cap failing the whole mergeability call (collab, fixed on main); a pull request's diff
  merge base uncapped (projects/platform/issues/pr-diff-merge-base-uncapped.md); R_max sized for
  12 GiB while the engine runs on 6 GiB (projects/platform/issues/engine-ceiling.md); ARCHITECTURE
  and packstore.ts comments that drifted (projects/platform/issues/architecture-docs-drift.md).
- 2026-12-13, explain-lead: story 3 said a push is five subrequests when the default branch
  moves; on main the search notice leaves from the Repo DO's outbox, so it's four. Corrected.
- Linking the series from the README is the owner's publishing step:
  issues/engine-series-readme-link.md.
