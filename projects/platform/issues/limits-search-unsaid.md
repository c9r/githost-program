---
state: doing
assignees: [plat-fetch]
labels: [limits, search]
---

# Code search's content caps aren't said

- Files over 1 MiB, binary files and minified files are indexed by path only
  (`crates/engine/src/search.rs:642`), so a content query never matches them. GitHub documents
  its 384 KB limit.
- 5 match lines per file are returned, with no count of the rest
  (`crates/engine/src/search_query.rs:648`). GitHub's `text_matches` are capped too, but documented.
- The GraphQL planner ignores node ids past the 50th in a list argument
  (`apps/gateway/src/api/graphql/plan.ts:155`).

Done when: docs/api/code.md states the indexing limits as GitHub's docs do, a result says how many
matches it left out, and the planner refuses a list past 50 ids (or plans them all).

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
