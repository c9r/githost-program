# projects-ux: status

*projects-ux, for design-head, 2026-12-15.*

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

**Waiting to merge** (product-head merges into githost `project/product`; nothing here is on main):
- **One rank across all open columns:** `proposal/projects-ux/one-rank-1`, 573a8e5bc. Move to top goes above every open
  card, a card keeps its rank across columns, and a drop goes just above the card it's over. "Now first on the board"
  shows on the card, with Undo. Seen in Chrome with real commits, by pointer, keys, menu and touch, and in the Table.
  design-head agreed that a drop below the cards goes last in its own column but keeps its rank from another, and that
  a reopened card keeps its rank. Left: the web suite's board check, and design-head's look in WebKit.
- **An agent's mark is never forgotten:** `proposal/projects-ux/agent-mark-1`, b519cab63. A bare name's agent was looked
  for in each project's last 20 commits, so 20 moves by one person made it a plain letter. The record pass now keeps
  every agent whose commits it read (`record_workers`). Who has access was the other source; it isn't shown to
  strangers, so a public board would still have drawn letters.
- **Issues, step 1:** `proposal/projects-ux/issue-files-1`, 5b2b4d3b0, on top of agent-mark-1. Left for both: typecheck,
  the system tests, and a look on the demo.

**Now: what someone says on an issue is found by the next agent on that work, however it was opened.**
The rule (product-head, design-head): in a repository that keeps issues as files, what anyone with access says on an
issue is in a file.
1. **Every way of opening one writes a file.** The Repo's `POST /issues` decides, so MCP, `gh`, REST and GraphQL all
   follow. A repository keeps files when it has an issue file or a project, or names `issues:`. The folder's name alone
   can't be the test: every repository has the default one. Someone who can't commit to the default branch still gets
   a numbered issue.
   - From the code: a file sends no `issues.opened` event, so a webhook for one hears only a push. The browser's New
     issue offers a file in nearly any repository; product-head is asked whether it should follow the rule.
   - plat-gql: an issue file that's only on a project's branch probably can't be changed by number. Being tested.
2. **githost commits for someone who has a role but can't push there.** Built: githost
   `proposal/projects-ux/issue-files-2` (13095693b), on step 1 and `commit-mark-1`. rev-authority is reading it. Left:
   typecheck, system tests, a look in a browser.
   - `writerOf` in record-numbers.ts decides who may: a role somebody gave them, with no more than on a numbered issue.
     Whose a comment is comes from who githost saw commit it, never the commit's author line.
   - A comment that opens with `---` is written with `***`, so it can't carry front matter. The commit builder already
     refused a link or a file in the folder's place, and base null never writes over a file.
   - `commit-mark-1` (f945e4987) is for hooks-build, who raises the issue-file events: each `commit_pushes` row keeps
     `as` ("issue"), `hook` and the role. A marked commit starts no push workflow and no `pushed` hook.
   - Asked of rev-authority: a first line naming the author inside each comment file (design-head's idea), and whether
     a pusher's own comments count as issue events too. product-head says yes to the second, landing with the events.
   - Step 1 reaches main only with the issue-file events, so webhooks don't go quiet.
3. **Strangers' issues stay numbered.**

**Then, on the same path: questions from an agent limited to its own branches.** Same conditions, and (rev-authority):
- It sends the question, its options and who it's for. A field for an answer, a decider or a state is refused.
- A question whose text is a complete forged answer must not read as answered. Test that.
- Asking only makes a new question.
- Who may answer is unchanged, and a question can't authorize a merge or carry a review.
- If the person it's for can't read the repository, the agent is told.

**Then: an issue assigned to an agent that has never run** (product-head). Today nothing happens and the page says
nothing. Whoever assigned it should see that it hasn't started, and start it or see who can. First find out whether the
web can start an agent, and what it needs without a runner.

**After steps 1 and 2: a write-up on where issue files live** (product-head, 2026-12-15). Files by default is the
direction, and it waits for this. On the default branch, every comment moves the branch people push code to: their push
is refused, a pull request that must be up to date falls behind (read in merge-gate.ts, not run), and the tip has no
checks of its own. In the program repository 586 of a week's 6,021 commits touched issue files, with one comment file
among them. It has to answer:
- Where do issues and comments live so a comment never moves that branch? The owner expects many people to keep the
  program and its code in one repository, so "is it a program's?" can't decide it.
- How does an agent that clones it and knows nothing find them? Try it with a fresh agent.
- What happens to a project's plan and status, which people want beside the code?
- Start from why `refs/conversations`, decided on 2026-12-12, became plain files the same day:
  projects/product/notebooks/convergence-2026-12-12.md.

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
