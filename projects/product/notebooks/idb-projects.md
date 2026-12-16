# idb-projects notebook (program#377: Projects v2, pieces 2 and 3)

Design: `projects/design/idb-projects/PROJECTS-V2.md` (project/design).

## Landed on githost main

- **5df42e61c**: the core. A ProjectDomain `p<id>` per Project, directory `projects`, `project_numbers` and `project_links` (D1 0010), and REST projectsV2 (projects, fields, items, drafts) in GitHub's shapes. Tenant `POST /projects` numbers a Project.
- **d0c9ad1bb**: projects-ux's review. A drop is one write (`position` beside `values`), `before` comes back for Undo, `expect` answers 409 when stale, Status option ids are per Project, and issue files are refused with 422.
- **688c1f4fe**: GraphQL ProjectV2 and the mutations gh sends. `tests/gh/cmd-project.ts` drives real gh 2.107.0 (create, list, view, field-list, field-create, item-add, item-create, item-edit, item-list, clear, delete), and every step passes. The directory row carries description, readme and counts (D1 0011), so a list never opens a Project. GraphQL MAX_NODES is 500k, GitHub's, because gh's field-list asks 410,200.

## Choices, and why

- **Base role:** an org's members get write by default. GitHub's docs don't state the default before an owner sets one.
- **Item content:** answered from facts the item copied, so a page of items is one call.
- **Deploy order:** the deploy must apply D1 0010 and then 0011 before the Workers go out (schema guard).

## Next

- **Landing 3:**
  - Repo per-issue memberships, with facts pushed through the actor queue a few per alarm.
  - GitHub's default workflows (closed or merged → Done, new item → Todo) in the same message.
  - `Issue.projectItems`.
  - The folder link and the path rule.
  - How stale facts can get, said in the PR, for projects-ux.
- **Landing 4 (piece 3):**
  - A column read with an `item_values (field_id, text, item_id)` index.
  - The view schema with roadmap-ux's settings (`markers` as a tagged list). Ping roadmap-ux once it's in a PR.
- **Budget:** $27.9 of $55 spent after landing 2. Piece 3 likely needs about $30 more; product-head has been told.
