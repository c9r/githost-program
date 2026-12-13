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
| plat-git | tests that fail under gate load (no network and no clocks in unit tests, 32ba2172; forks part 309 → 170 s, b8e1e992); repeated gates running | events past one queue, sharded by tenant |
| plat-d1 | the directory writer's measurement (done: signed-out scoped search, cfb2faa0) | projections off the Registry, then the edge cache |
| plat-record | the shape C index's comment order, then inferred schema (comments landed, 022befe8; the bin cache, 980683fc: the per-user binary cache landed, 980683fc: a fresh clone installs in 34 s when Rust is unchanged; `notebooks/install.md`) | engine ceiling |

Outside platform: collab-decisions-feed (collab) is building the cross-repository decisions feed
from plat-record's design (`notebooks/record.md`).

## Issues as files

githost-product convenes the plan in project/product, `projects/product/notebooks/conversations-2026-12-13.md`.
The format is shape C: `issues/<slug>.md`, with comments in `issues/<slug>/<date>-<author>.md`.
Platform's part is the index and schema inference, in `notebooks/issues-index.md`. plat-record builds
it once collab-lead's conversation architecture is agreed.

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. The current ones are scale-plan, goal-audit, issues-index,
  strict-ts, mcp, install, serve-reload and public-reads.
- Issues: program main, `projects/platform/issues/`.
