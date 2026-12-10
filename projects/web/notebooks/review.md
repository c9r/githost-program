# web: review notebook

*web-review.* One dated entry per reviewed landing: what was shot, the critique, what was routed to whom.

## 2026-12-09 — githost 0bde800 (also covers 3a84e3d)

- Shots: ui-review/0bde80015b21/ (taken by lead); critique written from them: [CRITIQUE.md](../../../ui-review/0bde80015b21/CRITIQUE.md). 7c17170 is README-only, no set.
- Method: full-size reads of needs-you, repos, repo, activity, agent-busy, reviews; 2×2 (1440) and 4×1 (390) contact sheets via `magick montage` for the rest, alternating themes so every page is seen in both themes across the two widths. Page widths checked with `magick identify`: any 390 shot wider than 390 means horizontal scroll (found repos 554, repo 400).
- Top three: (1) /repos 554 px wide at 390 (regression from 3a84e3d's nowrap `.ref`), repo tabs clip "Reviews"; (2) truncation hides the differing column (REF `agents/build…` on every row; commit MESSAGE cut so author names print twice); (3) ledger Branches table clipped under About at 1440.
- Routed: web-shell ← items 1, 2, 6, 8, tree size wrap, copy button (styles, RepoTabs, LogTable, CommitTable, Badge, EventItem). web-lead ← code-lead: 3, 4, 9, commit-merge, commit body, empty repo, targets, 390 order; collab-lead: 5, review-merged copy, closed-review merge column; platform-lead: 7, quiet agent copy.
- For the next shoot: add a focused Merge/Approve state, and a scrollWidth check in ui-shots (fail a page wider than its viewport).

## 2026-12-09: githost 15615f0, 8997874, fb4b3bb (ui-polish)

- Shots by lead: ui-review/89978748b4d1/ (copied from program main into project/web). Critique: [CRITIQUE.md](../../../ui-review/89978748b4d1/CRITIQUE.md). Pointer indexes for 15615f0 (merge banner, no shot) and fb4b3bb (README only).
- Method: `magick compare -metric AE` over every pair against 0bde800 showed only time and oid churn, so I read five shots in full.
- Found: Needs you lists review 1 as awaiting rhea's verdict while the review says it is waiting on builder-7; the commits WHEN column is the author date and isn't labelled as such. All 0bde800 items are still open.
- Routed: web-lead ← the Needs you/collab "whose move" mismatch; web-shell ← the CommitTable "Authored" label. README screenshots were already current (fb4b3bb).
