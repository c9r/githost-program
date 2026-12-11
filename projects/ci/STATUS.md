# ci: status

CI is complete on githost main as of fdcde16 (2026-12-11, ci-lead); no CI workers are running. Since 5c4c13b: #107, the runner reads `.github/workflows` through the engine before fetching (a push with no workflows fetches nothing; 300 MiB → 0, 235 B, ~8 KB; measurements in notebooks/runner.md). Rate limits (e17666b5) needed no CI change: the runner uses unmetered /internal/ci; GITHUB_TOKEN is metered per job at 1000/h. The runner e2e gate flake is code's (gate.mjs), with ci-lead reviewing any e2e.rs change.

## What's on main

- **Triggers:** pushes and pull requests run `.github/workflows/*.yml` in the documented subset (docs/CI.md), from platform's events through the `ci` queue (apps/gateway/src/ci/trigger.ts consumer). Invalid workflows show as a failing "(workflow)" job.
- **Runner:** crates/runner, native Rust; a Container per dispatch in production, a sandboxed local process started by `acceptance:serve` after `ready`. What local sandboxing does and doesn't do: notebooks/runner.md.
- **State and logs:** CI state in the Repo DO through one `Repo.ci` method (ci/store.ts); live log parts (≤1 MiB) and whole logs (≤64 MiB) in R2 under `ci/r<id>/` and `ci/live/r<id>/`; a deleted repository's CI objects are swept.
- **API:** GitHub-shaped actions runs/jobs/logs/artifacts/rerun/cancel/dispatch/secrets/variables, check runs and suites, statuses and combined status, annotations (docs/API.md). Conditional requests (ETag/304 inside the one DO call) on the polled lists (8b1a2127).
- **Consumers:** collab's PRs show checks, branch protection requires them (e2e, 8c2c22f), the review index carries head check state (#9c).
- **Actions tab:** runs, run, job log (ANSI colour, live tail, no-JS state), artifacts, summaries, approve; annotations at their line on the PR Files tab (5c4c13b).
- **Security:** secrets masked in every log byte and never returned; per-job `GITHUB_TOKEN` (HMAC, `permissions:`-capped, dies with the job; 4ad7feb9); fork PRs get no secrets and a read-only token; fork runs by non-writers wait for a writer's approval, decided by a live permission check (c46f1075); a deleted fork (head.repo null) counts as a fork; cache writes scoped to the run's own ref, so no cache poisoning (05fef510).
- **Also:** artifacts, step summaries, concurrency groups, queued dispatch, failure notifications, `vars` and `hashFiles()` (5c2088ad), actions/cache (05fef510).
- **Subrequests:** every CI route held to a fixed ceiling at its worst case in tests/api/ci.mjs `CEILINGS` (8a736c3); the queue consumer measured (≤8 DO calls per invocation); table in notebooks/gateway.md.

## For the owner (deploy is the owner's call)

docs/DEPLOY.md lists what CI needs in production: the Runner Container, `JOB_TOKEN_KEYS`, never `DEV_CLOCK`, and R2's default abort-incomplete-multipart lifecycle rule kept on the bucket.

## Open, not started

`on: workflow_run`; a caches page in the UI; cache webhook events; `Last-Modified` on CI's lists (ETags already work).

## Records

- Plan and contract: PLAN.md. Landing record: notebooks/landing.md. Workers' notebooks: notebooks/runner.md (ci-runner), notebooks/gateway.md (ci-gateway).
- Screenshots: shots/f029ba2, shots/d8bcaab (Actions), ui-review/annotations-0c13db8e (PR Files tab with an annotation).
- Agreed with platform: routes at /api/v3, the `ci` downstream queue. Agreed with collab: `requiredChecksState(sql, headSha, contexts)` in the Repo DO; `headChecksChanged` never throws into CI's writes; fork PR events carry `head.repo`.
