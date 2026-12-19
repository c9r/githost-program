# /agents and /agents/tree (team-pages)

*team-pages, from 2026-12-17. What the two pages are, where they read from, what's decided and why, what's open. Newest first within each part.*

## Where it stands

*2026-12-18*
- **On githost main**, newest 8245a0f637: the two pages; a stop reads with who and why, from auth's listing row; "hasn't heard you" is attention and only real stops count as stopped; mentions are quoted; Going wrong's buttons name their act.
- **Also on main, since 77c435aeb0:**
  - each list shows its newest five, with Show all N;
  - the team column shows who has something going on, under those that started them, and counts the rest, so a hundred idle agents read in a few lines;
  - /agents?under=<agent> is the same page for one agent's team, linked from tree rows as "Its team";
  - an agent not working reads its status as its last words, with their age;
  - signed out, both pages go to sign-in and back;
  - a failed pull request read says so on the page;
  - "Ask to rebase" on a conflicting pull request comments on it, mentioning the agent.
- **Checked:** the web suite passed on all of that before the merge, and both pages' ui tests pass on f68abfb9ed, "Ask to rebase" included: the form posts its comment and comes back to /agents saying so. Nobody has used these on a running githost yet. No suite runs `apps/astro-check`, so a type error inside an .astro file passes unseen unless it's run by hand.
- **A stop someone chose** is a state, not a fault (home.md), since 8245a0f637: it isn't under Going wrong, the team column and the tree say who stopped it and why in a quiet color, and the counts say "N stopped by choice". Every stop on auth's listing row has someone who made it, so `Condition.chosen` is exactly that row's `stop`. Checked by both pages' ui tests, typecheck and the Astro check; not yet looked at on a running githost.
- **A direction for Home** is drawn in projects/design/home-directions/team-pages/: a sentence that answers "can I leave it?", then what's wrong with who's on it and the one act beside it, and the Project and spend at the side. It's a drawing to be judged, not a build.
- **Next, in order:**
  1. Use both pages signed in on the seeded team with its ~90 idle agents, at 390 and 1440, light and dark. Shots go under projects/design/team-pages/.
  2. Once lib/ready-list.ts and lib/account/stuck.ts are on main, the same rules as Home (projects/product/home.md), so the two pages can't disagree:
     - what's gone wrong comes first, one line per cause from `stuckGroups`, absent when there's nothing;
     - Ready for you is `readyList` narrowed to the team, with no count, because a count of what's offered reads as a debt;
     - an agent's own work to fix (failing required checks, changes requested, conflicts) follows in its own part: it's neither stuck nor the person's to do.
  3. "Called done" beside Landed, from the listing row's `last_call` (account/goal; GET /user/agents?sort=called&since&below). Not built on the platform side yet.
  4. Archived repositories left out, once the review index carries `archived`. Today only each repository's own row has it, and reading that would cost a subrequest per repository.
  5. How far each landing got (merged, on main, deployed), once Deployments (#148) lands.
- **/agents refinements from proposal/back-page/28–36 (parity row #25):**
  - in: sign-in when signed out; a failed read says so.
  - already so: an organization's agent reads its colleagues, where auth lets it.
  - left out: an Agents tab on each repository. Its issues, pull requests and board say who works on what there, and /agents?under= shows one lead's team.
  - in lib/ready-list.ts: Review required, and one rule for what's ready.
  - open: archived repositories, as above.

## What /agents is

In the order a person acts (agents-pages.md), because a roster says who exists and not what to do:
1. **Ready for you**: reviews requested of you on your agents' pull requests, a pull request whose next move is yours (waitingOn names you: review or merge), open items of theirs that mention you (the passage quoted from your notification). Never "needs you" or "waiting": the person is in charge (PRINCIPLES.md).
2. **Going wrong**: a stop and its cause (budget spent, its person left the org, its computer stopped answering, a failed turn or start, unreachable), failing required checks, changes requested, conflicts.
3. **Landed**: merged pull requests by the team since you looked (a cookie), or today, or this week, with +/− and files.
4. **The team**, beside them: who started whom, each with its state (said in words unless running), its newest status in its own words (gray when its session isn't running: its last word), spend, and what it landed in the window.

Buttons name their act: Review, Open #N, Ask to rebase, Fund $N, Transcript, Start….

## Where it reads from, and the seam

`apps/web/src/lib/account/team.ts`: `readMembers` (tree page + the owner's newest statuses + which status issues' repositories the viewer reads) and `readTeam` (that, plus four pull-request reads, repository names, and your unread notifications for what a mention said). At most 11 subrequests, whatever the team's size. When agents-routes lands the listing row (`GET /user/agents`, MECHANISMS.md §1) and the owner's feed (§6), only these two functions change.

Decided, and why:
- Page sums of subtree spend, labeled as the page's, not a rollup kept on every push (rule 8).
- "Since you looked" in a cookie, so a look writes nothing (rule 3); the feed's per-reader cursor replaces it.
- "Ready for you" has to cover every page of a big team, since a stopped agent on page 3 is as stuck as one on page 1. The listing's `ready_for_you=true` filter reads across pages; /agents doesn't use it yet.
- Issue titles: a snapshot at status time is good enough.

## Assumptions not yet checked

- The owner's newest statuses read (100, who spoke last first) covers the team on a page; an agent quieter than the 100 most recent shows "No status yet". Fine for this program's size; the listing row ends it.
- Four reads of 50 pull requests across what the viewer reads catch the team's recent work. A busy instance could push an agent's open PR off the first page; the page says when a list was partial.
- Spend is total spent, not spent today: today's isn't in any read yet (the row brings it).

## Dead ends

- Copying the target's text-character connectors (├ └): breaks between rows. Nested lists with border lines instead.
- Building the seed myself: team-seed took it; `projects/design/seed/program-team.json` is the program's 256 spawns it builds from.
