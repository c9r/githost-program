# project-tools: what a database Project has beside its views

Rows P20, P24–P27 in research/parity/record-projects.md (audit/parity): a Project's settings,
workflows, insights, templates and copying, and draft issues, on the database Project page
(`/orgs|/users/:x/projects/:n`). views-work owns the page's views, layouts and items; projects-api
puts GraphQL/REST/MCP over the Domain routes I add.

## Where it stands (2026-12-18)

**On githost main** (77c435aeb0):
- **P24 settings:** `…/projects/:n/settings`: name, short description, README (a Markdown textarea),
  visibility, close and reopen, and delete once the name is typed. An admin changes all of it, a
  writer closes and reopens, a reader sees the facts.
- **P20 drafts:** the item panel, `?pane=issue&itemId=<id>` beside a view. A draft's title opens it
  (table, board, roadmap); title and body are edited there, and it converts to an issue, keeping its
  id, place and values.
- **P25, the Status workflows:** `…/workflows`: item added, reopened, closed, pull request merged.
- **P27:** `…/copy` (fields, views, workflows, and drafts when asked), and an organization's Project
  marked as a template in its settings.

**Next to land:** branch `fix/project-delete-lands-on-list`: deleting a Project lands on its owner's
Projects list, which says it's deleted. Main's web check for Project settings fails until it's in.

**Then:** branch `feat/project-insights-automations-access`, on top of that fix:
- **P26 insights:** `…/insights`: column, bar, stacked and line charts of the items now, by any
  groupable field, counted or a number field summed, filtered; saved, renamed and deleted.
- **P25, the rest:** auto-archive by a filter, and auto-add from a repository by a filter.
- **P24, access:** `…/settings/access`: an organization's base role, and roles for users and agents.
- **P24, README:** folded under the description on the Project's page.

**Checked so far:**
- Settings and the draft panel were used signed in on a local serve. No other page here has been
  opened in a browser yet; that needs a local serve or the shared instance.
- The feature branch's first run on GitHub had two failures: the access page's form makes 5
  subrequests where its ceiling said 4, and a test wrote the base role past the audit log. Both are
  corrected, and the rerun hasn't finished.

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
- Stored data: projects migrations 0005 to 0008, project-items 0004, project-audit 0003 and directory
  0013. All only add.

## How to serve it

`$TMPDIR/pt/serve.ts <checkout> <port> <state>` (not committed): serve:system from the checkout,
claimed by mara through the mock IdP, then an org with two repositories, six issues, three drafts
and a Board view, made through REST/GraphQL. Serves queue for a machine turn (scripts/turns.ts),
which can take a long time while long serves hold the four turns.
