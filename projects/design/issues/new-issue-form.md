---
state: todo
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
