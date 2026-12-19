# project-tools: what a database Project has beside its views

Rows P20, P24–P27 in research/parity/record-projects.md (audit/parity): a Project's settings,
workflows, insights, templates and copying, and draft issues, on the database Project page
(`/orgs|/users/:x/projects/:n`). views-work owns the page's views, layouts and items; projects-api
puts GraphQL/REST/MCP over the Domain routes I add.

## Where it stands (2026-12-18)

- **P24 settings, P20 drafts:** githost branch `proposal/project-tools/1`, not yet on main; suites
  running via away.ts --all.
  - `…/projects/:n/settings`: name, short description, README (a Markdown textarea), visibility,
    close and reopen, and delete once the name is typed (the Confirm pattern). An admin changes all
    of it, a writer closes and reopens, and a reader sees the facts.
  - Item panel `?pane=issue&itemId=<id>` (GitHub's address) beside a view: a draft's title opens it
    on the table and board; its title and body are edited there, and it converts to an issue
    (Domain `POST /items/:id/convert`, keeping the item's id, place and values). An issue's panel
    shows its state and body, and links to it.
  - Used signed in on a local serve (seeded org geo, Project "Launch 2027"): saved the description
    and README, the danger zone, the delete confirm, and a draft edited and converted to
    geo/atlas#4. Shots at 390 and 1440, light and dark, in progress.
- **Not started:** P25 workflows, P26 insights, P27 templates and copy, and the collaborators
  (Manage access) page in P24.

## Decisions

- The panel's writes post to their own route (`…/items/:id`), not through the view's
  project-write.ts, so views-work's files change only where a draft's title becomes a link.
- A view with the panel open drops a Load more's cell, so the item's read fits its ceiling (5).
- The convert's repository is typed as `owner/name`, suggesting the repositories the view's items
  come from. Listing the owner's repositories would name private ones the viewer can't read.
- The README isn't rendered yet: GitHub shows it in the Project's side panel. Rendering it takes
  the engine's Markdown (a subrequest), and that belongs with the side panel.
- Domain halves (workflows, charts, copy) are mine; projects-api wraps them in GitHub's API.
  Insights' history must stay bounded per Project (a cap or a rollup), per projects-api.

## How to serve it

`$TMPDIR/pt/serve.ts <checkout> <port> <state>` (not committed): serve:system from the checkout,
claimed by mara through the mock IdP, then an org with two repositories, six issues, three drafts
and a Board view, made through REST/GraphQL. Serves queue for a machine turn (scripts/turns.ts),
which can take a long time while long serves hold the four turns.
