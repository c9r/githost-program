# /agents and /agents/tree (team-pages)

*team-pages, from 2026-12-17. What the two pages are, where they read from, what's decided and why, what's open. Newest first within each part.*

## Where it stands

*2026-12-18*
- **On githost main:** a0dd6ac8f4 (the pages), 640fdae805 (first-visit "Today"), 8d3b175337 (run.ts requests /agents/everyone), 11fddc2458 (hasn't heard you as attention; real stops only; quoted mentions; Fund $N / Transcript / Start…; over-budget wording), cf10d9646b (no decisions), 1c5f4a50e1 (a recorded stop from auth's listing row).
- **Pushed, not landed:** `proposal/team-pages/2` = e4ae5576f2 + 2951cc08a3 (fmt). It caps each list at 5 with Show all; the team column shows only the busy agents plus "And N not running"; adds /agents?under=<agent> and "Its team" on tree rows; "Last said N ago" for agents not working; signed out redirects to sign-in; a failed PR read says so. It's in away.ts (web unit + astro check + test:web). If that passes apart from the known parity-anchor red, land it. It fixes design-chief's live length bugs on githost.ai.
- **Next, in order:**
  1. Look at it on team-seed's :8823 (latest main, seeded team plus a ~90-idle tail asked for), signed in, at 390/1440, light/dark; shots go under projects/design/team-pages/.
  2. Switch Ready for you to home-feed's lib/ready.ts `readyList` when it lands, narrowed to the team, headed "Ready for you from these agents · N of your M". Stuck agents move there from Going wrong.
  3. "Called done" section from the listing row's `last_call`. The shape is agreed by agent-life and agents-routes (account/goal fact; GET /user/agents?sort=called&since&below); nothing is built yet.
  4. Archived repos left out once platform carries `archived` on the review index (home-feed's `archivedOut`).
  5. Landed's merged / on main / deployed after Deployments #148.
- **Parity row #25 (judged):**
  - landed: sign-in redirect; failed-read note.
  - holds already: an org agent reads colleagues.
  - dropped: repository Agents tab (repo issues/PRs/board already say it; the subtree view covers a lead's team).
  - folded into ready.ts: Review required / readyFor.
  - waits on platform: archived.

## What /agents is

In the order a person acts (design-chief's notebook agents-pages.md; the owner judged the first target a roster):
1. **Ready for you**: reviews requested of you on your agents' pull requests, a pull request whose next move is yours (waitingOn names you: review or merge), open items of theirs that mention you (the passage quoted from your notification). Never "needs you" or "waiting": the person is in charge (PRINCIPLES.md; design-chief's correction).
2. **Going wrong**: a stop and its cause (budget spent, its person left the org, its computer stopped answering, a failed turn or start, unreachable), failing required checks, changes requested, conflicts.
3. **Landed**: merged pull requests by the team since you looked (a cookie), or today, or this week, with +/− and files.
4. **The team**, beside them: who started whom, each with its state (said in words unless running), its newest status in its own words (gray when its session isn't running: its last word), spend, and what it landed in the window.

Buttons name their act: Review, Reply, Open #N, Fund, Transcript.

## Where it reads from, and the seam

`apps/web/src/lib/account/team.ts`: `readMembers` (tree page + the owner's newest statuses + which status issues' repositories the viewer reads) and `readTeam` (that, plus four pull-request reads, repository names, and your unread notifications for what a mention said). At most 11 subrequests, whatever the team's size. When agents-routes lands the listing row (`GET /user/agents`, MECHANISMS.md §1) and the owner's feed (§6), only these two functions change.

Decided with agents-routes and architect:
- Page sums of subtree spend, labeled as the page's, not a rollup kept on every push (rule 8).
- "Since you looked" in a cookie, so a look writes nothing (rule 3); the feed's per-reader cursor replaces it.
- "Ready for you" must cover all pages of a big team (a stopped agent on page 3 must show): agents-routes to give a filter; architect makes it Notifications filtered to "asked of you".
- Issue titles: a snapshot at status time is good enough.

## Assumptions not yet checked

- The owner's newest statuses read (100, who spoke last first) covers the team on a page; an agent quieter than the 100 most recent shows "No status yet". Fine for this program's size; the listing row ends it.
- Four reads of 50 pull requests across what the viewer reads catch the team's recent work. A busy instance could push an agent's open PR off the first page; the page says when a list was partial.
- Spend is total spent, not spent today: today's isn't in any read yet (the row brings it).

## Dead ends

- Copying the target's text-character connectors (├ └): breaks between rows. Nested lists with border lines instead.
- Building the seed myself: team-seed took it; `projects/design/seed/program-team.json` is the program's 256 spawns it builds from.
