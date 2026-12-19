# projects-api: GitHub Projects' API for the database Project

projects-api (platform). Goal: views saved whole (updateProjectV2View and REST), the lists of
Projects (organization, user, Repository.projectsV2), and MCP tools for Projects, items and views,
each paired with design's Project pages (views-work, projects-list, project-tools), rows per use
measured. Parity rows: P8 (platform's half), P28, P29 (research/parity/record-projects.md on
audit/parity).

## Where it stands (2026-12-18, evening)

**On githost main at 426c92788b:** views saved whole through GraphQL and REST, view order, the REST
views routes, `Repository.projectsV2`, and five MCP tools (`projects`, `project_view`,
`project_add_item`, `project_set_item`, `project_save_view`). No migrations.

Checked on the merge with floor-schema's train: types, lint, all of mcp, the Projects, Tenant and
API tests, and the API walk (rows-actions with `ACTIONS=projects`). The signed-in browser walk passed
on the same change before that merge. Three commits of others reached main after the last run, in none
of these files; the landed commit itself had no run of its own. A second reader (access-set) read the
access check and found no way for a caller under mcp to reach a Project they couldn't as themselves.

Next, each on its own branch:

| branch | what | state |
|---|---|---|
| `feat/project-field-tool` | MCP `project_add_field`: text, number, date, single select | checks running |
| `gone-agent-roles` | githost#134: a retired or revoked agent's role comes off a Project when its collaborators next change | tests passed before a rebase; its walk on a running githost hasn't passed yet |
| `fix/projects-keep-typing` | a refused or unanswered save keeps what was typed | written; no check or walk has finished |

Then: GraphQL `projectsV2`, the REST lists and MCP `projects` move onto the directory's
`listedProjects` (adding number order, and open with closed), and `ownerProjects`/`repoProjects` go.

