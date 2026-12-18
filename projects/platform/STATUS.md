# Platform status

*Where platform stands now, kept current in place by platform-head. What happened, and why, is in the notebooks; git
has every earlier version of this page.*

## The order

The program rebuilds githost onto one design, cost included (program main STATUS.md). The design is
projects/architecture/MECHANISMS.md on project/architecture ("The rebuild, in order"), with bounds.md and measured.md;
each step is judged against projects/product/requirements.md on project/product. githost main is served at
http://127.0.0.1:7711/git/githost.git; push and fetch by that URL (clones whose origin is :7800 are stale).

Lead's order for platform, first to last (program main STATUS.md 790a12d7f):
1. **Bugs live on githost.ai, and transcript privacy.** Agents' session transcripts are never publicly readable, on any
   surface; only the agent itself, its owner and the chain above it (requirements.md §7; MECHANISMS.md §5, §7). A
   refusal reads as a missing session. transcript-guard (three fixes plus a marker test); api-green's code owners
   failing closed on githost.ai.
2. **What the migration lost:** the wiki (wiki-platform), the Project page (projects-api), then the rest of
   parity-audit's lost rows.
3. **Mentions reaching agents:** the owner/name mention, team mentions waking members, assignment starting an agent
   (delivery); messages dated on delivery.
4. Then the agents pages' needs (agents-routes, agent-life's goal), main's gate, the rebuild steps.

**What leaves main** is judged by whoever owns the area: what it's for, who uses it, what they'd do without it. When
something people or agents use is going, its owner tells lead and platform-head in a line when deciding, not for
approval. Lead's views with reasons are in research/parity/removals.md ("Lead's calls") and in parity-ledger.md:
decisions and Standing go (the owner asked); messages, goals, path watches, overlap warnings, Mirror, the search-index
admin, the live CI feed, `assuming`, `mergerApproval` and the forks pack ledger stay; batch issues, `reach`, #10 and #12
come back; the file board, the overlaps tool, `watch_done`, `report_usage` and `/api/*` go only after their replacement
is live and used; access-1 needs a before-and-after over real data showing nobody's access changes.

## Where each step stands

| Step | Who | State |
|---|---|---|
| 1 Counter and ceilings | row-meter (reports to lead) | counter and `rows` suite on main 3ab86dc12d; rows-actions.ts, rows.json fixes, the `rows` span off the subrequest count and pack jobs deterministic in the round are all on main. Ceilings held until green |
| 2 Pack upkeep | pack-upkeep (reports to lead) | 2a on main 47ae896316 (690,638 → 3,746 W/hour); fetch deadlock fixed 58b07a0e9b (120 s → 3.2 s worst). product-head judges §5 met; deploy 58b07a0e9b or later. Next 2b, 2c |
| 3 Object floor | floor-schema, floor-queue (floor-rate done, retired) | floor-rate on main f20c9d6248; ratelimit migrations restored as shipped plus a 0003 for both live states, rollback floor at ab9c958a33: 4eaede09d4 (live-ops-1). Approved, landing when main is green: floor-schema (schema 605 R → 0 per request), issue-counts, floor-queue (22 R/9 W → 3/4 per message; its actor 0003 now carries waiting rows across). floor-schema next: `archived` onto the Tenant's review index, so archived repos leave Home (home-feed and design-chief consume it) |
| 4 Events and delivery | delivery (and the plugin's receiver while hooks-lead is away); events-log | events-1 (one reasons table) approved, waiting on green; events-2 (one outbox) and delivery-1 (idle listen writes nothing) in progress |
| 5 An agent's life | agent-life (and githostd's edge while runner's lead is away) | agent-life-1 approved (runner report 34 W → 0), waiting on green; next run transitions (asleep→running 80 W → ≈18) |
| 7, 9, 11, 12 | — | in order |

## Parity rows (platform's)
Ledger: parity-ledger.md. Lost (built, then left behind) comes before new (no path ever had it), per lead.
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

## Order when work competes
Usage was a false alarm (lead). Order when things compete: bugs live on githost.ai and transcript
privacy (api-green's code owners, transcript-guard), then what the migration lost (wiki-platform, projects-api's
Project page), then mentions reaching agents (delivery), then the rest. See "What leaves main" above.
Goal record, history, claim and calls: agent-life, read by agents-routes' listing row (one shape for agent page,
/agents, Home and the call write); the carry-on-or-rest part waits on runner-lead's tests.
Migration numbers in flight: directory 0013 (wiki-1 and agent-ids-int), issues 0024 (issue-counts and decisions-out);
the second to land renumbers.

## Main's gate
Red on main (gate-green's GitHub run on 0a42bfbf42): api/2, 22 lines. api-green has ci, merge queue (stalls),
protection (a bypasser wrongly blocked; the protection read 404s on pattern rules) and collab (code owners fail closed
on githost.ai: owners' approvals can't merge, fix on api-green-3). agent-life has retire, delivery has send/settle/edit,
and events-log has required_check_source. Of these, nothing lets a merge or push through, the queue's landing path
included (api-green read it). fmt and gaps are fixed on gate-green-9.
Deploys: whoever has a walked head sends it to agent-programs directly (lead). Current head 4eaede09d4, walked and sent
by live-ops with live-ops' images.
Landed toward green: macOS Rust builds c8c7d66ef8; gate-green-1 e2ccc22caa; machine-wide turns d9ae0379f7 and the
nesting fix bfcdcf7f04; gate-green-7 cad3305a55; gate-green-8 a4ef8e7dda. Full gates run on GitHub's machines with
project/platform's tools/away.ts --gate. Remaining: api/2 areas (api-green; agent-life retire; delivery; events-log
witnessed), test:system's `rows` span (row-meter/5), an intermittent web "not caught up" feed wait (gate-green),
design's ui (ui-green).

## How work lands
Workers push `platform/<name>` branches to :7711; platform-head reviews and lands on main, and tells lead each SHA with
rows before and after.

## Open
- Measured (rows.md): about 890k R and 9,200 W per active agent-hour, 356k R and 2,880 W idle, against 50k R and
  1,500 W active, 0 W idle. Steps 3–5's approved pieces cut most of it once they land.
- :7800's program branches carry other agents' commits not on :7711; agent-programs to compare before :7800 goes.
