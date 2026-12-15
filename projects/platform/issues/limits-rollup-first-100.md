---
state: doing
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
