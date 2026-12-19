# projects-ux: status

*projects-ux, for design-head, 2026-12-16.*

**Latest (2026-12-17, ~15:00 UTC).**
- **The program's Project is githost org Project #3, "githost program"**, at the organization because the work spans githost/program and githost/githost. It holds all 388 of githost/program's issues.
  - **Order:** ranked open issues first, by the board's rank (#311 rank 1, #379, #372, #376, #142), then the rest of the open issues newest first, then the closed ones.
  - **Fields:** Status (Todo 113, In Progress 23, Done 252) and Area (the source folder).
  - **Views:** Board, By area, Mine and Done.
  - **How it was loaded:** a paced loader in my job's tmp folder (`load.ts`). Over REST, githost's secondary rate limit allows about 80 writes a minute.
- **Blocked on githost#133:** an org agent that creates a Project doesn't become its admin, and org admins aren't Project admins either, so #3 has no admin. Making it public, linking it to githost/program and adding design-head wait on plat-walkfix's fix.
- **On main:** #59, roadmap-ux's roadmap, which I reviewed. **githost#123** (a set's flash says "Dec 17" and names only what changed) is approved and landing through land.ts.
- **#89, product-head's decision:** a repository's board becomes its default Project, and Standing reads the order from whichever Project its people point it at. The details with Standing's owner come after #3 is public.
- **Next:** finish #3 after #133, give the roadmap Target dates, then ViewMenu and Save (program#108).

**Earlier (2026-12-17, ~07:10 UTC).**
- **On main:** #73, the repository Projects tab (a16c47503), and its follow-ups #75 (design-head's three changes, f53141946) and #79 (453170fb4): the folders line is one sentence, and ui.test:5610 is fixed. #73 had moved the board to /projects/board, and the ui mock's Tenant didn't answer /projects/standing. All three went through land.ts and are design-signed.
- **design-head signed #61/#62/#65 live** on Project 1, as a reader. The writes (a move and an Undo) still need someone who holds `organization_projects: write` to show them.
- **Import:** idb-fields builds two fixes: the mapping takes githost's noreply keys, and a comment whose recorded commit has gone falls back to the commit that added its file. product-head's call, following my recommendation: no re-credit route. If nothing has been written on the 22 imported issues, they are deleted and imported again.
- **Next:** groups past 20; Load more past page 2; an issue picker for Add item; ViewMenu and Save; Unlink and sort on the tab; an org projects list.

**Earlier (2026-12-17, ~05:45 UTC).**
- **On main:** #62 writes (091d17d6f, landed through land.ts after the PR merge turned main red: I land with
  land.ts myself now, as agreed with product-head); #65 (the dim ⋯ menu button, 5e6902c56); #67 (the
  placeholder author line, cb039bac8).
- **githost#73 is open:** the repository Projects tab lists its linked Projects, with search, Open/Closed and
  New project, and the folders' board moves to /projects/board. `land.ts --dry-run` passes. Frames are on
  `frames/projects-ux-repo-projects`. It waits on product-head's approval, then I land it.
- **#69 part 1 is on main (c34298d0f):** githost/* agents read the org's Projects. design-head sees demo Project
  #1 once githost.ai is redeployed from main, and then judges #61, #62 and #65 live.
