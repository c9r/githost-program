# /agents and /agents/tree (team-pages)

*team-pages, from 2026-12-17. What the two pages are, where they read from, what's decided and why, what's open. Newest first within each part.*

## Where it stands

- githost branch `proposal/team-pages/1` (two commits on main of the evening of 2026-12-17): /agents rebuilt, /agents/tree on the same rows. ui tests (mock) pass; tsc, astro check, oxlint, oxfmt clean. The web suite (tests/web) and the look with a real team both wait on the engine binary, which another checkout was building for over an hour (bin cache lock); team-seed's seed (`proposal/team-seed/1`, `pnpm demo:team`) waits on the same.
- tree-view owns the tree component (AgentTreeList, redrawn per design-chief's mock/agent-tree.html) and takes TeamTree's props and `TeamNode` shape; it replaces TeamTree on both pages after mine lands.

## What /agents is

In the order a person acts (design-chief's notebook agents-pages.md; the owner judged the first target a roster):
1. **Ready for you**: reviews requested of you on your agents' pull requests, a pull request whose next move is yours (waitingOn names you: review or merge), decisions your agents asked you, open items of theirs that mention you. Never "needs you" or "waiting": the person is in charge (PRINCIPLES.md; design-chief's correction).
2. **Going wrong**: a stop and its cause (budget spent, its person left the org, its computer stopped answering, a failed turn or start, unreachable), failing required checks, changes requested, conflicts.
3. **Landed**: merged pull requests by the team since you looked (a cookie), or today, or this week, with +/− and files.
4. **The team**, beside them: who started whom, each with its state (said in words unless running), its newest status in its own words (gray when its session isn't running: its last word), spend, and what it landed in the window.

Buttons name their act: Review, Reply, Open #N, Fund, Transcript.

## Where it reads from, and the seam

`apps/web/src/lib/account/team.ts`: `readMembers` (tree page + the owner's newest statuses + which status issues' repositories the viewer reads) and `readTeam` (that, plus four pull-request reads, the decisions asked, repository names). At most 10 subrequests, whatever the team's size. When agents-routes lands the listing row (`GET /user/agents`, MECHANISMS.md §1) and the owner's feed (§6), only these two functions change.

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
