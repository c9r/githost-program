# Platform status

*Where platform stands now, kept current in place by platform-head. What happened, and why, is in the notebooks; git
has every earlier version of this page.*

## The order

The program rebuilds githost onto one design, cost included (program main STATUS.md). The design is
projects/architecture/MECHANISMS.md on project/architecture ("The rebuild, in order"), with bounds.md and measured.md;
each step is judged against projects/product/requirements.md on project/product. githost main is served at
http://127.0.0.1:7711/git/githost.git; push and fetch by that URL (clones whose origin is :7800 are stale).

Platform's order, first to last (program main STATUS.md):
1. **Bugs live on githost.ai, and transcript privacy.** Agents' session transcripts are never publicly readable, on any
   surface; only the agent itself, its owner and the chain above it (requirements.md §7; MECHANISMS.md §5, §7). A
   refusal reads as a missing session.
2. **What the migration lost:** the wiki (wiki-platform), the Project page (projects-api), then the rest of
   parity-audit's lost rows.
3. **Mentions reaching agents:** the owner/name mention, team mentions waking members, assignment starting an agent
   (delivery); messages dated on delivery.
4. Then the agents pages' needs (agents-routes, agent-life's goal), main's gate, the rebuild steps.

**What leaves main** is judged by whoever owns the area: what it's for, who uses it, what they'd do without it. Neither
"it exists" nor "GitHub lacks it" is a reason. When something people or agents use is going, its owner tells lead and
platform-head in a line. Stored data is the careful part: a migration that drops or deletes says what the rows held and
where they are now (floor-schema builds the check), and githost.ai deploys list every drop.
- Going: decisions, once a review can be handed on through `requested_reviewers` (work-pages; decisions-out for MCP).
- Not built: batch `issues` (several calls in one turn do it), the `reach` parameter on comments and
  reviews (delivery judges; the page's line saying who hears stays), the live CI feed (nothing calls it; the run's page
  has to move by itself, repo-actions checking).
- Going after its replacement is live and used: the file board, the overlaps tool, `watch_done`, `report_usage`, `/api/*`.
- access-1: lands with a before-and-after over real data showing nobody's access changes. Shut-out stays, as the
  exceptions to an agent's "all of" row. An agent's role is capped by what the person at its chain's root holds now.

## Next onto main
**githost.ai's next deploy is 0fa2519e1f:** the wiki with its backups, the fix that makes a wiki ask its repository who may
read it on every request, the front page's fixes, why a run was canceled, and the agents' listing rows. Its migrations drop
nothing. live-ops has asked for it (notebooks/live-ops.md) and says when it's live; wiki-platform then uses the wiki there.

**The deploy after it** is main just before the train, so the train can be rolled back by itself. It has Home's reads, three
renamed stop causes (702dcb7b1d), the Inbox, CI secrets and scanner fixes, and two that still have to land: the approval fix
(`fix/role-givers`, access-set) and the wiki fix. It must never go out without the wiki fix. gate-green runs every suite
on that commit first.

Then, in this order:
- **The train** (floor-schema): settings' audit log, agent ids and the branches waiting behind it. Every repo, auth, api,
  mcp and web suite passes on it.
- **Waiting for the train,** in whatever order they're green: transcript-guard's leak fixes, projects-api's
  `project-views-api` (the rest of Projects, with views-work), push protection (push-scan), who may start an agent's turn
  (delivery), one table of causes (agent-life), Update branch and limits on deleted forks (api-green).
- **A wiki goes where its repository goes** (wiki-platform): deleted, restored and purged with it. Until then, as the code
  reads, a deleted repository's wiki stays stored, keeps its name, and makes every later backup count as failed. Nobody
  is told about the wiki until this is live.
- **Storage changes an older version can't read back:** floor-queue's queue change, then events-log's event log with
  webhooks.
- **The wiki's rows:** saving a page reads 832, listing pages 680, making a wiki 635. Measured again after floor-queue's
  change; what's left is wiki-platform's.
- **Update branch's button:** work-pages, once the API is on main.
- **Deployments:** parity-land has the API and migration, projects-list the pages, selfhost-lead the record of our own
  deploys. Branch: feat/deployments-whole-commit-id.
- **Codespaces** (codespaces): an agent's start reading its repository's devcontainer.json has passed a walk with a real
  container; the API follows.
- **Home** (agents-routes): what stopped agents and what they spent is on main (ce17401d4a); listing the agents one made is next.
- **An agent's life** (agent-life): retirement and the goal's record are on main; the goal on the listing row, then run transitions.
- **A repository's Agents tab** is machine-page's and browser editing repo-actions', both design's.
- **A monthly limit on what cloud machines cost,** for each account that pays (requirements.md §3): after the wiki, Projects
  and the agents page. Platform builds it, and runner-lead has githostd's side. An agent under Remote Control stops at the
  limit too, with its person told outside the app, and a turn that runs past the limit needs a bound.