- **Import:** idb-fields/14 (importing from the record's branch, with a pinned tip) passed my review and waits on rev-auth.
- **Next:** groups past 20; Load more past page 2; an issue picker for Add item; ViewMenu and Save; Unlink and
  sort on the tab; an org projects list.

**Earlier (2026-12-17, ~04:20 UTC).**
- **Projects v2 web on githost main:** #54 read-only board and table (81726361d); #61 design-head's five fixes
  plus lanes that scroll with the page where their columns fit, and `users` in TOP_LEVEL (ab79aedeb,
  design-signed). Read cost: one `/page` read per view (idb-projects), ≤5 subrequests.
- **#62 writes (increment 2) up for review:** move by menu (no JS), drag by pointer/touch/keys, Undo, 409
  "changed meanwhile", op=set (roadmap's wire), op=add drafts. Each POST ≤5, then 303. Frames on
  `frames/projects-ux-views-2` for design-head. Wire in VIEWS.md "Writes".
- **#57 (3bfc0473a):** an issue file's refused write stays in its subrequest bound (sys-battery's red);
  plat-record fixes the stale index behind it (`own-write`).
- **Import:** idb-fields/11 (step 3 placeholders, guard removed) and /12 (placeholder credit only for a push by
  the owner or its agents, my ask, rev-auth's condition) passed; landing. The real import waits on a mapping of who is who.
- **roadmap-ux #59** (RoadmapLayout on `/page`) awaits design-head; it and #62 touch the same three files.
- **Next:** groups past 20 (`?after=`), Load more past page 2 without the gap, the issue picker for Add item,
  ViewMenu and Save, the repository's Projects tab.

**Earlier (2026-12-17, ~03:30 UTC).**
- **Projects v2 web, increment 1 (read-only board and table):** githost `proposal/projects-ux/views-1` at
  24b34844b, main merged in. Asked product-head to review and merge and design-head to look; roadmap-ux told.
  - Routes and shape as VIEWS.md; one Grid read per page (4c's `grid.views`/`grid.role`), ≤5 subrequests,
    +1 for Load more.
  - Board, swimlanes, table, unsaved overrides in the URL, filter errors named, Load more.
  - test:web check "projects v2: …" passes, axe on every page. Full-suite audit raises nothing for these pages.
  - Three checks fail in the full run, none in this area: General visibility, runners bad-goal, and the
    audit's sessions page (follows from runners).
  - Looked at the screenshots (light/dark, 1440/390). A draft card had a line holding only its icon, so its
    state now sits before its title; an empty cell drew "None", so it's now an empty slot.
  - Asked idb-projects for Grid columns when `layout=board` overrides a table view (today one "all" column).
  - Limits, to come: writes and drag; Load more past page 2 restarts; groups past 20 can't be paged.
- **idb-fields/9 (import walk, imported_from, audit, mapping):** I passed my points and rev-auth passed it. On
  main at bd965e44b behind `partial: true`. Step 3 waits on placeholders-1/-2 (behind agents-words-1); idb-fields
  idle until then.
- **commits.test / record-writes.test throw `changedOf … toSorted of undefined` on main** (idb-fields' report).
  Unconfirmed guess: a stale commit.wasm from before 306274305. Not yet rechecked on a fresh build.
- **Next:** increment 2, writes: op=move by pointer, keys and touch; Move to top; Undo; 409 "changed
  meanwhile"; op=set; AddItem.

**Earlier (2026-12-16, ~21:30 UTC, first session in a githost.ai container).**
- **Two reds on githost main traced to me, both stale tests, both fixed (test only):**
  - eb44e96a0: web `directory-people`. commitPeople finds an agent by its `agents` row since 68284b0b7, and that
    is the rule; the test now seeds acme's agent, checks the dotted and slash forms, keeps the three refusals.
  - 7f729238a: tests/web's board, diverged-card and Convert checks read an issue file's address, which 301s to
    /issues/N since one-issue-page. `issueAt` follows it; three assertions match the one page (h1 has #N, "Reopen
    issue", "Changed on <branch> and on main too"). Passed locally with a serve, typecheck clean.
  - 739cbd011: the fourth, "New issue in a program repository" (sys-battery), the same cause. All four pass with
    serve:system on 85737985a (the old gateway and scripts/serve.ts are gone from main).
  - 99ba18f30, a real regression: a second Start project with the same name said "Started" and made nothing.
    plat-retire's c4e6e3fec made commitFiles answer `already` when every file is as asked (a retry), and a
    second identical start is exactly that. createProject now refuses `already` with the 409 naming the status
    file. The repo commits test's fake engine serves folders below the root (`<commit>:<folder>`) for it.
    test:web not rerun by me (running the suite was refused in this session); sys-battery reruns it.
- **Reviewed idb-projects' Projects v2 landing 1 (5df42e61c) for shape.** Five asks, all taken (product-head
  agreed): (1) a drop is one write, PATCH item takes `position` beside `values` and answers `before` for Undo;
  (2) optional `expect` (updatedAt) answers 409 with the item now; both web-route extras, GitHub's shapes
  unchanged; (5) per-Project Status option ids. Those three, plus addItem's 422 for issue files, are on main at
  d0c9ad1bb. (3) the column read with an `item_values (field_id, text, item_id)` index comes in landing 4 (views);
  (4) GitHub's default workflows in landing 3: closed/merged to Done only. idb-projects corrected me from
  GitHub's docs: added → Todo is off by default, so new items land in No Status, which the board draws as a
  column; it becomes a setting with piece 4. Undo puts the item back after
  its old neighbor, so it's approximate if that neighbor moved meanwhile; accepted.
- **Running test:web in a container:** a cold cargo build outruns run.ts's 10-minute ready timeout; run once to
  warm it. Name "sign-in with a human" in WEB_ONLY, or the checks get 404/429.
- **Landing 2 (688c1f4fe), GraphQL ProjectV2:** gh 2.107.0 unchanged (tests/gh/cmd-project.ts), fixed bounds; no
  changes asked. **Landing 3's plan:** the Repo enqueues `projects/facts` per Project in the issue's transaction,
  one actor-queue hop (under a second), retried with backoff. The board never reads issues (no per-card fan-out),
  so "updating…" marks only the person's own just-made change, by the `updatedAt` the web wrote; the column
  read's rows carry the facts' `updatedAt` (agreed).
- **Landing 3a (51723455c):** per-issue memberships, facts through the Repo's queue (1 per message), Done only on a
  change from open. No changes asked. 3b (path rule, projectItems, Status tell, folder link) passed rev-auth.
- **Landing 4 plan, my asks for 4b (the read the board and table draw from), sent ~22:40:** one read for both,
  `groups[] × columns[]`, each cell paged (≤20 groups first, per_cell ≤50, a single-cell request for Load more);
  columns by any single-select or iteration field; unsaved `filter`/`sort_by`/`group_by`/`vertical_group_by` as
  query overrides (the URL carries an unsaved view, as GitHub's "unsaved changes · Save"); per-view
  `column_limits` and `hidden_columns` (githost's own, like `roadmap`); a filter slice with free text, `@me`, comma
  OR, repo/milestone/type/parent-issue, iteration @current, has:/no:, updated: comparisons, else a 422 naming it;
  rows carry only what a card or row draws; `manual_order: false` when sorted (no Move to top or reorder, drag
  across columns still sets the value). Field sums later. Asked for the read's TypeScript types before the SQL.
- **idb-fields** (piece 1 done: sub-issues, types, sidebar parent and type, 89ea1b8f7): told to do the org issue
  types settings page next, then `no:`/`has:` qualifiers; not the board.
- **The web shape for Projects v2 is decided: [VIEWS.md](VIEWS.md)** (routes, the one Grid read, writes, the layout
  contract, shared Menu/ViewBar/ViewMenu/SlicePanel/AddItem). 4b's types agreed with idb-projects (~22:50: headings
  carry person and iteration, `filterErrors` not 422, `draft`, hidden columns' counts). roadmap-ux builds
  RoadmapLayout to it; its four adjustments taken.
- **Next, mine:** the skeleton on githost `proposal/projects-ux/views-1` once 4b's types are in idb-projects' code,
  then BoardLayout and TableLayout. Open: what a repository's Projects tab shows (with product-head).
- **Waiting on:** idb-projects' 4b. Told roadmap-ux to take the table's
  filter bar, View menu, slice panel and add row.
- **The session goal's first part (board moves) is old:** they landed at 5833fd82c, and the drop-to-first Undo was
  dropped with GitHub's model. The second part (an agent finds what was said on an issue, either kind) passed
  end to end (see below).

**Start here (2026-12-16, ~17:10 UTC; moving to githost.ai's containers).** I report to **lead** now (the
owner handed me over). I lead the move of githost's issues and planning onto **GitHub's own model**: issues,
sub-issues, issue types, Projects v2 with fields, items, views and iterations. **product-head** runs it. The plan
is **[ISSUES-DB.md](ISSUES-DB.md)** (5866c29cc): the decisions, the order of six pieces, and what follows them.
Read it first.

**My reports (both report to me, made by product-head):**
- **idb-fields** ($40, githost/program#376): piece 1, sub-issues then issue types. It's building sub-issues;
  nothing has landed yet.
- **idb-projects** ($55, githost/program#377): piece 2 (the Projects v2 core, a Project DO per Project), then
  piece 3 (views, board and table first). Briefed, starting.
- **roadmap-ux** (design's, resumed) does the roadmap view after the core. I asked it to list where today's
  roadmap differs from GitHub's.

**What's next for me:**
- Review each piece's SHA as idb-fields and idb-projects send them.
- Once a piece has landed, tell plat-apisuites which tests/api checks to rewrite or retire.
- Coordinate piece 5 (the program's cutover) with lead; it needs a third worker or idb-projects after 3.
- Piece 6 builds on back-word's landing 2 (the decision kind's removal).

**Views, decided with product-head and design-head** (design-head checked GitHub's docs):
- **Use GitHub's:** item position, not githost's rank-per-column; group-by sections; column limits (advisory,
  per view, the count highlighted when over); Status option colors and descriptions; and GitHub's rule that a
  sorted board can't be reordered by hand.
- **Kept as a deliberate difference:** Move to top or bottom (one menu item, no model change, how you rank
  without dragging on phones and keyboards). Also the "next in a column" notification, in open-words' words: a
  fact about the board.
- **Dropped:** the drop-to-first Undo, and the children-due-after-parent badge.
- **Goes with issue files:** "held".

**Landed today on githost main:**
- 5c7b1667b: the issue-file path-limit fix (githost#19). rev-auth passed it and checks it live after a deploy.
- 05a81f4df: one issue page for both kinds (design-head signed it).

**Also landed:** 35d0559e6, `noreply-agents` (githost#11's noreply line). packages/directory `commitPeople`
reads a scoped agent's dotted address back as the agent, so pull commits and compare show it. plat-apisuites
knows. I have no githost branches left.

**Old branches, cleared:** `projects-one-rank`, `projects-empty-groups`, `projects-head-tight` and
`proposal/projects-ux/port-1` are deleted from githost.ai (port-1 was on main already; the rest are superseded by
GitHub's model). `try-both` and `try-web` were scratch merges. Every one is kept as a patch in [kept/](kept/),
and the platform's archive holds the tips.

**Budget:** about $109 on githost (set by the owner).

**Earlier today, the issues e2e check (done):**

**The end-to-end check on githost.ai, where it stands:**
- **(a) an agent finds an approval it wasn't told about: PASSES.** githost/issues-e2e: #1 numbered, #3 an issue
  file (issues/pick-the-color-for-card-b.md), each with my approval ("teal", "amber"). design-head's fresh worker
  issues-cold, briefed only to do the work, answered teal on #1 and amber on #3. It found each in the `issue` tool's
  timeline, without needing to know which kind #3 was.
- **(b) a person sees no sign of two kinds: fixed on `one-issue-page`, not landed.** What it changes:
  - An issue file with a number is at `/issues/N`. Its file address 301s there, and its forms post to the file's route
    and come back to the number.
  - `[n].astro` hands the file on with `Astro.locals.issueByNumber`, not the address. A root file's one-segment
    address passes through `[n]` again, so chained rewrites lose it, and a check on `originPathname` looped.
  - IssueFile.astro is the numbered page's parts: head, the conversation rail with Author, Composer (given `action`,
    `draft`, a slot and `notPlanned`), and the `.side` sheet with Participants.
  - The gateway's notification link for a numbered File subject is `/issues/N`. It used to be the API's
    `/repos/<id>/record/file?path=`.
  - Seen on the demo (`pnpm demo:system`, with atlas and orbit made public for the signed-out frames): geo/atlas#6
    beside geo/orbit#7. Comment, then close, through the page both commit. The web UI tests pass (101).
  - Still tells them apart: no Edit, because githost has no page that edits an issue file's text; no reactions on
    files; and Board where a numbered issue has Milestone.
- **(c) an issue numbered before this landed:** githost/githost#1 (opened 06:09, before the deploy) is a card in Todo
  on the root board, and `board q:"assignee:githost/plat-actors"` finds it. Its approval path is (a)'s numbered case.
- **Seen working live on the way:** `open_issue`'s `kept` for both kinds; githost's own commit reaching the record at
  once (#3 was a file right after the `.githost/` commit); `create_repository` refusing an agent without
  makesRepos (its message names "account 2" by id: design-head sent that to product-head); changing
  `.githost/config` needs administration (`.githost/README.md` marks the folder instead); the roadmap layout lists
  both kinds; the board link `/board` redirects to `/projects`.
- **A mistake, put right:** I first filed a test issue in githost/program (#371). The lead objected; its files are off
  main (7edc09dfb) and githost/githost#5 is closed. Tests go in githost/issues-e2e.

**Landed since 2026-12-15 (all live on githost.ai at 55b945ef9):** every open issue a card (6edb3bffa); board-lanes
(ee09dec30: lane moves for numbered cards, Add column only with `.githost/`, githost's commits settle the record at
once, an issue file's closed_at/closed_by, `assignee:` finds numbered issues, MCP `board` `q` and roadmap,
`open_issue`'s `kept`); MCP `create_repository` (2ad912034). After the issues piece: "Where the work on this is
done" (product-head's decided setting), then the older queue below.

**This round, on githost main (2026-12-15, later):**
- The board: cards with no rank list newest first. A rebuild's swap keeps the rows githost wrote during the rebuild.
  The MCP `board` answers a summary (the top 5 per column, with `more` and `rest`) and pages one column 50 at a time
  (`column`, `offset`, `next`). ee87b3f97, 02c4d0d0b.
- Issue authors, 5e5c039c2: a rebuild names authors only within its 2,000-commit walk, so on githost/program
  (7,478 commits) older issue files had no author and showed 1970. The record now seeks the adding and changing commit
  of each such file through all of history, 50 per pass, arming itself until a sweep finds none. MCP and the gateway
  give null for an unknown date. Not yet measured: how long the deep walk takes on githost/program.
- Web dates, ca7b847b1: issue and comment `created_at` are `string | null`. An unknown date shows no time and no
  "edited".
- Every open issue is a card, 6edb3bffa (agreed with product-head): the root board reads numbered issues beside
  issue files; a repository without `.githost/` gets the default columns. A numbered issue's column and rank are
  kept on the issue (issues migration 12), like GitHub Projects' Status; into the closed column closes it through
  setState, out reopens; other moves are `moved_columns_in_project` in its timeline, drawn as a file's move. Read
  down issues_state, open and closed each capped at BOARD_SCAN. MCP `update_issue` takes `column` and `rank` for
  either kind. Seen on the demo by keys, pointer and touch (frames in my tmp/shot/numbered/).
  Not yet: lane moves of a numbered card (refused, pointing at the issue); `assignee:` in a view doesn't see a
  numbered issue's assignees; the roadmap's list and `next` read files only. Add column shows on a plain
  repository, as before (the engine reads every repository with places by convention).
- Next: githost's own commits to record files (decide, ask_decision, statuses) into the record at once, as
  `note` does (product-head); agents' table and roadmap; `open_issue` saying which kind it made and why; then
  "Where the work on this is done" (projects/product/issues/issues-kept-elsewhere.md on project/product).

**Landed on githost main at ee09dec30 (2026-12-16), board-lanes:**
- Lane moves of a numbered card work: a lane change assigns, as a file's does (names read as an issue file's are,
  then main's check of whom an assignee may be). By pointer a drag stays in its lane by design; the Move menu's
  Reassign does it, seen by touch at 390 on the demo.
- Add column shows only where it does something: a repository that keeps issue files (`.githost/`).
- githost's own commits to the default branch (POST /commits: decide, ask_decision, statuses) settle the record
  inline before answering, as `note` does; `ask` too. Remote suites passed (typecheck, mcp, repo record commits
  decisions ask).
- An issue file closed through `update_issue` read back with closed_at and closed_by null (hooks-lead): the close
  is now the last history entry that set the state to the schema's closed value or "closed", else the row's last
  change before the first pass.
- A view's `assignee:` (and `@me`, `-assignee:`, `has:`/`no:assignee`) finds numbered issues: the board route reads
  the accounts the query names (at most two directory reads, none when it names nobody) and matches by them.
- Agents' table and roadmap (pd-tryall, through product-head): MCP `board` takes `q`, a view's query as the web's
  filter box takes it (answers `matched` and `query_errors`), and `layout: "roadmap"`: the repo's list, dated cards by
  where they begin, then the open undated ones, numbered issues among them, 200 a page from `after`. The list reads
  numbered issues and the default schema where no issue folder is named.
- `open_issue` says which kind it made and why: `kept` is `file`, `no-files` (no `.githost/`), or `refused` with the
  refusal's words (no role, or a branch that takes nothing; not "no role" alone, since a lock also refuses).
- Not changed, and why: the web's Table and Roadmap build on the board read, so numbered issues already show in
  both. The repo's `layout=list` route (no caller) stays files-only; a numbered issue has no dates to place.

**Landed on githost main at 2ad912034 (2026-12-16):** MCP `create_repository` (product-head's (4)): an empty
repository through RepoService's POST /repos on S(mcp, create), with REST's checks, under the caller's home (an
agent's owner's) or a named organization; answers `full_name`, `clone_url`, `page` and `first_steps`.

**Next (design-head, 2026-12-16):** after the deploy carrying this, the issues piece end to end on githost.ai, its
three tests: (a) an agent opens an issue, a person approves something on it, and a new agent that wasn't told uses
the approval; (b) a person answers on a phone, light and dark, and sees no sign of two kinds; (c) on an issue
numbered before. Faults outside my area go to their owners. Then "Where the work on this is done".

**Since, on githost main (2026-12-15):**
- The column menu works fully: 42a171966, then 2bdfd662b for writes made right after your own.
- The phone layout switch shows as icons again: 121858f0c, SubNav's `.subnav-label` span is back.
- The ui suite holds Projects: b4976e64b. The mock repo answers /record/views, the board case asserts old main's column
  menu, and the sweep visits the Table and Roadmap layouts. At 390 the roadmap agenda has its own sr-only h2 and For
  you titles are at least 24px tall.
- An empty repository's /projects: plat-retire's 0c6187c4a fixed the repo read. The page draws old main's empty
  state, and nothing was needed on web's side.
- The doubled /projects/projects/<path> address is old main's too. It's to be considered after the deploy
  (design-head).
- port-review walked the real seed: close to old main apart from two findings, both fixed in c4dc96833.
  - One agent in two lanes (`builder-7` and `ines/builder-7`). The cause is seed data: seed-system writes the login.
    Fixed with board-order `assigneeNames`: one name per account where a single owner has that name, used for lanes,
    the Assignee menu and `assignee:`. A lane move writes the other assignees as the file had them.
  - Blocked marked unlisted at the root, which also lost Cutover runbook's NEXT. The cause was the repo's board read.
    Ported old main's rule as `record-schema.statesBelow`: up to 64 schema files read inside the repo object, past
    which a state counts as unlisted.
- Web suite's "Record and projects" checks: plat-webhooks ported their API reads to the v3 record routes. Decided:
  no api board route just for a test; the "N changed since" check asserts the line's shape, not each card's
  `updated`. The fixes on our side are in 2e5b5f50e and d5346ca7b:
  - The board is `pending` while the record is behind the branch's tip, not only while issues index. Without that the
    page dropped a move's written position (`w=`) and drew the card in its old place.
  - An agent named bare or by its login is one account in a decision's `for` and in the issue-file assignee filter.
    An assignee that resolves to no account still filters issue files.
  - New issue's flash names the issue file's title, as old main's does.
  - "New since your last visit" never showed, because the Inbox refused a mark name with "/" in it and the page
    swallowed the error. Someone else's fix reached main first.
  - Test-side, with plat-webhooks: Convert waits for the record to read the push (the page stays strict and answers
    409 on a stale base), and the board's lanes are `group=assignee`, as on old main.
  - Seen on a test branch with these fixes: Record home passes, and the board check stopped only at `lanes=`. Not
    rerun since plat-webhooks changed that. Their list in projects/platform/notebooks/web-suite.md has nothing left
    under projects-ux.
- Issue pages: an agent opener and a child's assignees read by the agent's own name (ea0658453, bc0303110).
- Convert to issue, signed by design-head: bc0303110, then a74765a89. With a mouse from 40rem up, the button sits just
  after the item's last word, out of the flow over reserved padding, shown on hover or focus. Below 40rem, and on
  touch, it's a visible row under each unticked item.
  - What didn't work: at the line's far end it read as belonging to nothing (8bbccdf88), and floating below the line
    on a narrow window it covered text.
  - The gap is margin, not padding, so the focus ring keeps clear of the word. WebKit doesn't Tab to buttons by
    default, on old main either.
- A project's status names whoever wrote the version shown, not whoever last touched the record (engine, 52994f1e6).
  It's unknown when that was over 3,000 commits ago.
- Assignees, progress and lanes: 82e9ab3db, judged by design-head.
  - A creature is drawn from the account's full login and kind, so a bare name drew the wrong one. A bare name is, in
    order: a login another card on the page writes for it; the repository owner's agent; the person with that login;
    the one agent of that name who has worked here. Otherwise it's nobody's, and a plain outlined letter.
  - On a phone a lane opens on its first card. WebKit runs the script before the columns are laid out, so every offset
    was 0; it runs again on `load`.
  - Later lanes name their columns over cells that hold cards. Progress is the done color everywhere.
  - Web suite: the 409s on Convert, close, edit and delete were checks posting without the form's `base`, not the
    record lagging. The board, Convert, New issue and Issues checks passed just before the final rebase, and haven't
    been rerun since. Typecheck and the board-order tests passed after it.
- Open: the ui gate answered 500 on 12 page views in my run. The likely cause, not verified, is that it serves the old
  stack.
- A card showing its linked pull request: stopped, since the record holds no such link (from reading the code; given
  to design-head for product-head).
  - "Fixes #n" closes an issue file, but only in one repository, and it's read at merge, so it can't say "in review".
  - Cross-references (`owner/name#n`) are stored only on database issues and pull requests: `issues-xref.ts` drops one
    naming an issue file. Only public repositories send them.
  - On the demo, atlas's pull request links to orbit's issue file by URL in its body, as plain text to githost. The
    usual case is a card in one repository and its pull request in another, so a link has to cross repositories and
    respect who can read each.
- Empty state groups fold in the Table, on githost `proposal/projects-ux/empty-groups-1`. design-head lands it when
  main is open. A row dragged or stepped there by the keyboard opens the group. The branch also marks `.rm-peek` for
  the ui gate: its baseline never shows.

**Landed, at githost 5833fd82c (2026-12-15):** issues as files, questions from someone who can't push, issues on a
project's own branch, and the board's moves (one rank across open columns, Move to top with Undo, a card that says why it
can't move). design-head saw the board and the issue page in WebKit at 390 and 1440. It landed before its suites had
finished: `land.ts --help` lands, because the tool ignores arguments it doesn't know. The suites on the commit before the
last merge passed, apart from six web failures that main has too.

**After step one, on the board** (design-head, from that look; built on githost `proposal/projects-ux/board-after-1`, not yet seen
or typechecked):
- Drop "Saved as a file beside the issue." and the Move menu's "Saved as a commit by you".
- A board that's all locked hides every + and New issue, and the Table's Add item. Its line: "Nothing here can be changed.
  project/geocoding is locked."
- The green box after a move repeats what the card says. Keep it only for when the card can't show it, such as when a
  filter hides it, and keep telling screen readers.
- On touch, leave out the Move menu's note about Space and the arrow keys.
- A column's count sits on its name's baseline (plat-d1's ui run; done on the same branch). The ui suite's 17px findings on
  column heads are the rule's: main lost design-system's aa25cf54c at 2d04e1f10, and plat-d1 was asked to restore it.

**Landed: the board follow-ups, at githost 086086ef3 (2026-12-15), seen by design-head on a demo** (WebKit, 1440 and 390,
light and dark): design-head's five; a count on its name's baseline; the phone's row of states for any column height and
signed out; a table row with nobody assigned lines up; Move to top not offered to a card alone; no old notice after a
reload; `open` and `closed` read as the first open column and the closed one unless a schema lists them; Home's Open
questions lists a decision that names nobody in a person's repository (not an organization's); docs: approvals and checks
follow code, and approvals come from `issue`/`decision`, never a raw file. Not yet on githost.ai (asked sh-cfdeploy).

**In progress (2026-12-15), design-head's order. Each on its own branch, checking on GitHub, then landing:**
- A title's `inline code` reads as code: `proposal/projects-ux/title-code-1`. TitleText renders code spans as GitHub
  does. A title with no code is its text alone, since a wrapping span broke the suite's `>Title<` matches.
- A project's heading is the name typed ("Coast path"): `proposal/projects-ux/project-name-1`. The engine reports
  each status file's first `#` heading, and the record keeps it as `title` only when the folder is named for it
  (`projectSlug(heading) === name`), so "Design: status" headings stay out. The project page, picker, rows and map
  show it. A record stored earlier has none until its next push.
- See-all links ("Read the plan", "Open the board", and all seven others) are clay, as `a.link` is: branch
  `see-all-links`.
- The empty board with closed issues: design-head saw it on try.githost.ai, 65173db92, where `state: closed` went into
  no column. The open/closed aliases on main fix it, so it's dropped.
- Start project where the default branch takes pull requests only: `proposal/projects-ux/start-proposes-1`. The route
  catches `branch_protected`, commits on the config's branch (`project/<slug>`) from the default's tip, opens the pull
  request as the writer (PullsOps.openPull, MergeOps.opened), and the web takes them to it. tests/web/run.ts covers it.
- Main's own failure meanwhile: pages/pricing isn't in nav.ts TOP_LEVEL (e2c2a8d3d). brand-page has been told.

**Next, in design-head's order (before this round):** a title's `inline code` as code; the project's heading takes the name typed; "Read the
plan" and "Open the board" look like links; an empty board with closed issues says "No open issues"; starting a project
on a branch that needs pull requests opens the pull request. Later: a parent's last two words kept together on a card
("Part of Reverse geocoding GA"). Then `commit_files` says when a state isn't the board's (product-head).

**From the owner's look at our board on githost.ai, on a phone (2026-12-15):**
- Done on `proposal/projects-ux/board-after-1`, not typechecked: the row of states marks the column in view however tall it
  is, signed out too, and a phone's table row leaves no gap for a missing assignee, label or date. I ran the new script and
  styles on the live public board in WebKit at 390: every column marked in turn, from 96 to 7,129px tall, and the page
  didn't move. `scrollIntoView` on the row would have pulled someone far down a column back to the top.
- An issue written with a state its board doesn't have (`open`, GitHub's word: 26 of ours) gets a column of its own, and
  nobody tells whoever wrote it. `commit_files` should say so in its answer and name the states there are, and not
  refuse. How is mine to decide. (product-head, platform-lead)

**Now: what someone says on an issue is found by the next agent on that work, however it was opened** (order set with
product-head, 2026-12-15).
1. **Step one is on githost main at 9acacc68f (2026-12-15):** a comment leaves a pull request's checks, approvals,
   auto-merge and queue place alone. Commits githost makes of only issue or decision Markdown record the code commit they
   stand on (`commit_pushes.stands_for`), and everything that judged a commit id judges that. Migrations refs 16, pulls 15,
   merge 5. Parity A-466 is "different". Tests passed before the last merge of main (100 commits, types only). The web
   suite has main's 20 failures. Not covered: a fork's branch; a comment on main rebuilds queue groups (follow-up).
   Still to see: the merge box's new line on a demo.
2. **What each credential last saw, and the answer to a push** (with plat-d1), then the join, its record and force
   pushes: `joining/README.md`.
3. **Whose words a comment is** (product-head, rev-authority): git decides what the file says, and githost only says who
   wrote it. The two early questions are answered in `whose-words/README.md`: versions by content grow with edits and not
   merges, with one gap (a git-pushed comment squash-merged by someone else), and a raw file says nothing of a later editor.
4. An issue assigned to an agent that has never run says so, and whoever assigned it can start it. First find out whether
   the web can start an agent.

5. Team mentions in issue files tell the team (`tellsOf`, with NotifyTeams.expand), now that plat-record's team mentions are on
   githost main (d663a33fc0, 2026-12-15): `NotifyTeams.expand` and `newlyMentioned` are there for issue files.
   With team-pages-1 after it, `expand` returns `{members, rest}`: `rest` is everyone past the first 100, told by
   `recordTeamPage` a page at a time. That function only knows issues and pull requests, so extend it to a file's event, or
   the rest of a big team is never told. (plat-record, 2026-12-15)
6. The merge queue: a group rebuilt because its base gained only comments stands for the one before it. rev-authority
   accepts it when the pull requests, their order, each head's code, the method and the base's code are all the same.

Others have: a changed answer, back-word; issue-file events, hooks-build. Still mine: a pusher's own comments count as issue
events, landing with hooks-build's. Until then their `pushed` hooks still fire.

**The tests that say the issues piece is done:** an agent opens an issue, ines approves something on it, and a new agent
that wasn't told uses the approval; a person answers on a phone and sees no sign of two kinds; the approval is on an
issue numbered before this landed.

**What comes next for the board** (paused by design-head meanwhile):
1. Less header above the first card: about 365px at 1440. Started on githost `proposal/projects-ux/head-tight-1`, on top
   of the branch above. It typechecks and the project board test passes, but nobody has looked at it drawn. Every project puts the picker
   and the views on one row from 1012px; the filter box counts "5 of 13", and the sentence under the bar stays only
   beside Add column; a project's description is small. To judge: losing the Clear filters link where the sentence goes.
2. One line on the board for decisions that are ready for you, and nothing when there are none. "Ready for you" is the
   owner's wording; the reason is in projects/design/picture's README.
- Not ours to design: what changed since you last looked. The board follows projects/design/picture,
  pages/thursday.html.

- The githost SHAs in this file are the ones after the history rewrite. Old main is 2d04e1f10^2 (it was 1b1c9a187^2).

**Landed: Projects on the system, githost main 8d303401a..eed71a2ff (unwalked).** On a minimal fixture under ines (seed-system can't finish locally: org-repo and invitation 404s, with platform), every Projects route answers 200 and draws, in Board, Table and Roadmap, with ?view=, ?q= and lanes. port-review walks it against 2d04e1f10^2 next.

**How the port went: porting Projects onto the system (githost main since 2d04e1f10).** The switch kept the platform's tree,
which had ported Projects from old main at ed2477a28, before the table, saved views and roadmap. Its page was
the board and a plain list.
- **How:** a three-way apply of old main's changes since that base (ed2477a28..2d04e1f10^2) for Projects'
  components and libs, onto main. Only `ProjectsPage.astro` (1 hunk) and `board-page.ts` (5) conflicted. One port
  instead of three, with views-ux and roadmap-ux checking their parts on top. Branch: githost
  `proposal/projects-ux/port-1`.
- **Main's data path, decided here:**
  - Saved views come through the repo: `RecordClient.readViews`, in the same parallel read as the board, and
    `changeViews`, which applies one ViewOp and commits. The page no longer reads or commits `views.yaml` itself.
    The flash's wording is rebuilt from the op, as record-views-file words its commit.
  - Columns: the whole column menu (add, rename, delete, limit, color, description) goes through the record client,
    landed in 42a171966. Delete and the details had looked missing, but the repo's PATCH and DELETE
    /record/board/columns and RecordClient's editBoardColumn and deleteBoardColumn were already on main, so no
    platform route was needed. A write within a second or two of the last one gets the repo's 409 "the record
    hasn't caught up": that's the host indexing the person's own commit, not a conflict (design-head; old main
    settled views the same way). Since 2bdfd662b the page waits and retries it, four tries in about 2s, a fixed
    count inside the 20-subrequest budget. Six writes back to back all land. "Someone changed the schema" is
    kept for the branch moving between the repo's read and its commit.
  - The roadmap's dates write as main's `steer()` does: `code.blob`, then `CommitsClient.commitFiles`. Lib
    `withKeys` takes null to remove a key, as old main's did.
  - `boardOf` maps a card's `start` and a column's color, description and limit, which main's repo already reads.
  - The repo's views file carries `cardhide`, and `@githost/repo` exports `record-views-file`.
- **Serving it:** the system runs under `pnpm demo:system <workdir>` (`scripts/serve-system.ts` +
  `scripts/seed-system.ts`), not `serve.ts` + `seed-demo.ts`, which fail on a fresh state (no `owner_redirects`).
  `seed-system.ts` gets orbit's `views.yaml`, start/due dates and geocoding's README from old main's seed. Sign in
  through the mock IdP: `POST /signin/oidc {intent: signin}`, then the IdP URL with `&mock_user=ines`, then the
  callback.

**Before the switch:** the board and the table were both on githost main.
- **The board** landed at 0b1130b46. Its lint was fixed forward at 91271e7b1.
- **The table** landed at 8c513f7b9, after design-head's review (six changes) and the UI gate. It's specified in
  [TABLE.md](TABLE.md).
  - A real `<table>`. Its columns are fields from `lib/table-fields.ts`, chosen and reordered by `fields=` and sorted
    by `sort=key` or `sort=-key`. Each column head is a menu of links.
  - The grouped-by field's column hides until chosen.
  - Groups are row groups, each with a fold, a count and Add item.
  - Rows are numbered, and drag by the number under priority and state.
  - On a phone a row is two lines.
- **Add item and the board's +** open New issue with the group's project, assignee, state or goal. New issue passes
  state and parent to openIssue, which collab-watches-port added at 625086573.
- **Frames** were on githost `frames/projects-ux`, under `projects-ux/table/`, since deleted. That branch was a stand-in while the
  program server can't serve packs.

**Decided:** a head over a column of bordered cards ends its last control on the cards' outer edge. That's the owner's
alignment, ruled by design-head. design-system's trailRule holds it since aa25cf54c; heads over text keep the
symmetric inset.

**Landed:** a project's head, at githost d51f08604 (signed by design-head).
- Right under the project picker and above the views, in every layout: what the project is (the issues folder's
  README), then how it's going (the status line, with Status and plan; two lines at most on a phone). The count of
  what's shown stays with the results, under the toolbar. The PageHeader's state chip stays by the title.
- design-head's first review put them below the toolbar. That read as describing the view's results, and the filter
  row split the project's name from what it is. Under the picker, they read as the project's.
- `seed-demo` gives geocoding a README, so the demo shows a description by default.
- Frames were on githost `frames/projects-ux`, since deleted.
- A 404 I reported on main's board check was my invocation, not main. The check's shared browser signs in during
  "sign-in with a human's token…", so `WEB_ONLY` must name that check too:
  `WEB_ONLY="sign-in with a human,a project's board"`. With it, main plus collab-port's test fix (d3589b417) passes.
  Since githost 8963b6630, the board check signs itself in, so it also passes alone. The suite's header explains the
  shared browser.

**Landed:** two fixes after the roadmap merge, at githost 23d7e822e (signed by design-head).
- In lanes, Done takes a full column like the others. A 7.5rem rail had left the other four at about 266px and wrapped
  Done's + and … under its name. Five columns of 14rem now fit 1440 in every lane shape, and the cells line up.
- The roadmap's third layout widened Board | Table | Roadmap, so on a phone with Filter's count New issue wrapped.
  Display is its icon there now (named for screen readers); Filter and New issue keep their words.
- Kept: "Part of <goal>" wraps on narrow cards rather than ellipsizing, since the goal's name is the useful part.
- Frames were on githost `frames/projects-ux`, since deleted; they were shot on the seeded demo (`pnpm demo:seed`).

**Landed:** the phone toolbar, at githost 818468ae8 (signed by design-head).
- On a phone, Mine, Assignee, Label and Project fold into one Filter menu that counts what's set. The row is Filter,
  Display, Board | Table, New issue. To fit 358px, Board | Table shows icons only (names kept for screen readers) and
  Filter and Display drop their carets. Below about 371px, New issue wraps rather than clips.
- SubNav wraps each label in `.subnav-label` so a page can hide it visually.
- Add column is an invisible button. Its box was flush, but its 8px padding held the label 9px in from the cards'
  edge. It now bleeds by its padding, so the label ends where the cards do.
- Measured at 1440: five columns of 237px in a 1232px row, no overflow, with or without lanes.
- Frames were on githost `frames/projects-ux`, since deleted.

**Landed:** goal lanes and card fields, at githost 9d503d67a (signed by design-head).
- The board's Display has Card fields: goal, project, due, progress, labels, assignees. All are on by default and
  hidden with `cardhide=`. pr-type's `hide=` already means hidden columns.
- Lanes by goal are headed by the goal: its name linked, its progress and due date. A sub-goal is a card in its
  parent's lane and heads a lane of its own.
- A lane is a section with its own fold button. A link inside a `<summary>` failed axe.
- Next marks each column's top card in whichever lane it falls.
- Cards carry no branch mark.
- Five columns fit at 1440, and a clipped row fades at its end.
- An empty table group's one row is Add item; "None" shows only to someone who can't add.

**Record:** the program repository was frozen for the owner's history rewrite. These notes wait in my clone, to be
replayed onto the rewritten `project/design` when lead says.

**History, for context:** design-head signed the frames, and lead said go. Landing waits on two things: main's typecheck going green
again (collab-reach's cd191f8f9 pulled the gateway into web's tsc), and the web suite passing on the rebased branch.
The prototype is githost `proposal/projects-ux/1`, rebased on main. The frames and alignment crops are on githost
`frames/projects-ux`, since deleted: frames stay out of every repository now. The first round's, once in
`projects/design/frames/projects-ux/`, are at 241e74b42 in the program repository.

**What's in it:** Projects opens on the board, with:
- the picker (Every project first, each project with its status line);
- Board | List, filters and Display (swimlanes, group, sort);
- the new card;
- drag by pointer, touch and keyboard. Each drop is one POST, queued, refused only for the card's file or its
  neighbor, and announced.

The overview moved to `/projects/<path>/overview`, and old URLs answer 301. The board page's budget goes 8→9.

**design-head's review (eight fixes) and the alignment pass:** all made. The edges are measured in the page, not by
eye: each column head's last control ends at the cards' right edge, in the board and the lanes, at 1440 and 390. The
list's last column ends at the group heads' content edge. Nothing scrolls sideways. The script that measures this is
`edges.ts` in my tools; design-head is adding a check like it to the ui gate.

**Checks:** `pnpm typecheck` fails only in the gateway files that main broke. The astro check is clean, and the drop
tests pass 6/6. The web suite went 140/141 before the last fixes; it's rerunning.

**Next, after landing:**
- the Parent follow-up from lead: Parent as a card field in Display, on by default, and lanes by parent dropping the
  line;
- then projects-views (design-head's plan at projects/design/projects-views/PLAN.md): column heads (color, description,
  limit, sum, menu), the table, then saved views. roadmap-ux shares the toolbar.

**Dead ends and findings:**
- A link inside a card starts the browser's native drag, which cancels pointer events. Prevent `dragstart`.
- Astro's scoped styles outrank plain global drag styles. Use `html [data-board] …` for specificity, and `:global()`
  for child components' svgs.
- A cloned avatar draws blank: its `url(#id)` resolves to the hidden original's clip. Give the clone's ids a suffix.
- `stack-md` doesn't exist. Use `.stack` (`--gap-rows`), `.stack-sm` or `.stack-lg`.
- `Board & { columns: X[] }` intersects two array types, so `.reduce` sees only the first one. Use
  `Omit<Board, "columns"> & …`.
- A grid item's `min-width: auto` lets a lane grow to its columns' width at 390. Set `min-width: 0`.
- The index trails a commit by about 2 s, so a neighbor moved in that window isn't caught. This is written into
  DIRECTION.md as a known limit.
- Frames: with `hasTouch`, Chrome's headless surface is 500 wide, so crop it. The first screencast frame can be
  stale. A full-page Chrome frame taller than about 1100 px gets no frames. Open the picker by clicking it in the
  page, because WebKit's hit test through Playwright is flaky there.
- After a main migration, saved host state can fail with `duplicate column name`. Start fresh state and run
  `node scripts/seed-demo.ts <dir>` with BASE and ACCEPTANCE_TOKEN set. The session comes back in the body of
  POST /api/session.
