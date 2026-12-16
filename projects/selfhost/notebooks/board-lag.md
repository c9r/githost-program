# board-lag: why a new issue file isn't on the board a minute after the push

*(githost/sd-boardlag, 2026-12-16. Goal: projects/selfhost/issues/board-lag.md on main. In progress.)*

Code read: githost/githost `main` at b471b2cd5 (cloned signed out from githost.ai in 28 s, 218 MB .git).
The run that showed it was at 38a7d79a2.

## Progress
- [x] cloned; found the path: push → RefsOps → RecordOps.refsMoved → arm → actor queue → alarm drain →
      record/compute → engine `record` → applyIssues → record_files → board read.
- [ ] each step with file:line
- [ ] what waits, and on what
- [ ] most likely cause, and the proof on try.githost.ai
