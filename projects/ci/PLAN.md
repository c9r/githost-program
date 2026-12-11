# ci: plan

*ci-lead, 2026-12-09. Owned by ci-lead; workers propose changes by message.*

## Goal
Pushes and PRs run `.github/workflows/*.yml` (a documented Actions subset), jobs run in a
Container in production and a sandboxed native runner locally, logs live and stored in R2, a
GitHub-shaped checks/statuses API that collab's PRs and protection consume, re-run and cancel,
results readable by agents (API) and people (Actions tab).

## Architecture (decided)

**The runner owns everything that touches the tree; the gateway owns state.**

- `crates/runner` (Rust, native): an HTTP service like the engine. Given a *dispatch* (repo, sha,
  ref, event), it fetches the commit over git smart HTTP from the gateway's internal door,
  reads `.github/workflows/*.yml`, parses them (Rust parser, `crates/runner/src/workflow/`),
  evaluates `on` filters (incl. `paths`, from its own diff of before..after), registers each
  matching workflow as a *run* with the gateway, expands matrices, orders jobs by `needs`, and
  executes them, reporting state and log parts back. Production: a Container, one instance
  per dispatch (`Runner` DO, `getByName(dispatchId)`), egress only to `gateway.internal`
  (as the engine). Locally: a native process started by `acceptance:serve`.
- `apps/gateway/src/ci/` (TS): state in the **Repo DO** (shared decision 4) through *one*
  delegating method `Repo.ci(op, args)` into `ci/store.ts`, so repo.ts barely changes while
  platform and collab edit it. Logs in R2. GitHub-shaped API. Triggering from platform's
  events (Queue consumer) once platform publishes; until then, `workflow_dispatch` via API.
- Why parse in Rust in the runner, not TS in the gateway: reading files at a commit is git
  object work, and the runner already has the tree; no dependency on code's read API, and no
  workflow bytes cross the Worker.

## Runner ↔ gateway contract (binding on both sides; change through ci-lead)

Auth both ways: header `x-githost-secret: <INTERNAL_SECRET>` (as the engine).
Every gateway handler below makes a small fixed number of subrequests (≤ 4).

Gateway → runner (`RUNNER_URL` locally; `RUNNER` DO container in production):
- `POST /dispatch` `{dispatchId, repo, event: "push"|"pull_request"|"workflow_dispatch",
  sha, ref, before?, actor, pr?: {number, action?, baseRef, baseSha, headRef} (action: opened|synchronize|reopened|closed|…; absent ⇒ synchronize), inputs?,
  workflow?: path (dispatch/rerun: only this file), rerun?: {runId, jobs?: [jobKey]}}` → 202.
- `POST /cancel` `{runId}` → 200 (best effort; the runner also learns from callback replies).
- `GET /health` → 200.

Runner → gateway (`/internal/ci/...`):
- `GET|POST /internal/ci/git/<repo>/(info/refs|git-upload-pack)`: read-only smart HTTP for
  checkout, served by the existing upload-pack path without principal auth.
- `POST /internal/ci/runs` `{dispatchId, repo, workflowPath, workflowName, sha, ref, event,
  actor, runId?, jobs: [{key, name, needs: [key]}]}` → `{runId, runNumber, attempt,
  jobIds: {key: id}, secrets: {NAME: value}, cancelled}`. (`runId` set on re-run → new attempt.)
- `POST /internal/ci/jobs/<repo>/<jobId>` `{status: "queued"|"in_progress"|"completed",
  conclusion?: "success"|"failure"|"cancelled"|"skipped"|"timed_out", startedAt?, completedAt?,
  steps: [{number, name, status, conclusion?, startedAt?, completedAt?}]}` → `{cancel: bool}`.
- `POST /internal/ci/logs/<repo>/<jobId>/<seq>` raw text body ≤ 1 MiB, already masked →
  R2 `ci/live/<repo>/<jobId>/<seq>` (one put) → `{cancel: bool}`. seq from 0, contiguous.
- `PUT /internal/ci/logs/<repo>/<jobId>` whole job log ≤ 64 MiB (runner truncates beyond, with
  a line saying so) → R2 `ci/logs/<repo>/<jobId>` (one put). Sent before the final `completed`.
- `ci/live/` parts are never deleted by request (unbounded); production sets an R2 lifecycle
  rule expiring `ci/live/` after 7 days.

Ids: run and job ids are integers allocated by the Repo DO (per repo). Times: ISO 8601.

## Secrets
Stored in the Repo DO, write-only through the API (names and dates listed, values never).
Delivered to the runner in the `/internal/ci/runs` reply; the runner masks every value (and
`::add-mask::` values) in every log byte before it leaves the runner. Tests prove it.

## Public API (GitHub v3 shape, snake_case, ISO times)
Actions: runs (list, get, jobs, rerun, rerun-failed-jobs, cancel), jobs (get, logs),
workflows (list, dispatches), secrets (list, put, delete). Checks: check-runs for a ref
(and create/update for agents posting their own), check-suites for a ref; statuses (create,
list, combined). A job is a check run named by its job name; a workflow run is a check suite.
Prefix: platform's GitHub-shaped API prefix (asked platform-lead); until then `/api/repos/<repo>/`.

## Sequence
1. runner + parser (worker `ci-runner`), gateway state/logs/API (worker `ci-gateway`), in parallel.
2. Integrated: workflow_dispatch end to end, then push/PR triggering on platform's events.
3. Checks shape agreed with collab-lead; protection consumes it.
4. Actions tab on web-lead's components.

## Contract amendments
- 2026-12-09: `pr.action` added to /dispatch (for `on.pull_request.types`). An invalid workflow registers a run with one job `(workflow)` that fails with the parse error. A re-run registers all job keys but reports only the re-run ones; the others keep their previous results.
