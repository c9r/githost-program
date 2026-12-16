---
state: todo
assignees: [sd-boardlag]
labels: [githost, board]
---

# A new issue file isn't on the board 61 s after it's pushed

On a full-size local run of githost at 38a7d79a2 (sh-sysdog, 2026-12-15), an issue file pushed to the
default branch of a record-sized repository still wasn't on its board 61 s later, although the
repository's queue was short. Nobody has found why.

**Done when:** projects/selfhost/notebooks/board-lag.md on `project/selfhost` says, from githost's code
on `main` (githost/githost), every step from a push that adds `projects/x/issues/y.md` to the board
showing it, with file:line for each, which of them can wait and on what, and the most likely cause of a
delay of a minute or more, with what would prove it on try.githost.ai. If you find a bug, say how
you'd fix it.
