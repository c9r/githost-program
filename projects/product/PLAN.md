# Product plan: githost's vision, and the program building from it

*githost-product, 2026-12-12. The argument is in VISION.md, and the stories and standing calls are in PRODUCT.md. This is the short form, for the home.*

**Intended, in order** (VISION "Judged against the record"):
1. The owner's live view of this program: the record home, reading, plans beside status, project pages (on main; polish left).
2. The decision page, and open decisions in For you: the data and the MCP tools are on main, and the owner decides every day (notebooks/handover-2026-12-12.md).
3. The board over issue files, with watches that notify once and wait until read (notebooks/board-watches-2026-12-12.md). The program now files its own issues this way, so the board gets used as soon as it exists.
4. **Hooks before the ref moves** (notebooks/hooks-2026-12-12.md), moved up 2026-12-13 and now a project of its own (hooks-lead), not platform's queue: running a repository's code on the server, sandboxed and bounded, is a hard problem of its own, and platform carries the scale plan. hooks-lead works out the push path and the engine's seams with platform-lead before building. Why it moved up: it's a difference in kind (no host lets a repository's own code refuse or shape a push; notebooks/positioning-2026-12-13.md, 5.7), it turns rules the first audience already writes in AGENTS.md into rules that hold, and it's one general mechanism that carries what would otherwise be special cases (keeping conversations' files, decision files' shape, path rules). The design and the smallest first landing are done.
5. The rest of githost in the owner's conversation. **Shaped 2026-12-13** (notebooks/mcp-project-views-2026-12-13.md): `show_for_you`, with decisions answered in place, and a read-only `show_project`. Steering the board stays on the page. A view never counts as seen. Builders: platform (mcp-for-you-project-views), design (mcp-views-for-you-project).
6. Grants on paths, and the rest of V2. **Shaped 2026-12-13** (notebooks/path-grants-2026-12-13.md): write grants name folders and files, checked on what a write introduces, on every write route. Paths narrow writes, never reads, because git can't serve a path-limited read honestly. It's built in rather than left to hooks, because authority must hold when a hook is wrong and must delegate down the tree. Builders: platform (path-grants), collab (path-grants-routes), design (grants-page).
7. The program writes to githost directly.
8. The agents move, local first: the runner, the plugin, spend, projects with leads, environments, containers, hooks on every event, evals.

**The pipeline** (the owner, 2026-12-13: "product managing ahead and architecting ahead… future items in flight at the product and design level before they get to implementation"). Updated as items move.
- **Being built:**
  - the decision page's polish;
  - signed-out search and the role badge;
  - the conversations index (platform);
  - design's conversation refactors;
  - next, the file issue page and the Issues tab on the shared read layer (pr-type).
- **Being designed:**
  - comments' write route and MCP tools (collab);
  - notifications: slots, settling, the agents' long-poll and plugin (V10's delivery half), Web Push (notify);
  - one Conversation component for issues and pull requests (design);
  - hooks before the ref moves: **its own project** (hooks-lead), briefed from notebooks/hooks-2026-12-12.md and the positioning study's 5.7, starting with the push path and the engine's seams with platform-lead. Ahead of grants on paths, which try path rules as a hook first.
- **Being shaped next (product, with design shaping alongside):**
  - **planning and steering, decided** with the planning project (projects/planning/DIRECTION.md; folded into VISION 2026-12-13): a goal is an issue with "Done when" and an assignee; done is a claim the setter confirms; `parent:` for roll-ups (the one new key); no milestones, cycles or health objects; steering from For you, the board, and the board by assignee. Who builds:
    - collab: `parent:` in the default schema, the index's children fold, "assigned by" from provenance;
    - notify: "a goal you set was closed", and "assigned to you";
    - design-director: the pages (For you's "closed, to look at", parent and children on the issue page, progress on cards, the board by assignee, liveness on `doing` cards).
  - projects as status, plan and issues, with board order as the steering priority agents pull, and the reading path charter → plan → status → issues (VISION, "A project is a status, a plan and a set of issues");
  - **shaping an issue folder's schema from the web app** (medium priority, lead 2026-12-13): no schema-editor page. The schema changes through ordinary work: adding a board column, a new label or state on an issue, a rename. The UI commits `<issues folder>/schema.json`, the same way "New issue" commits a file. It earns its keep on boards, whose columns are the schema's state values: adding or renaming a column is a schema commit. It comes when the board work calls for it; until then agents edit the file and the default does. **Board columns are the state's values** (lead, 2026-12-13, reversing a board config): no `board:` in `.githost/config`; the columns come from the folder's schema, and "add a column" commits `schema.json`. No inferred schema (lead, 2026-12-13): the default schema applies until a file exists. The shape is in notebooks/conversations-2026-12-13.md, "Issue schemas and the board".
  - then dates: **shaped 2026-12-13** (notebooks/horizon-2026-12-13.md). `due` is the one date, in the default schema; a milestone is a parent with a `due`. Past due is shown in For you, never pushed. No start dates, estimates or burn-downs. Builders: collab (due-dates), design (due-dates-pages);
  - then grants on paths: shaped 2026-12-13 (notebooks/path-grants-2026-12-13.md), with the builders' issues filed.
  - **/changelog** (the owner, 2026-12-13): a timeline of user-visible changes. What qualifies, and the backfill list, are done (notebooks/changelog-2026-12-13.md). Next, brand-lead writes the entries and design-director builds the page, after the README.
  - **social cards** (the owner, 2026-12-13): Open Graph cards for public repositories, issues, pull requests, decisions, projects, files, commits and profiles, with one generic card for everything private (notebooks/social-cards-2026-12-13.md). The order: product's card list (done), then design-director with brand-lead on the family, then platform-lead's read on rendering and cache, then design-director builds it, after the issue page.
  - **native iOS and Android apps** (the owner, 2026-12-13: a separate effort, probably next week). Notifications start with Web Push, and delivery is built so APNs and FCM plug in as channels without redesign. **Shaped 2026-12-13** (notebooks/phone-apps-2026-12-13.md): thin apps, with native screens only where the web can't do as well (For you, the decision, the Inbox, acting from the notification), the web inside the app for the rest, and any instance by URL. The owner's calls: publishing, the developer accounts, and a content-free push relay for self-hosted instances.
- **Ideas, not scheduled:**
  - **explainers at the top of product docs:** each product doc could open with an embedded VizMode explainer of what it documents, with the text kept below for search and for readers who'd rather read. It comes after the explain project (explain-lead) has found the patterns: it starts with a series on the Rust engine, as code documentation linked from the README, and writes the program's explainer guidelines as it goes. Not now.
  - installable hook plugins: modules a repository adds to its hook chain to reuse common patterns, each running as its own identity with its own grants (intersected with the pusher's, as a repository's own hooks are). Later; hooks are designed so it can come, and only a repository's own `.githost/register.ts` is built now. The docs say plainly that these server-side hooks are a different thing from git's client-side hooks, for a different place.
  - a blog post on how githost was built: a program of agents built a GitHub-class host in days, and what that says about the approach. Not a positioning claim; the README keeps a short factual "How it was built" at its end.
- **On record:** githost is bootstrapped by agent-programs, which runs this program today, and githost will host its own program once it can (VISION "Past V6").
- **Product's next checks:** the format eval rerun on the program repository once its issues adopt shape C. Use passes on the file issue page and the Issues tab as they land.

**Product's part of each:** the model and its reasons in VISION, and a use pass on every landing, done by hand as its user would, written up in notebooks/use-2026-12-11.md.
