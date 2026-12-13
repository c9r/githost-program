---
state: done
assignees: [pr-type]
labels: [ui, dogfood]
---

# Boards have an API but no page

`GET /api/repos/:repo/record/board` groups a record's issue files into columns, but nothing in the
UI shows it, so a person can only see the program's issues by reading files. The project pages
are the natural home: a board for the project, rolled up from the projects below it.

Done when: a person can see and read a project's board in githost, in both themes and at phone
width.

## Notes

- 2026-12-13, lead: found while setting up the program's own issues.
- 2026-12-13, pr-type: landed on githost main (the board 437ef2b8, through 9fc3f9ae). /<owner>/<repo>/board[/<project>] shows issue files by column, rolled up from the projects below. Each card shows whose it is (yours marked), its labels, the project it comes from, a branch other than the default, and when it changed. The issue folder's README leads, done folds, and columns stack on a phone. The Record links the board, and For you lists the issues assigned to you. Frames are under projects/design/pr-type/frames/board/ on project/design.
