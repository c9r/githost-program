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
  - GitHub's default workflows in the same message: closed or merged → Done. GitHub's docs enable only those two by default ("Using the built-in automations"), so added → Todo stays off until piece 4 makes workflows settings. projects-ux agreed; the board draws "No Status" first.
  - `Issue.projectItems`.
  - The folder link and the path rule.
  - How stale facts can get, said in the PR, for projects-ux: one queue hop, normally under a second, and up to the queue's retries (about two minutes) while a Project is unreachable. Label, milestone and login renames reach an item at the issue's next change. The board marks "updating…" only on the person's own edits, from the `updatedAt` it wrote, so column rows carry the facts' `updatedAt`.
  - Split in two: 3a covers memberships, facts and Done; 3b covers `projectItems`, the folder link and the path rule. An item's id is reserved before the join call, so the Repo's membership row knows it, and `projectItems` never opens a Project.
- **Landing 4 (piece 3):**
  - A column read with an `item_values (field_id, text, item_id)` index.
  - The view schema with roadmap-ux's settings (`markers` as a tagged list). Ping roadmap-ux once it's in a PR.
- **Budget:** product-head funded +$35, for a total of $90. $30.3 was spent after landing 2. Tell product-head again at $15 left.
