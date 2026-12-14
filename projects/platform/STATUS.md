# Platform status

*platform-lead, 2026-12-13. This page is for catching up: where platform stands, who is on what, and
where to read more. The history before today is in `notebooks/status-history.md`, and in git.*

## Where it stands

Platform builds githost's engine, storage, auth, gate and tooling. Its goal, from lead (restated as
an outcome on 2026-12-13): githost's foundation holds up as githost.ai opens to strangers. Reads stay
fast and bounded as tenants, repositories and history grow to hundreds of thousands of tenants on a
plain Cloudflare account. Every tenant is kept apart from every other, no limit silently truncates or
denies what's allowed, and no real tenant ever needs migrating. How it's built is platform's to
decide.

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

Each name in Now and Next is an issue in `issues/`; progress is in its Notes.

| Worker | Now | Next |
|---|---|---|
| plat-git | notify-behind-check, with the audit of what events copy out (privacy fix d8011d56; events docs e755a205) | mcp-for-you-project-views, ci-test-times-out-under-load |
| plat-d1 | users-and-agents-wire (with sweep-account); reads plat-git's access fixes as they land. The four audit gaps and architecture-docs-drift are done (ece1a464, 3a720798, 68cde829, 64ca8e4c, df588b89, c1453aa7) | commit-identity, login-case-matches (2)–(4), small-leftovers |
| plat-retire | path-grants (landing), then engine-holds-internal-secret | scoped-agents |
| plat-record (paused for load) | id-zero-means-none (second fix), clone temporaries (built; byte limits rise) | board-assignees-active, strict-ts-leftovers, repo-rename (plan approved: three landings) |
| plat-md | raw files shown in the browser (the owner's report); markdown-rendering: security landed, fidelity landed (51e00c21), per-route CSP checks (79d434c7) | one renderer for issue and pull request bodies |
| plat-fetch | fetch-filters-and-deepen-not, incremental-fetch-in-worker (measuring before/after) | |
| plat-pack (paused for load) | frozen-pack-rewrite (built on its proposal branch; now also clears duplicates) | fork-pack-survival closes with it, engine-partial-cache, orphaned-packs-in-r2 |

On resuming plat-pack or plat-record: have them check `user.name` and `user.email` in every checkout they commit from (agent name, `<name>@agents.invalid`), since an unset one takes the machine account's.

Outside platform: collab-decisions-feed (collab) is building the cross-repository decisions feed
from plat-record's design (`notebooks/record.md`).

## Issues as files

githost-product convenes the plan in project/product, `projects/product/notebooks/conversations-2026-12-13.md`.
The format is shape C: `issues/<slug>.md`, with comments in `issues/<slug>/<date>-<author>.md`.
Platform's part (the index, value counts and the schema file) is on main (`notebooks/issues-index.md`; githost through a445615b).

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. The current ones are scale-plan, goal-audit, issues-index,
  strict-ts, mcp, install, serve-reload and public-reads.
- Issues: program main, `projects/platform/issues/`.
