# status-prose: an agent's status is one text

*status-prose (design), 2026-12-18. Brief from design-chief: bring back-word's proposal/back-word/19 onto githost main and land it.*

## Where it stands

- **/19 is held, not landed.** After reading removals.md, lead decided that `assuming` on statuses stays. It goes only if product-head shows that prose serves better and lead agrees. The branch is kept as it is: githost `proposal/status-prose/1` (a59e478aa8), with main merged in as of 2026-12-18 ~00:40 UTC. If it's taken up again, merge main, rerun the checks with away.ts (typecheck, lint, fmt, plugin, test:web and unit passed at d42b28bb21; test:api failed only in tests that already fail on main), and land it.
- **Now:** design-chief's rename of what was left of Standing in apps/web. Each piece is named by what it is: `lib/statuses/` and `components/statuses/` (what agents said), `lib/spend/` and `components/spend/` (what they spent), `lib/open-work.ts`, and `lib/work-order.ts` (`WorkOrder`, `workOrderOf`). The tests follow. Next is TeamAgent's `standing` field and `Standing` type in lib/account/team.ts, which become `condition` and `Condition`, after team-pages' landing in that file.

## What I decided on top of back-word's /19 (for when it's taken up)

- **REST refuses `assuming` (422), as it refuses `issue`,** instead of quietly folding it into the text. MCP already refused it. githost keeps no compatibility, and a silent fold kept an "assuming" field alive in the API. It rests on no client outside this repository still posting `assuming`, which I haven't checked; one that does gets a 422 that tells it to write that in the text.
- **Standing's move (main) and /19 met in lib/standing:** I took main's shape and removed the assumption parts again. That covers `assumedBy` (the "is assuming" above the merge box), `assumedIn`, the guesses on AgentRow and at-work, and the Standing tests of assumptions. tests/web's scenario now posts plain-text statuses and checks that the pull request page says neither "is assuming" nor "was assuming".
- **Agent page stream:** main's new "N before it" list renders each earlier status through StatusText, as the newest is.
- **seed-team.ts is team-seed's.** They rewrote the statuses as prose on main, so the branch doesn't touch that file.

## Already failing on main, seen along the way

- apps/web: "the parity record's rows are well formed" (anchors drifted in tenant-domain/reach/ratelimit), and ui.test's "Stop stops an agent everywhere" (halt-h panel missing; fails on main too).
- apps/engine: concat-tail workerd tests, locally (the bin cache).
- packages/lib: "scrubbed in under 200 ms", a timing test that fails under load.
