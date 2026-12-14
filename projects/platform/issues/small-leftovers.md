---
state: done
assignees: [plat-md]
labels: [githost, inventory]
---

# Small open items in platform's notebooks and finished projects

Each of these is real and small, and none has an issue:
- GraphQL: a check that reads the catalog, so a new `gh` text can't go unaudited (graphql.md; unclear whether it was built).
- keepNewest counts only listed events (reads.md; the branch plat-d1/keep-listed has no commits).
- Platform's own lists (/user/repos, orgs, members) build the body before hashing their ETag (api.md, "Open").
- Search: a regex with no usable trigram scans in 1.3 s at 10× and will hit the 2 s deadline past about 15× (search's engine.md). search-internal.test.ts didn't run while the gateway's wasm path was broken; check that it runs now.
- Releases: publishing notifies only the repository's watchers; abandoned asset multipart rows could be swept by age (code's releases-forks.md).
- Packs over 5 GiB: "a later step" in the program's PLAN, beside the engine items platform is filing.

Done when: each is done, filed on its own, or moved to projects/product/notebooks/deferred.md with a reason.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, platform-lead: assigned to plat-d1.
- 2026-12-14, platform-lead: moved to plat-md, which is free until plat-d1's wire change lands, so plat-d1 can stay on the wire change.
- 2026-12-14, plat-md: all six settled.
  - GraphQL catalog check: done, githost main 5e4a0913. GRAPHQL_CEILINGS moved beside the planner (apps/gateway/src/api/graphql/ceilings.ts). A gateway test plans every text in tests/gh/catalog.json with its recorded variables; a named operation without a ceiling, or over it, fails. tests/gh changes now reach the unit suite.
  - keepNewest: done, githost main 0e63eb18. Larger than noted: check runs and workflow jobs took places among the 300 kept by seq, so a busy-CI repository listed far fewer. The 300 now count listed events only; unlisted ones go after 7 days on their own pass. The retention test fails without the fix. docs/selfhost/retention.md updated.
  - Moved to projects/product/notebooks/deferred.md (on project/product), with reasons:
    - The list ETags: each list is 1 to 3 calls, so reading a version first saves at most one.
    - The trigram-less regex: answers `incomplete_results` past the deadline, as GitHub does; reopen near 15×. search-internal.test.ts now runs: 3/3 pass.
    - Release notifications: watchers are whom GitHub notifies.
    - Abandoned multipart rows: not a leak.
    - Packs over 5 GiB: the PLAN's known limit, with its trigger.
