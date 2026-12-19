# home-feed: Home (parity row #20)

*home-feed, 2026-12-17. Goal: Home tells a signed-in person what comes first from the Projects their
work is on, and what's ready for them by one rule (stuck agents included), says why when a list is
empty or a read failed, and agrees with /agents rather than duplicating it.*

## Where it stands

- **On githost main at 372031ad25 (2026-12-19).** It holds ended/* branches out of the feeds, the route for which
  Projects issues are on, and Home with one Ready list and honest failed reads, with the pieces below. It isn't
  deployed yet; live-ops' next deploy takes it. It was merged on its own GitHub check (away.ts) and land.ts's check, without
  local suites, because the machine's load was 40–150. `feat/home-answer` and `proposal/home-feed/1` are deleted.
- **Rows declared (70f5cbebc9):** GET /project-items/projects 240/0, now LIMITed to 200 memberships; the Tenant's
  GET /agents/home 240/0 since 3dd0309354: 224 read with 300 agents on a GitHub machine (listing.test, "keeps Home's
  reads"), /agents/spend 182 (declared 200), /agents/incidents 46 (declared 50). Measured with apps/repo/test/rows-of.ts. A new route
  declares `rows` from its first commit, or rows-declared fails every apps/repo change.
- **Failing default branches on main (da539edbf4, 2026-12-19):** from floor-schema's read 3, through Home's one readable
  read (lib/home/failing.ts): first among what's gone wrong, "harbor/host's main branch is failing", the failed check
  linked to its run, Open #N or See why. Passing and "not known yet" show nothing. The opening line is one clause a
  cause (lib/home/answer.ts kindsOf, branchesWords, elide). With it: funder named on budget cards, Spend "as of N
  minutes ago" and seven days, LineCounts, agents' words through StatusText, "In the last hour", an empty section inset.
  Seen at 1440 and 390, light and dark, on the seed (shots/home-feed, deleted after design-chief and product-head looked).
- **Live on githost.ai (f44d1535a1):** Home answers 200 in 11 subrequests for an agent; a person's Home there isn't checked.
- **Whole-page rows: not measured yet.** The walk (projects/design/home-feed/tools, throwaway branch walk/home-rows-after)
  counted 0 because tests/system/rows.ts readRows reads the oldest 10,000 spans and filters after; row-meter is fixing it.
  Pieces measured: GET /agents/home 63 a call with spend as one row (agents-routes, 68ba488b14), ≤ 3 owners.
- **The "mark as seen" web check** makes its own agent speak (287dedba0a); it leaned on agent-page's check.
- **The direction is design-chief's** (../home-directions/design-chief), as product-head judged it
  (projects/product/notebooks/home-judging.md). It's built straight into the page, a piece at a time.
- **Built:** the opening line, what's gone wrong and spend.
  - `GET /agents/home` on the Tenant and `home()` in @githost/rest answer both totals in one call an owner.
    Asked for separately they cost 12 calls of Home's 20.
  - The words are `apps/web/src/lib/home/answer.ts`, with tests. The parts are `components/home/`.
  - Home makes 21 calls at most, the shell's 2 included. It no longer reads the activity feed: the direction has no
    list of what each agent did. The words and the totals read the same owners, at most three, and the page
    names the others.
  - An issue an agent's words name shows only to someone who can read its repository.
  - Home reads the 100 agents of an owner who spoke last. Where more spoke since the reader last looked, it says
    so. A pull request by any agent of an owner they are is ready for them, whether or not its words were read.
- **Checked:** the page's own tests, with a spent budget, a costly day, and an owner that can't be read. Looked at
  here on the test's made-up data at 390 and 1440. The repo's listing tests and the API's home tests pass.
- **Seen with the seeded team of 206 agents** on a GitHub machine (2026-12-19): Home answers in 53 ms, the middle of
  twelve, in 19 calls; /agents in 45 ms. Every link opens and nothing is too wide at 390 or 1440. What the pictures
  showed and the tests hadn't: one trouble said twice, up to eight names on a card, old trials above reviews asked
  for by name, and a very long list of words on a phone. All changed; a second look and web's suites are in line.
- **An agent whose own budget is spent counts as stopped whatever its session is doing** (agents-routes, b824a045a2),
  so the seed keeps two that are out of budget and still running. If Home misses them, that read is where to look.
- **Not checked:** how fast it is on githost.ai, where calls cross a network.
- **Next:**
  1. Pictures of main's Home once the load is under about 20: look.ts walk with tools/home-walk.ts, onto an orphan
     branch `shots/home-feed` here (at most 12). They go to design-chief and product-head (bad days first), and to
     whats-new (the top of Home in light and dark, for the changelog and docs/using/overview.md).
  2. A failing default branch on Home, once floor-schema's read 3 is back on main. It was reverted at 8de9329a62 for
     a links fix; see projects/platform/notebooks/default-checks.md. It goes in the POST /reads/readable call
     Home already makes. "Not known yet" shows nothing. A failing branch shows its failing checks and the issue naming it.
  3. inbox-page extends lib/ready-list.ts into the whole rule, Notifications' too. No notification reason covers
     "ready to merge, you approved it", so Notifications reads it the way Home does. Then Home shows the first few,
     worst first, and links to /notifications.
- **Calls are a ceiling, the same for 6 agents as for 206:** at most 3 owners (HOME_OWNERS), 2 repositories for
  what comes first (ORDER_REPOS), 20 issues' Projects, and one readable call for up to 100 repositories. Someone
  answering for agents under more than 3 owners has only the first 3 in the totals. That's untested against real accounts.

## What the new Home still waits for

| Words | Read | Whose |
|---|---|---|
| "main is failing in host", and who's on it | each default branch's checks | floor-schema |
| "launch-lead's budget ran out" | whether a spent budget is the agent's own or the one that funds it. Until then: "21 agents are out of budget. The money comes from launch-lead", true of both | agents-routes |
| the leads' latest words, in place of the rows of agents | homeStatuses (branch home-statuses) | agents-routes |
| what got done, by outcome | homeMerged | events-log |
| what's ready, in the agent's own words | `ready(services)` | events-log |
| since the last visit, without "I'm caught up" | `Astro.locals.visit` | events-log |
| links in an agent's words | `readStatusLinks` (branch feat/status-links) | status-prose |

Until a read is there its words stay off the page. The opening line says "None of your agents is stuck",
never that all is well: it doesn't know about a failing branch.

## Found by re-reading, not by a test

- A row in What your agents said worked out "stuck" from the newest moment alone, so an agent running
  again could read "a turn failed" while Ready for you didn't list it. It reads the list's answer now.
- With the agents' read failed, What comes first said "None of your agents has said which issue it's
  on". It says it couldn't read.
- A marker that couldn't be read passed as "never set". The page says it couldn't read when you last looked.
- A pipe into `tail` in an away command hides its exit code, and a rebase can leave conflict markers in
  a second file after the first is resolved: `git grep -nE "^(<<<<<<<|>>>>>>>) "` before submitting.

## Decided, and why

- **Whose agents Home covers (settled with architect and design-chief, 2026-12-19):** the whole of the person's own
  account and of organizations they own; in an org where they're only a member, the agents they started there and
  nothing else of it, with no org total. At most 3 owners (HOME_OWNERS), a member's org counting as one. Nothing
  hints at what the reader can't see: no "partial"; a cap is said in terms of what they can see.
- **What merged (events-log builds it after the event log):** the owner's kept total plus the newest 10 outcomes
  and whether there are more, for owners the reader owns; for a member's org, what their own agents (by the pull's
  author) merged, ≤ 10, from an index by agent. "Merged", never "landed". Budget ≤ 25 rows an owner.
- **Home's page budget is ≤ 650 rows (architect, design "The surfaces"),** set against the 300-agent all-leads
  world. The Tenant's spend read (182) is to become one kept row per agent (agents-routes, ≤ 20).

- **One list, one rule, one function: `apps/web/src/lib/ready-list.ts` `readyList`**.
  Review/merge by `readyFor` (isReady, and its waiting-on names you or its author is an
  agent you answer for), then open items someone else wrote that mention you; each once, the longest waiting
  first. Stuck agents aren't in it: one is something gone wrong, so it has its own part, "What's gone wrong",
  absent when there are none. What's ready is an offer, so nothing counts it.
  Home shows the whole list. /agents on main no longer shows one (it's what each agent last said), so the
  two can't disagree. Home said 30 and /agents 21 for one person because they were two rules:
  main's Home offered every PR you could review.
- **Why an agent stopped, in one place: `lib/account/cause-words.ts`,** which /agents reads too. `momentWords` says it
  from an agent's newest session moment, for Home's rows. The earlier `stuck.ts` is gone.
- **What asks for the reader by name comes first** in Ready for you (a review requested of them, a mention), then the
  longest waiting. Longest first alone put scratch trials above everything asked for.
- **Spend is compared with the middle of the seven days before,** and only once all seven are counted. Today isn't
  over, so the page says what a usual whole day costs and never that today is low. Under $1 a day no multiple is said.
- **Home (before the new direction) carries:** What's gone wrong (stuck agents), What comes first, Ready for you (5, then "Show all" at ?ready=all), and what
  the agents said *since you last looked*. **Home leaves to /agents:** the team and tree, Going wrong
  (what's the agent's own to fix: failing checks, changes requested, conflicts), Landed, spend. Home
  counts none of those, so it can't disagree with them. Before, Home listed every agent with its
  newest words, muted after "caught up", which was /agents' team list again.
- **What comes first from Projects** (from feeds/unread's order.ts): the issues the agents' words name, the
  Projects those are items of (one read per repository), each Project's first open items in its own
  order; a repository with none on a Project falls back to its board's ranks.
- **Failed reads say so (#135):** each section's read stands alone (`orUnread`); a failure shows
  CouldntRead in that section, never its empty state. A spent subrequest budget still fails the page
  (a bug). "I'm caught up" isn't offered when the marker or some agents' words couldn't be read.
- **Empty lists:** Ready for you says "Nothing new to look at."; What comes first says why it's empty (no agent
  named an issue / named issues on no Project).
- **No decision cards on Home.** `readableRepos`/`decisionHref` stay exported only while at-work.ts
  uses them.
- **Kept from feeds/unread:** readsOf (a person reads owned orgs whole and the agents they made elsewhere),
  which fixes "Hasn't said" for org members.
- **Merge-cleanly pills dropped from Ready rows:** everything there merges cleanly by the rule, so the
  pill said nothing. "Checks pass" stays: a pull request with no checks is listed too.

## Rests on, unchecked

- `projectHref` is in lib/format.ts for Home and in the Projects code for its own pages, so this branch merges
  cleanly with design's train, which moves it. Once both are on main, keep one.
- Home's 21 calls are counted in `lib/home/read.ts`. Measured only by the mock so far, which makes 16 at most.
- Pull requests in trial repositories are by agents the viewer answers for, so the rule keeps them;
  only archiving drops them. `archived` isn't on the review index: floor-schema's platform/archived-reviews adds it and
  leaves archived repositories out of every list that spans repositories, so Home needs no change.
- An agent that "hasn't heard you", or whose person left the organization, shows on /agents and not on Home: neither is
  one of the stops agents-routes' read counts.
- Home's money can run about 10 minutes behind an agent's own page, so the page says as of when.

## Waiting on data (ready-list.ts item kinds to add)

- **Goal claims** (agent-life + agents-routes, shape in projects/platform/notebooks/agent-life.md):
  "<agent> says its goal is done" for its direct supervisor, with the evidence, Done / Not yet….
- **Transcripts notice** (requirements.md §7; runner-lead and platform give the data). The words:
  title "Transcripts from <machine>"; line "builder-7 is working from <machine>. Its
  transcripts can be kept on githost, where only you and the agents above it can read them, until
  you delete them (product-head). Or they can stay on that machine."; buttons "Keep on githost" / "Keep on the machine"; quiet
  line "One answer for this machine; agents that start there later follow it. You can change it on
  any agent's page." Before an answer, session links read "Transcript kept on its machine".
