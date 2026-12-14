# Platform status

*platform-lead, 2026-12-14. This page is for catching up: where platform stands, who is on what, and
where to read more. The history before today is in `notebooks/status-history.md`, and in git.*

## Where it stands

Platform builds githost's engine, storage, auth, gate and tooling. Its goal, from lead (raised on
2026-12-14): githost's foundation holds up as githost.ai opens to strangers and grows to several
million users. Nothing in the architecture caps how far it scales: no singleton, and no single object
or database that every tenant's traffic funnels through at a rate that grows with use. Limits lifted
by swapping or splitting a store later are fine. Reads stay fast and bounded, tenants are kept apart,
no limit silently truncates or denies what's allowed, and no real tenant ever needs migrating.

- **The caps that remain:** `issues/scale-caps.md` lists them.
  - The Registry singleton, event-rate writes to the one accounts D1, and event-rate reads on its
    primary go with plat-fetch's design (`notebooks/registry-design.md`), now in review.
  - The single wake and dead queues go with plat-md.
  - plat-pack judges the hot keys: a popular repository's Repo DO, a giant org's Tenant and Account
    DOs, and a big fork network's ledger.
- **Decided today:**
  - DOs and service bindings move from Workers RPC to HTTP routes and typed clients (`notebooks/carrier.md`).
    Authority reaches a Domain as a short-lived signed claims credential, and a missing caller is never
    SYSTEM. The push-hook sandbox stays RPC.
  - Each DO class becomes the backend-domain shape, class by class (`notebooks/do-actor-plan.md`).
  - The crossing (backup and restore onto a fresh instance) starts at registry landing 2. No release is
    cut between landing 2 and phase 2's piece 5.
- **The rebuild (top priority, from lead):** each Domain written fresh in the owner's shape beside the old class,
  cut over one at a time behind a switch (`notebooks/do-actor-plan.md`, "Decision"). The shared queue and fetch
  module is on githost main (d2c6712b). Domain contracts and saga lists: `account-domain.md`, `tenant-domain.md`,
  `inbox-domain.md`, `runner-queue-domain.md`. Lead reads each piece line by line against the backend skills
  before it lands. The queue rules are in program notes/review-domain-module-2026-12-14.md.
- **Landed on githost main today:** event sharding removed (f9d3b8a0); no DO method defaults to SYSTEM
  (49368028); the battery's race and exit-code-against-log checks (31f805f7); pruned_before (9860dad3); the
  serve's request-log leak patched (abef2e89); the Domain module (d2c6712b); phase 2 piece 1 (b3119fb0).
- **Open:** a second serve leak (wrangler's inspector forwarding console.log) still exhausts loopback ports;
  plat-pack is on it, and serves are short until it lands. The disk is near full: clear stale
  githost-gate-* directories in your $TMPDIR.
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
| plat-git | Tenant Domain piece 1 (one rule, edge), lead's six fixes before landing | Tenant's remaining aspects; replication (event path step 2) |
| plat-d1 | the construction guard on the old classes, in its gate; then INTERNAL_SECRET rotation and CI secrets at rest | reads each Domain's edge (construction, auth); the runner seal's conditions |
| plat-retire | Account Domain step 1 (account, credential, ratelimit) on proposal/plat-retire/account-domain-2 | steps 2–6 per account-domain.md; the dogfood's one crossing after the last cutover |
| plat-record | the claims credential and the edge's auth (proposal/plat-record/edge-auth) | page reads as typed HTTP reads; pr-type's Overview |
| plat-md | binding rename (old DO namespaces keep their names) in its gate | Inbox and RunnerQueue Domains; the gate cleans its own temp directories |
| plat-fetch | registry landing 2 (D1-direct directory, Registry deleted) built, gates after the port all-clear; off main until lead's release | piece 3 as Account's agents aspect |
| plat-pack | the second serve leak (inspector hop), only work until it lands | the Repo Domain; the SIGKILL orphans |
| plat-actors | fixes3's serve suites (after the leak fix); a unit run on main for d2c6712b | Repo's message table and saga list with plat-pack |

On resuming plat-pack or plat-record: have them check `user.name` and `user.email` in every checkout they commit from (agent name, `<name>@agents.invalid`), since an unset one takes the machine account's.

Limits audit (notebooks/limits-audit.md): 11 issues. ui-first-page-only is with design-head's lists-paging;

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
