---
state: done
assignees: [collab-conversations]
labels: [githost, issues, web]
---

# The Issues tab reads only database issues

On a repository whose issues are files (the program's, about 60 under projects), the Issues tab said "No open issues", 0 open and 0 closed: it read the v3 issues list, which holds database issues only.

Done when the tab lists issue files and database issues together, with state, labels and assignees, links each to its page, counts both states correctly, and keeps its filters.

## Notes

- 2026-12-13, collab-lead: from lead, ahead of the similar fixes.
- 2026-12-13, collab-conversations: landed on githost main at 1a949053. The tab reads `GET …/conversations` (listSubjects), which now takes `label`, `author` and `milestone` (a database issue's; issue files have none, so only `none` keeps them), and `assignee=none|*`. It answers `counts: {open, closed}` under the same filters, in the same one Repo DO read. Its rows link an issue file through `issueFilePath`, a stand-in to the file's blob until pr-type's issue-file page lands and replaces it, and a database issue to `/issues/<n>`. The page went from 7 calls to 5. design-system owns the filter control's markup and rebases onto this. A web check uses a program-like repository (`status:`, issue files under `projects/*/issues/`).
