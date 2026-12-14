---
state: todo
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# Activity feeds that say "newest first" aren't in time order

/activity and an agent's Latest activity run 16, 16, 37, 37, then 10, 11, 17 min ago; /activity puts "10 min ago" after "1 h ago". The page says newest first and the live bar says new events appear at the top, so the order reads as wrong data. It may be the seed (events written in one order while the dev clock is moved), or the feed sorting by sequence while showing another time (a release's tag date): find which.

Done when: the feeds read in time order on the demo seed, or the seed is fixed so it can't show otherwise.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
