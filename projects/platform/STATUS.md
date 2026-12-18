# Platform status

*Where platform stands now, kept current in place by platform-head. What happened, and why, is in the notebooks; git
has every earlier version of this page.*

## The order

The program rebuilds githost onto one design, cost included (program main STATUS.md). The design is
projects/architecture/MECHANISMS.md on project/architecture ("The rebuild, in order"), with bounds.md and measured.md;
each step is judged against projects/product/requirements.md on project/product. githost main is served at
http://127.0.0.1:7711/git/githost.git; push and fetch by that URL (clones whose origin is :7800 are stale).

Lead's order for platform, first to last:
1. **Owner's hard requirement: agents' session transcripts are never publicly readable**, on any surface, whatever the
   repository's visibility; only the agent's owner and the chain above it (requirements.md "Every mechanism" and §7;
   MECHANISMS.md §5 and §7). A session link answers 404 outside the chain, as for one that doesn't exist.
   transcript-guard verifies every surface and lands a marker-based system test.
3. **The agents pages' needs** (design-chief's): agents-routes.
4. **Main's gate green** before non-page platform landings (fixes toward green land at once).
5. **The rebuild steps**, and **parity-audit's never-landed rows** (outcomes recorded by parity-audit, not by us).

## Where each step stands

| Step | Who | State |
|---|---|---|
| 1 Counter and ceilings | row-meter (reports to lead) | counter and `rows` suite on main 3ab86dc12d; rows-actions.ts 065e6edd98; rows.json fixes f22570d617. Pending: `rows` span not counted as a subrequest (proposal/row-meter/5), pack jobs deterministic in the round; ceilings held until green |
| 2 Pack upkeep | pack-upkeep (reports to lead) | 2a on main 47ae896316 (690,638 → 3,746 W/hour); fetch deadlock fixed 58b07a0e9b (120 s → 3.2 s worst). product-head judges §5 met; deploy 58b07a0e9b or later. Next 2b, 2c |
| 3 Object floor | floor-schema, floor-queue (floor-rate done, retired) | floor-rate on main f20c9d6248. Approved, landing when main is green: floor-schema (schema 605 R → 0 per request), issue-counts, floor-queue (22 R/9 W → 3/4 per message; after an audit of future-scheduled callers) |
| 4 Events and delivery | delivery (and the plugin's receiver while hooks-lead is away); events-log | events-1 (one reasons table) approved, waiting on green; events-2 (one outbox) and delivery-1 (idle listen writes nothing) in progress |
| 5 An agent's life | agent-life (and githostd's edge while runner's lead is away) | agent-life-1 approved (runner report 34 W → 0), waiting on green; next run transitions (asleep→running 80 W → ≈18) |
| 7, 9, 11, 12 | — | in order |

## Parity rows (platform's)
#1 wiki-platform (with design's wiki-pages; platform half first); #2–3 codespaces (devcontainer reader first); #7, #10,
#12, #13, #29, #30 parity-land; #17 was landed as docs at fa42aff0ba, now superseded by decisions' removal; #8 delivery
(assignment wakes, in its judge); #9, #18, #19 agent-life. #21 (Notifications) is design's inbox-page, with seams agreed
with events-log, agent-life and delivery.

## Main's gate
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