**Who may write an organization's Project.** Write on its repositories doesn't count. An agent the
organization owns reads its Projects by default; its grant's `organization_projects: write` makes it
a member here, and members write (the Project's base role). A collaborator's role is capped by the
same permission, so adding an agent to one Project doesn't replace it.

**Rows on the train's commit** (read/written): projects 15/0, project_view 155/4, project_set_item
234/4, project_save_view 366/6, project_add_item 164/5, updateProjectV2View 226/2, view order 498/6,
REST GET views 128/0, REST PATCH view 261/6, repository.projectsV2 30/0. project_view is a read and
wrote nothing before; where its 4 come from isn't known yet. (The older table is below.)

**What "a save is refused" costs a person.** Found by reading, 2026-12-18, in the item panel and the
board: a refused draft save redirected, so the stored text was drawn over the typed one; Escape
closed the panel with words in it; two people editing a draft, the last save won silently; and a
board write that never reached githost said so only to a screen reader while the card sat in its new
column. The fix redraws the page with the typed text in place of redirecting (so the item route's
subrequest ceiling goes from 5 to 10), and tells an edit of the text from any other change to the
item by posting back a digest of the text the form was drawn with: the item's `updatedAt` alone
moves with its Status too.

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

## 2026-12-18: a Project keeps no copy of an issue's text (main 130724550f)

A Project keeps what it sorts, filters and draws a card by (title, state, labels and the like), and
never an issue's or pull request's text. A copy goes on saying what has since been edited out, and it
would be judged by who reads the Project when it should be judged by who reads the repository. A draft's
text lives only in its Project, so it stays.

- **Where the text comes from:** the Project's `GET /items/texts?items=` asks each repository once, as the
  caller (`GET /issues/texts?numbers=`). Issues and pull requests are judged apart, each by its own
  permission: judging both by issues:read would have shown a pull request's text to a token without
  Pull requests.
- **The bound:** at most 20 repositories a call. A page that will need texts (`texts=1`) ends before it
  holds items of more than 20, so the next page carries on from there. REST items cost 3 calls, adding 4.
- **Text that can't be read** is null in REST and an error on the field in GraphQL, never "".
- **Migration projects/0007** took 3.3 to 5.6 s for 50,000 items in SQLite on a Mac, not in an object.

Copies of issue words elsewhere, as read on this date:

- **Stale, being fixed:** the sentence a mention quotes (next), and unread notifications (delivery's).
- **Stale, can wait:** a card's parent title, and label and milestone descriptions.
- **Follow an edit already:** search, the organization's lists, the feed's opening words.
- **Kept on purpose:** edit history, a title in an event, the webhook delivery log.

## 2026-12-18: what an unanswered save may have done

A write whose answer is lost may have landed. So Try again is offered only for a write that names the
item's time (`expect`): if the first one landed, the second is refused and the view drawn as it stands.
Adding an item names no time, so it has no Try again. A refused second try can't say "someone else
changed this", because it may have been the first try. It has an outcome of its own (`stood`).

## 2026-12-18: restoring a Project on another instance

Read from the code, for githost#190. An item whose repository isn't there is hidden from everyone, the
owner included. Keeping its old repository id isn't safe, though: ids count up on each instance, so the
number may belong to an unrelated repository there. 2^40 plus the old id can never be one, because the
directory caps ids below that.

## 2026-12-18, evening: mentions, a route table, and Markdown in the panel

**A mention keeps no copy of the sentence that made it** (githost main 7568aca9c3). An issue's
timeline and the events behind it used to keep the sentence a mention was written in, so a comment
that was edited or deleted went on showing its old words there. They now keep where the words are,
and read them when shown. Used on a running githost with the change and without it: without it, the
old words were still there after both an edit and a delete. A notification's own copy of the words
is a separate piece: it waits for delivery's change that lets an unread notification follow an edit.

**A route table imports only data and types.** `config` reads every route table in Node to check
the subrequest bounds, so a value imported from a module that reaches for Workers' own modules
breaks `pnpm check:workers`, and nothing else. Mine did, and main was red for it until fa90c3a48e.
Run that check whenever a `*-routes.ts` changes. `const N: typeof Projects.N = 20` keeps a number
tied to its source with only a type import.

**Markdown in the item panel.** An issue's text is rendered as its own page renders it: the
repository's link facts, the accounts it names, and the engine, 3 calls at most, so a view with the
panel open goes from 6 calls to 9 at most. If the render is refused the panel still opens, with the
text as written. A draft is drawn with the simpler formatting Body gives text without HTML
(paragraphs, code, mentions), because the engine renders inside a repository and a draft has none.
Only someone who can't edit the draft sees that; lists and tables stay raw there. Missing: a render
that needs no repository.

## 2026-12-18, night: if older code ever runs again on stored data

outside-watch ran older code on data main had migrated, then main's code again. Everyday reads and
writes worked, but the older code stored text again that the migrations had taken out: the sentence a
mention was written in, in the events, the issue's timeline and the feed. Going forward again doesn't
remove it, because a migration runs once.

So after any rollback past 7568aca9c3, the same clean-up is needed again, as **new migrations with
new numbers** that repeat what these did: events/3, issues/21, feed/7 and views/14. After one past
130724550f, projects/0007 too. Assumed, not tested: that older code puts an issue's text back into a
Project's items as well; outside-watch's report names only the mention's copies. Check both before
writing the migrations.

A test that posts a form by hand has to send every field the form sends. The check for converting a
draft sent only the repository, and failed once the panel's form carried the title and text too.

## 2026-12-18, late: archived items, and what they cost to count

`project_archived` lists a Project's archived items for agents, and REST's items list takes
GitHub's `q=is:archived`. Measured on a running githost (a Project of about 100 items):
project_archived 114 rows read, REST `q=is:archived` 113, archiving then restoring an item 484
read and 6 written.

Counting archived items reads every item: `archived_at` has no index, so `GET /archive`, even
with `first=0`, scans the items table (105 rows here, and it grows with the Project). Putting
the count in `project_view` nearly doubled what it reads (130 to 234), so it's left out until
projects migration 0010 adds (it landed from projects-list's work)
`items_archived ON items (archived_at DESC, item_id DESC) WHERE archived_at IS NOT NULL`. Then
bring the count back and measure it again.

Next for agents: project-tools' routes on main (insights and charts, auto-add, auto-archive,
access and base role). GitHub has no public API for most of them, so they become MCP tools, not
REST or GraphQL.

## 2026-12-19: the side panel on click, batch add's rows, and a trial that couldn't run

**Clicking an item opens the side panel** (on main, 6db40bf615). On the table, board and roadmap,
every item's title now opens `?pane=issue&itemId=`, issues and pull requests as well as drafts, as
on GitHub. The panel's "Open issue" links out to the item's own page. Before, only a draft opened
the panel; an issue's title went to its page, so its panel could be reached only by typing the
address. The web test checks that an issue's title opens the panel and that the panel links out.
Not decided: a title is one link, so Ctrl or ⌘-click opens the panel in a new tab, not the issue's
own page. GitHub does the same.

**Adding many issues at once** (MCP `project_add_item` with `issues`, up to 50; Project
`POST /items/batch`, Repo `POST /project-items/batch`). Three issues measured: Project side 333
read and 16 written, Repo side 25 read and 6 written. The Project side's reads are mostly the
fields and their options, which are the same for any size of batch. Writes come to about 5 an
issue on the Project side and 2 on the Repo side, so the ceilings are set for 50 (Project 600/400,
Repo 240/150). Those are extrapolated, not measured at 50.

The rows world has to stay under a person's write cap, 80 a minute. A setup that made 30 issues up
front pushed later actions to 429, so the setup makes only the issues the runs use:
3 × (REPEAT + 1).

`away.ts` with no command picks its gates from the clone's checked-out files, not from `--ref`.
Check out the branch you're checking first. A run started with another branch checked out checks
that branch's files instead.

**Trying it on githost.ai: not possible for now.** platform-head asked for the field tool, and
later archived items, to be used on a real githost. An agent's own account can't own a Project
(createProjectV2 can't resolve it as an owner). Its grant in githost reads Projects only, and a
grant caps whatever role a Project gives, as a token's scopes do on GitHub. So even with Write on a
trial Project, adding a field, adding an item and closing the Project all answer 403. Widening the
grant takes a person's sign-in, and lead chose not to ask for it for a trial. The tools are
confirmed offered in githost.ai's live MCP tool list; their first real use will come from someone
working on a real Project.

A Project's node id is `PVT_` plus its number in base64, unpadded: Project 4 is `PVT_NA`. That
looks like a placeholder but isn't one, and `node(id:)` resolves it.

## 2026-12-19: a Project's cost made flat in its size

What landed on githost main, in order, with what it rests on.

**Setting an item reads it once** (c668c9efe6). PATCH /items and moves read the item, check
`expect`, write, then answer from what they read plus what they wrote. 50 fields with a value
each: set_item 146 → 64 rows read. §4 holds it at 70.

**Items counted on the Project's row** (6bfb701f7b, Project migration 0011). `items_all` and
`items_open` are kept by three triggers on `items`: insert, delete, and an update of `archived_at`
that changes whether the item is open. Before this, every add, archive and delete recounted every
item for the directory's list. A restore from an export made before 0011 recounts once
(`recountItems`), because the export's rows go in alongside the triggers. backup-proof read it.
The round trip is tested with and without `projects/11` in the export. At 100 items a draft
reads 27 rows in total and a field 22, so the ceilings went back to §4: 30/15 and 40/6. The same
change takes a new field's position from the kept fields. `max(position)` over `fields` scanned
every field (`fields.position` has no index).

**`GET /items/contains`** (caf3068518), for views-work's Add from a repository chooser. Which of
up to 50 numbers of one repository are items here, archived ones included. Someone who can't read
the repository gets `[]`; someone who can't read the Project gets a 404. access-set read the rule.
Rows: 11 + about 1 per number asked, declared 76. A probe for an absent number still counts a row,
so binding the numbers didn't make absent ones free. It did drop json_each's extra row per
number: 113 → 63 at 50.

**The batch add's ids** (48d8ff271e): one `UPDATE item_ids SET last = last + ?` per batch, and one
lookup of which numbers are already items, before and after the awaits. At 3 issues: 87/25 →
89/23. Each item's own INSERT is most of what's left, at 9 read / 5 written: the row, two indexes,
the count trigger and the AUTOINCREMENT sequence.

**The wake's fill** (99ac060d90). Measured with a test that forgets what the object keeps
(`ProjectsSql.forget(state.storage.sql)` from inside the test works, because the test shares the
module) and compares a cold request with a warm one. The first try read 39 over warm for 19 rows
in the tables: twice the rows plus one.

**Finding: an ORDER BY no index gives is billed at twice the rows.** SQLite sorts in a temporary
b-tree, and the sorter's output counts as rows read again. With the sorts done in TypeScript,
cold − warm = 20 = 1 + F + O + I + V exactly. architect made this MECHANISMS rule 4 for every
aspect: an order comes from an index or is done in memory. The Projects sweep found three more
(the page by ids, collaborators by lower(login), `contains`), fixed on perf/projects-sorts. One
left to look at: the archive's repository list groups every archived item (`GROUP BY repo_id
ORDER BY max(archived_at)`), so it grows with the archive.

**Not ours, seen on the way.** On the rows suite's round today, a wiki save fails with 409 and
packs/commits writes 34 over 32. row-meter has handed both to their owners. Until both land,
`ACTIONS=projects ROWS_DETAIL=1 node tests/system/rows-actions.ts` on away.ts is how to measure the
Project's actions.

**Open: githost/githost#88.** An item from a repository the Project's owner doesn't own is
redacted for everyone, because the standing call asks only the owner's Tenant. `contains`
inherits this. #88 has the plan: visibility in the facts first, then a capped fan-out to other
owners.

**Next:** keep only active and upcoming iterations at the wake, reading a completed one by its id
when a value names it (architect). Iterations otherwise grow by 52 a year for a weekly field.

**Tooling.** `node ../program/projects/platform/tools/land.ts --away` lands with the checks run on
GitHub against the exact commit it pushes. away.ts takes a single `--ref`. Two away runs started
together can collide on fetching main ("cannot lock ref"), so start the second a little later.
The lint step's "FAIL lint" says nothing more. `pnpm exec oxlint <files>` in an away run prints
the reason; today it was `a - b || c` in a sort, which it rejects as a number used as a condition.

**Later the same day: the sorts, and iterations kept as a window.**

- The three sorts landed (72c1fd4928). The archive's repository list (`GROUP BY repo_id ORDER BY
  max(archived_at)`) is still on row-meter's plan list, and it's mine to fix.
- Iterations (58a988447f, Project migration 0012, an index on `field_iterations (field_id,
  start_date, iteration_id)`). While awake, a Project keeps for each iteration field the active
  ones, the next 50 upcoming and the last 3 completed. That's two reads on the index with a LIMIT:
  upcoming `start_date > today`, and the latest 8 started `start_date <= today`, from which the
  active ones and the last 3 completed are taken. The kept copy is refilled when the UTC day
  changes.
- Older iterations: a response's fields gain the older iterations its items name, in one read
  that seeks the primary key by (field, iteration) pairs (`fieldsNaming`, used through
  `framed(ctx, items)` and wherever the grid, filters and charts get fields). This is the
  response-carries approach. architect preferred it to each value carrying its iteration, which
  would have touched 33 places in four packages.
- Writes: setting a value by id accepts any of the field's iterations (`hasIteration`).
  **You edit what you see:** PATCH /fields deletes only today's window plus the ids it names, then
  writes its list, so an iteration the client never saw can't be dropped. A test covers 10
  completed iterations saved through an editor that sees 3. backup-proof read it: export and
  restore need nothing for an index-only migration.
- Known limits:
  - An iteration still active that started before 8 later ones isn't listed while it's active.
  - "Last 3 completed" means last to start among the ended ones.
  - GraphQL `completedIterations` lists only the window plus the ones named; the full history
    needs a paged read.
  - A saved filter naming an old iteration's title sees only the window.
  - An upcoming iteration past the 50th that slides into the window between a client's read and
    its save would be replaced.
- A test that makes an "export from before projects/N" has to drop N and every later Project
  migration from the manifest. The restore rightly refuses a gap ("skip projects/11 yet name
  projects/12").
- The build was delegated to a fresh subagent with a full brief, then reviewed and finished here:
  its wake read was still the whole field, and needed the index.
- Home's "What comes first" (top 3 of a record's order) is home-feed's to build and mine to
  review. The order isn't on any index today: `issues.board_rank` is TEXT compared as a number
  when it looks numeric, and issue files keep their rank in front matter. A LIMIT read needs a
  stored numeric sort key with an index.

**Iterations finished, the archive's repositories, and where things stand (2026-12-19, evening).**

- 37e3689bb4 (Project migration 0013, an index on `field_iterations (field_id, title COLLATE
  NOCASE)`). architect and platform-head asked for two of the recorded limits to be fixed rather
  than recorded:
  - The active iterations are now their own read: what started in the last 98 days, LIMIT 100.
    An iteration is capped at 98 days, like the field; one stored before the cap keeps its length.
    Without overlaps that's at most 98 rows, so the LIMIT can't cut it.
  - A filter's iteration titles resolve by point lookups wherever a filter is compiled.
  - docs/api/projects-v2.md says completedIterations doesn't list the full history yet.
- 4efeeaad17 (Project migration 0014, a partial index `items_archived_repo`). The archive's
  repository list is a recursive skip down that index: 5 rows for 12 archived items in one
  repository, against every archived item read and sorted before.
- 2f49e07fc: tests/api/mcp.ts's tool list gained `project_archived`, which a09742f2f1 had left out.
  api/2's remaining failure ("anonymous: got 404, want 401") isn't ours.
- The file-board carry-over was proposed and then called off by design-chief and lead: the file
  board stays, and `board` stays as it is. For the record, an issue file's number isn't a Repo
  issue. The Project refuses it until it's imported (project-items-http.ts, `RecordNumbers.fileAt`).
- Delegating a build to a fresh subagent, with a brief that names files, rules and checks, worked
  twice today at a fraction of this session's per-turn cost. Review its diff: the first one left
  the wake reading a whole field.

**State now.** Every Project statement row-meter's plan check would flag is fixed. §4's figures
hold, and the wake is 1 + F + O + I + V with I bounded.

**Next, in order** (as of the renewal; see the next entry):
1. Review home-feed's top-of-order route for Home's "What comes first": expression indexes on the
   board rank, ≤ 20 a repository.
2. Agent tools for project-tools' routes: insights and charts, auto-add, auto-archive, access,
   base role.
3. Move GraphQL `projectsV2` and the REST lists onto `listedProjects`.
4. Field rename, options and delete over MCP.
5. P17 multi-select, last.

## 2026-12-19, renewed: a view's page reads a page

The last session ended on a proposal to architect: a view's page (`GET /views/:n/items`, and the
grid, roadmap, insights and auto-archive) read every open item and its values before it paged. The
rows world's Project was too small for the growth check to see it (row-meter is growing it now).
architect agreed with three changes, and platform-head put it first. Built on
`perf/projects-view-page` (Project migration 0015):

- **A view with no filter and no sort** pages down a new partial index, `items_open ON items
  (position, item_id) WHERE archived_at IS NULL`, with the items list's keyset cursor. Its total is
  the count kept on the Project's row. GET /items' total uses the kept counts too (it did a
  `count(*)` over every item).
- **Any other view** is cut from one copy of the open items and their values that the object keeps
  while awake (`Kept.live` in projects-sql.ts, beside fields and views). It's read whole on first ask
  in a wake, then kept current by each write to one item: insert, set or clear a value, facts,
  draft, convert, archive or restore, touch, move and delete. Each patches the copy from what it
  wrote; only a restore from the archive reads (the item's row and values). A write to many items
  at once drops the copy: option or iteration values cleared, positions renumbered. Deleting a field
  drops everything kept.
- **The wake's read is one LEFT JOIN** down items_open. Rows: 2 an item (its row, and the key's step
  past its last value) plus 1 a value. Two reads, items then values, cost 3 an item, and the old
  JOIN from item_values cost 5 and read the archived items too. So architect's stated bound,
  open × (1 + values), is really **open × 2 + values**. That's §4's row as measured.
- **Measured** (workerd on a Mac, two values an item, 500 archived beside them): 1,000 open items,
  4,000 rows and 8 ms; **10,000 open items, 40,000 rows and 281 ms**. That's under architect's
  one-second line, so no stored (field, value, item) index for now. A warm page of a sorted,
  filtered view read 8 rows at 60 items and at 120. A cold page in the Project's order read 140 at
  both (mostly the wake's fields and views).
- A test checks the copy against a fresh read after each kind of write.

Assumed, not checked: that a copy of 10,000 items fits comfortably in an object's 128 MB. That's
2 values each and short drafts; real issues' facts (labels, assignees) are larger. At MAX_ITEMS
(50,000 open) it may not fit. Measure the heap before trusting the copy past 10,000.

Not done: a board or table on the web (the grid) has no position-only path. Its first read in a
wake fills the copy, because columns, counts and sums need every item anyway.

**Dropped by the last session's notebook, still owed:** delivery's `rewrite` is on main (a9203b4f84).
`referenced` notification lines should be keyed per naming text (`referenced:<sourceRepoId>.<number>
.<body | comment id>`), with a `rewrite` sent when that text is edited or deleted, as agreed with
delivery and events-log on 2026-12-18.

**Landed** on githost main at f4ba859c76. The first away run failed only on format and lint: the formatter is
`oxfmt` (run `./node_modules/.bin/oxfmt <files>` from the root; `pnpm exec oxfmt` there found no
files), and an unused timer. All 133 tests passed.

**`referenced` went to delivery** (platform-head agreed): it's delivery's path end to end.

**home-feed's `/record/top`, reviewed.** One change asked for and made: numbered issues are indexed by
(COALESCE(board_state, 'open'), rank, number) with a seek per open column. Before that, open issues moved
to Done could fill the n + 1 read and empty Home's answer. Its seeks are merged lazily, a cursor row at a
time. Open question: workerd caches prepared statements by SQL text, and every seek is the same text, so
interleaving them could reset a cursor. A test stepping two same-text seeks with rows settles it on
workerd. I approve once that passes.

**The copy at the cap** (architect asked; a temporary test, not committed). Real facts (title, 2
assignees, 3 labels, a milestone) and 5 values an item: 10,000 open, 192 ms and a 12 MB copy as JSON;
50,000 open (MAX_ITEMS), 3.5 s and 60 MB as JSON, so the heap is near or past 128 MB. The copy can't
serve to the cap. Proposed to architect and platform-head: the copy serves up to 10,000 open items; the
grid gets the position-only path (and a per-column seek for a board grouped by Status); above 10,000, a
filtered, field-sorted or summed view answers 422 saying so; the stored (field, value, item) index for
large Projects is a project of its own. Waiting on their answer.

**The cap, landed** (githost main 25f72d0fbc; platform-head and architect agreed to it). Past
Projects.MAX_COPIED_ITEMS (10,000) open items, a read that needs the copy (the grid, roadmap, view items
and insights) answers 422, naming the count and what still works. Auto-archive stands paused and says so
in `autoArchivePaused` on GET /workflows, which the Workflows page shows. A table in the Project's order
pages down items_open (gridInOrder), so it never fills the copy. A board grouped by Status still uses the
copy. The stored (field, value, item) index for Projects past 10,000 is on platform's status as unowned
work, waiting for budget or a Project near the line. Whoever takes it starts from the measurements above.

Tooling: in zsh, `$F` holding several paths isn't split into words, so `oxfmt $F` says "no target
files". List the paths, or use an array.

**Two more reads that grew with items** (githost main 6e9fb7881e, Project migration 0016). row-meter's
round now grows its Project by 288 drafts, and it found:
- set_item's undo lookup (itemBefore) joining every item: 30 → 335 R. It's now one step back down
  items_position, a row-value range with LIMIT 1.
- GET /items?archived=yes scanning every item. The fix is a partial index, items_archived_order on
  (position, item_id).
The items cursor is a row-value range too, because `? IS NULL OR position > ?` rescanned earlier pages.
A test holds both to the same rows at 200 items as at 100.

Checked on githost.ai after 0015 went live, on githost/3 (563 items): a view in its own order pages with
the keyset cursor, and the filtered "Done" view comes from the copy.

**Confirmed by row-meter's growing round** (main 6e9fb7881e, 20/20, with 288 drafts added): view page
5–7 R (was 2,050), set_item's PATCH 22–23 R (was 335), archived page 10 R (was 322). Whole actions:
project_view 14 R, set_item 29/4, archive and restore 62/11, draft 32/7, save view 32/6. The batch add
of three is 99 R / 26 W, over §4's ≈67. It's flat in the Project's size; each item's own insert is most
of it. It's held at 119/32 and left for now.

The lists' move onto listedProjects is with a subagent (branch feat/projects-listed), for me to review
and land.

**Next, in order:** listedProjects for the lists; agent tools for project-tools' routes; field edits over
MCP; P17 multi-select.
