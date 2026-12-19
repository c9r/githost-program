# project-tools: what a database Project has beside its views

Rows P20, P24–P27 in research/parity/record-projects.md (audit/parity): a Project's settings,
workflows, insights, templates and copying, and draft issues, on the database Project page
(`/orgs|/users/:x/projects/:n`). views-work owns the page's views, layouts and items; projects-api
puts GraphQL/REST/MCP over the Domain routes I add.

## Where it stands (2026-12-18)

**On githost main:**
- **P24 settings** (77c435aeb0): `…/projects/:n/settings`: name, short description, README (a Markdown
  textarea), visibility, close and reopen, and delete once the name is typed. An admin changes all of
  it, a writer closes and reopens, a reader sees the facts. Deleting lands on the owner's Projects
  list (92bc5ca93d). A refused save keeps what was typed, and a README someone else changed meanwhile
  isn't replaced without showing both (20b4ed6760).
- **P20 drafts:** the item panel, `?pane=issue&itemId=<id>` beside a view. A draft's title and body are
  edited there, and it converts to an issue, keeping its id, place and values. projects-api has the
  panel now.
- **P25, the Status workflows:** `…/workflows`: item added, reopened, closed, pull request merged.
- **P27:** `…/copy` (fields, views, workflows, and drafts when asked), and an organization's Project
  marked as a template in its settings.

**On branch `feat/project-insights-automations-access`,** waiting for its checks and its walk:
- **P26 insights:** `…/insights`: column, bar, stacked and line charts of the items now, by any
  groupable field, counted or a number field summed, filtered; saved, renamed and deleted.
- **P25, auto-add** from a repository by a filter.
- **P24, access:** `…/settings/access`: an organization's base role, and roles for users and agents.
- **P24, README:** folded under the description on the Project's page.
- Settings sends only what the person changed, so an old tab puts back nobody else's name.

**Waiting on projects-list's `feat/project-archive`: auto-archive.** Its code is in the branch above, and
the branch's last commit takes its form and web action off, because items it archived could be found
nowhere on the page. Once the archived list is on main: revert that commit and link the list.

**How it's been used:** `project-tools-walk` (a branch that is never merged) holds
tests/system/project-tools-walk.ts. It makes its own small organization, uses every page signed in, and
takes pictures at 390 and 1440 in light and dark. Run it with away.ts; it always exits 1, so its log,
which holds the pictures, is kept. The last full run was on the feature branch:
- Worked: settings, access, editing and converting a draft, charts, copying, auto-archive, delete.
- Found: charts and their tables widened the page at 390, and a full-height column's number was cut
  off. Both are changed on the branch and not yet seen in a browser.
- Item closed setting Done, and auto-add, failed the walk's own checks but the pictures show both
  happened: the checks read only the first 100 items, without fields. They're rewritten.
- Not used in a browser by this walk: item added, item reopened, pull request merged, templates.

**Not built:** a chart over time (GitHub's burn-up).

**After it lands:** GET /access and PUT /base-role should leave out agents that are retired or
revoked, once projects-api's `agentsGone` is on main.

## Decisions

- The panel's writes post to their own route (`…/items/:id`), not through the view's
  project-write.ts, so views-work's files change only where a draft's title becomes a link.
- A view with the panel open drops a Load more's cell, so the item's read fits its ceiling (5).
- The convert's repository is typed as `owner/name`, suggesting the repositories the view's items
  come from. Listing the owner's repositories would name private ones the viewer can't read.
- The README is rendered in the Worker (`lib/projects/readme.ts`), so it costs no subrequest. Raw HTML
  in it shows as text, images become links, and links go only to http, https, mailto or this site.
- Domain halves (workflows, charts, copy) are mine; projects-api wraps them in GitHub's API.
  Insights' history must stay bounded per Project (a cap or a rollup), per projects-api.

- A workflow's filter is refused when any part of it doesn't apply, and for `@me`. A view leaves such
  a part out and shows more; a workflow would archive or add more than was meant. If a field it names
  is deleted later, it does nothing.
- Auto-add's filter is judged in the Project. The repository keeps only which Projects listen (20 at
  most), and offers each new or changed issue through its queue, one call a Project. Whoever turns it
  on must read that repository's issues and pull requests.
- Auto-archive runs from the Project object's alarm, at once and then every six hours, 500 items a pass.
- A chart draws at most 50 X values. Past eight groups, the rest are drawn as "Other".
- Stored data: projects migrations 0005, 0006, 0008 and 0009, project-items 0004, project-audit 0003 and directory
  0013. All only add.
