# projects-list: status

*2026-12-18.* The lists of database Projects are on githost main (77c435aeb0): `/orgs/<org>/projects`, `/users/<user>/projects`, and
the repository's Projects tab, as GitHub has them.

## What's built

- **One read for every list** (packages/directory/src/project-reads.ts `listedProjects`): scope (an owner or a
  repository), visibility (public, the viewer's own, and the owner's when the viewer is inside it), `is:open`
  or `is:closed`, `is:public` or `is:private`, title words, and a sort by update, creation or title in either
  direction. It reads the page and both counts in one D1 batch, so it's **one subrequest at any number of
  Projects**. The cursor is the last row's id. The query looks that row's sort key up itself, so a title cursor
  needs no long text in the address. It replaces `repoLinkedProjects`. GraphQL's `ownerProjects`/`repoProjects`
  are untouched: projects-api moves `projectsV2(query, orderBy)` onto it, which
  hasn't happened yet. `listedProjects` lists open or closed, never both at once, so `projectsV2` without an
  `is:` filter needs that added.
- **One list on the page** (apps/web/src/components/projects/ProjectList.astro) for all three: the search box
  holds the state (GitHub's `is:` and `sort:` qualifiers), Open / Closed with counts, a Sort menu (Recently
  updated, Least recently updated, Newest, Oldest, Title), rows linking `/…/projects/<n>` (the Project, not a
  view, so the first view stays the Project's choice), 30 to a page. NewProject.astro is the shared New project form.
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

## Where it stands

- On main, with types, lint, the directory tests and the Projects web checks green. The web checks passed on the
  change itself (cb31f73aec), before it was merged with the rest.
- Signed out, `/orgs/…` and `/users/…` pages ask for sign-in, the Project page included, so these lists do too.
  Someone signed in from outside the owner sees its public Projects only.
- The repository tab leads to its owner's Projects: with none linked, it says how many open ones there are to link
  and links the owner's list; with some linked, "All of <owner>'s projects" is under the list.
- Not yet looked at on a running githost. That's next, on the shared seeded instance: the org's, a person's and a
  repository's lists, at 390 and 1440, light and dark.
- Then: views-work points the Project page's breadcrumb at the owner's list; projects-api moves GraphQL's
  `projectsV2` onto `listedProjects`; parity-audit re-checks P1–P3 and R2.
- After project-tools adds a `template` column to the directory's `projects`: `is:template` in the search, and a
  Templates choice in New project.
- To run the web checks alone, include the sign-in check, or the browser stays signed out:
  `WEB_ONLY="sign-in with a human,projects tab,projects lists,projects v2" pnpm test:web`.
- [seed-projects.ts](seed-projects.ts) makes eight Projects on a served demo team, so the lists have something to show.
  It's typechecked by nothing and hasn't been run yet.
