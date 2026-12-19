# Work pages: what each one is for, and how it fails (program#393)

*work-pages, from 2026-12-17. The work pages: a repository's issues, issue, new issue, pull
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
   `refs/land/lock` force pushes, with a Restore… button on each. By #393, only heads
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

## From walker's walk (a0f50309; walker's grant lacks pull_requests)

- **Pull page told a signed-in agent "You're not signed in"** (walker's grant has no pull_requests,
  so repo reads the page without the account). Someone with full access never sees it, but the words are false.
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
  Its first land was cut off when my session ended.
- proposal/work-pages/3: issue sidebar facts first, outline alone sticky, a facts line under the
  title below 64rem; imported provenance hidden when the author pushed the file, never a noreply
  address. Its first land was cut off too. The "What they say they're on" fold is repo-pages' (their
  land), so I took mine out.

Lands run program main's `projects/platform/tools/land.ts`, never a copy: a stale copy turned main red.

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
- **/4, ref log:** renaming it Code → Activity was tried on a branch and isn't on main. The ref log
  that lands keeps its name and address and shows branches and tags first.
- **Waiting on others:** assign-starts (plat-assign) before the New issue and issue page say
  "assigning starts it". The issue page at 390 (walker: Development, Participants and Spent sit at
  the end of 46,875 px) is judged after /3 deploys: if the facts line isn't enough, the sidebar
  comes before the conversation on phones.

## What sits under the work pages (rewritten 2026-12-17 night)

Facts, so whoever changes one of these knows what it carries. Each is live, and people and agents
use it. Nothing here is planned to go: a change to one is judged on what it does for its users.

- **Issue files** (issues/[...path], IssueFile.astro, New issue's file kind, the Issues list's
  `files=true`): issues kept as files in a program repository, which agents commit to. The Issues
  list shows them by #n beside database issues, and each file keeps its own page.
- **Folder boards** (record/Board*, board-page.ts): a project's issue files by Status. The org
  Project's views are being built beside them by views-work. The board stays until those views do
  everything it does and parity-audit has re-checked those rows, because people steer by it today.
- **The ref log** (reason labels, kept tips, Restore…, removals): every ref update with who made
  it. Kept tips make sure a force push never loses work.
- **The pull header and merge box words**: what holds a merge, in the reader's words.
- **Heard it** on comments: whether each mentioned agent's session took it in.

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
  BoardColumns, BoardLanes, board-page and RecordHome rewordings: those pages are views-work's.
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

New features, after the old branches are carried over: resolving a review thread, removing
your own reaction, lock, the issue-type picker, issue templates, search and sort on the Issues
list, a global /issues page, and Update branch on a pull request.

### Reviewers, and one stack (2026-12-17, later)

**Where it stands:** the work pages and the Reviewers control are on githost main. The Reviewers web
check passes on main (8dfccb3464); the whole web suite hasn't been run on that commit. Nobody has used
the Reviewers control in a browser. Next: land the rule below, then use these pages signed in on
team-seed's instance at 390 and 1440, light and dark, and fix on main what that shows.

- **Reviewers:** Request, Withdraw and Request again in the pull request's sidebar, over
  `requested_reviewers`, for the author or whoever may triage. Teams aren't offered yet: the form
  sends account ids, and a team needs its own id looked up. Apply requests first and withdraws after:
  repo refuses a request whole (the author, or past the cap), and withdrawing first left nobody asked.
- **Ask in the review form** is unchanged here. decisions-out is making it a review request on
  platform/form-ask, on top of this, through the same `requestReviewers`.
- **/6 on its earlier base** (2cc2f2ef67): web, test:web, cargo and the rest were green. Red were
  tenant-domain ("counts the owner's agents' events…") and test:system's kept-tip tests; main
  1c5f4a50e1 failed the same ones. Check again on the new base before landing.
- **A trap:** rebasing conflicts on the parity citations' line numbers. Skip that commit and run
  `node scripts/parity-repoint.ts` again.

### Who can be asked for a review (2026-12-18)

- **The rule was too narrow.** `requested_reviewers` used the assignee rule (someone who writes, or an
  organization member who reads), so an outside collaborator with read was refused. GitHub's guides
  ("Requesting a pull request review", "About pull request reviews") say a review can be requested
  from "a person or team with read access". Its REST page's "anyone with write access" reads
  as either who asks or who is asked; the guides put write or triage on the asking.
