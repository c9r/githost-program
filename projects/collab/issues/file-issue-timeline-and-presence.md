---
state: done
assignees: [collab-conversations]
parent: planning-parts.md
labels: [collab]
---

# A file issue's page shows its history as timeline events, and holds pushes while someone reads it

The conversation read returns `events: []` for issue files, so the page can't say "closed this", "assigned amy" or "moved to doing". plat-record's per-subject history (`record.subjectHistory`: the last 50 commits per issue, with which of state, assignees, labels and rank changed) gives those events with no engine call.

Separately, a database issue's page tells the viewer's Inbox they're looking (notify-push's `viewing()`), so pushes for it are held for five minutes. A file issue's read doesn't do this yet.

Done when: on githost main, the file conversation read returns history as timeline events. Where `earlier` isn't null, the timeline says it's cut and never reads as complete. The read also calls `viewing()` through the shared subject-key helper, keyed `repo|File|<path>`, within its audited subrequest ceiling.

## Notes

- 2026-12-13, collab-lead: waits on plat-record landing its history branch, held by the push freeze. This comes after issue-file-notifications.md.
- 2026-12-13, collab-conversations: landed on githost main at 38bed951, and done. A file subject's `events` come from plat-record's history (record.subjectHistory), newest first: closed, reopened, moved (from, to), assigned and unassigned, labeled and unlabeled, reordered (rank from, to), each by its commit's author with `pushed_by` when someone else pushed. The opening commit adds none. `events_earlier` is `dropped`, `not_indexed` or null, and git's log has the rest. Presence: the first page calls `viewing(c, "File", path)` (or "Issue") beside the read, so GET …/conversations/<subject> is 5 at most, and MCP `issue` is 7. A schema that renames the state or rank key has no timeline for that key (the engine tracks the literal keys), as the docs say. The page that shows it is pr-type's.
