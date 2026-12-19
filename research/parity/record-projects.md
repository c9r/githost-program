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
| P1 | An organization's list of Projects | GitHub `/orgs/<org>/projects` | works | On `28788570e8`, 2026-12-18: `/orgs/geo/projects` listed geo's Projects with Open and Closed counts, a sort and search; searching `is:open Made` found the one just made. The organization's own page links to it. |  | design |
| P2 | A person's list of Projects | GitHub `/users/<user>/projects` | works | On `28788570e8`, 2026-12-18: `/users/ines/projects` opened empty, saying what a Project is for with a New project button, then listed the one made from it. Her page links to it. |  | design |
| P3 | New project | the file record's Start a project (R17); GitHub's New project | works | On `28788570e8`, 2026-12-18: New project on geo's list and on ines's each made one from a name and landed on its first view. Through GraphQL, `createProjectV2` made five. Starting from a template is P27. |  | design |
| P4 | Link a Project to a repository | the repository's Projects tab | works | On `28788570e8`, 2026-12-18: Link a project on atlas's Projects tab offered geo's Projects; choosing one said it was linked, and the tab then listed it. GraphQL's `linkProjectV2ToRepository` did the same. |  | design |
| P5 | View tabs | ViewBar | works | On `28788570e8`, 2026-12-18: each view is a tab with its layout's icon; the current one carries its menu. |  | design |
| P6 | **+ New view** | the file board's (R5); GitHub's | works | On `28788570e8`, 2026-12-18: New view made a board, a roadmap and a table, each landing on its own tab. MCP's `project_save_view` with no view number made one too. |  | design |
| P7 | Rename, duplicate, delete, reorder a view | the file board's (R7–R10); GitHub's | partial · lost (reorder on the page) | On `28788570e8`, 2026-12-18: the tab's menu renamed, duplicated and deleted a view, each with a message naming it. Dragging a tab changed nothing, and the menu has no move. MCP's `project_save_view` with `after: 0` put a view first. | Reordering views on the page. | views-work |
| P8 | Save a view's changes | the file board's (R6); GitHub's | works | On `28788570e8`, 2026-12-18: grouping, sort, column field, slice, sums and visible fields, each chosen from a menu, said "Unsaved changes"; Save kept it, and a fresh load of the bare address had it. A roadmap's date fields, zoom and markers saved the same way. MCP's `project_save_view` saved layout, filter, columns, sort, slice and sums, and a rename kept them; GraphQL's `updateProjectV2View` saved the roadmap's. "Save changes to new view" made a second view with the change and left the first as it was. |  | views-work, projects-api |
| P9 | Switch layout: table / board / roadmap | the file board's (R11); GitHub's | works | On `28788570e8`, 2026-12-18: the view menu offers all three; Table on a board view drew the table. |  | design |
| P10 | Group by a field | the file board's lanes and grouping (R11); GitHub's | works | On `28788570e8`, 2026-12-18: Group by › Priority, saved: groups No Priority, P0 and P1 with their counts, still there on a fresh load, and the API says the same. |  | design |
| P11 | Board columns by a field | GitHub's "Column by" | works | On `28788570e8`, 2026-12-18: Column by › Priority on a board, saved: No Priority 4, P0 1, P1 1, still there on a fresh load. |  | design |
| P12 | Sort | the file board's (R11); GitHub's | works | On `28788570e8`, 2026-12-18: Sort by › Title, saved: ascending, still there on a fresh load, and the API says the same. |  | design |
| P13 | Slice by | GitHub's | works | On `28788570e8`, 2026-12-18: Slice by › Status, saved: a panel listed each status with its count; choosing Todo narrowed the view to its one item without calling it a change. Renaming the view kept the slice. |  | design |
| P14 | Filter | the file board's (R15); GitHub's | works | On `28788570e8`, 2026-12-18: `status:Todo`, `priority:P0`, `is:draft` and `estimate:>2` each gave the one right item. At the baseline eight more forms did too (a label, an assignee, `no:`, a leading `-`, a free word). `is:archived` is refused by name and the rest still applies (P21). |  | design |
| P15 | Which fields a table shows | the file board's `fields=` and Display; GitHub's "+" column menu | works | On `28788570e8`, 2026-12-18: the "+" menu at the end of the header offered all 16 fields, the Project's own and GitHub's; showing Estimate and hiding Assignees, then Save, survived a fresh load. |  | design |
| P16 | Field sums | the file board's schema `sums`; GitHub's group-header sums | works | On `28788570e8`, 2026-12-18: Field sum › Estimate, saved: each group's heading gave its total (0, 2 and 5), still there on a fresh load, and as a board each column and lane gave its own. |  | design |
| P17 | Custom fields: single select, iteration, date, number, text | GitHub's | partial · new | On `28788570e8`, 2026-12-18: GraphQL made all five kinds, and renamed and deleted one. Multi-select is refused by name. On the page, a first date field can be made and nothing else: the empty roadmap of a Project with no dates has a name box and "Add date field", which made "Ship by", said so, and opened the first view. With one there, it isn't offered again. No page makes another field or another kind, or renames or deletes one: settings has nothing for them, and the table's "+" menu only shows and hides. The roadmap's Date fields menu says "add one in its settings", where there's nowhere to. | A page to make, rename and delete fields; until then, the roadmap's sentence. An MCP tool to make one (`project_add_field`, in its checks). Multi-select, in the API first. | the page and the sentence: project-tools, next after its current merge; MCP and multi-select: projects-api |
| P18 | Set an item's field values on the page | GitHub edits any cell | works | On `28788570e8`, 2026-12-18: Priority, Sprint, Estimate, Notes and Start, each set in its table cell, were there on a fresh load and in the API. MCP's `project_set_item` set status, priority, number, date and text in one call, cleared one, and refused an option that doesn't exist by naming those that do. |  | design |
| P19 | Add an existing issue or pull request | GitHub: `#` or a pasted URL in Add item | partial · new | On `28788570e8`, 2026-12-18: Add item took `geo/atlas#38` and an issue's address, and added each. MCP's `project_add_item` added one by repository and number. For a number that doesn't exist, the page gives the wrong reason: "That item isn't in this Project now"; MCP says "issue 9999 not found". | The right reason (fixed on a branch, projects-api). The `#` picker and adding in bulk: nobody has them yet. | projects-api; picker unassigned |
| P20 | Draft issues: make, open, edit, convert | GitHub's | works, with a fault | On `28788570e8`, 2026-12-18: a title typed in Add item made a draft; a draft opened in the side panel, took a new title and body, and converted to geo/atlas#40 with its text whole. The panel shows an issue's Markdown as typed, asterisks and all. | Rendered Markdown in the panel. | projects-api |
| P21 | Archive, restore and delete items; see archived ones | GitHub's | partial · new | On `28788570e8`, 2026-12-18: GraphQL archived an item, listed it with `archivedStates: [ARCHIVED]`, restored it and deleted it. MCP's `project_set_item` archived and restored one, and after that `project_view` didn't say it was there. On the page, an item's menu offers only moves; nothing archives, deletes or shows archived items. | Archive, delete and the archived items on the page; the archived list in MCP and REST. | projects-list, projects-api |
| P22 | Reorder items | the file board's drag (R13); GitHub's | works | On `28788570e8`, 2026-12-18: Move to bottom put the first item last, still so on a fresh load. MCP's `project_set_item` with `after: 0` was accepted, and GraphQL then listed that item first. |  | design |
| P23 | Roadmap layout | the file board's roadmap (R14); GitHub's | works, with faults | On `28788570e8`, 2026-12-18: a roadmap made with New view drew its dated items at once. Its start, target, quarter zoom and iteration markers, saved, were there on a fresh load. A bar moved three days by keyboard (Space, arrows, Enter) and again by pointer; a click on an undated item's track gave it a week from that day; its Dates form set the dates typed. Each was read back, through the API or on a fresh load. Two faults in how it looks at 1400 wide: iteration names are drawn over the ruler's day numbers at Quarter, and a draft has an open issue's icon. | Both faults fixed. Also a fault views-work found and I didn't meet: choosing a start date can make the target's dates seem to vanish. That fix and the icon's are on a branch; the iteration names are next. | views-work |
| P24 | Project settings: title, description, README, visibility, close, delete, collaborators | GitHub's project settings page | partial · new | On `28788570e8`, 2026-12-18: the Project's ⋯ menu opens Settings, Workflows and Make a copy. In settings, the name, description and README saved, and the API had them; Close and Reopen worked; a copy was deleted by typing its name. Make public and Make private each changed it. While public, someone outside the organization saw every item from a private repository as redacted, with no title, repository name or field value, on the pages and through GraphQL, REST and MCP, and couldn't rename the Project or add to it. The README shows nowhere but its own edit box, and signed out a public Project's page goes to sign-in, though REST answers its items. | The README on the Project's page and Manage access (both on a branch); a public Project's page without signing in. | project-tools; the signed-out page: design-chief |
| P25 | Workflows (set status on add, close, reopen, merge; auto-add; auto-archive) | GitHub's | partial · new | On `28788570e8`, 2026-12-18: on `/orgs/geo/projects/6/workflows`, each of the four was turned on with a status. An issue added to the Project became Todo, closing one made it Done, reopening made it In Progress, and merging a pull request made it Done, each within about 2 seconds. The page offers no auto-add or auto-archive. | Auto-add and auto-archive (on a branch). Auto-archive needs the archived list on the page first (P21). | project-tools |
| P26 | Insights (charts) | GitHub's | missing · new | On `28788570e8`, 2026-12-18: `/orgs/geo/projects/6/insights` is 404. | Charts (on a branch; a chart over time isn't built). | project-tools |
| P27 | Templates; copying a Project | GitHub's | partial · new | On `28788570e8`, 2026-12-18: Make a copy, from the Project's menu, made one with its view, fields, README and draft. Make a template in settings answered "it's offered when someone makes a Project here", but New project asks only for a name, the list doesn't mark it, and GraphQL's `template` still says false. | Starting a Project from a template (written on a branch by projects-list, not yet used); the API's `template` (projects-api); the settings page's promise until then (project-tools). | projects-list, projects-api, project-tools |
| P28 | A repository's Projects in GraphQL | GitHub's `Repository.projectsV2` | works | On `28788570e8`, 2026-12-18: for geo/atlas it answered none, and then the one Project just linked to it with `linkProjectV2ToRepository`. |  | projects-api |
| P29 | Projects through MCP | the old `board` and `project` tools, which read and shaped the record that was the board | works | On `28788570e8`, 2026-12-18: `projects` found them by owner and words, and by repository; `project_view` read a view; `project_add_item`, `project_set_item` and `project_save_view` did what P7, P8, P18, P19 and P21 say. A field or issue that doesn't exist is refused by name. The archived list is P21. |  | projects-api |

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
