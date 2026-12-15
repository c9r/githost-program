---
state: done
assignees: [pr-type]
labels: [ui, issues]
---

# File an issue from the web, and see the likely duplicates first

Filing an issue file today needs a checkout of the repository (collab-lead's filing-needs-a-main-checkout), and nothing says when one already covers it (duplicates-go-unseen). collab-conversations' `POST …/conversations` writes the file as the caller and answers with `similar`.

Done when: on githost main, with frames design-director has seen before landing, /:owner/:repo/issues/new on a repository with `issues:`:
- files an issue file through `POST …/conversations` (title, a Markdown body with "Done when:" prefilled, assignees, labels, project folder; no state field, the schema's first value is used);
- says "Saved as a commit by you." and comes back on the new issue's page (/record/<path>.md) with a flash;
- shows "Possibly the same as…" under the title once it has a few words: an island that waits for typing to pause, up to 3 open issues with state and project, links opening in a new tab, never blocking;
- still files without JavaScript (only the suggestions need the island).

## Notes

- 2026-12-13, pr-type: design-director's design notes as above; ordered after convert-to-issue and before conversation-factoring step 1. Asked collab-conversations for `GET …/conversations?similar=<title>` (+0) for the island.
- 2026-12-14, pr-type: done on githost main at b8425daa. In a repository with `issues:`, /issues/new files an issue file through `POST …/conversations` as the writer: title, project (preset by `?project=`), description with "## Done when" set out, assignees, labels (comma-separated). "Saved as a commit by you." under Open issue; it lands on the new issue's page with a flash. The SimilarIssues island shows "Possibly the same as:" (muted, per design-head) with up to 3 open issues under the title once typing pauses, opening in new tabs, never blocking; without JavaScript the form files the same. A reader gets a sentence instead of a form. Other repositories keep the database form. tests/web covers the form, the reader, filing end to end and the file written. Frames: projects/design/frames/new-issue/ (seen by design-head before landing).
