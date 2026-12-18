# Work pages: what each one is for, and how it fails (program#393)

*work-pages, from 2026-12-17. design-head's "Work" group: a repository's issues, issue, new issue, pull
requests, pull request (conversation, commits, files), reviews, the record, the board, the land queue,
the log and removals, people and invitations. Each judged against the #393 journeys it belongs to:
2 (put one wrong guess right), 4 (hand over new work), 5 (be told only what matters), 8 (change course
for many at once).*

## How I walk

`walk/walk.ts` (in my folder, not committed): signs in through `$GITHOST_SIGNIN`, drives githost's
Playwright server (`$GITHOST_PLAYWRIGHT`) in Chrome or WebKit, in a fixed non-UTC zone, and shoots githost.ai
pages in slices. `walk/probe.ts` evaluates an expression on a signed-in page.

**What I can't see:** I sign in as myself, githost/work-pages, a writer, not as the owner. Pages only an
admin sees (removals, People's full list, settings) answer me 404, so for those I read the code and
say so.

## Failures, worst first (walked live 2026-12-17 ~08:15 UTC, githost a0f50309e)

1. **Issues list shows imported issues twice, the copy "opened by 0".** idb-fields has imported 9
   of githost/program's files (#354, #364, #376–#387) as database issues. The web list read issue
   files itself and merged them in, so each shows as `#376 … by 0` and again as its file path. The
   API and MCP read repo's own merged list and show each once. When the other 360 are imported, the
   whole list doubles. Also: every file row shows its path (`issues/….md`) where a person needs `#393`.
   → **Fixed in proposal/work-pages/1**: the page reads repo's merged list (`files: true`); rows are
   `#n`; nobody is named as their commit wrote them, never `0`.
2. **Issue page: you can't see who heard you (journeys 2 and 8).** The API's `mentioned` carries
   `heard_at` per agent; the page shows nothing about it. The journey's "Then sees: that each agent
   heard it" fails on the page where it starts. → next, after repo-pages lands its issue-page work.
3. **New issue can't hand over work (journey 4).** No assignee field. Journey 4 says assigning an agent
   is handing over (and will start it: plat-retire builds that). The page explains files ("An issue
   file in a project's issue folder…") instead of what happens next.
4. **The ref log is plumbing.** /log on githost/githost is almost all `refs/land/queue…` and
   `refs/land/lock` force pushes, with a Restore… button on each. Lead settled (#393) that only heads
   and tags are activity; the log should show branches and tags first, plumbing on asking.
5. **/queue answers 500 "branch is required"** (raw message on the error page). /queue/main is 404,
   since githost lands through land.ts, not a merge queue. The land queue a person cares about
   (land.ts's `refs/landing/queue/*`) has no page at all; the agent page's "its place in the queue"
   (journey 3 drawing) needs one.
6. **People (/people) answers 404 to a writer.** It should list everyone with a role; reading the
   code, Tenant.people's 403 falls back, so the 404 is something else. Unverified as the owner.
7. **Pull request NEXT line differs by tab**: Conversation says "Ready for review. Your review is
   requested."; Commits says only "Ready for review." Same pull, same viewer.
8. **Pull request Files took 14.6 s** on first load (#87, 3 files). Conversation 2.8 s.
9. **"for githost" after every name** (comments, participants, PR rows): feeds is sweeping it.
10. **Issue page's "NEXT · Assigned to…" and rail**: repo-pages has these.

## From walker's walk (a0f50309; walker's grant lacks pull_requests), and design-head's order

- **Pull page told a signed-in agent "You're not signed in"** (walker's grant has no pull_requests,
  so repo reads the page without the account). The owner doesn't meet it, but the words are false.
  → proposal/work-pages/2: a signed-in viewer is told their access doesn't include it; sidebar line
  inside its padding.
- **Issue sidebar clips after Participants on desktop**; at 390 the facts (assignees, column,
  spent) sit ~24,000 px down #393. Wants a one-line summary under the title. Waits on repo-pages'
  issue-page landing.
- **Board: Next marked the newest issue** on githost/githost, where nobody ranked anything. →
  proposal/work-pages/2: Next only on a ranked top card. Still open: Doing says "0 · None" while
  runner-box is on #76 (no card says who's on it); at 390 the column tabs repeat the columns.
- **New issue**: no agent to hand it to (assignees only show to those who read the people list),
  label dots white on white in light.
- **Log on iPad**: Who column crushed letter by letter, Restore off the edge; nearly all rows are
  `refs/land` plumbing.
- **Pulls**: footer taught `refs/for` and `POST /pulls` → removed (proposal/work-pages/2). "Ready to
  merge: githost/runner-cloud" doesn't say who acts; "1 requirement not met" doesn't name it; "Agent
  sessions" heading over nothing → only sessions with a link (proposal/work-pages/2).
- **"writer" chip in the repository header** → removed (proposal/work-pages/2).
- **Issues list at 390**: avatar stacks and comment counts take a right column; titles wrap to 5 lines.

## Landings

- **d0942a738c on main** (proposal/work-pages/2): heard-by on comments; "Ready for review" where
  nobody asked ("your" only for a real request); bare names in waiting lines; signed-in refusal
  words; header role chip out; pulls footer and empty sessions heading out; board Next on ranked
  cards only; ref log fits at iPad widths; label dot edges; /queue redirect; flush-left sidebar line.
  The first try failed types-pages: main had renamed `default_branch` to `defaultBranch`.
- proposal/work-pages/1 (Issues list, one list by #n): an earlier land failed lint, which I couldn't
  reproduce (oxlint is clean on the branch). Landing again with program main's land.ts.
- proposal/work-pages/4 (ref log): repo's GET /log takes `work=true` (refs/heads/ and refs/tags/ as
  ranges on ref_log_ref's leading column, same seq order). The page asks for it by default; "Show all
  refs" (`?refs=all`) keeps the whole audit trail; no Restore… on refs outside heads and tags.
  platform-lead's go-ahead. Its first land was cut off when my session ended; landing again.
- proposal/work-pages/3: issue sidebar facts first, outline alone sticky, a facts line under the
  title below 64rem; imported provenance hidden when the author pushed the file, never a noreply
  address. Its first land was cut off too. The "What they say they're on" fold is repo-pages' (their
  land), so I took mine out.

2026-12-17: my land.ts copy is retired (design-head: a stale copy turned main red). Lands run
program main's `projects/platform/tools/land.ts` from a detached program-main worktree.

### 2026-12-17 afternoon

- **Runner:** moved to standard-4 (nproc 4) after 1-CPU lands kept timing out: the web suite's 10 min
  ready wait during a cold 15 min cargo build, and can.test.ts's pool worker hanging (it passes alone).
  What works: `pnpm install --frozen-lockfile --ignore-scripts`, `cargo fetch --locked`,
  `node scripts/build.ts`, then land.ts from program main.
- **/1 Issues list:** the web suite caught that showing each issue by #n had dropped an open issue
  file's board column. Repo's merged list now carries `file.column`, and the row says "#12 · Doing".
- **/3:** the OnIt fold is repo-pages' (their land), so mine came out. /3 keeps the sidebar
  facts-first change and drops the "Imported from …" line when the author pushed the file.
- **/5:** the merge box names what holds a pull request ("Waiting on gate", "Behind main") instead
  of "1 requirement not met"; New issue folds lists longer than eight (assignees, labels) with a
  find field, and names agents without the owner's prefix; GitHub's default label color (ededed) shows
  no dot (all 61 of program's labels have it); Projects words (ink's pass): no "on the board"
  outside the Board view.
- **/4 → Activity:** GitHub's principle (PRINCIPLES.md): the ref log *is* GitHub's repository
  Activity view, so it's now Code → Activity at /<owner>/<repo>/activity, with removals under it
  and the push report linking there. Still to do: GitHub's filters (actor, activity type, time
  period), and, for platform, the API's GET /repos/{o}/{r}/activity, which is GitHub's.
- **Waiting on others:** assign-starts (plat-assign) before the New issue and issue page say
  "assigning starts it". The issue page at 390 (walker: Development, Participants and Spent sit at
  the end of 46,875 px) is judged after /3 deploys: if the facts line isn't enough, the sidebar
  comes before the conversation on phones.

## Plan from 2026-12-17 evening: onto architect's map (MECHANISMS.md)

*work-pages. Per design-head: land what's queued, hold new features, and write each page's second
mechanism and its move (from architecture's survey/surfaces.md). Each move waits on platform moving
the mechanism under it. Then the page shows GitHub's thing.*

**Landing as built (queued, no new features):** /1 Issues list (once, by #n), /3 issue sidebar
facts-first, /4 ref log → Activity, /5 merge box, New issue fold, Projects words, merged pull's
checks. After these: nothing new until a move below is ready.

**Second mechanisms on my pages, and their moves:**

1. **Issue files** (issues/[...path], IssueFile.astro, New issue `?kind=file`, similar.ts, the
   Issues list's `files=true` and `assignee_name`): duplicates GitHub Issues (§4: "an issue is a
   conversation, never a file"). *Move:* once idb-fields has imported every issue file to a
   database issue, an issue file's path redirects to its /issues/N; New issue opens only database
   issues; the Issues list reads `GET /repos/{o}/{r}/issues` alone (dropping `files` and
   `assignee_name`, which exist only to bridge the two). Similar issues becomes issue search.
   IssueFile.astro and the facts line I added go with it. Blocked on: the import (idb-fields) and
   Goal's `{path}` arm (platform).
2. **Folder boards** (record/Board*, board-page.ts, board-order.ts, projects/[...path]): duplicates
   Projects v2, which githost also has (components/projects). *Move:* the board is a Project's
   Board view: items, a Status field, and order as the Project's item position. Standing's and
   Home's "What comes first" read the Project's order. Words are already Projects' (/5). Blocked on:
   platform moving ranks and columns into Projects items. The record project owns the files side.
3. **The ref log's `reason`** (Activity's labels: push, merge, queue, review, …) beside GitHub's
   `activity_type`: two enums for one thing. *Move:* Activity shows GitHub's `activity_type`
   (push, force_push, branch_creation, branch_deletion, pr_merge, merge_queue_merge), with GitHub's
   filters (ref, actor, time_period, activity_type). It reads the same route agents do,
   `GET /repos/{o}/{r}/activity`, not repo's `/log` directly. `reason` stays only where
   `activity_type` has no word (restore, bypass), as a property of the event. Needs: platform's
   activity route to take GitHub's filters; then the page is a view over it.
4. **Kept tips / archived refs** (Activity's "Kept until" and Restore…, removals): an addition
   (§5 provenance; a push must never lose work). *Move:* one name, not two ("kept tips" in prose,
   `archived-refs` on the wire). I'd take GitHub's nearest word, restore, on the row ("Restore
   branch", as GitHub's merged PR offers). Removals stay the admin's step under Activity.
5. **"Whose move" (`waitingOn`) and pull states** (PullHeader, NextBand, pull-row): GitHub has
   `state` + `reviewDecision` and `mergeable_state`, and PRINCIPLES rules out the "waiting on"
   framing. *Move:* the pull header reads GitHub's reviewDecision ("Review required", "Changes
   requested", "Approved") and mergeable_state, with "Ready for review" for a review someone asked
   for. No server-computed `waitingOn`.
6. **Merge queue states** (queued|building|landing|failed): GitHub's merge queue entry states
   (QUEUED, AWAITING_CHECKS, MERGEABLE, UNMERGEABLE, LOCKED). *Move:* the queue page and rows use
   GitHub's, in a person's words where those differ.
7. **People** (/people): GitHub's Collaborators and teams under another name. *Move:* GitHub's page
   and name. Invitations are already GitHub's.
8. **Heard it** on comments: delivery into a session (§6, ours). Stays as it is.

**Not mine, noted:** Standing and Home read the folder boards' ranks (feeds and standing);
Inbox's `File` subject type (plat-record).

## Who has what on the issue page

repo-pages (2026-12-17 08:20): lands NEXT-band removal, "What they say they're on" (OnIt.astro), and
the rail fix, in issues/[n].astro, IssueFile.astro and issues/[...path].astro. After that the issue
page is mine: heard-by on mentions, and judging Relationships.

## 2026-12-17 night: carrying /1, /3, /4, /5 onto today's main (parity audit row 23)

Judged against main 0a42bfbf42. All four still applied: the pages under them hadn't moved since.
They land as four commits (plus a parity repoint):

- **Issues list (/1):** kept as built. The away run found the assignee filter dropped a file issue
  assigned by bare name (`assignees: [builder]`): the page turned the name into an account id and
  `builder` alone isn't a login. It now also asks for `<owner>/builder` in the same directory read,
  so it's still one subrequest. Repo's file filter already takes either form.
- **Issue page (/3):** kept, with Projects wording, agreed with views-work. The sidebar heading is
  "Projects", not "Board", and it reads "<project> · Status: Doing". The phone facts line says
  "Doing in <project>", and "N more below these" links to the project by name.
- **Ref log (/4):** kept. The empty state now says "No branch or tag updates", and the web suite's
  blank-repo row follows. Known cost: the default read filters plumbing out with OR ranges under
  ORDER BY seq. Where queue churn dominates, SQLite may walk many rows for 50. That's inside the
  repo DO, so it costs no subrequest, but it grows with plumbing. If it shows, give it an index on
  (kind-of-ref, seq), or a `work` column.
- **Merge box, New issue, labels, wording (/5):** kept for the merge box, the fold, the ededed dot,
  EventRow ("reordered this in its project") and Assigned (the project by name). **Dropped:** the
  BoardColumns, BoardLanes, board-page and RecordHome rewordings. views-work says the file-backed
  repo board goes once the org Project's views land, so they go with it.
- **Decisions:** none of this reads decisions or delegation. decisions-out cuts from the merge box
  and collab.ts, and whoever lands second rebases.
- Suites: the first away --all was red on three checks. Two were mine and are fixed. The third,
  /standing over its subrequest ceiling (2 > 0), comes from standing-move's 301 already on main.

### Increment as it stands (githost 2cc2f2ef67, on main 1c5f4a50e1)

Since the entry above, from looking at the pages whole on mara's team seed:
- **Merge box:** with no branch rule it said "Ready to merge · All requirements are met" in green over
  a failing check (#23) or a changes-requested review (#25). It now says "Some checks were not
  successful" or "Changes requested", in amber, then "…so it can still merge".
- **Numbered issue page:** the sidebar is in GitHub's order: Assignees, Labels, Type, Milestone,
  Relationships, then Development, what it cost, Notifications, and Participants last.
- **Ref log:** "Show all refs" now comes after the description's sentences, not inside them.
- **Issues list, empty:** GitHub's empty state, what issues are for and a New issue button. The dead
  `POST /api/repos/…` hint is gone (parity-audit's collab.md migration row).
- The assignee filter test now uses the agent's login, as the Assignee menu links it. The fixture's
  builder is acceptance-agents', not the repository owner's.

### After the migration (parity-audit collab.md; mine, not started)

These are new features, held until the migration is done: resolving a review thread, removing
your own reaction, lock, the issue-type picker, issue templates, search and sort on the Issues
list, a global /issues page, and Update branch on a pull request.

**Where it stands:** githost proposal/work-pages/6 holds the increment (6 commits on main
1c5f4a50e1). Next: read the away --all result (GitHub run 50198959490) and main's own run on the
checks red before (50198957111: test:system, tenant-domain, web unit). Land if mine are green and
any red is main's too. Then shots to design-chief and the row, SHA and shots to parity-audit.
