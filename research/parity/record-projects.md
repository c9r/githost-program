# The file-backed record and the Projects model

Area: a repository's record as files (status, plans, issues as files, boards, saved views in
`views.yaml`, the roadmap, the record pages under a repository), and the database-backed Projects
model (`/orgs/<org>/projects/<n>`, `/users/<user>/projects/<n>`, its views, and GitHub's Projects v2
API), plus what GitHub Projects does that githost's Projects page implies.

Baseline: githost main `884a0e5a04`, served locally as the split system (`pnpm demo:system`), seeded
with the demo story, signed in as ines (a person with agents) by the session her Orbit SSO sign-in
made. Old path: the tree before the old gateway was removed. The demo seeds no database Project, so
one was made through the page ("Parity launch", geo's #1) and filled through GraphQL as an agent
would: fields of each kind, issues, a pull request, drafts, three views.

**Status of this file: first pass. Rows marked "not yet checked" have not been exercised.**

## The headline

- **The two halves don't meet.** The repository's file-backed board (`/<owner>/<repo>/projects/board`)
  still has everything the old path had: saved-view tabs from `views.yaml` with "+ New view", Save,
  Rename, Duplicate, Move and Delete, board/table/roadmap layouts, lanes, the filter and its menus.
  The database Project page people land on from the Projects tab
  (`/orgs/<org>/projects/<n>/views/<v>`) has view tabs, a filter box and "Add item", and nothing
  else a person can press to shape the view: no "+ New view", no view menu, no Save, no layout
  switch, no group, sort, slice or field controls, no project settings.
- **Much of the Projects model works underneath, and only the address bar or the API reaches it.**
  Grouping, sorting, board columns by any single-select field, the board and roadmap layouts, and
  the roadmap's date fields, zoom and markers all answer to URL parameters, and the page then says
  "Unsaved changes" with Discard and no Save. GraphQL makes fields of every GitHub kind but
  multi-select, makes, renames and deletes views, adds issues, pull requests and drafts, sets values,
  archives items. A person on the page can do almost none of that.
- **No list of Projects outside a repository.** `/orgs/geo/projects` and `/users/ines/projects` are
  404, so an org's or a person's Projects can be reached only from a repository they're linked to
  or by typing the number.

## Rows: the file-backed record (repository pages)

| # | Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|---|
| R1 | Record home: the repository's status, open questions, projects and recent changes | `/<repo>/record`, RecordHome | works | `/geo/orbit/record` redirects to the Overview, which shows STATUS.md's words, "Open questions", each project's line, the changes and "Assigned to you" with due dates. | | design |
| R2 | The folders' board: every project's issues, columns by state, lanes by assignee | `/<repo>/projects/board` (and `/board`, which redirects) | works | `/geo/orbit/projects/board` drew 12 of 16 issues in lanes builder-7, ines, ledger-bot, pat, planner, scout and "No one assigned", columns Todo / Doing / Blocked / Waiting / Done with counts, "Part of …" parents, due dates and labels. | | design |
| R3 | Project picker and each project's board | ProjectPicker, `/<repo>/projects/<path>` | works (picker), board per project not yet checked | The picker lists Every project, Billing (4 open) and Geocoding (6 open) with their status lines, each linking its board. | | design |
| R4 | Saved views as tabs, from `views.yaml` | ViewTabs, `issues/views.yaml` | works | Eight tabs from orbit's views.yaml (Team backlog … Done), each with its layout's icon. | | design |
| R5 | "+ New view" (named first, from this view or blank) | ViewTabs `view-add` | works | Clicked New view, named it, Enter: a tab appeared, the page said "Added the view … as a commit by you", the tab survived a reload, and views.yaml on main gained the entry. | | design |
| R6 | Changed-view dot, Save, Discard | ViewTabs, views-page.ts | works | Adding `layout=table` to the address drew the dot and Save; Save committed ("Saved … as a commit by you") and the view reopened as a table. | | design |
| R7 | Rename view | ViewTabs `view-rename` | works | Renamed through the ▾ menu; the tab and its slug changed after the commit. | | design |
| R8 | Duplicate view | ViewTabs (`view-add` from this view) | works | Duplicated; a third tab appeared. | | design |
| R9 | Move view left / right | ViewTabs `view-move` | works | Move left swapped the two tabs, as a commit. | | design |
| R10 | Delete view (confirmed) | ViewTabs `view-delete` | works | Deleted both probe views; views.yaml was back to its eight entries. | | design |
| R11 | Board, table and roadmap layouts on the folders' board | board-page.ts, BoardTable, BoardRoadmap | not yet checked | The Board / Table / Roadmap switch is drawn; the table was reached through Save (R6). | | design |
| R12 | Board columns: add, rename, describe, limit, delete | BoardAddColumn, BoardColumnMenu, `/api/repos/:o/:r/board/columns` | not yet checked | Each column has + and ⋯. | | design |
| R13 | Move a card: menu, drag, keyboard | BoardDrag, board-page.ts `move` | not yet checked | | | design |
| R14 | Roadmap: zoom, order, drag to reschedule | BoardRoadmap, RoadmapDrag, roadmap.ts `dates` | not yet checked | | | design |
| R15 | Filter: the query box, Mine, Assignee, Label, Project, Display (card fields) | QueryBox, board-page.ts | not yet checked | Drawn with `is:open` and "12 issues match". | | design |
| R16 | New issue as a file, without a checkout | `/<repo>/issues/new`, IssueFile | not yet checked | "New issue" is on the board. | | collab |
| R17 | Start a project (a folder with its status) | StartProject, `POST /api/repos/:o/:r/projects` | not yet checked | "Start a project" is in the picker. | | design |
| R18 | An issue file's page | `/<repo>/issues/<path>.md` | not yet checked | Linked from the Overview and the board. | | collab |
| R19 | A project's overview page | `/<repo>/projects/<path>/overview` | not yet checked | Linked from the Overview. | | design |
| R20 | The record through the API | `/api/repos/:o/:r/record`, `/projects`, `/issues/schema`, `/issues/counts` | not yet checked | | | platform |
| R21 | The record through MCP: `record`, `project`, `board`, `schema`, `promote`, `show_project` | old gateway mcp/tools.ts | not yet checked | | | platform |

## Rows: the database Projects model, on its pages

| # | Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|---|
| P1 | An organization's list of Projects | GitHub `/orgs/<org>/projects` | missing | `/orgs/geo/projects` answers 404. | The list page, with search, open/closed, and New project. | design |
| P2 | A person's list of Projects | GitHub `/users/<user>/projects` | missing | `/users/ines/projects` answers 404 (her Project 1, made through GraphQL, opens at its own address). | The list page. | design |
| P3 | New project | repo Projects tab | works from a repository only | "New project" on `/geo/orbit/projects`, titled, landed on `/orgs/geo/projects/1/views/1` with one table view "View 1", linked to orbit. Nowhere else in the pages makes one (no org or personal list, P1, P2). | New project from the org's and the person's lists. | design |
| P4 | Link a Project to a repository | repo Projects tab | works | "Link a project" on atlas offered geo's Parity launch; after linking, atlas's tab listed it. | | design |
| P5 | View tabs | ViewBar | works | Three tabs after views were made through the API (View 1, Board, Roadmap), each a link with its layout's icon. | | design |
| P6 | **+ New view** | file board had it (R5); GitHub has it | missing | No control on the page. `createProjectV2View` through GraphQL made a board and a roadmap view, which the tabs then showed. | "+ New view" on the tabs, with its layout chosen. | design |
| P7 | Rename, duplicate, delete, reorder a view | file board had them (R7–R10); GitHub has them | missing | No view menu on the page. Through GraphQL, `updateProjectV2View` renamed a view and `deleteProjectV2View` deleted one; nothing duplicates or reorders. | The tab's ▾ menu; duplicate and reorder in the API. | design |
| P8 | Save a view's changes | file board had it (R6); GitHub has it | missing | Any override in the address draws "Unsaved changes" and Discard, and no Save. `updateProjectV2View` saves the name, layout, filter and visible fields only, so a grouping, sort, column field, zoom or the roadmap's date fields can't be saved even through the API. | Save and "Save as new view"; group, sort, columns, zoom and date fields in what a view stores. | design, platform |
| P9 | Switch layout: table / board / roadmap | file board had it (R11); GitHub has it | partial | `?layout=board` on a table view drew the board correctly. The page has no control for it. | The layout control in the view menu. | design |
| P10 | Group by a field | file board had lanes and grouping; GitHub has group by | partial | `?group=<Status>` and `?group=<Priority>` (a custom single select) grouped the table with each group's count and its own Add item; P0 held the one item set to P0. No control on the page. | The control. | design |
| P11 | Board columns by a field | GitHub's "Column by" | partial | `?columns=<Priority>` drew the board with No Priority / P0 / P1 / P2. No control on the page. | The control. | design |
| P12 | Sort | file board had it; GitHub has it | partial | `?sort=<Title>:desc` reversed the order. No control on the page. | The control. | design |
| P13 | Slice by | GitHub has it | missing | Neither a control nor a URL parameter. | | design |
| P14 | Filter | file board had it (R15); GitHub has it | works, partly | Typed into the filter box: `status:Todo` 1, `priority:P0` 1, `is:issue` 2, `is:draft` 3, `no:status` 2, `label:bug` 1, `assignee:ines/builder-7` 1, `-status:Done` 4, a free word 1: each right. `is:archived` is refused by name ("is: takes open, closed, merged, draft, issue or pr"). | Archived items (P21). | design |
| P15 | Which fields a table shows | GitHub's field visibility, "+" on the header | missing | The table shows Title, Assignees and Status; Priority, Sprint, Start, Target, Estimate and Notes, made through the API, appear nowhere in the table and nothing on the page adds them. The API takes `visibleFieldIds`. | The "+" column menu and hide-field. | design |
| P16 | Field sums | GitHub's group-header sums of a number field | missing | Grouped tables show each group's count and no sum, and nothing offers one. | | design |
| P17 | Custom fields: single select, iteration, date, number, text | GitHub has them | partial: API only | GraphQL `createProjectV2Field` made each of the five; an iteration field got three iterations of 14 days. Multi-select is in the schema's enum and refused ("dataType is one of TEXT, NUMBER, DATE, SINGLE_SELECT, ITERATION"). The page has no field settings: nothing makes, renames or deletes a field, or edits a select's options or a field's iterations. | Project settings' fields (P24). | design |
| P18 | Set an item's field values on the page | GitHub edits any cell | partial | Status: the table's select set it, the board's ⋯ menu moved #6 to In Progress, and a drag moved #8 to Done, each surviving a reload. Every other field (Priority, dates, number, text, iteration) has no cell on the page to edit (P15). | Editable cells for every field. | design |
| P19 | Add an existing issue or pull request | GitHub: `#` or a pasted URL in Add item | missing on the page | Add item takes a draft title only (the component says "Drafts only for now"). `addProjectV2ItemById` added issues #6, #7, #8 and pull request #21. | `#` and URL in Add item; bulk add from a repository. | design |
| P20 | Draft issues: make, open, edit, convert | GitHub has all four | partial | Add item in the board's Todo column made a draft that survived a reload. A draft's title is plain text: nothing opens it, edits its body, or converts it to an issue. `updateProjectV2DraftIssue` renamed one; the schema has no convert mutation. | The item panel; convert to issue. | design, collab |
| P21 | Archive and restore items; see archived items | GitHub has all three | partial: API only | `archiveProjectV2Item` archived #7, which left the views. The item menu offers only Move to top / bottom and the status buttons; no archive, no delete, and no way to see archived items (`is:archived` is refused). | Archive and delete in the item menu; the archived items list. | design |
| P22 | Reorder items | file board's drag; GitHub's drag | works | The ⋯ menu offers Move to top / bottom and says "drag it, or press Space on its title". `updateProjectV2ItemPosition` moved an item first. | | design |
| P23 | Roadmap layout | file board's roadmap (R14); GitHub's roadmap | partial | A roadmap view (made through the API) draws the months with Today, ‹ ›, a Date fields menu (any date or iteration field, start and target), Markers (iterations, milestones, dates) and zoom (Month / Quarter / Year), all by URL and unsaved (P8). An item with a start date drew its bar. Setting dates on the page and dragging a bar not yet checked. | Saving its settings (P8); not yet checked: drag. | design |
| P24 | Project settings: title, description, README, visibility, close, delete, collaborators | GitHub's project settings page | missing on the page | `/orgs/geo/projects/1/settings` is 404. `updateProjectV2` set the title, short description and README through GraphQL; the short description shows under the title, the README nowhere. | The settings page; the README shown. | design |
| P25 | Workflows (auto-add, set status on close, auto-archive) | GitHub has them | missing | `/…/workflows` 404; nothing in the GraphQL schema. | | design, platform |
| P26 | Insights (charts) | GitHub has them | missing | `/…/insights` 404; nothing in the schema. | | design |
| P27 | Templates and copying a Project | GitHub has them | missing | `template` is in the schema's ProjectV2; no `copyProjectV2`, and nothing on the page. | | design |
| P28 | A repository's Projects in GraphQL | GitHub `Repository.projectsV2` | missing | `repository { projectsV2 }` answers "Cannot query field projectsV2 on type Repository". | | platform |
| P29 | Projects through MCP | agents' tools | missing | The MCP `board` and `project` tools read the file-backed record (a project's directory); no tool reads or changes a database Project. | A tool per what an agent does with a Project: read a view, add an item, set a field. | platform |

## Rows: old-path mechanisms with a GitHub one in their place

| # | Capability | Old path | Status | Evidence | GitHub's mechanism that covers it | Owner |
|---|---|---|---|---|---|---|
| X1 | Decisions on the record (ask, choices, "decided" pages, for-you) | record/Decided, DecisionChoice, ForYou, `ask_decision` | remove | Their pages and the record's for_you were deleted before the baseline, on purpose; open questions are issues now (the Overview's "Open questions"). | An issue assigned to the person, answered in a comment. | collab |
| X2 | Standing (an agent's order of its work) | `/<repo>/standing` | remove | Its address answers a redirect to the Project's order, by design. | The Project's own order (P22). | design |
