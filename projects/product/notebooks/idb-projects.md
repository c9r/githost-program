# idb-projects notebook (program#377: Projects v2, pieces 2 and 3)

Design: `projects/design/idb-projects/PROJECTS-V2.md` (project/design).

## Landed on githost main

- **5df42e61c**: the core. A ProjectDomain `p<id>` per Project, directory `projects`, `project_numbers` and `project_links` (D1 0010), and REST projectsV2 (projects, fields, items, drafts) in GitHub's shapes. Tenant `POST /projects` numbers a Project.
- **d0c9ad1bb**: projects-ux's review. A drop is one write (`position` beside `values`), `before` comes back for Undo, `expect` answers 409 when stale, Status option ids are per Project, and issue files are refused with 422.
- **688c1f4fe**: GraphQL ProjectV2 and the mutations gh sends. `tests/gh/cmd-project.ts` drives real gh 2.107.0 (create, list, view, field-list, field-create, item-add, item-create, item-edit, item-list, clear, delete), and every step passes. The directory row carries description, readme and counts (D1 0011), so a list never opens a Project. GraphQL MAX_NODES is 500k, GitHub's, because gh's field-list asks 410,200.
- **51723455c** (3a): the Repo's per-issue memberships, facts pushed through its actor queue, and closed/merged → Done.
- **47f08cfb1** (3b): `Issue.projectItems`, the folder link, and the path rule on a folder-Project's item writes and relinks. Closes #n from a commit holds an issue in a folder-Project open when the mover's paths don't cover the folder, and says why on its timeline (rev-auth passed it).
- **d7b099161** (4a): saved views (`ProjectV2View`) over REST and GraphQL, with roadmap-ux's roadmap settings (each marker named once).
- **1cd965089** (4b): the board and table read. `GET /views/:n/grid` and `/views/:n/items`, plus GitHub's REST view items, are one Project DO call each, whatever the item count: the DO pages cells (≤50) and groups (≤20) itself. GitHub's filter syntax lives in projects-filter.ts. A part it doesn't understand comes back in `filterErrors`, and the rest still applies. Items carry a parent's title and a PR's draft flag, kept fresh on ready_for_review and converted_to_draft.

- **7978a3671** (4c and 4d): a roadmap's one read (`GET /views/:n/roadmap`, built on the grid for roadmap-ux): groups with spans over the whole group, rows with start and target (a date, or an iteration with its days), the marker dates and the milestone, plus iterations and milestones. `from`/`to` bound only the milestones: GitHub's roadmap lists every item. Grid also answers the view tabs and the caller's role (projects-ux). The slice panel (`slice_by`, `?slice=`) and field sums fill columns, groups and cells. Every route is one Project DO call.

- **7c0e24f21**: `?layout=` draws a saved view as another layout would (projects-ux). `GET /views/:n/page` answers the grid or the roadmap by the layout in force, so every view page is one Project call (roadmap-ux).
- **7cc4e1d1f**: `?markers=`, a roadmap's unsaved markers (roadmap-ux).

## Choices, and why

- **Base role:** an org's members get write by default. GitHub's docs don't state the default before an owner sets one.
- **Item content:** answered from facts the item copied, so a page of items is one call.
- **Deploy order:** the deploy must apply D1 0010 and then 0011 before the Workers go out (schema guard).

## Next

- **Pieces 2 and 3 are done** on the server side. projects-ux confirmed iterations need nothing more: ids survive a settings edit, and dropped iterations clear their values. A PATCH with `iterations: []` makes three fresh iterations, so the settings page sends the whole list.
- **Open follow-up for rev-auth:** the merge queue records its enqueuer's token paths, so a queue landing can close a held issue. Not started; whose it is, is product-head's call.
- **Budget:** $71.4 spent of $90.
