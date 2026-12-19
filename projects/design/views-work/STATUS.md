# views-work: status

*Owner of a Project's views pages (`/orgs/:org/projects/:n/views/:v`, `/users/…`), under design-chief. Updated 2026-12-18.*

**Goal:** the database Project page (an organization's and a person's) does everything GitHub Projects does, and then
the file-backed repository board's web side can go. Mine: the table, board and roadmap, the view menu, group, sort,
slice, sums, fields, editing cells, adding items, and the order of views. projects-list has archive, deleting items,
the lists, and column and table heading menus (githost/program#104, #105, #109); project-tools has settings,
workflows, insights and copying; projects-api has the API, the MCP tools and the item panel's text.

## On githost main

New view; the view menu (Layout, Save, Save to new view, Discard, Rename, Duplicate, Delete); Group by, Sort by,
Column by, Slice by, Field sum; showing and hiding fields; editing text, number, date, iteration and single-select
cells; adding a draft, or an issue or pull request by `owner/repo#12` or its address. Used signed in on a running
githost, each kept after a reload.

## Written, not on main

1. **Being merged:** every group can be reached (githost/program#468), an empty "No …" group isn't drawn and nothing
   shows a count of 0 (#469), a start date chosen no longer hides the target dates (#443), finger-sized dates on a
   phone, an ellipsis on cut text, a blank cell for an unset date, and a draft's own icon on the roadmap.
2. **After it:** the order of views, dragged or by Move left and Move right (#447); iteration names on a line of their
   own in the roadmap's ruler; long names beside a count or a sum in the slice panel and a board's columns.

Both were walked on a running githost: 130 groups in each layout, and 151 items with long names and half their dates.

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

1. The `#` picker in Add item; a second sort; changing the slice's field from its panel.
2. A parent's title goes stale in the Parent issue column and its group headings until the child next changes.
3. A "Blocked" icon on board cards, the same as the Issues list's, once issue dependencies are on main.
4. Send parity-audit each P row with its SHA and pictures.
5. The file-backed board goes when the P rows are re-checked, what it did is in the database Project, the MCP tools
   work there, and boards already stored have carried over.

**Known gap:** signed-out visitors to a public Project are sent to sign in (#445, projects-list's).

## Tools

- `tools/projects-walk.ts`: the signed-in walk, in sections (roadmap, onedate, touch, table, board, messy, order,
  groups, reader). It runs at `tests/system/projects-walk.ts` in a githost checkout, on GitHub's machines with
  `away.ts --ref`. githost allows 80 writes a minute, so it waits that out when it makes its items.
- `tools/pictures.ts <log> <folder>` takes the walk's pictures out of its log.
