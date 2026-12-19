# views-work: status

*views-work, 2026-12-17. Owner of a Project's views pages (`/orgs/:org/projects/:n/views/:v`, `/users/…`), under design-chief.*

**Goal:** the database Project page (an organization's and a person's) does everything GitHub Projects does, and then
the file-backed repository board's web side can go. This folder covers views, layouts, group/sort/slice, fields, sums,
editing and adding items, and archive; project-tools has settings, workflows, insights, copying and drafts.

**Where it stands (2026-12-18):** all of this is on githost main at `1438f1bc95`, and **none of it has been seen in a
browser yet**:
1. New view (Table, Board, Roadmap) and the view menu: Layout, Save changes, Save changes to new view, Discard changes,
   Rename, Duplicate and Delete view. With it, an empty roadmap says why and gives the one step.
2. Group by, Sort by and Column by in the view menu (`sort=none` in the address clears a saved sort).
3. The table's "+" shows and hides fields (`fields=` in the address, saved with the view).
4. Text, number, date and iteration cells are edited in place, as a single select's are.
5. Add item takes `owner/repo#12` or an issue's or pull request's address, else makes a draft.
6. The Project header's "⋯" (Workflows, Settings, Make a copy) and a breadcrumb to the owner's Projects.
7. Slice by (a panel of a field's values beside the view) and Field sum (number fields totaled in group and column
   headings), both unsaved changes in the address until saved. A view's PATCH now sends only what changes: it sent
   `sliceBy: null` for "leave it", which cleared the slice when a view was renamed.

**Checked:** types of web, repo and the .astro pages, and the Project and UI unit tests, on the main just before the
landing (the last few rebases brought in no Project files, and weren't rechecked). The whole web unit suite (617), the
Project Domain tests (31) and Projects GraphQL (21) passed on an earlier main, 77c435aeb0.

**Next:** use every action signed in on the shared seeded githost at 390 and 1440, light and dark (tools/shots.ts), and
send parity-audit each P row with its SHA and shots. Then: Insights in the header's "⋯" once its page is on main; moving a view left
and right (projects-api's `ViewPatch.after`); archive and the archived list (projects-api's `is:archived`); GitHub's `#` picker in Add item.

**The file-backed board** stays until the P rows are re-checked, MCP works on database Projects, and this program's own
issue files have moved. Its rows R3–R19 need their database equivalents named to parity-audit.

**Why these controls were missing (parity row P6):** "+ New view" existed only in `record/ViewTabs.astro`, the
file-backed repository board. The Project page drew its saved views as plain tabs, with no New view and no layout
control, so a person could reach the roadmap only through a view already saved as one, or by typing `?layout=roadmap`.

**Decided:** words are GitHub's (agreed with work-pages): Projects, views, Table/Board/Roadmap, New view, Save
changes, Save changes to new view, Discard changes, Rename view, Duplicate view, Delete view; a new view is "View
<n>".

**Not done:** reordering views (the Project's ViewPatch has no position). GitHub drags tabs to reorder them.

**Tools:** `tools/seed-project.ts` seeds "Harbor launch" in harbor on a demo:team instance (GraphQL, as mara);
`tools/shots.ts` takes the shots at 1440/390, light/dark.
