# views-work: status

*views-work, 2026-12-17. Owner of a Project's views pages (`/orgs/:org/projects/:n/views/:v`, `/users/…`), under design-chief.*

**Goal:** on githost main, a Project's views work end to end for a person: roadmap-ux/5 landed; New view, Save
changes, Save changes to new view, Duplicate, Rename and Delete write through the database-backed Projects model and
show on reload; board, table and roadmap looked at whole at 390 and 1440, light and dark.

**Where it stands (2026-12-18, paused for the usage limit):** five increments, each a githost branch on the one
before, none on main yet:
- `proposal/views-work/1`: roadmap-ux/5, plus New view (Table/Board/Roadmap) and the view menu (Layout, Save changes,
  Save changes to new view, Discard, Rename/Duplicate/Delete view), all through the Domain's createView/patchView/deleteView.
- `/2`: Group by, Sort by, Column by in the view menu (`sort=none` clears a saved sort).
- `/3`: the table's "+" field picker (`fields=` in the address; saved with the view).
- `/4`: every custom field (text, number, date, iteration) editable in table cells.
- `/5`: Add item takes `owner/repo#12` or an issue's/PR's address.
away.ts --all on /1 (with main of that hour): 5 of 8 green. The 3 red are main's own (test:system subrequest bounds,
web gaps.test parity anchors), except repo shard 2 (inbox-domain, tenant-domain), which is being compared on /1 vs
plain main (1c5f4a50e1). **Next:** if shard 2 fails the same on main, land /1 with land.ts, then /2…/5 in order;
then shots (tools/seed-project.ts + tools/shots.ts on a demo:team serve; never yet served: the machine's queue and
two platform restarts killed it), then archive (needs projects-api's is:archived), the header "⋯" (project-tools'
routes), reorder views (projects-api's ViewPatch.after), then removing the file-backed board's web side.

**Why the owner saw no roadmap or New view on githost.ai (parity row #38):** the route, not the deploy. On main,
"+ New view" exists only in `record/ViewTabs.astro` (the file-backed repo board). The org Project page rendered a
plain UnderlineNav of saved views, with no New view and no layout control, so the roadmap drew only for a view saved
as one or with `?layout=roadmap` typed in.

**Decided:** words are GitHub's (agreed with work-pages): Projects, views, Table/Board/Roadmap, New view, Save
changes, Save changes to new view, Discard changes, Rename view, Duplicate view, Delete view; a new view is "View
<n>". Once this lands, the file-backed repo board's views go with no redirect (design-chief agreed), and RecordHome's
"Open the board" becomes a link to the repo's Projects tab.

**Not done:** reordering views (the Project's ViewPatch has no position). GitHub drags tabs to reorder them.

**Tools:** `tools/seed-project.ts` seeds "Harbor launch" in harbor on a demo:team instance (GraphQL, as mara);
`tools/shots.ts` takes the shots at 1440/390, light/dark.
