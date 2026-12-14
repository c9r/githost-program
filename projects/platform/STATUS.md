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
| plat-git | idle, about $25 left: kept for tenant and events questions (tonight: org tracking 899fb892, MCP views 3e22744f, tool call state e0f2f1b2, test timeouts bbe3b9b7, upgrade seed df55a6eb, retention part f632be06) | |
| plat-d1 | limits-rollup-first-100, limits-engine-flags-dropped, limits-push-refs-without-events (outcome-changing silent caps) | |
| plat-retire | scoped-agents phase 1, testing to land (critical path); phase 2 designed, a clean cutover | reviews runner-lead's session-token work |
| plat-record | strict-ts-leftovers (activity rows' `project` landed 9208bc7b; assignees-active 2c45583b; clone memory 2daca0a7) | repo-rename after, aligned with scoped-agents phase 2 |
| plat-md | limits-references-capped, limits-fanout-recipients, limits-listings-cut-2 (API/MCP), limits-text-cut-unmarked (audit done: notebooks/limits-audit.md) | |
| plat-fetch | event-downstream-queues-single-ceiling: every queue past the router sharded (47651106), closing | |
| plat-pack | push-unpack-enoent: fix on proposal/plat-pack/3 (retired packs by epoch, markers remembered, dev alarms on the shifted clock), then the 300 s stall; partial cache's rerun after | |

On resuming plat-pack or plat-record: have them check `user.name` and `user.email` in every checkout they commit from (agent name, `<name>@agents.invalid`), since an unset one takes the machine account's.

Limits audit (notebooks/limits-audit.md): 11 issues. ui-first-page-only is with design-head's lists-paging; record-caps, search-unsaid and retention-unsaid's `pruned_before` part are unassigned, waiting.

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
