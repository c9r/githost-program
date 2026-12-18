# projects-api: GitHub Projects' API for the database Project

projects-api (platform). Goal: views saved whole (updateProjectV2View and REST), the lists of
Projects (organization, user, Repository.projectsV2), and MCP tools for Projects, items and views,
each paired with design's Project pages (views-work, projects-list, project-tools), rows per use
measured. Parity rows: P8 (platform's half), P28, P29 (research/parity/record-projects.md on
audit/parity).

## Where it stands (2026-12-18)

One branch on githost to land, **platform/projects-4**: everything below plus the one-call cut,
merged with main. Not landed yet: its checks and a walk of the merged branch come first. projects-1
to -3 are contained in it, except projects-3's merge of train-1, which brought in branches that had
since come off the train.

**The one-call cut.** GET /views/:n/items answers the view and every view's tab with the page, and
view 0 is the first tab. An item's values can be set by field, option and iteration name inside the
Project (`ItemPatch.named`). So `project_view` and `project_set_item` make one Project call each.
`project_save_view` still reads the fields first: views are saved rarely.

**Who may act under a service claim.** Only S(mcp, projects) acts for the person whose seal it
carries. A test found that any service's claim on a person's seal (S(api, projects), or mcp's for
another purpose) read that person's private Project: the read routes also take a signed-out caller,
and `requireAccepted` lets any claims through a route that takes anonymous ones. So accepting a
claim in the route table isn't enough to trust what it carries. `underMcp` (projects-routes.ts)
names the issuer and purpose itself, for the Project and for the Tenant's POST /projects/standing.
This was only ever on these branches, never on main.

What each part holds:

- **A view saved whole** (projects-1): a view saved whole through the API.
  - GraphQL: `ProjectV2ViewConfigurationInput` gains `groupByFieldIds`, `verticalGroupByFieldIds`
    and `sortByFields`, the names GitHub's ProjectV2View reads them by (GitHub's own input takes
    only `visibleFieldIds`). It also gains githost's `sliceByFieldId`, `fieldSums`, `roadmap`
    (zoom, date fields, markers) and `columns`. ProjectV2View reads them all back.
  - `updateProjectV2ViewPosition {projectId, viewId, afterId}`, modeled on GitHub's
    updateProjectV2ItemPosition, with null meaning first.
  - REST: GET, PATCH and DELETE on `…/projectsV2/{n}/views[/{view_number}]` beside GitHub's POST.
    PATCH takes POST's body with every key optional, plus `after`.
  - Domain: ViewCreate takes a view whole, so Duplicate is one create. ViewPatch.after reorders by
    renumbering positions, at most MAX_VIEWS rows.
  - Bug fixed: projects-client used to send a ViewPatch's nulls as JSON null. updateProjectV2View
    sent `sliceBy: null`, which cleared every view's slice. Now a patch sends only what it changes.
  - `Repository.projectsV2` had a resolver, but the schema never declared it.
  - Tests: repo projects-domain (whole create, reorder), api projects-graphql plans and routes.
- **MCP tools** (projects-2): `projects`, `project_view`, `project_add_item`,
  `project_set_item` and `project_save_view`, with fields, options and iterations named as people
  see them. Each tool makes at most 3 subrequests.
  - The Project Domain accepts `S(mcp, projects)` and judges the principal under it. It passes the
    inner seal on to its Tenant and Repos.
  - The Tenant's POST /projects/standing accepts it too, for the list.
  - Docs: docs/api/mcp.md and docs/api/projects-v2.md.
  - tests/system/rows-actions.ts gains the Projects actions (`ACTIONS=projects`), which both walk
    them on a serve and price them.

Walked on serve:system, 2026-12-17 (rows-actions with `ACTIONS=projects`, run inside one `turn.ts
--first`). Every action answered as it should. The first walk found the MCP `projects` list hiding
an owner's private Project: TenantAuth.isPrincipal doesn't look under a service claim on a seal.
standingWith now does. Sent to platform-head for landing as platform/projects-2 at 654e605a34, and
the walk to parity-audit for P8, P28 and P29.

