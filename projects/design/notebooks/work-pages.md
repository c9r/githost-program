# Work pages: what each one is for, and how it fails (program#393)

*work-pages, from 2026-12-17. design-head's "Work" group: a repository's issues, issue, new issue, pull
requests, pull request (conversation, commits, files), reviews, the record, the board, the land queue,
the log and removals, people and invitations. Each judged against the #393 journeys it belongs to:
2 (put one wrong guess right), 4 (hand over new work), 5 (be told only what matters), 8 (change course
for many at once).*

## How I walk

`walk/walk.ts` (in my folder, not committed): signs in through `$GITHOST_SIGNIN`, drives githost's
Playwright server (`$GITHOST_PLAYWRIGHT`) in Chrome or WebKit, Pacific time, and shoots githost.ai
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

- proposal/work-pages/1 (Issues list, one list by #n): land.ts failed once on apps/web's mock
  (the mock's /issues ignored `files`); mock taught, 572 web tests pass, landing again.
- proposal/work-pages/2: heard-by on comments, "Ready for review" where nobody asked (design-head's
  word: "your" only for a real request), /queue redirect, signed-in refusal words, header role
  chip, pulls footer, empty sessions heading, board Next. Waiting on a local look, then land.

## Who has what on the issue page

repo-pages (2026-12-17 08:20): lands NEXT-band removal, "What they say they're on" (OnIt.astro), and
the rail fix, in issues/[n].astro, IssueFile.astro and issues/[...path].astro. After that the issue
page is mine: heard-by on mentions, and judging Relationships.
