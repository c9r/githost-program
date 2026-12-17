# frames-4: menus, Activity's Older pages, line comments, minor rows (lists-paging, 2026-12-14)

Proposal 4 (`proposal/lists-paging/4`, on top of proposal 3, which landed at 55a73c931).

- `activity-older.*`: Activity's pager. The live page is the newest 50. `?before=<id>` is the 50
  before that event, read with one call through `GET /api/events?last=50&before=` (ours, in
  docs/api/events.md). It isn't live, and Newest returns to the live page. An agent's activity tab
  works the same way.
- The issues list's label, assignee and milestone menus get MenuFilter (labels_q, assignees_q,
  milestones_q) once a menu has more than its first 100, as the sidebar's do. While the labels
  menu is searched, the rows' label colors come from one more unfiltered read (9 subrequests,
  ceiling 10).
- New issue: where labels, people or open milestones run past 100, the checkboxes become a typed
  field with the first 100 as suggestions (a datalist). The API says if a name is wrong.
- Files tab: line comments come 100 at a time (`comments_page`). A line in the file tree says
  "Line comments 101–200 of N on their lines · Earlier · Later" (8 subrequests, ceiling 8).
- Minor rows:
  - Hand to… takes a typed login past 100 people.
  - Messages and account notices count "20+" when the read is full.
  - Recent notes says "The newest 6 of N changed lately" and links to History.
  - Repository invitations read 100, and say so past that.

- `issues-labels-menu.*`: the issues list's Label menu searched for "area-12" (10 of 130 labels match).
- `new-issue-assignees.*`: new issue on crowd (121 collaborators). Assignees is a typed field, with the first 100 as suggestions.

The gate on proposal 4 (rebased on main): fmt, lint and tsc (with .astro) pass. ui and web passed before
the last rebase, except session-live at 390, which overflows on main too, on a page this doesn't touch.
