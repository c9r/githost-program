# The file-backed record and the Projects model

Area: a repository's record as files (status, plans, issues as files, boards, saved views in
`views.yaml`, the roadmap, the record pages under a repository), and the database-backed Projects
model (`/orgs/<org>/projects/<n>`, `/users/<user>/projects/<n>`, its views, and GitHub's Projects v2
API), plus what GitHub Projects does that githost's Projects page implies.

Baseline: githost main `884a0e5a04`, served locally as the split system (`pnpm demo:system`), seeded
with the demo story, signed in as ines (a person with agents) with the session her Orbit SSO sign-in
made. The CI runner ran unisolated and webhooks went to a test receiver, which nothing in this area
uses. Old path: the tree before the old gateway was removed. The demo seeds no database Project, so
one was made through the page ("Parity launch", geo's #1, linked to orbit and atlas) and filled
through GraphQL the way an agent would: fields of each kind, issues, a pull request, drafts, three
views. Every write below was checked after a reload, in the file on the branch it went to, or
through the API.

**Status of this file: complete.** 52 rows: 21 for the file-backed record and 29 for the Projects
model, exercised, and 2 removals, read in the code.

Status words: **works**, **partial** (the "What's missing" column says what), **missing**, **never
landed**, **removed** (gone for a reason stated on the merits in removals.md or the row: what it was for, who used it, why githost is better without it, and what does the job now). Each gap row is tagged by kind: **lost** (the old path had it) or **new** (neither path
had it: a GitHub feature the pages imply). Lost comes first, because people had it or it was already built.

## The headline

- **The two halves don't meet.** The repository's file-backed board (`/<owner>/<repo>/projects/board`,
  linked from the Projects tab as "This repository's project folders have their own board") still
  does everything the old path did. All of these work, each as a commit by the person: saved-view tabs from
  `views.yaml` with "+ New view", Save, Rename, Duplicate, Move and Delete; board, table and roadmap
  layouts; lanes, grouping and sorting; the filter; columns that can be added, limited, described and
  deleted; cards moved by menu and keyboard; the roadmap's drag to reschedule; New issue as a file;
  Start a project.
- **The database Project page people land on has none of the controls that shape a view.**
  `/orgs/<org>/projects/<n>/views/<v>` has view tabs, a filter box, "Add item" (drafts only), a ⋯
  menu per item (move to top or bottom, set Status), Status by drag, and on a roadmap, its dates.
  There is no "+ New view", no view menu, no Save, no layout switch, no group, sort, column-field,
  slice or field-visibility controls, no editable cells beyond Status, no archive, no project settings.
- **Much of the model works underneath, but only the address bar or the API reaches it.**
  Grouping, sorting, board columns by any single-select field, the board and roadmap layouts, and
  the roadmap's date fields, zoom and markers all answer to URL parameters, and the page then says
  "Unsaved changes" with Discard and no Save. Even the API can't save grouping, sort, column field,
  zoom or the roadmap's date fields into a view. GraphQL makes fields of every GitHub kind but
  multi-select, makes, renames and deletes views, adds issues, pull requests and drafts, sets values,
  archives items.
- **No list of Projects outside a repository.** `/orgs/geo/projects` and `/users/ines/projects` are
  404. An org's or a person's Projects can be reached only from a repository they're linked to, or
  by typing the number.
- **Agents can't touch database Projects through MCP.** The `record`, `project`, `board` and `schema`
  tools work, on the file-backed record. No tool reads or changes a database Project.

## Rows: the file-backed record (repository pages)

| # | Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|---|
| R1 | Record home: the repository's status, open questions, projects, recent changes, what's assigned to you | `/<repo>/record`, RecordHome | works | `/geo/orbit/record` redirects to the Overview, which shows STATUS.md's words, "Open questions", each project's line with its board, the changes, and "Assigned to you" with due dates. | | design |
| R2 | The folders' board: every project's issues, columns by state, lanes by assignee | `/<repo>/projects/board` (`/board` redirects) | works | `/geo/orbit/projects/board` drew 12 of 16 issues in lanes (builder-7, ines, ledger-bot, pat, planner, scout, No one assigned), with the Todo, Doing, Blocked, Waiting and Done columns and their counts, plus "Part of …" parents, due dates and labels. The Projects tab links it. | | design |
| R3 | Project picker; each project's own board | ProjectPicker, `/<repo>/projects/<path>` | works | The picker lists Every project, Billing (4 open) and Geocoding (6 open) with their status lines. `/geo/orbit/projects/projects/billing` drew billing's board with its status and its views. | | design |
| R4 | Saved views as tabs, from `views.yaml` | ViewTabs, `issues/views.yaml` | works | Eight tabs from orbit's views.yaml (Team backlog … Done), each with its layout's icon. | | design |
| R5 | "+ New view" (named first, from this view or blank) | ViewTabs `view-add` | works | Clicked New view, typed a name and pressed Enter. A tab appeared and the page said "Added the view … as a commit by you". The tab survived a reload, and views.yaml on main gained the entry. | | design |
| R6 | Changed-view dot, Save, Discard | ViewTabs, views-page.ts | works | `layout=table` in the address drew the dot and Save. Save committed ("Saved … as a commit by you"), and the view then opened as a table. | | design |
| R7 | Rename a view | ViewTabs `view-rename` | works | Renamed through the ▾ menu: after the commit, the tab and its slug had changed. | | design |
| R8 | Duplicate a view | ViewTabs (`view-add` from this view) | works | Duplicated: a third tab appeared. | | design |
| R9 | Move a view left / right | ViewTabs `view-move` | works | Move left swapped the two tabs, as a commit. | | design |
| R10 | Delete a view (confirmed) | ViewTabs `view-delete` | works | Deleted both probe views; views.yaml was back to its eight entries. | | design |
| R11 | Board, table and roadmap layouts; group and sort | board-page.ts, BoardTable, BoardRoadmap | works | Table: columns Number, Title, State, Labels, Progress, Due, Project, Updated, grouped by assignee. `group=project&sort=-due` gave "Issues, by project, sorted by due, descending". Roadmap (orbit's saved Roadmap view): Dec 11 – Jan 11, Month / Quarter / Year, Today, issues under their goal with date spans. | | design |
| R12 | Board columns: add, limit, describe, delete | BoardAddColumn, BoardColumnMenu | works | On billing's board: Add column "Review" put it into schema.yaml's state enum before done ("Column added … as a commit by you"); Set limit 2, Edit details and Delete column each committed, and schema.yaml showed each change. | | design |
| R13 | Move a card: menu, keyboard, drag | BoardCard, BoardDrag | works (menu, keyboard); pointer drag not established | The ⋯ menu moved Rate-limit to Doing; Space, →, Space moved Warm the tile cache to Doing, with a live region reading each step. Each committed the issue's state on the project's branch (`project/geocoding`, orbit's configured branch); main is unchanged until that branch merges, by design. A scripted pointer drag posted nothing; that may be the script, since the keyboard path posts the same form. | | design |
| R14 | Roadmap: zoom, drag to reschedule, change dates | BoardRoadmap, RoadmapDrag, roadmap.ts | works | Dragging a bar committed "Dates set: Radius search for reverse lookups, Dec 9 – Dec 25, as a commit by you"; the file's start and due moved on the project's branch. The Change dates popover is drawn for each issue; a scripted click couldn't reach it in the scrolled sheet, so it's not separately established. | | design |
| R15 | Filter: the query box and its menus (Mine, Assignee, Label, Project), Display | QueryBox, board-page.ts | works | `is:open label:bug` → "1 of 16 issues match"; `assignee:ines/builder-7` → 4, with the Assignee menu showing it. | | design |
| R16 | New issue as a file, without a checkout | `/<repo>/issues/new`, IssueFile | works | Title, project (orbit, billing, geocoding), body, assignees and labels. Filing it into billing wrote `projects/billing/issues/parity-probe-issue.md` and landed on its page, `/geo/orbit/issues/18`. | | collab |
| R17 | Start a project (a folder with its status file) | StartProject, `POST /api/repos/:o/:r/projects` | works | "Start a project" in the picker, with a name and a parent, made `parity-probe-project/STATUS.md` in one commit. The projects API listed it after the push was read. | | design |
| R18 | An issue file's page | `/<repo>/issues/<path>.md` | works | `/geo/orbit/issues/projects/geocoding/issues/warm-tiles.md` redirects to the issue's numbered page, `/geo/orbit/issues/13`, with its parent, its author and what its assignee says they're on. | | collab |
| R19 | A project's overview page | `/<repo>/projects/<path>/overview` | works | Geocoding's overview: open count, "Assigned to you", its STATUS.md with its author and "4 cards changed since", a Board link, Watch. | | design |
| R20 | The record through the API | `/api/repos/:o/:r/record`, `/projects`, `/issues/schema`, `/issues/counts`, `/board/columns` | works | Each GET answered 200 with the record, the projects (with status lines and plans), the schema text and the counts by key. `/board/columns` takes writes only (GET is 405), as the page's column writes use it. | | platform |
| R21 | The record through MCP | old gateway's `record`, `project`, `board`, `schema`, `promote`, `show_project` | partial · lost | `record`, `project` (`projects/geocoding`), `board` (columns with counts, limits and the schema's sums) and `schema` (billing's) each answered. `show_project`, the old tool that drew a project as an MCP App view, answers "unknown tool"; its view was deleted with the old gateway. | `show_project`'s view, unless it's left to mcp.md's verdict. | platform |

## Rows: the database Projects model

| # | Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|---|
| P1 | An organization's list of Projects | GitHub `/orgs/<org>/projects` | missing · new | `/orgs/geo/projects` answers 404. | The list page, with search, open / closed, New project. | design |
| P2 | A person's list of Projects | GitHub `/users/<user>/projects` | missing · new | `/users/ines/projects` answers 404. Her Project 1, made through GraphQL, opens at its own address. | The list page. | design |
| P3 | New project | the file record's Start a project (R17); GitHub's New project | partial · new | "New project" on `/geo/orbit/projects` landed on `/orgs/geo/projects/1/views/1` with one table view, "View 1", linked to orbit. Nothing else in the pages makes one (P1, P2). GraphQL `createProjectV2` made a personal one. | New project from the org's and the person's lists. | design |
| P4 | Link a Project to a repository | the repository's Projects tab | works | "Link a project" on atlas offered geo's Parity launch; after linking, atlas's tab listed it. | | design |
| P5 | View tabs | ViewBar | works | Three tabs once views had been made through the API (View 1, Board, Roadmap), each a link with its layout's icon. | | design |
| P6 | **+ New view** | the file board's (R5); GitHub's | missing · lost | No control on the page; `/views/new` is 404. `createProjectV2View` through GraphQL made a board view and a roadmap view, which the tabs then showed. | "+ New view" on the tabs, choosing its layout. | design |
| P7 | Rename, duplicate, delete, reorder a view | the file board's (R7–R10); GitHub's | missing · lost | No view menu on the page. Through GraphQL, `updateProjectV2View` renamed a view (and changed its layout and filter) and `deleteProjectV2View` deleted one. The API has nothing that duplicates or reorders a view. | The tab's ▾ menu; duplicate and reorder in the API. | design, platform |
| P8 | Save a view's changes | the file board's (R6); GitHub's | missing · lost | Any override in the address draws "Unsaved changes" and Discard, and no Save. `updateProjectV2View` saves only the name, layout, filter and visible fields, so a grouping, sort, column field, zoom or the roadmap's date fields can't be saved even through the API. | Save and "Save as new view"; group, sort, column field, zoom and date fields in what a view stores. | design, platform |
| P9 | Switch layout: table / board / roadmap | the file board's (R11); GitHub's | partial · lost | `?layout=board` on a table view drew the board correctly. The page has no control for it. | The layout control. | design |
| P10 | Group by a field | the file board's lanes and grouping (R11); GitHub's | partial · lost | `?group=<Status>` and `?group=<Priority>` (a custom single select) grouped the table, each group with its count and its own Add item; P0 held the one item set to P0. No control. | The control. | design |
| P11 | Board columns by a field | GitHub's "Column by" | partial · new | `?columns=<Priority>` drew the board as No Priority / P0 / P1 / P2. No control. (The file board's columns are always the state.) | The control. | design |
| P12 | Sort | the file board's (R11); GitHub's | partial · lost | `?sort=<Title>:desc` reversed the order. No control. | The control. | design |
| P13 | Slice by | GitHub's | missing · new | Neither a control nor a URL parameter. | | design |
| P14 | Filter | the file board's (R15); GitHub's | works | Typed into the box: `status:Todo` 1, `priority:P0` 1, `is:issue` 2, `is:draft` 3, `no:status` 2, `label:bug` 1, `assignee:ines/builder-7` 1, `-status:Done` 4, a free word 1, each right. A qualifier it doesn't take is named under the box and the rest still applies. `is:archived` isn't taken (P21). | | design |
| P15 | Which fields a table shows | the file board's `fields=` and Display; GitHub's "+" column menu | missing · lost | The table shows Title, Assignees and Status. Priority, Sprint, Start, Target, Estimate and Notes, made through the API, appear nowhere in it, and nothing on the page adds them. The API takes `visibleFieldIds`. | The "+" column menu; hide a field. | design |
| P16 | Field sums | the file board's schema `sums` (the MCP board answer carries `"sums":["estimate"]`); GitHub's group-header sums | missing · lost | Grouped tables show each group's count and no sum, and nothing offers one. The file board's sum couldn't be seen either, since no seeded issue carries an estimate. | Sums of number fields in group headers and columns. | design |
| P17 | Custom fields: single select, iteration, date, number, text | GitHub's | partial · new | GraphQL `createProjectV2Field` made all five; the iteration field got three 14-day iterations. Multi-select is in the schema's enum but refused ("dataType is one of TEXT, NUMBER, DATE, SINGLE_SELECT, ITERATION"). The page has no field settings: nothing makes, renames or deletes a field, or edits a select's options or a field's iterations. | Fields in project settings (P24); multi-select. | design, platform |
| P18 | Set an item's field values on the page | GitHub edits any cell | partial · new | Status works three ways, each surviving a reload: the table's select, the board's ⋯ menu (moved #6 to In Progress), and a drag (moved #8 to Done). Start and target dates are set from the roadmap (P23). Priority, number, text and iteration fields have no cell on the page to edit (P15). | Editable cells for every field. | design |
| P19 | Add an existing issue or pull request | GitHub: `#` or a pasted URL in Add item | missing on the page · new | Add item takes a draft title only (its component says "Drafts only for now"). `addProjectV2ItemById` added issues #6, #7 and #8 and pull request #21. | `#` and URL in Add item; adding in bulk from a repository. | design |
| P20 | Draft issues: make, open, edit, convert | GitHub's | partial · new | Add item in the board's Todo column made a draft that survived a reload. A draft's title is plain text: nothing opens it or edits its body, and nothing converts it to an issue. `updateProjectV2DraftIssue` renamed one; the schema has no convert mutation. | The item panel; convert to issue. | design, collab |
| P21 | Archive and restore items; see archived ones | GitHub's | partial · new | `archiveProjectV2Item` archived #7, which then left the views. The item's ⋯ menu offers only Move to top / bottom and the Status buttons: no archive, no delete, and nowhere to see archived items (`is:archived` is refused). | Archive and delete in the item menu; the archived-items list. | design |
| P22 | Reorder items | the file board's drag (R13); GitHub's | works | Move to top in the ⋯ menu put Radius search first, which survived a reload. `updateProjectV2ItemPosition` also moved an item first. | | design |
| P23 | Roadmap layout | the file board's roadmap (R14); GitHub's | partial · lost (saving) | A roadmap view (made through the API) draws months with Today, ‹ ›, a Date fields menu (start and target, from any date or iteration field), Markers (iterations, milestones, dates) and zoom. "Set dates" on an undated item wrote both dates. A bar moved by keyboard (Space, →×3, Enter) and by pointer drag each wrote new start and target dates, confirmed through GraphQL. The date fields, markers and zoom are URL overrides that can't be saved (P8), so a roadmap view opens empty of dates until someone picks its fields again. | Saving its settings (P8). | design |
| P24 | Project settings: title, description, README, visibility, close, delete, collaborators | GitHub's project settings page | missing on the page · new | `/orgs/geo/projects/1/settings` is 404. `updateProjectV2` set the title, short description and README through GraphQL: the short description shows under the title, the README nowhere. | The settings page; showing the README. | design |
| P25 | Workflows (auto-add, set status on close, auto-archive) | GitHub's | missing · new | `/…/workflows` is 404; the GraphQL schema has nothing for them. | | design, platform |
| P26 | Insights (charts) | GitHub's | missing · new | `/…/insights` is 404; the schema has nothing for them. | | design |
| P27 | Templates; copying a Project | GitHub's | missing · new | `template` is a field on ProjectV2 in the schema; there's no `copyProjectV2`, and nothing on the page. | | design, platform |
| P28 | A repository's Projects in GraphQL | GitHub's `Repository.projectsV2` | missing · new | `repository { projectsV2 }` answers "Cannot query field projectsV2 on type Repository". | | platform |
| P29 | Projects through MCP | the old `board` and `project` tools, which read and shaped the record that was the board | missing · lost | The MCP `board` and `project` tools read the file-backed record (a project's directory). No tool reads or changes a database Project, so an agent working through MCP can't see the board people now land on. | A tool for what an agent does with a Project: read a view, add an item, set a field. | platform |

## Rows: old-path mechanisms with a GitHub one in their place

| # | Capability | Old path | Status | Evidence | What carries it now | Owner |
|---|---|---|---|---|---|---|
| X1 | Decisions on the record (ask, choices, "decided" pages, for-you) | record/Decided, DecisionChoice, ForYou, `ask_decision` | removed | It let an agent put a question with set choices to a person, and kept the answer on the record. Asking is ordinary conversation, and a separate kind of object split the question and its answer from the work they were about, and had to be learned. What goes with it is the set choices with a recommendation marked; the asker writes those in the comment. Read in the code, not exercised: its pages and components are gone at the baseline. The Overview lists the status file's "Open questions", which I did see. | An issue assigned to the person, a mention or a review request, answered where the work is. | collab |
| X2 | Standing (the order of the work, who was on what) | `/<repo>/standing` | removed | It showed people the order of the work and what each agent was doing. The Project already holds the order and the agents' own pages say what each is on; a second page for the same order drifts from the first. Read in the code, not exercised: at the baseline the address redirects to the Project's order, and on main since then it has no page. | The Project's order (R2, P22); the agents' pages. | design |

## Counts

52 rows. **works 24** (R1–R20, P4, P5, P14, P22), **partial 11** (R21, P3, P9, P10, P11, P12, P17,
P18, P20, P21, P23), **missing 15** (P1, P2, P6, P7, P8, P13, P15, P16, P19, P24, P25, P26, P27, P28,
P29; for P6, P7, P19 and P24 the API does part of it and the page none), **never landed 0**,
**removed 2** (X1, X2: issues and the Project do what they did).

The gaps **lost** in the move: P6 New view, P7 the view menu, P8 Save, P9 the layout switch, P10
group, P12 sort, P15 which fields show, P16 sums, P23's saved roadmap settings, P29 MCP for Projects,
R21 `show_project`. That's 11. The other 15 gaps are **new**.

## Probe data left on the instance

geo's Project #1 "Parity launch" (fields Priority, Sprint, Start, Target, Estimate and Notes, items
atlas #6, #7 (archived), #8, PR #21 and three drafts, views View 1 / Board / Roadmap), linked to orbit
and atlas; ines's personal Project #1; in orbit, the issue file `projects/billing/issues/parity-probe-issue.md`
and the project folder `parity-probe-project/`. Card and column changes were put back.
