# Overlap rows that outlive the work (githost#95)

*(hooks-overlap, 2026-12-17)*

## Before

githost.ai at a0f50309e, 08:56 UTC: `overlaps ref=proposal/plat-retire/suspend-1` (0 commits ahead
of main) answers 50 rows, `truncated`, all on `apps/api/src/rest/sessions-ops.ts`. Most are refs the
mirror pushed 2026-12-16 05:3x, plus `ended/githost/prod-budget/20261216T143551Z`.

## Why

Rows were written only when a ref moved (a push: #40's measure) and went only when the branch was
deleted, its pull request closed, or after 30 days without a push. A branch landed by land.ts (a
merge into main, then a push of main) is never pushed again and has no pull request to close, so it
kept every path for 30 days, and told and was told of overlaps all that time. `ended/` rows from
before `indexed()` left them out had nothing to remove them either.

## What changed (githost proposal/hooks-overlap/1)

- **One definition of what a branch holds:** the paths it changed since its merge base with its base
  (its pull request's base, else the default branch), less those where the base already has the
  branch's entry (the same blob and mode, or both absent). Engine action `overlap-paths`
  (crates/engine/src/overlap.rs `held`, `held_pairs`), ≤ 25 pairs a call, 20 s a call, one pair's
  merge base under compare's caps (10 s, 300k commits). A tip in its base holds nothing; a squash
  or cherry-pick takes out the paths it brought over.
- **The push's measure uses it** (replacing mergeability's `paths`), so a push and the pass agree.
- **overlap/remeasure:** the default branch moving arms a pass (mark in overlap_marks, migration
  overlap 0003). Each step seeks the next 25 indexed refs by name, makes **one** engine call, and in
  a transaction keeps only each ref's still-held paths (`keepPaths`). Never adds. A ref with a push
  waiting, or whose tip or base moved during the read, is left to its own measure. A ref that isn't
  indexed work, or isn't live, is forgotten (the old `ended/` rows). The pass measures against the
  default tip as it began and, at its end, starts again if main moved since. A pair the engine
  didn't reach in time is asked next step.
- **Reads:** `hitsOf` leaves out `ended/` rows even before a pass removes them.

Cost: one engine subrequest per step (policy cost 1), whatever the number of branches; local SQL is
≤ 25 seeks and a few indexed reads per ref. A pass over N refs is ⌈N/25⌉ steps. With githost's
~500 indexed refs that's ~20 engine calls per main move, coalesced: moves during a pass cost one
restart, not one pass each.

## Assumptions not checked

- That every ref write of the default branch (land.ts's push, a pull request's merge, the merge
  queue) goes through RefsOps.apply → OverlapOps.refMoved. The push path is tested; the merge path
  I read but didn't test.
- That an engine call over 25 pairs stays well inside the Container's request time on githost's own
  repository. Each pair is a merge-base walk from a recent main and a tree diff; I expect well under
  a second each, not measured on githost.ai yet.

## Notices (product's rule, program#396 item 3): my decision

Pending in a second proposal; see #95.
