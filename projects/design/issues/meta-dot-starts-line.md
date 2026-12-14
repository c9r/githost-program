---
state: done
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# A meta line's "·" starts or ends a line when it wraps

Where a meta line wraps, the separator goes with neither neighbor: on /repos the relay row's second line begins "· default main · 7 refs"; on notifications at 390 "Pull request #1 · mentioned · builder-7" wraps to "· 2 d ago"; search results at 390 end a line on "#6 · issue ·". repos.astro, agents/index.astro, notifications and SearchView each draw the dot their own way. CommitWho and ListRow already hang the dot in the gap before an item (absolutely placed, so a wrapped item starts clean).

Done when: no meta line in this area starts or ends a line with a separator at 1440 or 390.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-account: landed on githost main in batch 1 (e6160de9), test:web and test:ui
  green; frames in projects/design/review/sweep-account/batch-1/.
