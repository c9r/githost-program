# The file board and the database Project: one or both?

*views-work, 2026-12-19. Written at lead's request, before anything is removed. The removal is on hold.*

## What each is

- **The file board** (`/<owner>/<repo>/projects/board`, R2–R15 in research/parity/record-projects.md): a
  repository's issue files (`issues/*.md`, `projects/*/issues/*.md`) drawn as cards, their column the file's
  `state:`, saved views in `views.yaml`, columns from `schema.yaml`. Every change on it is a commit by the
  person who made it.
- **The database Project** (`/orgs/<org>/projects/<n>`, `/users/<user>/projects/<n>`, P1–P29): GitHub's
  Projects v2, its items numbered issues and pull requests from any repositories, its fields and views stored
  in the Projects Domain, reached through the page, REST, GraphQL and MCP.

## Who uses which (measured 2026-12-19, on what views-work can read)

- **githost/program uses the file board every day:** 425 issue files (285 done, 114 todo, 22 doing, 4 other),
  the default schema, no views.yaml. Agents change a card's column by committing its file, and read the board
  through MCP's `board` and `schema` tools.
- **githost/githost** has a record config but no issue files: nothing on its file board.
- Every other repository on githost.ai is unread: counting them needs an administrator (asked of platform-head).
- The database Project is what githost's own pages, REST, GraphQL and MCP offer people for planning across
  repositories, at parity with GitHub's.

## What the file board gives that a database Project doesn't

1. **The plan lives in the repository.** Cloned, branched, diffed, reviewed in a pull request, reverted, and
   read by any tool or agent with a checkout and no API. An agent plans the way it codes.
2. **Every change is a commit by its author,** with the same history and blame as the code.
3. **Plans on a branch:** a project's branch can move its own cards, and the board shows where each stands.
4. **Status, plan and board together:** a project's STATUS.md, plan and issues sit in one folder, and the
   record pages show them as one. The front page sells this: "each project's status, plan and board, built
   from files in the repository your agents already use."
5. **Nothing to set up:** a repository with issue files has a board.

## What a database Project gives that the file board doesn't

Items from many repositories, and pull requests; typed fields (number, date, iteration, single select) with
sums, slices and a roadmap of dates; issues people already have; GitHub's API, so GitHub's tools and
people's habits work unchanged; per-item access with redaction; workflows and charts.

## The case for removing the file board, weighed

- **Two mechanisms for one job.** Both are "a board of work with views". People and agents meet two
  Projects UIs that look alike and behave differently (different menus, different saved views, different
  roadmap), and a repository's Projects tab has to explain the second. This is real, but it's a cost of the
  *pages* being separate, not of the files.