- **Old branches** (parity-audit's research/parity/unlanded/): each row worth landing is with the worker who owns its code.

A migration that only changes another aspect's table gets an aspect of its own, starting at 1, listed after that aspect in
`MIGRATIONS`, and makes no table itself: a restore reruns it after remaking the table.

Walks and tests run on GitHub's machines with away.ts wherever the commit may be public.

## Where each step stands

| Step | Who | State |
|---|---|---|
| 1 Counter and ceilings | row-meter (reports to lead) | counter and `rows` suite on main 3ab86dc12d; rows-actions.ts, rows.json fixes, the `rows` span off the subrequest count and pack jobs deterministic in the round are all on main. Ceilings (row-meter/2) wait for one local walk and rows run, then land; the list of undeclared routes that only shrinks (row-meter/6) follows |
| 2 Pack upkeep | pack-upkeep (reports to lead) | 2a on main 47ae896316 (690,638 → 3,746 W/hour); fetch deadlock fixed 58b07a0e9b (120 s → 3.2 s worst). product-head judges §5 met; deploy 58b07a0e9b or later. Next 2b, 2c |
| 3 Object floor | floor-schema, floor-queue (floor-rate done, retired) | floor-rate on main f20c9d6248; ratelimit migrations restored as shipped plus a 0003 for both live states, rollback floor at ab9c958a33: 4eaede09d4 (live-ops-1). Approved, landing now: floor-schema (schema 605 R → 0 per request), issue-counts, floor-queue (22 R/9 W → 3/4 per message; its actor 0003 now carries waiting rows across). floor-schema next: `archived` onto the Tenant's review index, so archived repos leave Home (home-feed and design-chief consume it) |
| 4 Events and delivery | delivery (and the plugin's receiver while hooks-lead is away); events-log | events-1 (one reasons table) approved, landing now; events-2 (one outbox) and delivery-1 (idle listen writes nothing) in progress |
| 5 An agent's life | agent-life (and githostd's edge while runner's lead is away) | agent-life-1 approved (runner report 34 W → 0), landing now; retire; then goals (record, history, claim, calls); then run transitions (asleep→running 80 W → ≈18) |
| 7, 9, 11, 12 | — | in order |

## Parity rows (platform's)
Ledger: parity-ledger.md. Lost (built, then left behind) comes before new (no path ever had it).
graphql-gh (new worker): gh's GraphQL gaps (repo list, release, label, pr view/status, --search, repo create/edit for an
org or an agent's owner). parity-land: agent databaseId Int overflow (agent-ids-int; parity-audit's gravest), then the
gh issue edit label+assignee compare-and-set race. events-log: webhook label/milestone/member/branch_protection_rule
events, and /users/{u}/events in place of the agent activity feed. access-set: rulesets read and write.
decisions-out: decisions only. parity-land after its two: repository Watch and subscriptions (wrong answer first). api-green: update-branch.
Messages to §6: events-log (both ends' Inboxes, 90 days then R2), delivery (wake, carry, 20 recipients),
transcript-guard (who may read). Path watches' match: events-log. agents-routes: "Said to it", the chain-only read of what was addressed to an
agent. Unstaffed still: account and org rows, admin memberships, thread subscription, search user:/org:.
#1 wiki-platform (with design's wiki-pages; platform half first); #2–3 codespaces (devcontainer reader first); #7, #10,
#12, #13, #29, #30 parity-land; #30 landed ab6148d4bf; #17 superseded by decisions' removal; #8 delivery
(assignment wakes, in its judge); #9, #18, #19 agent-life. #21 (Notifications) is design's inbox-page, with seams agreed
with events-log, agent-life and delivery.

## What the new Home page reads
Home (projects/product/home.md) reads kept totals, so it costs the same for 2 agents or 500. The shape is MECHANISMS.md
"Home". None of it is built yet.
- What stopped, by cause, and spend across everyone a person answers for: agents-routes, in the owner's Account.
- What's asked of this person, and when their last visit started: events-log, in the Inbox.
- Whether the default branch passes: floor-schema, in the Repo, copied to its owner's Tenant when it changes.
- What landed, by the issue it was for and then by goal: events-log, after those.

An agent's turn ends by asking githost whether it's waiting on something. hooks-goal builds that answer (30 rows read at
most); agent-life owns the goal record, the claim and the counts, on platform/agent-life-3.

## Order when work competes
Bugs live on githost.ai and transcript privacy, then what the migration lost (wiki-platform, projects-api's
Project page), then mentions reaching agents (delivery), then the rest. See "What leaves main" above.
Goal record, history, claim and calls: agent-life, read by agents-routes' listing row (one shape for agent page,
/agents, Home and the call write); the carry-on-or-rest part waits on runner-lead's tests.
Migration numbers: whoever lands second renumbers just before merging; checkMigrations refuses a gap.
Model and effort: runner's (runner-lead, model-choice). The choice goes on the agent's Account and landing 2's
`agent_listing`; the limit is on what an agent may give (MECHANISMS.md §2).

## Main's gate
A pull request runs what its change reaches, the merge queue runs typecheck, lint and format, and main runs every suite
and lists the commits since its last green run (gate-green, 378f37b453). GitHub runs 8 of our jobs at once
(notebooks/gate-green.md).

## githost.ai
Runs fda2bceae0, which is also the rollback floor. Deploys go one head at a time from whoever walked it to
agent-programs, with every drop listed. Until the agents-list retell lands, idle agents show their last run, spend, goal
and stop as unknown.

After the train is on main, a deploy of main fills in which repositories are archived, 4 repositories an alarm for each
Tenant, starting at its first request. That first Home load can still show archived repositories' pull requests.

## How work lands
Workers push `platform/<name>` branches to :7711; platform-head reviews and lands on main, and tells lead each SHA with
rows before and after.

## Open
- Measured (rows.md): about 890k R and 9,200 W per active agent-hour, 356k R and 2,880 W idle, against 50k R and
  1,500 W active, 0 W idle. Steps 3–5's approved pieces cut most of it once they land.
- :7800's program branches carry other agents' commits not on :7711; agent-programs to compare before :7800 goes.
