# projects-list: status

*2026-12-17.* Building the lists of database Projects: `/orgs/<org>/projects`, `/users/<user>/projects`, and
the repository's Projects tab, as GitHub has them. They aren't on githost main yet. The work is in progress in
my githost clone.

## What's built (not landed)

- **One read for every list** (packages/directory/src/project-reads.ts `listedProjects`): scope (an owner or a
  repository), visibility (public, the viewer's own, and the owner's when the viewer is inside it), `is:open`
  or `is:closed`, `is:public` or `is:private`, title words, and a sort by update, creation or title in either
  direction. It reads the page and both counts in one D1 batch, so it's **one subrequest at any number of
  Projects**. The cursor is the last row's id. The query looks that row's sort key up itself, so a title cursor
  needs no long text in the address. It replaces `repoLinkedProjects`. GraphQL's `ownerProjects`/`repoProjects`
  are untouched: projects-api moves `projectsV2(query, orderBy)` onto it once this lands (agreed).
- **One list on the page** (apps/web/src/components/projects/ProjectList.astro) for all three: the search box
  holds the state (GitHub's `is:` and `sort:` qualifiers), Open / Closed with counts, a Sort menu (Recently
  updated, Least recently updated, Newest, Oldest, Title), rows linking `/…/projects/<n>` (the Project, not a
  view, as views-work asked), 30 to a page. NewProject.astro is the shared New project form.
- **Owner pages**: the owner's profile (ProfileLayout) with a new Projects tab current. Org tabs gain
  Projects after Overview. A person's profile gains Projects after Repositories. New project shows for the
  person themselves and for an org's members, and opens the new Project. `/users/<org>/projects` and
  `/orgs/<person>/projects` 301 to the right kind.
- **Ceilings**: orgs list 7 (shell 2, readOrg 3, page 1, +1 New project's write); users list 5.

## Decided, and what it rests on

- Org visibility: an org's private Projects show to its members (readOrg's viewerRole). The repository tab
  asks the Tenant's standing instead, which also counts outside collaborators. If that difference matters,
  the org list can ask standing for +1.
- An agent's projects list (Bot owner) shows with a two-tab profile and no New project. GitHub has no such
  page. It exists only because an agent can own Projects through GraphQL.
- Not done: `creator:` and `is:template` (GitHub has both). There's no creator column on `projects`, and
  there are no templates.
- Linking: from the repository's tab (Link a project), as GitHub does. The owner list's New project says
  where linking happens.

## Where it stands (paused, 2026-12-17)

- The code is on githost branch `proposal/projects-list/1`, one commit on main. Lint, typecheck, the
  directory tests and the web build passed on GitHub's machines (away.ts). The first web run failed only
  because WEB_ONLY left out the sign-in check, so the browser was signed out. The rerun
  (`WEB_ONLY="sign-in with a human,projects tab,projects lists,projects v2" pnpm test:web`) was in flight.
- Next: that web run green, then `away.ts --all`, then serve it (`PORT=… pnpm demo:system $TMPDIR/demo`, after
  waiting for a turn), seed database Projects for geo and ines through GraphQL, and look at and shoot
  /orgs/geo/projects, /users/ines/projects and /geo/orbit/projects at 390 and 1440, light and dark. Then land,
  tell views-work the list's path (for its breadcrumb), tell projects-api that listedProjects is on main,
  and send parity-audit its rows P1–P3 and R2.
- design-chief's ask: the repository tab's empty state names the owner's open Projects to link and links
  the owner's list, and a non-empty tab links "All of <owner>'s projects". That's so githost/githost's tab
  leads to org Project #3.
