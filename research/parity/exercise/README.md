# The scripts behind record-projects.md, accounts.md's live sessions and collab.md's pages

Each script does something as a person in a browser, or as an agent through GraphQL, REST or MCP, and
prints what came back. They print evidence to be read; none of them passes or fails. They were written
against the demo story (`pnpm demo:system <workdir>` in githost) at the audit's baseline, so a page
that has changed since may need a selector changed.

Environment:

- `SEED`: the demo's `<workdir>/seed.json`. The scripts act as ines, with its token and session.
- `BASE`: the instance, by default `http://127.0.0.1:8811`.
- `PLAYWRIGHT_CORE`: the `index.mjs` of an installed playwright-core. `PROGRAM_BROWSER`: the DevTools endpoint.
- `PACE`: milliseconds before each GraphQL mutation, by default 1500. Without it, a burst meets
  githost's secondary rate limit, for everyone on the same token.
- Frames go to `$TMPDIR/frames`, which has to exist.

Most of them write. Use a throwaway instance, and run them in this order on a fresh seed.

| Script | What it does | Rows |
|---|---|---|
| `look.ts <path>…` | opens pages and lists their text and controls (`FRAME=1` keeps a frame) | any |
| `file-views.ts` | the file board's views: new, save, rename, duplicate, move, delete | R4–R10 |
| `file-board.ts` | its layouts, grouping, filter, roadmap drag, issue and project pages | R11, R14, R15, R18, R19 |
| `file-columns.ts` | a column added, limited, described, deleted; puts Rate-limit back in Todo | R12 |
| `file-card-menu.ts`, `file-card-keyboard.ts` | a card moved by its menu, and by the keyboard, from Todo to Doing or back | R13 |
| `file-issue-and-project.ts` | an issue filed, a project started | R16, R17 |
| `record-api-and-mcp.ts` | the record through REST and MCP | R20, R21 |
| `wiki-mcp.ts` | a wiki over MCP, as writers, a reader and an outsider | mcp.md, branches.md row 1 |
| `issues-mcp.ts` | promote, possible duplicates, locks, and a caller who can't read files | mcp.md, collab.md |
| `promote-walk.ts` | promote from a numbered issue, in MCP, REST and on both pages, and too deep; for githost's `scripts/look.ts`, on main `b34f9b6604` or later | mcp.md |
| `agents-mcp.ts` | suspending and retiring agents, and who hears of their work | mcp.md |
| `sessions-mcp.ts` | canceling and suspending a live session, on a runner the script plays | mcp.md |
| `lifecycle-rows.ts` | an issue assigned to an agent that isn't running, a report's spend and funding, a named token, user status, an agent taken off a repository | branches.md, rows 2, 4, 8, 10, 11, 13, 18, 30 |
| `wiki-mcp-walk.ts` | wiki-mcp.ts's outsider step and a page's limits, as a walk for githost's `scripts/look.ts`; main `4adaba61c9` or later | mcp.md |
| `remote-control-walk.ts` | what githost hands a runner for an agent under Remote Control, and without it; for githost's `scripts/look.ts`, main `ef431ac124` or later | branches.md row 35 |
| `dependencies-page-walk.ts` | blocked by and blocking on the issue page, as a writer (add, remove, a loop, a number that isn't there) and as readers with no Edit; main `c3e3e7b7ff` (page) and `de6f22b746` (loop) or later | collab.md |
| `sub-issues.ts` | sub-issue writes over REST (by id, reprioritize, replace_parent, remove), GraphQL, MCP's `update_issue` and gh's `--parent`/`--add-sub-issue`/`--remove-sub-issue`/`--remove-parent`; main `f44d1535a1` or later | collab.md |
| `diffs-walk.ts` | Hide whitespace on a pull request's files, signed in (checkbox, remembered) and out (a link), ?w=1, rhea/gw-back #3; a pull request from a deleted fork (REST, timeline, page); main `e5706abfef` and `d4e4387440` or later | collab.md |
| `split-walk.ts` | Split view on a pull request's files: Unified and Split signed in (remembered, ?diff=split), side by side at 1440 and stacked at 390, a line comment from each side opened under its pair, and signed out links with ?w=1&diff=split kept together; main `8d0154e39a` or later | collab.md |
| `lock-reason.ts` | a lock's reason on an issue and a pull request over REST, the four reasons and none, and GraphQL's `activeLockReason` with gh's lock and unlock; main `1474a8b77c` or later | collab.md |
| `acting-via.ts` | a person acting through a named token: "ines via build-bot" on an issue, comment and review over REST, GraphQL and the page; gh's device-flow token showing nothing; token names refused with a /, over 100 characters or invisible characters; main `8d2291de8a` or later | branches.md row 10 |
| `walk-here.ts <walk.ts>` | runs a walk written for githost's `scripts/look.ts` against a running githost such as the shared server, acting as `AS` (default ines) in place of mara, with `SUFFIX` on its names; a browser from `$PROGRAM_BROWSER` when the walk uses a page | any |
| `statuses-walk.ts` | the same as a walk for githost's `scripts/look.ts`, readers being mara and agents of hers; main `931a75128c` or later | branches.md row 12, mcp.md |
| `statuses-and-dependencies.ts` | who reads an agent's statuses, and issues that block each other; on main `931a75128c` or later, with a token for pat too | branches.md row 12, mcp.md |
| `connector-mcp.ts` | a connected app's project view and Mark seen, with no session | mcp.md |
| `watch-lists.ts` | lists of watches and mutes after access ends and a rename | mcp.md, collab.md |
| `recheck-setup.ts` | five Projects of geo's for the recheck scripts, one each; run it first | P1–P29 |
| `recheck-admin.ts` | lists, New project, settings, workflows, templates, copies | P1–P4, P24–P28 |
| `recheck-views.ts` | every view control, saved and read on a fresh load | P5–P16 |
| `recheck-items.ts` | cells edited, items added, drafts, order | P17–P22 |
| `recheck-roadmap.ts`, `recheck-dates.ts` | a roadmap's settings and bars; its menus as a person picks them, and Make public | P8, P23, P24 |
| `recheck-flows.ts`, `recheck-rest.ts` | workflows, a template; linking, Save changes to new view, fields | P4, P8, P15, P17, P25, P27 |
| `recheck-first-date.ts` | the first date field, from an empty roadmap; `PROJECT` is one with no dates | P17 |
| `recheck-agent.ts`, `recheck-archive.ts` | the Projects tools over MCP; archived items over GraphQL | P7, P8, P17–P23, P28, P29 |
| `recheck-public.ts` | what an outsider (`AS_OUTSIDER`, a token) sees of a public Project | P24 |
| `recheck-record.ts` | a card dragged, a Change dates form, `show_project`, the two removals | R13, R14, R21, X1, X2 |
| `field-walk.ts` | a walk: Project fields made with MCP's `project_add_field`, values set by their names, refusals, and the page after; main `84f274d3b4` or later. `WALK_ORG` names the organization when it isn't harbor | P17 |
| `recheck-archive-page.ts` | archiving one item and several with Undo, the Archived items page, and what an outsider sees there (`AS_OUTSIDER`); main `ed410c53bd` or later | P21 |
| `recheck-access.ts` | Manage access on a new Project of `ORG` (default um-check): roles, an agent's, the base role, each read as the people it's about; and the README | P24 |
| `recheck-autoadd-insights.ts` | auto-add from geo/atlas with a label, and a chart made, saved and read by pat given Read | P25, P26 |
| `recheck-later.ts` | moving a view by its menu and by dragging, the roadmap's frames at Quarter, a public Project read signed out, and two saves: a cell after someone else changed it, and a move after the sign-in has gone | P7, P18, P22, P23, P24 |
| `recheck-final.ts` | auto-archive with `is:closed` and an issue closed, archived items over MCP and REST, what pat given Read gets of them, then everything put back | P21, P25 |
| `recheck-move.ts` | what landed by main 61dc267b6a: an issue opening in the side panel, Then by, Add from a repository (from Add item and a board column) and the `#` picker, archived items over MCP and REST with one archived, Insights signed out; everything it changes is put back | P12, P13, P19–P21, P24, P26 |
| `recheck-move-2.ts` | the slice heading's menu, a roadmap's start chosen, a parent's new title on its sub-issue, a cell saved after someone else changed it, and what pat gets for a repository pat can't read; `TAG` is recheck-move.ts's | P12, P13, P18, P19, P23 |
| `recheck-projects-list.ts` | after main c1753a92d6: deleting an item from its menu and from Archived items; a board column's limit, details, hide and Show, and lanes at 390; a table heading's menu; Linked pull requests and Reviewers with their filters; in WebKit by taps, a column hidden and a draft deleted | P11, P14, P15, P21 |
| `recheck-switches.ts` | the Workflows page's switches after main e3043e216a: each saves as it's turned, no On or Off badge, Save only once a filter is typed; in Chrome and in WebKit by taps; every switch left as found | P25 |
| `recheck-commented.ts` | after main 65b2f7b7ba and fac5ae6550: a review that only comments, by a reader of geo/atlas, shows in Reviewers as Commented on the table, by the reviewers: filter and in GraphQL; the items Project made public for the check, its Archived items and Project options signed out, then made private again | P15, P24 |
| `recheck-fields.ts` | the field pages after main 8ef88eaf5d: each kind made, from settings and from the table; one renamed; an old tab's option save refused; Status's options renamed and the workflows following; in WebKit by taps; everything made is deleted | P17 |
| `recheck-autoarchive.ts` | auto-archive with `is:closed` after main 92000db791: what's closed goes at once, an issue closed later within about a minute, an open one stays; then off and every item restored | P25 |
| `recheck-add-more.ts` | Add from a repository after main 89092db493: Already added, the rows' icons, the Repository field's suggestions; in Chrome, and in WebKit by taps and keys; `TAG` is recheck-move.ts's | P19 |
| `recheck-slice-webkit.ts` | the slice heading's menu in WebKit, by keyboard and by taps (headless WebKit's mouse clicks miss on macOS); `VIEW` a sliced view of the items Project; it connects to `PROGRAM_WEBKIT` with playwright-core at `PROGRAM_WEBKIT_PLAYWRIGHT` | P13 |
| `recheck-panel.ts` | an issue's description formatted in the side panel, and a script in it that mustn't run | P20 |
| `recheck-walk.ts` | the rechecks in one run, for githost's `scripts/look.ts --walk` | P1–P29 |
| `project-new.ts` | a Project made from orbit's Projects tab; it has to be geo's first | P3 |
| `project-model.ts` | its fields, items, values, views and settings through GraphQL | P6–P8, P17, P19–P21, P24 |
| `project-link.ts` | the Project linked to atlas; a person's own Project | P2, P4, P28 |
| `project-page.ts` | a draft, moves, filters, and the view's settings in the address | P9–P14, P18, P20, P21 |
| `project-roadmap.ts` | #6's bar moved by keyboard and pointer; #6 needs both dates first | P23 |
| `runner-report.ts` | the seeded runner's report, saying it keeps budgets | accounts.md, Agents |
| `session-start.ts`, `session-answer-start.ts` | a budgeted agent started over MCP, and its runner's answer | accounts.md, Agents |
| `session-life.ts`, `session-wake.ts`, `session-end.ts`, `session-start-page.ts` | goal, renew, stop; wake; end; a start from the page | accounts.md, Agents |
| `collab-issue-pages.ts`, `collab-pull-pages.ts` | the issue and pull request pages, on a repository it makes (`ines/pages-check`, or `CHECK_REPO`) | collab.md, Issues, Pull requests, Search |
| `collab-attention-pages.ts` | Notifications and Home; marks one notification done, so run it last | collab.md, Attention |
| `wiki-pages.ts` | a wiki started, edited by two people, read by a reader and a stranger; needs `GITHOST_TREE` and a `CHECK_REPO` with no wiki | branches.md, row 1 |
| `wiki-walk.ts` | the same wiki steps as checks, for githost's `scripts/look.ts` on the harbor demo; its opening notes say what it needs | branches.md, row 1 |

`runner.ts` plays the seeded runner's side of the protocol, as the seed
does: in the session scripts githost's side is real and the runner's answers are scripted. `lib.ts` and
`mcp.ts` are shared. The scripts from `wiki-mcp.ts` to `watch-lists.ts` share `agent-kit.ts` instead: each caller's token is in
`$TMPDIR/use/<name>.txt`. Put ines's there with githost's `scripts/demo-signin.ts`, and rhea's for
wiki-mcp.ts and watch-lists.ts. `NAME` gives a run names of its own.
