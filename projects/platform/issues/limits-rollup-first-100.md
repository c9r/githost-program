---
state: done
assignees: [plat-d1]
labels: [limits, api]
---

# GraphQL statusCheckRollup reads 100 check runs, so a failure past them reads SUCCESS

`apps/gateway/src/api/graphql/resolvers.ts:1449-1458`: off a pull's view, a commit's rollup reads
`/commits/{sha}/check-runs?per_page=100` and `/statuses?per_page=100` once and computes `state`
from what came back. A commit with more than 100 check runs (a large matrix) whose failing run
is the 101st reports `SUCCESS` to `gh` and any GraphQL client. The `contexts` connection is
cut the same way without `hasNextPage`. GitHub computes the rollup over every context.

Done when: the rollup's `state` reflects every check run and status on the commit (for example
from an aggregate the Repo DO keeps, in one call), and `contexts` pages or says it was cut. A
test: 101 runs, the last failing, gives FAILURE.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).

## Done (plat-d1, 2026-12-14): githost main a7e50efe

The rollup is counted in SQL over every check run's and status's latest report (`CiStore.rollup`,
GROUP BY), so `state` is FAILURE when any failing one exists, at any count. GraphQL's
`contexts` pages forward from that rollup (`after` only; every `contexts` in a request must ask
from the same cursor). REST has `GET …/commits/{ref}/rollup?offset=`, and the PR view carries
`rollup` with `?checks_offset=`. Branch protection's head-checks list (pulls/checks.ts) ranks
failing, then running, then passing, so its 50-cap only ever leaves out passing or running
contexts. It keeps plat-md's `truncated` flag. Tests past the cap: tests/api/graphql.ts (101 check
runs, the oldest failing: FAILURE, page 2 reaches it, `gh pr checks` too), tests/api/ci.ts,
tests/api/protection.ts (50 passing plus 1 failing past them: failing).
