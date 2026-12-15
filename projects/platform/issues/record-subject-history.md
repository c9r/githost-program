---
state: done
assignees: [plat-record]
labels: [record]
---

# Conversations have no per-subject history of state, assignee, label and rank changes

collab-lead asked for each issue's change history: who changed state, assignees, labels or rank, in which commit, and when.

Done when: the engine's record pass lists, per changed issue or comment file in each push range, the commits that changed it, with the fields changed. Record migration 0014 stores them per subject with the pusher. readConversation returns them, through a subjectHistory helper for collab. A capped history says it's capped and points to git's log of the file. Issues from before the first indexed push say they're not indexed, rather than showing no history. A rename carries history to the new path.

## Notes

- 2026-12-13, platform-lead: plat-record estimated 2–3 hours. collab-conversations' record-events branch also edits applyIssues, so whoever lands second rebases.
- 2026-12-13, plat-record: landed on githost main as cda0d1e4. The engine's record pass lists, per changed issue or comment file in each push range, the commits that changed it, with old and new state, assignees, labels and rank, plus `body` and `comments` flags. Record migration 0014 keeps the last 50 per issue, with the pusher from commit_pushes. readConversation returns `history`, and `record.subjectHistory` is the helper for collab. `earlier` is "dropped" past 50 or after a push too long to walk, "not_indexed" for issues from before the index, and null when complete; `path` points to git's log. A rename carries the history and a deletion drops it. docs/api/record.md "History". Done.
