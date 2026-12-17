# views-work: status

*views-work, 2026-12-17. Owner of a Project's views pages (`/orgs/:org/projects/:n/views/:v`, `/users/…`), under design-chief.*

**Goal:** on githost main, a Project's views work end to end for a person: roadmap-ux/5 landed; New view, Save
changes, Save changes to new view, Duplicate, Rename and Delete write through the database-backed Projects model and
show on reload; board, table and roadmap looked at whole at 390 and 1440, light and dark.

**Where it stands:** githost `proposal/views-work/1` carries roadmap-ux/5 (merged cleanly onto main) and the view
writes (`ProjectViewTabs.astro`; `op=view-*` in `lib/projects/project-write.ts`, parsed in `moves.ts`). It isn't on
main yet. The unit tests for the forms pass. Typecheck is clean in the files I touched; `src/lib/docs/pages.ts` has
4 errors this branch doesn't cause. Not yet looked at served: waiting on a machine turn behind the /agents work.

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
