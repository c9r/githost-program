# ci: status

CI is on githost main as of 127ce622 (2026-12-11, ci-lead, no workers). It brings run titles that follow GitHub, the watchdog closing a silent job's open step (5bd33956, migration ci/2), and `on: merge_group` for collab's merge queue in GitHub's shapes, with destroyed cancelling the group's runs and merge_group routed to the ci queue. The gate passed every suite but ui on 40c62b96. Left: an e2e of the queue with collab-queue once collab/queue lands (it runs it). managed/harden-2 rebases over this (light conflicts in internal.ts and runner gateway.rs). Earlier: #107 (d712e88); the runner e2e flake is code's.

## What's on main

- **Triggers:** pushes and pull requests run `.github/workflows/*.yml` in the documented subset (docs/CI.md), from platform's events through the `ci` queue (apps/gateway/src/ci/trigger.ts consumer). Invalid workflows show as a failing "(workflow)" job.
- **Runner:** crates/runner, native Rust; a Container per dispatch in production, a sandboxed local process started by `acceptance:serve` after `ready`. What local sandboxing does and doesn't do: notebooks/runner.md.
- **State and logs:** CI state in the Repo DO through one `Repo.ci` method (ci/store.ts); live log parts (≤1 MiB) and whole logs (≤64 MiB) in R2 under `ci/r<id>/` and `ci/live/r<id>/`; a deleted repository's CI objects are swept.
- **API:** GitHub-shaped actions runs/jobs/logs/artifacts/rerun/cancel/dispatch/secrets/variables, check runs and suites, statuses and combined status, annotations (docs/API.md). Conditional requests (ETag/304 inside the one DO call) on the polled lists (26154754).
- **Consumers:** collab's PRs show checks, branch protection requires them (e2e, a805a25), the review index carries head check state (#9c).
- **Actions tab:** runs, run, job log (ANSI colour, live tail, no-JS state), artifacts, summaries, approve; annotations at their line on the PR Files tab (a247501).
- **Security:** secrets masked in every log byte and never returned; per-job `GITHUB_TOKEN` (HMAC, `permissions:`-capped, dies with the job; 0e32a6c3); fork PRs get no secrets and a read-only token; fork runs by non-writers wait for a writer's approval, decided by a live permission check (d63fa154); a deleted fork (head.repo null) counts as a fork; cache writes scoped to the run's own ref, so no cache poisoning (df90b4eb).
- **Also:** artifacts, step summaries, concurrency groups, queued dispatch, failure notifications, `vars` and `hashFiles()` (74fd2428), actions/cache (df90b4eb).
- **Subrequests:** every CI route held to a fixed ceiling at its worst case in tests/api/ci.mjs `CEILINGS` (73a1f23); the queue consumer measured (≤8 DO calls per invocation); table in notebooks/gateway.md.

## For the owner (deploy is the owner's call)

docs/DEPLOY.md lists what CI needs in production: the Runner Container, `JOB_TOKEN_KEYS`, never `DEV_CLOCK`, and R2's default abort-incomplete-multipart lifecycle rule kept on the bucket.

## Open, not started

`on: workflow_run`; a caches page in the UI; cache webhook events; `Last-Modified` on CI's lists (ETags already work).

## Records

- Plan and contract: PLAN.md. Landing record: notebooks/landing.md. Workers' notebooks: notebooks/runner.md (ci-runner), notebooks/gateway.md (ci-gateway).
- Screenshots: shots/bac9b79, shots/11b416c (Actions), ui-review/annotations-572ca95e (PR Files tab with an annotation).
- Agreed with platform: routes at /api/v3, the `ci` downstream queue. Agreed with collab: `requiredChecksState(sql, headSha, contexts)` in the Repo DO; `headChecksChanged` never throws into CI's writes; fork PR events carry `head.repo`.
