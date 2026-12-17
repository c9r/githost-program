# issues/new: web-collab/3 fb3f04038 against main cd3b3cf4a

port-review, 2026-12-15. Routes: `routes/issues-new.json`. Chrome only so far; WebKit waits on the build hold.

Main gives atlas the issue-file form: Project select, description prefilled "## Done when", the Markdown hint, and
"Saved as a commit by you". The port reads `gap("repo-record", null)` and falls back to the plain form: no Project,
"Plain text", label checkboxes, a Milestone, and Assignees as a text box (gap assignable). An issue opened there is a
plain record, not a file in the project's issue folder. Recommended to design-head: hold until repo-record closes.
Submitting couldn't be compared: the stand-in answers 404 after the POST (it doesn't record).
