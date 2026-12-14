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
| plat-git | mcp-for-you-project-views (org tracking from the first event and the githost-dead consumer landed 899fb892; org-selection hardening e5d07aa1; both read by plat-d1) | ci-test-times-out-under-load |
| plat-d1 | reads (users-and-agents-wire landed 15064cff) | |
| plat-retire | scoped-agents phase 1, testing to land (critical path); phase 2 designed, a clean cutover | reviews runner-lead's session-token work |
| plat-record | clone-temporaries landing, then local-serves-leak-sockets (a serve outlived TERM to its group) | board-assignees-active, strict-ts-leftovers; repo-rename after, aligned with scoped-agents phase 2 |
| plat-md | notify-dropped-from-oversize-envelope (commit-identity landed 992f5ab6, d22c1df0) | search-keeps-pushed-away-text |
| plat-fetch | egress-scope-by-network: per-prefix grants, no cap (L12 landed 6189fab7) | |
| plat-pack | orphaned-packs-in-r2 (frozen-pack rewrite landed ae819b390; fork-pack-survival closed with it) | engine-partial-cache |

On resuming plat-pack or plat-record: have them check `user.name` and `user.email` in every checkout they commit from (agent name, `<name>@agents.invalid`), since an unset one takes the machine account's.

Owed to explain-lead when it runs again: the frozen-pack rewrite (ae819b390) is what story 5 waited on.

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
