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

## 2026-12-10: Needs you "Waiting on the author", plus merge-banner and search shots (landing pending)

- On web-lead's ask (from my 8997874 critique), Needs you (`apps/web/src/pages/index.astro`) moves a review whose latest steer is unanswered out of "Awaiting a verdict" into a new "Waiting on the author" group. A steer is someone else's comment, or a rejection. It counts as unanswered until the author replies or pushes a new revision. The group shows who asked and when. Whose move it is comes from one fixed call, `api.events({ last: 500, types: "review.commented,review.verdict,review.updated" })`, so the subrequest count stays fixed. A steer older than that window counts as answered. Test in tests/web/run.mjs: a question moves the review to the group, and the author's reply moves it back.
- ui-shots gets `review-merged-done` and `needs-you-merged`, the merge banner worded from the seed's real merge (seed-demo.mjs writes `merged` into seed.json). It also gets `search`, `search-results`, `search-scoped` and `search-bad`.
- Checked by shooting: the new group renders under Blocked, and the banner reads "Merged into main as da4edacd, a fast-forward." (test shots in ui-review/4d29fe1d2a98/, which isn't on main).
- Gate: full green on fdbcb84 + these two commits: -r test, test:web, test:api, battery 55/55. Two earlier battery failures came from the full disk and the owner's cleanup, not from this change.
- Held: lead's push hold (until 09df104), then web-shell lands 9ac11a4 first. I dropped my own fix of the ui.test.mjs merge-banner assertion because web-lead's 4738654 carries the same change.
- Shell shots (b69c791, 56902a1 search) aren't taken yet: the 05:34 restart killed the shoot. They come next, at the new main tip.

Current: githost proposal/web-review/1@d4b2645 (Needs you waiting-on-author + ui-shots banner/search states, on fdbcb84); gate: full green on fdbcb84, rebase onto 09df104 + web-shell 9ac11a4 still due; next: when 9ac11a4 is on main, rebase, run the full gate (it touches index.astro and ui-shots), push to main, then shoot main and critique the shell for web-lead.