Rows per use, read/written, measured on projects-3 with the one-call cut and train-1 merged
(2026-12-17). Train-1 had floor-schema's counts, which take out the schema check described below;
without them each Tenant, Account and Repo call costs about 400 to 530 R more.

| use | rows |
|---|---|
| MCP projects | 12/0 |
| MCP project_view | 129/0 |
| MCP project_set_item | 236/4 |
| MCP project_save_view | 366/6 |
| MCP project_add_item | 148/5 |
| updateProjectV2View | 226/2 |
| updateProjectV2ViewPosition, plus a read of the order | 498/6 |
| REST GET views | 128/0 |
| REST PATCH view | 261/6 |
| repository.projectsV2 | 32/0 |

What's left is the Project's own: the field list's options, 39 R a read, twice in a write.

Before the cut and before floor-schema (projects-2):

| use | rows |
|---|---|
| updateProjectV2View | 1493/2 |
| REST GET views | 1395/0 |
| REST PATCH view | 1961/11 |
| repository.projectsV2 | 2547/0 |
| MCP projects | 1272/0 |
| MCP project_view | 2171/0 |
| MCP project_add_item | 1415/5 |
| MCP project_set_item | 2274/4 |
| MCP project_save_view | 2286/6 |
| updateProjectV2ViewPosition, plus a read of the order | 3685/6 |

Where the rows go. This comes from a third walk with `ROWS_DETAIL=1`, which prints each object's
rows per action and its costliest statement:

- **A fixed floor, removed by floor-schema.** `SELECT 1 FROM sqlite_master WHERE type = 'table' AND
  name = ?` costs 472 R in each Tenant call, 528 R in each Account call (the rate charge) and 404 R
  in each Repo call. It's a per-request schema check, not the actor queue: the Project's own
  calls don't show it. With it gone, the Tenant's standing is about 180 R, the rate charge about
  90 R, and the Repo's GET / about 215 R. Remeasure when floor-schema lands.
- **The Project's own work is 120–260 R per call.** The largest statement is the field list's
  options (`field_options … json_each`), 39 R per read, read once per call (78 R when a write
  reads the fields before and after). The rest is the view, its items page and the write itself.
- **Each Project call asks the owner's Tenant for the caller's standing** (POST /projects/standing).
  So an action that makes two Project calls pays the standing twice:
  - `project_view` makes GET /views, then GET /views/:n/items;
  - `project_set_item` and `project_save_view` read the fields with GET /, then write;
  - the view move in the walk is the mutation, then a separate read of the order.

Decided: no kept standing. A Project could hold a caller's standing for a few seconds and save the
Tenant call, but a role change should show on the next request.

## Next, agreed with design

1. views-work: reorder is ViewPatch.after (done in projects-1). Next is `is:archived` in a view's
   read, plus unarchive (GitHub's archivedStates and unarchiveProjectV2Item).
2. projects-list is generalizing packages/directory project-reads into listedProjects (sort, closed
   and counts in one read). When it lands, move Organization/User/Repository.projectsV2 (orderBy)
   and the REST lists onto it. The MCP `projects` tool reads ownerProjects/repoProjects until then.
3. Multi-select fields.
4. GraphQL/REST over project-tools' Domain routes as they land: convertProjectV2DraftIssueItemToIssue
   (POST /items/:id/convert), copyProjectV2 (POST /copy), markProjectV2AsTemplate (template on
   PATCH /), workflows (GET /workflows, PATCH /workflows/:n, PUT /workflows/auto-archive,
   /workflows/auto-add[/:n]), insights (GET /insights, /charts[/:n]), access (GET /access, PUT
   /base-role). Built on proposal/project-tools/1 to /5.
5. Once design says the database page has everything, remove the file-backed board's backend.

## Assumed, not checked

- I assumed that `getAuthClaims` opens the inner seal's claims with the same stopped-principal rules
  for S(mcp, projects) as for the other S(mcp, …) purposes.
