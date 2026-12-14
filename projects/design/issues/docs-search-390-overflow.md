---
state: done
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# Docs search is wider than a phone

/docs/search?q=review at 390 is 426px wide: a hit titled with an API path that has no spaces
(`GET|POST /api/repos/:repo/pulls/:number/reviews, …`) sets the min-content width of the results
grid, and every hit, snippet and the page with it run off the right edge.

Done when: docs search fits 390 with any query (the shot gate's width check passes on it).

## Notes

- 2026-12-13, sweep-account: the results are one `minmax(0, 1fr)` column, a hit's link is capped
  at its width, and its title and snippet break anywhere if they must.
- 2026-12-13, sweep-account: landed on githost main in batch 1 (e6160de9), test:web and test:ui
  green; frames in projects/design/review/sweep-account/batch-1/.
