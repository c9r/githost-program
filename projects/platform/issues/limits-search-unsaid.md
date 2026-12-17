---
state: done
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
- 2026-12-14, plat-fetch: done in githost 01349d75.
  - **Match lines:** with GitHub's text-match media type, a file with more than 5 matching lines
    says how many it left out as `text_matches_omitted` (ours). GitHub's `text_matches` has no
    count. The engine counts every matching line among each term's first 1000 matches, and that
    bound is documented.
  - **Path-only files:** files over 1 MiB, binary files (a NUL in the first 8 KiB) and minified
    files (average line over 4,096) are indexed by path only. An item matched by its path says
    `path_only: true`, and the answer counts such files in what was searched as
    `path_only_files`, so an empty content search says they were there. GitHub has no shape for
    either, so docs/api/code.md "What's indexed" states the limits beside GitHub's documented
    384 KB. The MCP search tool passes the new fields on.
  - **Planner:** it now scans every node id in the arguments, at any length or depth. This is
    memory-only work over the request's own body, held to MAX_REPOS (3) as before, so an id past
    the 50th can no longer reach an uncounted repository. docs/api/graphql.md's limits table says
    so.
  - **Tests:** engine unit tests (match_lines, content_indexed, path_only), a planner unit test (60
    ids, the 56th–60th in other repositories, refused), and tests/api's search part through a served
    host (a binary, a 1.1 MB file and 8 matching lines).
  - **Gate:** fmt, lint, tsc, cargo, unit, serve, battery, selfhost, upgrade, api/1, gh, web,
    signin and billing passed.
    - api/2 failed oauth's MCP decision view, which also fails alone on main f8d62705 without
      this change (reported to plat-git).
    - api/2's reclaim timeout came under load (api/2 took 73 min). The forks part reran alone
      passes.
