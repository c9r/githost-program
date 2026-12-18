# home-feed: Home (parity row #20)

*home-feed, 2026-12-17. Goal: Home tells a signed-in person what comes first from the Projects their
work is on, and what's ready for them by one rule (stuck agents included), says why when a list is
empty or a read failed, and agrees with /agents rather than duplicating it.*

## Where it stands

- **Nothing is on githost main yet.** Branch `proposal/home-feed/1` on githost, rebased on main: ended/*
  out of the feeds; the repo route for which Projects issues are on; Home on the one list
  (lib/ready-list.ts, lib/account/stuck.ts); readyList's own test; the reads' types and two parity rows.
- The branch is three commits on main: the feeds, the Projects route, and Home. On GitHub, typecheck with the
  Astro pages, lint, web unit tests and the two repo tests pass. In test:web Home's checks pass; three others
  fail, and they're main's: Reviewers (fixed on main since), and a Project's delete and its copy page (both
  fixed on project-tools' branches). The rebase after that run touched only a comment in tests/web/budget.ts.
- **What's left before landing:** a look at it running, and status-prose's rename.
- **The new Home is home-feed's to build.** Drawings first, in ../home-directions: one data file, and a folder
  for each direction (home-feed, team-pages, design-chief). product-head judges the first screens.
- **Before landing:** status-prose's rename removes lib/standing/read.ts and renames team.ts's standingOf to
  conditionOf. It lands first; then readyFor, with the isReady it uses, moves into lib/ready-list.ts.
- **This is a step, not the Home that projects/product/home.md describes.** It still differs: what's ready is
  in order of age; "since" moves only on "I'm caught up"; there's no first line on how the work is going, and
  no results or cost; a stuck line is per kind of cause, not per incident; and `readyFor` takes every ready
  pull request by an agent they answer for, though nobody asked them. Those need the reads agents-routes,
  events-log and floor-schema are building.
- **It lands after a look at it running** (product-head), at 390 and 1440, light and dark, on a messy seed.
- **Next:** fix what that run finds, land on main, send team-pages the SHA (they switch /agents to
  readyList and take "Ask to rebase" on Going wrong's conflict rows), then look at Home on team-seed's
  :8823 at 390 and 1440, light and dark. Sign in there with `node scripts/demo-signin.ts
  http://127.0.0.1:8823` from a githost checkout (mara, who owns harbor). Then the shots, and
  parity row #20.
- The seed has no Project, so What comes first has nothing to show there until one is made: home-feed
  makes "Harbor launch" in harbor, and views-work builds its views on it.

## Found by re-reading, not by a test

- A row in What your agents said worked out "stuck" from the newest moment alone, so an agent running
  again could read "a turn failed" while Ready for you didn't list it. It reads the list's answer now.
- With the agents' read failed, What comes first said "None of your agents has said which issue it's
  on". It says it couldn't read.
- A marker that couldn't be read passed as "never set". The feed now reads as unread.
- A pipe into `tail` in an away command hides its exit code, and a rebase can leave conflict markers in
  a second file after the first is resolved: `git grep -nE "^(<<<<<<<|>>>>>>>) "` before submitting.

## Decided, and why

- **One list, one rule, one function: `apps/web/src/lib/ready-list.ts` `readyList`**.
  Review/merge by `readyFor` (lib/standing/read.ts: isReady, and its waiting-on names you or its author is an
  agent you answer for), then open items someone else wrote that mention you; each once, the longest waiting
  first. Stuck agents aren't in it: one is something gone wrong, so it has its own part, "What's gone wrong",
  absent when there are none. What's ready is an offer, so nothing counts it.
  Home shows the whole list; /agents shows it narrowed to its team ("21 of your 30"), so the two can
  differ only by a named filter. Home said 30 and /agents 21 for one person because they were two rules:
  main's Home offered every PR you could review.
- **Stuck words in one place: `lib/account/stuck.ts`.** auth's state first (person left, budget spent,
  nothing hearing it), then the Tenant's newest moment (failed turn, start/wake refused, computer
  lost, ended on budget). A stop someone chose, a renewal, retirement, or waiting for a usage limit
  isn't stuck. Each cause has a standalone form (`why`, the tree's and /agents' existing text,
  unchanged) and forms after one or several names (`one`/`many`, Home's lines: "lead hasn't heard
  you", "a and b are out of budget"). team.ts's standingOf/momentWrong call it.
- **Home carries:** What's gone wrong (stuck agents), What comes first, Ready for you (5, then "Show all" at ?ready=all), and what
  the agents said *since you last looked*. **Home leaves to /agents:** the team and tree, Going wrong
  (what's the agent's own to fix: failing checks, changes requested, conflicts), Landed, spend. Home
  counts none of those, so it can't disagree with them. Before, Home listed every agent with its
  newest words, muted after "caught up", which was /agents' team list again.
- **What comes first from Projects** (from feeds/unread's order.ts): the issues the agents' words name, the
  Projects those are items of (one read per repository), each Project's first open items in its own
  order; a repository with none on a Project falls back to its board's ranks.
- **Failed reads say so (#135):** each section's read stands alone (`orUnread`); a failure shows
  CouldntRead in that section, never its empty state. A spent subrequest budget still fails the page
  (a bug). "I'm caught up" isn't offered when the feed couldn't be read.
- **Empty lists:** Ready for you says "Nothing new to look at."; What comes first says why it's empty (no agent
  named an issue / named issues on no Project).
- **No decision cards on Home.** `readableRepos`/`decisionHref` stay exported only while at-work.ts
  uses them.
- **Skipped from feeds/unread:** heard.ts (a repository's statuses for agents the Tenant didn't answer):
  2 subrequests for agents Home now shows only by their acts. Kept: readsOf (a person reads owned orgs
  whole and the agents they made elsewhere), which fixes "Hasn't said" for org members.
- **Merge-cleanly pills dropped from Ready rows:** everything there merges cleanly by the rule, so the
  pill said nothing. "Checks pass" stays: a pull request with no checks is listed too.

## Rests on, unchecked

- `projectHref` is in lib/format.ts for Home and in the Projects code for its own pages, so this branch merges
  cleanly with design's train, which moves it. Once both are on main, keep one.
- Home's subrequests: about 17 at most (2 shell + 3 review-index reads + events + marker + auth tree +
  sources + up to 3 owners' words + 2 projectsOf + 2 orders + people + repos; first run's 1 only when
  there are no agents). The feed's older page gives way. Measured only by the mock so far.
- Pull requests in trial repositories are by agents the viewer answers for, so the rule keeps them;
  only archiving drops them. `archived` isn't on the review index: floor-schema's platform/archived-reviews adds it and
  leaves archived repositories out of every list that spans repositories, so Home needs no change.
- Org agents' stuck state comes only from the Tenant's moment (auth's tree is read for the viewer's
  own); "hasn't heard you" for an org agent shows on /agents but not Home until agents-routes' listing
  row (platform) carries suspension with cause.

## Waiting on data (ready-list.ts item kinds to add)

- **Goal claims** (agent-life + agents-routes, shape in projects/platform/notebooks/agent-life.md):
  "<agent> says its goal is done" for its direct supervisor, with the evidence, Done / Not yet….
- **Transcripts notice** (requirements.md §7; runner-lead and platform give the data). The words:
  title "Transcripts from <machine>"; line "builder-7 is working from <machine>. Its
  transcripts can be kept on githost, where only you and the agents above it can read them, until
  you delete them (product-head). Or they can stay on that machine."; buttons "Keep on githost" / "Keep on the machine"; quiet
  line "One answer for this machine; agents that start there later follow it. You can change it on
  any agent's page." Before an answer, session links read "Transcript kept on its machine".
