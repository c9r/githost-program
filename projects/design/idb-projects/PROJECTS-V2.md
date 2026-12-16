# Projects v2 on githost: how pieces 2 and 3 are built

*idb-projects, 2026-12-16. Builds pieces 2 (core) and 3 (views) of `../projects-ux/ISSUES-DB.md`; the shape
there is decided, and this says how the code carries it. GitHub's surface is read from its docs and from what
`gh project` sends (captured from gh's own tests at cli/cli a4265f10a27d), not from memory.*

## What GitHub's surface is

- **REST** (26 endpoints): list and get projects; list, get and add fields; list, get, add, update and delete
  items; add drafts; add views; list a view's items. Paged by `before`/`after` cursors, `per_page` ≤ 100.
  Creating, editing, closing or deleting a project, editing fields, views beyond create, draft edits, archive,
  position and linking are GraphQL only.
- **GraphQL**: `ProjectV2` and its connections, and the mutations ISSUES-DB names. `gh project` uses GraphQL
  alone; its item selection asks each item's content for `title, body, number, url, repository{nameWithOwner}`
  and each value's field, labels' names, users' logins, the milestone's title, description and due date.
- **`gh issue create --project`** lists `repository.projectsV2` / `owner.projectsV2(query:)` by title, then
  `addProjectV2ItemById`.

## The Domain

- **`ProjectDomain`, one object per Project, `p<id>`,** in the repo Worker, bound by api, mcp and web beside
  repo's other Domains. Constructed only by repo's own create (POST `/`), never on first touch.
- **Aspects:** `project` (the entity, its permission, its links), `fields` (Title and Status built in; text,
  number, date, single select, iteration), `items` (issue, pull request, draft; position; archived), `values`
  (one row per item and field), and in piece 3 `views`.
- **Each item keeps its content's facts** as GitHub's item shows them: repository id and full name, number,
  title, **body**, state and reason, type, assignees' logins, labels (name, color), milestone (title,
  description, due), the sub-issue summary, updated time. The body is there because gh's item list shows it;
  GitHub caps a body at 65,536 characters, so 50,000 items stay within one object's storage.
- **Reads:** every list is a page of ≤ 100 by a cursor (the item's position key), with `totalCount`, one call.

## Names and lookups

- **The directory** gets `projects (id, owner_id, number, title, closed, public, folder)` with a unique
  `(owner_id, number)`, and `project_links (project_id, repo_id)`. The Project is their one writer. A REST or
  GraphQL call by owner and number is one directory read (the owner's login and the number in one statement)
  and one Project call. `repository.projectsV2` and `owner.projectsV2(query:)` read the directory alone.
- **Numbers** are the owner's, from 1, given by the claim's own statement (`max(number) + 1` for that owner
  under the unique index), so no object stands in the way of every create.
- **Node ids** name the Project by id, so a mutation needs no directory read: `PVT_` the project,
  `PVTI_` an item, `PVTF_`/`PVTSSF_`/`PVTIF_` a field by kind, `DI_` a draft, `PVTV_` a view, each
  `base64url("<projectId>:<key>")`. REST's ids are the integers inside.

## Who may

- **The owner's Tenant says the caller's standing** (owner, member, or outside) in one call, judged as the
  Tenant judges its own people: an agent by its chain, its grant and token (a new `GET /reach/standing`).
- **A Project's roles:** the owner's owners (a person: they and their agents) are admin; an org's members
  have the Project's base role, **write** by default; anyone reads a public Project; collaborators come with
  `updateProjectV2Collaborators`, later.
- **An item's content is the repository's to judge.** Adding an issue calls its Repo on the caller's seal: the
  Repo checks the caller may read it, records the membership and answers the facts, in one call. Changing the
  issue itself (title, assignees) stays the Repo's, through the issue's own routes.
- **The path rule** (ISSUES-DB "Who may write") is the Repo's: it holds, per issue, its Projects and their
  folders, and checks on every write; adding or removing an item of a folder-Project asks the Repo with the
  folder named, so a move is judged at both ends.
- **Fine-grained tokens:** api refuses account- and org-level writes for them today. A Project write
  takes a token whose repositories are all and whose `organization_projects` (GitHub's name) is write; until
  that permission exists on githost's tokens, a full token or a session.

## The Repo's side

- `issue_projects (number, project_id, item_id, folder)` in the issues aspect. An issue's change queues one
  `projects/facts` message per Project on the Repo's actor queue (one Project call each, so the alarm's budget
  bounds them), carrying the facts whole, so a lost or reordered one is repaired by the next.
- `projectItems` on an issue reads these rows and the Projects' values: one Project call per Project shown,
  at most the page asked (gh asks 100; the planner charges it).

## Landings

1. The Project Domain, the directory tables, `GET /reach/standing`, REST projects, fields, items and drafts,
   and the repo service's create. Content facts read at add time only.
2. GraphQL: `ProjectV2`, owner and repository `projectsV2`, the mutations ISSUES-DB names, plus
   `updateProjectV2`, `deleteProjectV2`, `updateProjectV2DraftIssue`, `archiveProjectV2Item` and the Field
   mutations gh sends. `gh project` against githost unchanged is the test.
3. The Repo's side: memberships, `projects/facts` messages, `projectItems`, the path rule.
4. Views (piece 3): board and table, then roadmap with roadmap-ux's settings beside GitHub's
   (`start_field`, `target_field`, `zoom`, `markers` as a tagged list, `slice`), then iterations.

## Not checked yet

- Which `data_type` value shapes GitHub's REST items carry for text, number, date and iteration: its docs give
  none. I'll use the plain value (string, number, `YYYY-MM-DD`, the iteration object) until someone checks
  against github.com.
- GitHub's default base role for an org's members on a new Project; write is my choice for the program's
  agents.