- **Double upkeep.** Two view systems, two roadmaps, two filters, two sets of parity rows (R2–R15 and P5–P23).
- **Drift if copied.** Copying a file board into a Project (the carry-over) makes two boards that disagree
  within hours, since agents commit states all day (design-chief's point). So a copy is the worst option.
- **Against:** the files are the program's own way of working and a front-page promise; removing the board
  breaks both, and GitHub lacking it isn't a reason.

**The reason doesn't hold for removing the file board.** It holds only for having two separate board UIs.

## What I recommend instead

**One Projects UI, two sources.** Draw a repository's file board with the database Project's components:
the same table, board and roadmap, view menu, group, sort, slice and filter. The items are its issue files,
the Status field is the file's `state:` from `schema.yaml`, and its views are `views.yaml`. Every write stays
a commit by its author. Nothing is copied, so nothing drifts, and the files stay the source.

- People learn one board. The file board gains what the Project page has (slices, sums, Then by, the picker,
  touch and keyboard moves, the roadmap's drag), and the two parity tables become one.
- The front-page promise stays true, and gets stronger.
- MCP's `board` keeps taking a repository and reads the same thing.
- The old board's own components (BoardTable, BoardRoadmap, ViewTabs, the column menus) are what go, and
  their code, not the feature.

What it costs: a source interface under the Project's layouts (read a page of items, its fields and views;
write a field or a view), so the layouts don't care where rows come from. The Grid the layouts read is
already a plain shape (lib/projects/projects-grid.ts), and the file board's reads are already bounded
(one engine read for views.yaml, a page of issue files).

## Decided

design-chief, after lead's question, 2026-12-19: the removal and the carry-over are off. R2–R15 stay, and their
pages come into the current design using the same board parts as database Projects, so a repository shows one
kind of board whatever it's built from. No converter; MCP's `board` stays as it is.

## The source: how a file board becomes a Grid (views-work, 2026-12-19)

**The seam is the Grid, not the components.** apps/repo/src/projects/projects-grid.ts builds a Grid with a
pure function from `{project, fields, view, query, items, role, views}`: filter, sort, groups by columns,
paging, slice, sums. So the file source doesn't re-implement any of that. It translates a repository's
record into that input, inside the Repo (the record aspect, which already holds the issue-file index and
answers the board in one read), and calls the same function. The web draws the result with the same
ProjectView, TableLayout, BoardLayout and RoadmapLayout, so a repository shows one kind of board.

**Translation, record → Projects shapes:**
- **Item** (`ItemVal`): an issue file, its `itemId` the number reserved for it (RecordNumbers.fileAt, the
  number on its issue page), `type: "Issue"`, title, state open/closed from the schema's closed state,
  assignees and labels by name, parent and children, `updatedAt` from its last commit. An issue file without a
  number yet isn't drawn as an item, and is counted in a note instead (the index assigns numbers).
- **Fields** (`FieldVal`), fixed ids so a view in views.yaml keeps meaning the same thing: Title, **Status**
  (single select whose options are the schema's state values, in its order with the closed state last; an
  option's id is the state value itself, since option ids are strings; colour, description and limit from
  `x-githost.columns`), Assignees, Labels, **Project** (the folder, single select), Parent issue, Sub-issues
  progress, **Start** and **Due** (date fields from the schema's keys), and a number field per schema `sums`
  key. Ids derive from the key, so adding a sum key doesn't renumber the others.
- **Views** (`ViewVal`): each views.yaml view, its number its place in the file, its settings turned from
  names into the fields above (`group: assignee` is vertical grouping by Assignees, `sort: -due` sorts by Due
  descending, `fields`/`hide` are visible fields, `query` is the filter, which the Project filter already reads
  as `assignee:`, `label:`, `status:`, `is:open`). An inherited views.yaml shows as the views it gives, with its
  warnings. A repository with no views.yaml gets one Board view by Status.

**What it reads: the derived rows, never the files (agreed with architect, 2026-12-19).** The grid read
(`apps/repo/src/record/record-grid-read.ts`, GET /record/board/grid) reads the record's index:
`record_files`, which the push step writes from each push, through the same `BOARD_ALL` query the old
board and the roadmap list already use. It never opens an issue file itself. So the record keeps one reader
of issue files, the push step, and every page reads what that step derived. Three reasons: a page read has
to stay a fixed number of subrequests, and reading files through the engine grows with how many there
are; the index already settles what a page can't (parents resolved across folders, numbers reserved,
branch state); and when §4 adds the file issue's typed rows (issue, field, value, named by schema.yaml),
`readCards`/`factsOf` is the one place that changes from `front` to those rows. Nothing above it changes.
The only engine read is views.yaml, which the index doesn't hold, as RecordViews already does.

**Writes stay commits by their author.** The page posts the same ops; for a file-sourced board the page's
writer turns them into the record's existing writes, and refuses what a file board can't hold:

| op | file board write |
|---|---|
| `move` (to a column, before or after) | `moveCards` (one commit to the card's file on its branch; rank renumbering as now) |
| `set` Start or Due, or a roadmap drag | `moveCards` with `start`/`due` |
| `set` Status | `moveCards` to that state |
| `set` Assignees | the card's reassign, as the old board's lane drop does |
| `view-new`, `view-save`, `view-copy`, `view-rename`, `view-delete`, `view-move` | `changeViews` (one commit to views.yaml, against the blob read) |
| a Status option added, edited, limited or deleted (the board's column menu) | `addBoardColumn`, `editBoardColumn`, `deleteBoardColumn` (commits to schema.yaml) |
| `add` with a title | a new issue file in the column's state (`openIssueFile`), as New issue does |
| `add` an existing issue, `add-batch`, `field`, `archive`, drafts | not offered on a file board (see below) |

`expect` is the item's `updatedAt`, which the record checks against the file's last change, so a stale move is
refused as now. Every write's message says it's a commit by its author ("Moved “Warm the tile cache” to Doing,
as a commit by you to orbit/projects/geocoding/issues/warm-tiles.md"), and the view bar says once, in words,
"Changes here are commits to <repo> by you", for anyone who can write.

**What the page learns about its source:** `LayoutProps.can` grows to say what this board takes: `fields`,
`archive`, `drafts`, `addExisting`, `columns` (edit the Status options). A file board says false to the first
four and true to `columns`. A database Project says the reverse for `columns` today. The layouts hide what
`can` says no to, which is how a reader's page already loses its controls.

**Bounds:** the read is one call to the Repo (the record's board read already holds up to 2,000 issue files,
and says so past that), plus the page's directory call: within the file board's current 8. A write is the
record's existing write, at its existing 15.

**When issue files become issues everywhere** (product-head, requirements.md §5): an issue file becomes a
Project item a database Project can hold too. The translation keeps `itemId` the issue's number, and a
row's facts are the same `GridRow` either way, so nothing in the layouts assumes a row's source.

## R2–R15: each on the new page, or retired with its reason

| Row | On the new page as |
|---|---|
| R2 the folders' board, columns by state, lanes by assignee | Board view by Status, grouped by Assignees |
| R3 the project picker, each project's board | Project as a field: a board filtered to one project (`project:billing`), its own address under /projects/<path> kept; the picker as the slice panel by Project |
| R4 saved views as tabs | the view tabs, from views.yaml |
| R5 New view | New view (commit to views.yaml) |
| R6 changed-view dot, Save, Discard | the same, Unsaved changes |
| R7–R10 rename, duplicate, move, delete a view | the tab's menu |
| R11 board, table, roadmap; group and sort | the three layouts, Group by, Sort by, Then by |
| R12 columns: add, limit, describe, delete | the board column's menu, editing schema.yaml |
| R13 move a card by menu, keyboard, drag | Move menu, keyboard, drag |
| R14 roadmap: zoom, drag, dates | the roadmap's zoom, drag and dates (Start, Due) |
| R15 filter: query box and its menus, Display | the filter box and field menus; Display as the fields menu |

Kept as they are, since they aren't the board: per-card branch state (`diverged`, `held`) shows on the card
as now (a row fact), the folder README above the board, and the pending notice while the index rebuilds.
Nothing retired so far. Anything that turns out not to fit is named here with its reason before its old
component goes.

**Order:** (1) the translation and the Grid read in the record aspect, with tests over a fixture repository;
(2) the file board route drawing ProjectView from it, read-only, behind its own address until it matches the
old board row by row; (3) the writes; (4) switch `/projects/board` and `/projects/<path>` over, and only then
remove BoardTable, BoardRoadmap, ViewTabs, the column menus and the board's page code.
