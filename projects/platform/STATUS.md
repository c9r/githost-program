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
- **Open on main:** the platform acceptance battery failed two push checks under load on 15361d5. They
  were errors, not lost pushes; plat-git is on it. A serve connection leak exhausted the machine's
  loopback ports; plat-pack is on it.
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
| plat-git | push failures under load: clean rejection for a race loser, idempotent push after a dropped DO call, a test under load | org fed views; event delivery step 2 on plat-actors' 1a |
| plat-d1 | explicit construction now (lead): a guessed repo, login, token or OAuth name writes no DO storage, in Repo, Account, Tenant and RunnerQueue; INTERNAL_SECRET rotation and ci-secrets-at-rest gates | proves status and type cross a real stub; reads token verification in architect's authority sweep; reads each phase 2 piece |
| plat-retire | scoped agents phase 2 piece 1 in its gate (re-planned in issues/scoped-agents.md) | pieces 2 (URL names), 4 (Inbox by id), 5 (flip and cutover, after plat-fetch's piece 3) |
| plat-record | SYSTEM defaults removed; the claims credential and verifier on the minting, exporting and destroying methods (plat-d1 reviews) | page reads as typed HTTP reads |
| plat-md | event sharding out (N = 1, shard code, bindings and templates deleted; self-host drains in one deploy). Wake fixes landed 61cae181 | binding-name pass on what remains |
| plat-fetch | pruned_before, then registry-singleton landing 1 (facts) | landing 2 (D1-direct creates, schema guard, bookmark); phase 2 piece 3 (owned agents leave D1), before plat-retire's flip. Later split designed: id range table granted ahead, hash-partitioned claims |
| plat-pack | the serve's connection leak (collab audit), at its cause, with a check that fails when connections grow with requests; the release gate's two ui 500s | split-line test; partial cache's suites |
| plat-actors | fixes3 (7 DO bugs, wake send, concurrency rule) gating to land; then do-start-session-recheck (security), do-uncount-storage-hold | actor queue and aspect factoring per do-convention.md, plan and cost to platform-lead |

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
