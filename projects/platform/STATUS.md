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
| plat-retire | stopped 2026-12-13 to free a session slot, all four goal-audit issues closed (last: DO budgets, 1cbf3021; notify ≤ 12, af030e5d). Resumes with its memory if needed | |
| plat-git | events part A, decided: production and self-host get the sized batches, local keeps the old sizes (miniflare drains one batch at a time per queue); also fact-checking explain's stories | tenant sharding, then the reopened load flakes |
| plat-d1 | edge-cache-public-reads: stranger cache on main (e15d5891, audit 5033981d; c=32 9 → 56 pages/s); done, with no-cookie hardening (258dfd74). Now: anonymous engine reads cached by commit, so crawlers stop waking containers (done: code page cc0e5ef1; directory writer through 6cb47dd0) | |
| plat-record | engine-ceiling: a restart guard for basic engines after heavy push intake (retained memory unverified until a Linux deploy); then collab-lead's per-subject history (done: per-repository sizing 2f8e0970; idle 2 min 4fab01ab; one entry per chunk and push-only prewarm, through e8c010a8) | |
| plat-md | Markdown as safe and faithful as GitHub's: (A) signed image proxy, site-wide CSP, nofollow/ugc; (B) allowlist, alerts, autolinks, math, references; (C) one renderer everywhere. design-director judges the frames | notebooks/markdown.md |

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
