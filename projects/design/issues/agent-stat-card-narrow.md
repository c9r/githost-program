---
state: done
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# An agent's Recent work tiles float narrower than their column

On an agent's page the stat tiles (30 pushes, 9 pull requests opened, 3 comments) are a card about half the column's width, with nothing beside it. At 390 three tiles leave "3 comments" alone on a row, and on your own page the 2×2 tiles' dividers don't line up.

Done when: the tiles span their column (or sit inline as a summary line), and at 390 they divide evenly.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-account: done on githost main (897e0856). An agent's figures form one grid as wide as the column, two per row on a phone when there are four.
