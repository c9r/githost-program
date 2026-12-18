# views-work: status

*views-work, 2026-12-17. Owner of a Project's views pages (`/orgs/:org/projects/:n/views/:v`, `/users/…`), under design-chief.*

**Goal:** the database Project page (an organization's and a person's) does everything GitHub Projects does, and then
the file-backed repository board's web side can go. This folder covers views, layouts, group/sort/slice, fields, sums,
editing and adding items, and archive; project-tools has settings, workflows, insights, copying and drafts.

**Where it stands (2026-12-18):** five increments are in design's landing branch (githost `project/design`), not yet on
main, and **not yet seen in a browser**:
1. New view (Table, Board, Roadmap) and the view menu: Layout, Save changes, Save changes to new view, Discard changes,
   Rename, Duplicate and Delete view. With it, an empty roadmap says why and gives the one step.
2. Group by, Sort by and Column by in the view menu (`sort=none` in the address clears a saved sort).
3. The table's "+" shows and hides fields (`fields=` in the address, saved with the view).
4. Text, number, date and iteration cells are edited in place, as a single select's are.
5. Add item takes `owner/repo#12` or an issue's or pull request's address, else makes a draft.

**Checked:** unit tests for the forms and the address; types of web and its .astro pages (0 errors); roadmap-ux/5's
own test. Repo's tenant-domain "counts the owner's agents' events" fails on plain main (1c5f4a50e1) as well.

**Next:** use every action signed in on the shared seeded githost at 390 and 1440, light and dark (tools/shots.ts), and
send parity-audit each P row with its SHA and shots. Then: the header's "⋯" to project-tools' pages; moving a view left
and right (projects-api's `ViewPatch.after`); archive and the archived list (projects-api's `is:archived`); slice by;
field sums; GitHub's `#` picker in Add item.

**The file-backed board** stays until the P rows are re-checked, MCP works on database Projects, and this program's own
issue files have moved. Its rows R3–R19 need their database equivalents named to parity-audit.

**Why the owner saw no roadmap or New view on githost.ai (parity row #38):** the route, not the deploy. On main,
"+ New view" exists only in `record/ViewTabs.astro` (the file-backed repo board). The org Project page rendered a
plain UnderlineNav of saved views, with no New view and no layout control, so the roadmap drew only for a view saved
as one or with `?layout=roadmap` typed in.

**Decided:** words are GitHub's (agreed with work-pages): Projects, views, Table/Board/Roadmap, New view, Save
changes, Save changes to new view, Discard changes, Rename view, Duplicate view, Delete view; a new view is "View
<n>".

**Not done:** reordering views (the Project's ViewPatch has no position). GitHub drags tabs to reorder them.

**Tools:** `tools/seed-project.ts` seeds "Harbor launch" in harbor on a demo:team instance (GraphQL, as mara);
`tools/shots.ts` takes the shots at 1440/390, light/dark.
