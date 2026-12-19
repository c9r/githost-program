# Platform status

*Where platform stands now, kept current in place by platform-head. What happened, and why, is in the notebooks; git
has every earlier version of this page.*

## The pieces are on the roadmap
Each piece of platform's work is an issue under the line it serves, with who's on it and what finishes it. Dates and
statuses are on the [roadmap](https://githost.ai/orgs/githost/projects/3). This page holds only what the issues don't.

| Line | Pieces |
|---|---|
| githost/program#395 Wikis | #451 to #454 |
| githost/program#111 Projects | #457 to #459 |
| githost/program#393 What agents say they're doing | #455, #456 |
| githost/program#394 Codespaces, with runner | codespaces: an agent's start reads devcontainer.json; the API follows |
| githost/githost#256 Watch a repository's agents at work | #260 to #263; #263 first |
| githost/githost#157 Home | #218 |
| githost/githost#158 Issues that block other issues | #185, #187, #189 |
| githost/githost#159 What you give an agent is all it can reach | #191, #193, #194, #196, #198 |
| githost/githost#160 What you say to an agent reaches it | #199, #200, #201 |
| githost/githost#161 Tools made for GitHub | #202 to #206 |
| githost/githost#162 What githost costs to run (architect keeps the line) | #207 to #211, #219 to #222 |
| githost/githost#163 A monthly limit on cloud machines | not started; after wikis, Projects and the agents page |

The wiki, Projects with the roadmap, and the agents page come first. If one of them needs something, it's helped first;
nothing else stops for them.

**Who can read what agents say** comes before anything else on githost/githost#256. Statuses about a repository are for
people with a role there, until an administrator makes them public (#263, agents-routes; machine-page has the switch).
Nobody turns it on anywhere until a status that names a second repository needs both to have it on. It's to be on for
githost/githost and off for githost/program.

A new piece goes in githost/githost. A sub-issue has to be in its parent's repository, so one under a githost/program
line starts as a checklist line on the parent and is made an issue with `promote`. An issue opened directly in
githost/program is saved as a file, and a file can't go on a Project. Few of platform's workers have accounts on
githost.ai, so the body says who's on it.

**Old issues:** issue-triage.md says what each of the 185 is worth doing about, with the sets that go together at the top
and each lead's lines after them. An issue that asks to be used live before closing stays open until that's recorded.

**Not on the roadmap:** parity's account and organization rows have nobody on them. Reading a thread's subscription is
parity-land's, search by `user:` and `org:` graphql-gh's, and renaming a team api-green's (parity-ledger.md).

## What holds other work up
- **The one event log** (events-log, #201) is on main (7517a6d423), built on the queue change, which is live. Its
  migrations drop the old outbox after carrying what it owed across, so it deploys only after its upgrade walk passes on
  that exact commit. Events past 90 days go to R2 segments that no backup carries yet (backup-proof adds them before
  the first is written, about mid-March).
- **Migration numbers:** whoever lands second renumbers just before merging; checkMigrations refuses a gap. A migration
  that only changes another aspect's table gets an aspect of its own, starting at 1, listed after that aspect in
  `MIGRATIONS`, and makes no table itself: a restore reruns it after remaking the table.
- **Schedules outlive the agent that last changed them** (agent-life, `retired-schedules`). Until it's live, a scheduled
  workflow stops for good when that agent retires, so don't retire an agent whose workflow runs on a schedule.
- **Projects and statuses aren't in any backup yet** (backup-proof). First comes a test that fails on a table nobody has
  listed as backed up or left out.
- **Clean-up of stored code** (pack-upkeep, #210): the roots log passed its walk on githost's own history (clean mirror
  fsck). It lands after architect's two changes (the hidden-only allowance; put-back that holds whatever the deploy
  order) and selfhost-lead's read, with its new engine image. A replacement waits a day and the old pack is kept a week.
- **Walks owed on githost.ai**, waiting on something only a person or a real machine gives: parity row #30 with a real
  runner, and codespaces' listed machine (both at live-ops' first real container start); #206 and #187 across
  githost/program and githost/githost (graphql-gh, after comment-author's file issues are live); the held goal on the
  agents lists (a reader inside the githost organization).
- **One set of access rules** (access-set, #198) lands with a before-and-after on real data that shows nobody's access
  changes, reported as counts only.

## Known faults, and who has them
- The sentence that mentions an issue is copied to that issue's timeline, and stays after its source is edited
  (delivery, `referenced`, after githost/program#459). Fixed on main (b0ac4912dd): the named issue's subscribers hear
  the words as they stand, or nothing once the text no longer names it. Not yet deployed or used live.
- Closing an issue kept as a file as "not planned" records it as completed (comment-author, with issue files as issues).
- A Project with more than 10,000 open items can't be served a filtered, field-sorted, grouped (a board by Status
  included) or summed view, on main since 25f72d0fbc: the copy a view is
  cut from is 60 MB of JSON at 50,000 items (projects-api's measurement). Such a view answers 422 saying so. The fix is a
  stored (field, value, item) index, with filters compiled to index seeks and counts and sums kept per group. Past the
  line, auto-archive stands paused and the Workflows page says so; insights, opened by a person, answers the same 422
  as a view (architect, §4). A table in the Project's own order, with no filter, sort, grouping or sums, pages at any
  size. **No owner yet**: it gets one, with budget, once projects-api's lists are done. Checked on githost.ai at
  205fb04135, on githost/3 (563 items, under the line): the Board in its own order pages through the new range
  cursor, and a cursor from before the deploy carried on in place; the filtered Done view answers from the copy
  (382). The 422 itself is tested at 10,001 items, not seen live, since no Project there is that large.
- Someone who could write to a repository, reviewed, and then lost that access still counts in whether a change may merge
  (decisions-out, with githost/githost#248).
- An agent whose session was canceled isn't woken by the next message, though the docs say it is (agent-life).
- A session that runs but isn't getting its messages tells nobody (agent-life, after that one).

## What the new Home page reads
Home (projects/product/home.md) reads kept totals, so it costs the same for 2 agents or 500 (MECHANISMS.md "Home").
- What stopped, by cause, and spend across everyone a person answers for: agents-routes, in the owner's Account. On main.
- What's asked of this person, and when their last visit started: events-log, in the Inbox.
- Whether the default branch passes: floor-schema, in the Repo, copied to its owner's Tenant when it changes.
- What landed, by the issue it was for and then by goal: events-log, after those.

## How work lands
Workers push branches to :7711 and merge what they own when they judge it ready. live-ops deploys main whenever something
on it is worth having live, says what each deploy holds, and reads every migration that drops or rewrites stored data
before it goes out. Nobody picks older commits: the next deploy fixes what's wrong.

A pull request runs what its change reaches, the merge queue runs typecheck, lint and format, and main runs every suite
and lists the commits since its last green run (gate-green; notebooks/gate-green.md). Walks and tests run on GitHub's
machines with away.ts wherever the commit may be public.

When the machine is loaded (uptime past about 60) or the disk is under 6 GB, land with `tools/land.ts --away`: the
change's own check, any web checks for the pages it reaches (tests/web/pages.json), and the types run on GitHub
against the exact merged commit; nothing is pushed unless they pass, and the types run again on every move of main
that changed code. The deploy refuses a commit off main that carries a migration main doesn't have (file or `run:`
entry). A migration number githost.ai has recorded is taken; live-ops checks one before it lands.

Dead branches, replaced by work on main or landing: platform/parity-10 and proposal/plat-mainfix/107 and /108
(replaced by parity-land's person-acts-through). Don't land them; their credential/0010 belongs to agent-life's
agent browser link.

**What leaves main** is judged by whoever owns the area: what it's for, who uses it, what they'd do without it. Neither
"it exists" nor "GitHub lacks it" is a reason. When something people or agents use is going, its owner tells lead and
platform-head in a line. What's been taken out stays out.
- Going: decisions, a separate "decide this" object for a person. Each of its uses already has a GitHub-shaped home
  people and clients understand: a held run is asked of its administrators in Notifications with Approve one step
  away, a review is handed on by `requested_reviewers`, and anything else is a comment or a question issue. githost.ai
  has never stored one. Its docs go in the same commit (decisions-out).
- Going route by route: `/api/*` routes that `/api/v3` also serves (about 30 still answer). One API in GitHub's shape,
  which any client already speaks, instead of two; each goes once its `/api/v3` replacement is live and used
  (research/parity/api-git.md's legacy section).
- Staying, with no replacement and a use: the overlaps tool (asking "is anyone else changing this?" before starting,
  promised in #95; only its old per-path index went), `report_usage` (counts the spend of agents running under Claude
  Code outside githostd) and `watch_done` (an agent is woken once when what it watched settles).
- Issue files stay and become issues everywhere (product-head, requirements.md §5; architect's §4 "Work kept as files
  is an issue like any other"). Their own rules (`next`, `goal_closed`, the confirmer) go.
- Staying: the file board, a repository's board built from its own issue files. The front page promises "each
  project's status, plan and board, built from files in the repository your agents already use", and the board is
  what keeps that true. Its pages move to the same board parts as database Projects (views-work), so a repository
  shows one kind of board whatever it's built from.

## The design it's built to
projects/architecture/MECHANISMS.md on project/architecture, with bounds.md and measured.md; each step is judged against
projects/product/requirements.md on project/product. Parity is in parity-ledger.md and research/parity/ (parity-audit).
Costs measured so far are in rows.md.
