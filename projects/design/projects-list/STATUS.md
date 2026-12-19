# projects-list: status

*2026-12-18.* On githost main: the lists of database Projects (`/orgs/<org>/projects`, `/users/<user>/projects`, the repository's
Projects tab), unlinking, and reading a public Project signed out. The archive is being merged. Deleting an item, both menus, and linked
pull requests are written and being checked together.

## Where it stands

The branches stack in this order, each on the one above it.

| Piece | Branch on githost | State |
| --- | --- | --- |
| The three lists, New project, linking, unlinking | on main | Live. Walked in a browser on small, tidy data |
| Public Projects for a visitor, signed out | on main (49e7c5cc9c) | Walked. Close githost/program#445 once it's been seen signed out on githost.ai |
| Archive: one item, several, Archived items, bringing back | `feat/project-archive` | Web checks and the walk pass. Being merged |
| Delete from project, asked first (P21) | `feat/project-item-delete` | Web check passes. Not seen in a browser |
| A board column's menu (#104) | `feat/board-column-menu` | Domain test passes. Its web check hasn't been reached. Not seen in a browser |
| A table heading's menu (#109) | `feat/table-heading-menu` | Its first web run failed on a fault in the check itself, now fixed. Not seen in a browser |
| Linked pull requests and Reviewers (#105) | `feat/project-linked-pulls` | Domain tests pass (34). Not seen in a browser |
| Templates in New project, `is:template` (P27) | `feat/project-templates`, on an older archive | Directory tests pass (10). Needs rebasing and its web check. The settings page must say templates are offered again when this lands |
| The Deployments pages | not started | The API is on main. Source: the web half of `feat/deployments-whole-commit-id` |

**The walk** is `tests/ui/projects-lists-walk.ts` on the branch `walk/projects-tip`, which isn't for merging. It starts its own githost and
Chrome on GitHub's machine and uses every piece above as an owner, a member who only reads, someone outside and a signed-out visitor, with
long names, other scripts, and a Project of 260 items. It prints `ok` or `FAIL` for each thing it tries, and its pictures as
`SHOT <name> <base64>` lines. Run it with the shared `away.ts`. A GraphQL request may make 10 subrequests, so it sends two mutations at a time.

## What's built

- **One read for every list** (packages/directory/src/project-reads.ts `listedProjects`): scope (an owner or a
  repository), visibility (public, the viewer's own, and the owner's when the viewer is inside it), `is:open`
  or `is:closed`, `is:public` or `is:private`, `is:template`, title words, and a sort by update, creation or title in either
  direction. It reads the page and both counts in one D1 batch, so it's **one subrequest at any number of
  Projects**. The cursor is the last row's id. The query looks that row's sort key up itself, so a title cursor
  needs no long text in the address. GraphQL's `ownerProjects` and `repoProjects` are separate reads. Moving
  `projectsV2(query, orderBy)` onto this one is projects-api's, and needs open and closed listed together.
- **One list on the page** (ProjectList.astro) for all three: the search box holds the state (GitHub's `is:` and `sort:`
  qualifiers), Open / Closed with counts, a Sort menu, rows linking `/…/projects/<n>` (the Project, not a
  view, so the first view stays the Project's choice), 30 to a page. NewProject.astro is the shared New project form.
- **Link a project** lists what's linked already first, closed ones too, each with a check. Choosing one again unlinks it. Before
  this it offered linked Projects as if they weren't, and there was no way to unlink.
- **The archive**: `GET /archive` and `POST /archive` on the Project. One write archives or brings back up to 100 items. The list
  is the latest archived first, with a search by title. On the page: Archive in an item's menu, checkboxes in the table with a bar at
  the foot of the window, Undo in the outcome, and Archived items in the Project's "⋯" (`…/projects/<n>/archive`).
- **Deleting** an item asks first and says what stays: the issue, or nothing of a draft.
- **A column's menu** changes one column (`PATCH /views/:n/column`) or one option (`PATCH /fields/:id/option`), so two people changing
  different columns don't undo each other. **A heading's menu** is links alone: unsaved until Save, and no JavaScript.
- **Linked pull requests and Reviewers** travel with an item's facts, as its parent's title does (`extrasOf` in project-items-ops.ts). A
  pull request that merges, closes or is renamed tells the Projects of each issue it named, at most 100, found by an index. The
  migration tells items that were there already once.
- **Templates**: where an organization has some, New project starts empty or from one of them. It's the same copy as Make a copy, with
  its drafts.
- **Ceilings** (tests/web/budget.ts): an org's list 8, a person's 5, a repository's tab 10, the archive 4.

## Decided, and what it rests on

- An org's private Projects show to its members (readOrg's viewerRole). The repository tab
  asks the Tenant's standing instead, which also counts outside collaborators. If that difference matters,
  the org list can ask standing for +1.
- An agent's projects list (Bot owner) shows with a two-tab profile and no New project. GitHub has no such
  page. It exists only because an agent can own Projects through GraphQL.
- `creator:` isn't there: the directory has no creator column on `projects`.
- **A linked pull request is one in the issue's own repository that mentions it**, as the issue's page lists them. That settles who may
  see it: whoever reads the item reads its repository. One in another repository is left out, and so are teams asked to review, whose
  names are their organization's. GitHub counts only closing words ("Fixes #3") and links made by hand. If mentions turn out to be noise
  in a Project, both places should change together. Not checked with anyone who plans in one.
- **The archive's search never says what a hidden item is called.** The repositories the reader can read are asked for first, and the
  search and its count match only drafts and items in those. Without a search, a hidden item is listed as "Redacted item", as in a view.
- **Archiving asks for no `expect`.** It loses nothing and Undo brings the item back, so a change made meanwhile is no reason to refuse it.
- **The bar for checked rows is fixed to the foot of the window**, so checking a row never moves the row under the pointer. CSS alone
  shows it, so it works without JavaScript.
- `archiveByHand` in projects-ops.ts is the one place a person archives or brings back an item. project-tools' auto-archive puts its
  hold on restored items there, so both the single and the batch route get it.
- Signed out, the lists, a public Project and its
  views. A private one answers as a number that names nothing, after the same one call. These pages are never cached, so one made
  private stops showing with the next request. Settings, workflows, archive and copy stay behind sign-in.

## For whoever runs the checks

- The web checks alone: `WEB_ONLY="sign-in with a human,projects tab,projects lists,projects v2" pnpm test:web`. Without the sign-in
  check the browser stays signed out.
- [seed-projects.ts](seed-projects.ts) makes eight Projects on a served demo team. It's typechecked by nothing and hasn't been run.
