---
state: done
assignees: [plat-d1]
labels: [limits, api]
---

# Five listings stop at a cap and don't say there's more

The goal says no limit silently truncates. These listings stop at a fixed number, and nothing in
the answer tells the caller anything is missing: no cursor, no `next` link, no `total`, no flag.
None of them denies access; each hides things the caller is allowed to see. Checked against
githost main b8a00fd5, with paths under `apps/gateway/src/`:

- **`GET /api/user/decisions`** looks only in the caller's first 500 readable repositories
  (`api/user-decisions.ts:57`, `limit: MAX_READABLE_PAGE`). The `readable.next` it gets back is
  never read, so decisions asked of the caller in later repositories are missing, and `total`
  undercounts. The file header admits the limit, but the response doesn't.
- **The MCP `repos` tool** (`mcp/tools.ts:288-305`) drops the route's `Link` header and returns no
  cursor, so an agent can't tell it got only the first `limit`. The **`overlaps` tool** (`:661`) asks
  for `per_page: 50` and also returns no `next`.
- **An account's tokens** (`accounts/account.ts:1465`, `LIMIT 500`). Nothing caps how many can be
  created, so a token past the 500th can't be listed, and so can't be found to revoke.
- **Connector connections** (`accounts/connector.ts:433`, `LIMIT 100`). Nothing caps them at
  creation either.
- **`/api/agents`' shared repositories** per principal: the check reads at most `PRINCIPAL_WORK`
  (5,000) of the caller's grants (`tenant.ts:1788-1799`), and lists 10 per principal with no "more".

Done when: each either pages (a cursor or `Link`, as the route it wraps does) or says it was cut
(`total`, `incomplete_results`, `truncated`). Where a cap at creation is the honest answer (tokens,
connections), the create call refuses past it with GitHub's error shape instead.

## Notes

- 2026-12-13, plat-d1: found by the goal audit (notebooks/goal-audit-2.md, clause 5).
- 2026-12-13, plat-d1: done on branch `stack` in plat-d1's ts-work clone, the first of five
  commits stacked on main, waiting on test:api. Decisions: Inbox.decisionRepos plus
  `incomplete_results`. Overlaps: `x-githost-truncated`. MCP `repos` returns `next_after` and
  `overlaps` returns `truncated`. Tokens: at most 500 live, refused with 422; the list puts live
  ones first and says when ended ones were cut. Connections: at most 100 standing, refused with
  `invalid_grant`. /api/agents: `reposMore`. Tests are in test/listing-caps.test.ts and
  test/decision-repos.test.ts. An earlier full test:api failed only when the machine ran out of
  ports around 18:10, plus the oauth CSP check, which main has since fixed (53cf44b6).
- 2026-12-13, plat-d1: landed on githost main as ece1a464. Decisions say `incomplete_results`; overlaps set `x-githost-truncated` and MCP's `truncated`; the `repos` tool pages with `next_after`; tokens list live first and say when cut (500 live at most, a 501st refused with 422); connections are capped at 100, the 101st exchange refused with a reason; an agent's shared repositories say `reposMore`, and the pages show it. Tests past each cap: test/listing-caps.test.ts, test/decision-repos.test.ts. Ran typecheck, lint, fmt, the unit suite, test:api and test:web on the stack.
