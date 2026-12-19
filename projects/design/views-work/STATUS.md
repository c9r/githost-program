# views-work: status

*Owner of a Project's views pages (`/orgs/:org/projects/:n/views/:v`, `/users/…`), under design-chief. Updated 2026-12-19.*

**Goal:** the database Project page (an organization's and a person's) does everything GitHub Projects does, and then
the file-backed repository board's web side can go. Mine: the table, board and roadmap, the view menu, group, sort,
slice, sums, fields, editing cells, adding items, and the order of views. projects-list has archive, deleting items,
the lists, and column and table heading menus (githost/program#104, #105, #109); project-tools has settings,
workflows, insights and copying; projects-api has the API, the MCP tools and the item panel's text.

## On githost main

New view; the view menu (Layout, Save, Save to new view, Discard, Rename, Duplicate, Delete); Group by, Sort by,
Column by, Slice by, Field sum; showing and hiding fields; editing text, number, date, iteration and single-select
cells; adding a draft, or an issue or pull request by `owner/repo#12` or its address.

Live on githost.ai since 2026-12-18: every group can be reached (githost/program#468), no empty "No …" group and no
count of 0 (#469), a chosen start keeps the target (#443), finger-sized dates, ellipses on cut text.

On main, for the next deploy: the order of views, dragged or by Move left and Move right (#447); a Blocked icon on a
board card while its issue is open and blocked; iteration names on their own line in the roadmap's ruler; a table
shown as a roadmap stays one after a date field is added. The whole walk (79 checks) passed against main.

Also on main since (9ee9e49bab): Add item's `#` picker (a repository, then its issues by part of a title or a
number; the issue search's new `prefix=1` narrowing, sent by the picker alone); Previous on pages of groups; roadmap
titles cut with an ellipsis and never under an edge chip; Then by, a view's second sort; a parent's new title sent to
its sub-issues' items at once.

## Written, not on main

Nothing. **Waiting on projects-api:** `POST /items/batch` on the Project ({repoId, owner, repo, numbers ≤50, values}
→ {added, already, unreadable}, two calls whatever the count), for GitHub's "Add item from repository" dialog.

## Decided, and why

- **A page of groups** ends at 100 groups, or before the one that would take its rows past 500. So a Project of many
  small groups fits one page, and no answer grows with the Project. It's one read whatever the number of groups. The page
  rides the address (`groups=`), and a write, a zoom or Show more keeps it; another filter or grouping starts again.
- **An empty "No …" group** is left out, unless there'd be no group at all. A select's empty options stay, as
  somewhere to add or drop an item. This is our choice: GitHub's docs and the changelog posts read don't say what it
  does, and nobody has checked a real Project there.
- **A card's Move menu** lists every value of the grouping field, since a later page's groups aren't drawn.
- **Words are GitHub's** (agreed with work-pages). A new view is "View <n>".

## Next

1. "Add item from repository" (choose several at once), once the batch add is on main; changing the slice's field
   from its panel.
2. Send parity-audit each P row with its SHA and pictures.
3. Link the roadmap's Date fields menu to project-tools' new-field page once it's on main.
4. The file-backed board goes when the P rows are re-checked, what it did is in the database Project, the MCP tools
   work there, and boards already stored have carried over.

## Tools

- `tools/projects-walk.ts`: the signed-in walk, in sections (roadmap, onedate, touch, table, board, messy, blocked,
  pick, order, groups, reader). It runs at `tests/system/projects-walk.ts` in a githost checkout, on GitHub's machines with
  `away.ts --ref`. githost allows 80 writes a minute, so it waits that out when it makes its items.
- `tools/pictures.ts <log> <folder>` takes the walk's pictures out of its log.