- **Now:** anyone given a role in the repository, read included, through POST /reach/roles with
  `people` and `granted`. A public repository's openness gives no role, so nobody can ask a stranger.
  Assignees are unchanged. Parity rows A-25 and A-397 say so. The two repo test files, types and the
  web check passed on GitHub (run 50411521432). On main at d8a93348e0.
- **Still missing:** the sidebar's list is the assignable one, so it doesn't offer an outside
  collaborator who only reads. The API takes them. The list needs its own question to the Tenant.
- **An open question:** a reader can answer a request here with a comment review, but Approve and
  Request changes need write. GitHub lets readers approve, and counts only writers' approvals toward
  a required review. Allowing that here means checking what the merge gate counts first.

### Where the changes stand (2026-12-18)

Nobody has looked at any of this in a browser yet.

- **On main at d8a93348e0:** the review rule above. The issue page reads who can be assigned beside the
  conversation, only for someone whose role may assign. Each agent's status on an issue is one line that
  opens. Lists that stop at a limit keep what's current: a pull request shows its newest 30 threads and
  says how many older ones are unresolved; milestones are open first, soonest due; retired agents aren't
  offered as assignees.
- **fix/account-links**, waiting for its page check (it needs a server build). Two causes of dead links
  to people. `profilePath` escaped the slash in an owned agent's login, so it now goes to the agent's page
  whoever asks. And a name no account has was linked anyway: an issue file can assign anyone, so such a
  name is now plain text (`User.nobody`, kind "unknown"). The seeded sleeping session pointed at an issue
  file nothing creates; it now points at one that exists. Types, lint, web unit tests and collab-http pass.
- **feat/update-branch-button**, on api-green's pull-update-branch, to land right behind it. Never
  typechecked or run. The button is on the merge box's "Behind" row, which shows where the base requires
  branches to be up to date. It isn't offered for a fork's head, a protected head branch or a conflict.
  `viewerCanPushRef` is cautious: someone a protection rule does let push doesn't see the button either.
- **To try in a browser:** Reviewers in the sidebar and the review form's "Request a review" on one page;
  the status lines at 390; a reader's view; lists with a few hundred rows; Update branch, Rebase instead,
  and each refusal.
- **A trap:** main moves faster than a typecheck on a busy machine. Rebase and push in one step when the
  new commits touch none of your files, then typecheck what landed.

### Issue files as issues: what the issue page needs (2026-12-19)

Settled with architect and product-head (program main, architect's §4, "Work kept as files is an issue
like any other"). An issue file's page becomes the issue page: same header, conversation, sidebar and
Relationships, with its body from the file. comment-author builds the platform side. Once that lands,
the file page's own layout goes, and board cards link to /issues/:n.

1. **One read.** `…/issues/:n/page` answers for an issue file in the same shape as for any issue
   (number, state, labels, assignees, parent, dependencies, timeline). It adds the file's `path` and the
   commit it was read at, so the page renders the body from that file and links to it.
2. **The file owns what it says:** title, body, state, labels, assignees. The Repo's row is derived from
   it, written only by the push that changes the file (or an API edit, which is a commit), so there is no
   second copy to disagree with. The row keeps the body as of its commit.
3. **Edits go through IssueWrites** (apps/web/src/lib/repo/collab-writes.ts). Editing the body, closing
   or labeling is a commit by the caller against the blob it was read at. A change made since comes back
   as the page's existing edit conflict, with both versions. Where the branch's rules need a pull
   request, the refusal names the file.
4. **Found like any issue:** `issuesTitled` (naming a relationship by its words) and # mentions find issue
   files, because they're rows.
5. **Within the page's 13 requests** (tests/web/budget.ts). Reading the file comes inside the one issue
   read, with no request per file or per mention.

Comments: new ones live in the Repo, so posting needs no blob base. Comment files already in a
repository show once, in order, with their authors. The read gives one timeline in one shape (id,
author, body HTML, reactions, rights) wherever each came from.

While a big push's queued step hasn't read a file yet, the page shows the issue as of its last read and
says so in the Overview's words, adapted: "Reading this issue from the latest push: reload in a moment."
It never shows a commit id or a step count.
