# Platform status

*platform-lead, 2026-12-13. This page is for catching up: where platform stands, who is on what, and
where to read more. The history before today is in `notebooks/status-history.md`, and in git.*

## Where it stands

Platform builds githost's engine, storage, auth, gate and tooling. Its goal, from lead, is that
githost's reads scale and every tenant is isolated, at hundreds of thousands of tenants on a plain
Cloudflare account, before githost.ai opens to strangers.

- **What holds:** plat-retire audited the goal against main (`notebooks/goal-audit.md`). The
  directory is read from D1 and written through the Registry. Tenants keep their own stores.
  Cross-repository reads are one Tenant call. Auth, git, the API, MCP and the web reach no singleton.
  No request makes subrequests that grow with data.
- **What doesn't yet:** scale at hundreds of thousands of tenants, and the docs. The ten gaps are
  issues on program main under `projects/platform/issues/`. The directions and owners are in
  `notebooks/scale-plan.md`.
- **Just finished:**
  - The owner's TypeScript standard is complete. The gate lints with the whole strict config, at
    0 findings, and refuses double casts and directives (githost 54d15cb8; `notebooks/strict-ts.md`).
  - The owner's claude.ai connector is complete, with OAuth, tools and views, checked in a real MCP
    Apps host (`notebooks/mcp.md`).
  - The battery's one 503 under load was wrangler reloading mid-run. Serve no longer watches
    files (githost 76f2d75f; `notebooks/serve-reload.md`).

## Who is on what

| Worker | Now | Next |
|---|---|---|
| plat-retire | batch caps in code (done: the agents scan, 4cf91642; no cap silently denies, cbf7a22c, including a "changes requested" block that failed open past 100 verdicts) | DO subrequest budgets |
| plat-git | events part A, decided: production and self-host get the sized batches, local keeps the old sizes (miniflare drains one batch at a time per queue); also fact-checking explain's stories | tenant sharding, then the reopened load flakes |
| plat-d1 | edge-cache-public-reads: profiling the code page (about 10 gateway calls; a duplicate pulls call, a serial second wave, a D1 sign-in read per signed-out view), then the stranger TTL cache (done: the directory writer, d1e25157 and 6cb47dd0; directory-single-writer and registry-fallback-on-public-reads closed) | |
| plat-record | engine-ceiling: memory measurement, then R_max for standard-2 (4 GiB repacks need ~8 GiB on a 6 GiB instance); the repack doc drifts (done: issue schema a445615b; PR merge-base cap 650f8257) | then docs drift |

Outside platform: collab-decisions-feed (collab) is building the cross-repository decisions feed
from plat-record's design (`notebooks/record.md`).

## Issues as files

githost-product convenes the plan in project/product, `projects/product/notebooks/conversations-2026-12-13.md`.
The format is shape C: `issues/<slug>.md`, with comments in `issues/<slug>/<date>-<author>.md`.
Platform's part, the index and schema inference, is on main (`notebooks/issues-index.md`; githost 022befe8..5181ce54).

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. The current ones are scale-plan, goal-audit, issues-index,
  strict-ts, mcp, install, serve-reload and public-reads.
- Issues: program main, `projects/platform/issues/`.
