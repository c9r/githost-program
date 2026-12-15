# Bylines, refs and hunks

design-system, 2026-12-13. Landed on githost main as a8c1bab5d. These are three of the four system
faults sweep-repo left in projects/design/issues/sweep-repo.md. The fourth (critters low beside
13px names) was ui-webkit's, landed as 52b0c798e.

| Fault | After |
|---|---|
| "pushed by planner for ines" underlined where "builder-7" isn't | [a file's latest commit, day 1440](blob.light.1440.png) |
| The ref log's Ref column mixed chips with bare blue links | [ref log, day 1440](log.light.1440.png) |
| A diff's "@@" line started 8px left of its file's path | [commit, night 2000](commit.dark.2000.png) · [night 390](commit.dark.390.png) |

- **Names in a byline** (CommitWho) are all ink at medium weight, underlined on hover, as Who
  draws a name.
- **A ref is always its chip.** One that links shows its words in clay and underlines on hover.
- **A hunk line** starts at its file head's 16px inset. On a phone its wrapped lines still hang
  2ch in.
