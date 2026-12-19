# projects-list: status

*2026-12-18.* The lists of database Projects are on githost main (77c435aeb0): `/orgs/<org>/projects`, `/users/<user>/projects`, and
the repository's Projects tab, as GitHub has them. Unlinking, the archive and templates are written, on branches, and not merged yet.

## Where it stands

| Piece | Branch on githost | State |
| --- | --- | --- |
| The three lists, New project, linking | on main | Web checks green. The walk below passed, on small, tidy data |
| Public Projects for a visitor, signed out; the tab's heading | `fix/projects-signed-out`, on top of unlinking | Written. Its web check hasn't run |
| Unlinking a repository | `feat/unlink-project` | Directory tests, its web check and the walk pass. Being merged |
| Archive: one item, several, Archived items, bringing back | `feat/project-archive`, on top of it | Domain tests (27) and the walk pass. The web run failed one accessibility check: the table's first header has no text. To fix and run again |
| A board column's menu: limit, color, description, hide (#104) | not started | After the archive. The view already stores limits and hidden columns; the page only shows the limit |
| A table heading's menu: sort, hide, move (#109) | not started | After #104. The view already stores its fields in order |
| Linked pull requests and Reviewers (#105) | not started | After #109. Both can be chosen as fields, and nothing in the Project reads their values yet, so this needs the Project Domain too. A pull request shows only to who may read it |
| Templates in New project, `is:template` | `feat/project-templates`, on top of the archive | Directory tests pass (10). Its web check hasn't run. After #105 |
| The Deployments pages | not started | After templates. Source: the web half of `feat/deployments-whole-commit-id`; the API half goes first |

**The walk** is `tests/ui/projects-lists-walk.ts` on the branch `projects-lists-walk`, which isn't for merging. It starts its own githost and
Chrome on GitHub's machine and uses the lists, linking, unlinking and archiving as an owner, as a member who only reads, and as someone
outside. It prints `ok` or `FAIL` for each thing it tries, and its pictures as `SHOT <name> <base64>` lines. Run it with the shared `away.ts`.

`walk/projects-signed-out` holds a longer copy, not run yet: a signed-out visitor, long names, other scripts, 66 more Projects and one
with 260 items. `WALK_ARCHIVE=no` leaves out the archive's steps.

Next: run that walk and merge each branch, in the table's order. Then send project-tools the archive's address,
parity-audit its rows (P1–P3, P21, R2) and design-chief the pictures.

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
- **The archive's search never says what a hidden item is called.** The repositories the reader can read are asked for first, and the
  search and its count match only drafts and items in those. Without a search, a hidden item is listed as "Redacted item", as in a view.
- **Archiving asks for no `expect`.** It loses nothing and Undo brings the item back, so a change made meanwhile is no reason to refuse it.
- **The bar for checked rows is fixed to the foot of the window**, so checking a row never moves the row under the pointer. CSS alone
  shows it, so it works without JavaScript.
- `archiveByHand` in projects-ops.ts is the one place a person archives or brings back an item. project-tools' auto-archive puts its
  hold on restored items there, so both the single and the batch route get it.
- Signed out, on main, `/orgs/…` and `/users/…` pages ask for sign-in. `fix/projects-signed-out` opens the lists, a public Project and its
  views. A private one answers as a number that names nothing, after the same one call. These pages are never cached, so one made
  private stops showing with the next request. Settings, workflows, archive and copy stay behind sign-in.

## For whoever runs the checks

- The web checks alone: `WEB_ONLY="sign-in with a human,projects tab,projects lists,projects v2" pnpm test:web`. Without the sign-in
  check the browser stays signed out.
- [seed-projects.ts](seed-projects.ts) makes eight Projects on a served demo team. It's typechecked by nothing and hasn't been run.
