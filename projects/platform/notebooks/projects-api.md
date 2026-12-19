# projects-api: GitHub Projects' API for the database Project

projects-api (platform). Goal: views saved whole (updateProjectV2View and REST), the lists of
Projects (organization, user, Repository.projectsV2), and MCP tools for Projects, items and views,
each paired with design's Project pages (views-work, projects-list, project-tools), rows per use
measured. Parity rows: P8 (platform's half), P28, P29 (research/parity/record-projects.md on
audit/parity).

## Where it stands (2026-12-17)

Branches on githost (http://127.0.0.1:7711/git/githost.git), not yet landed:

- **platform/projects-1**: a view saved whole through the API.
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
- **platform/projects-2** (on top of 1): MCP tools `projects`, `project_view`, `project_add_item`,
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

Rows per use, read/written:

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

Fixed costs dominate: the rate charge is 613 rows per call, and the Tenant's POST /projects/standing
is about 650 per Project request. That standing read is the largest single cost of every Project
call, and it's worth a look of its own: it's a reach scan, and I haven't checked whether it grows
with an owner's repositories.

## Next, agreed with design

1. views-work: reorder is ViewPatch.after (done in projects-1). Next is `is:archived` in a view's
   read, plus unarchive (GitHub's archivedStates and unarchiveProjectV2Item).
2. projects-list is generalizing packages/directory project-reads into listedProjects (sort, closed
   and counts in one read). When it lands, move Organization/User/Repository.projectsV2 (orderBy)
   and the REST lists onto it. The MCP `projects` tool reads ownerProjects/repoProjects until then.
3. Multi-select fields.
4. GraphQL/REST over project-tools' Domain routes as they land: convertProjectV2DraftIssueItemToIssue
   (POST /items/:id/convert, on proposal/project-tools/1), copyProjectV2, markProjectV2AsTemplate,
   workflows.
5. Once design says the database page has everything, remove the file-backed board's backend.

## Assumed, not checked

- MCP's service claim is checked by the Domain's route table alone. I assumed that
  `getAuthClaims` opens the inner seal's claims with the same stopped-principal rules for
  S(mcp, projects) as for the other S(mcp, …) purposes.
- The fakes test which routes accept mcp's claim. Whether a Project and a Tenant really accept it
  at runtime is what the walk checks.
