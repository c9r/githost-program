# The ci aspect in Repo (plat-actors)

## Checks and statuses (2026-12-14, plat-actors/ci-checks-1)

**What's built:**
- Check runs: `POST/GET/PATCH /ci/checks`.
- Commit statuses: `POST /ci/statuses/:oid`.
- Reads at a commit: its checks, its statuses, and the combined status.
- CiClient, with 6 contract fixtures replayed against both the Domain and the client.

**How it decides:**
- **The newest per name or context counts.** `ci_check_latest` and `ci_status_latest` keep that
  row with a rank: 0 failing, 1 pending, 2 passing.
- **The merge gate's read, `CiSql.checkStates(sql, head, required)`,** goes by key:
  - each required context is read directly, taking the worse of its check and its status;
  - a context nothing reported is pending;
  - then up to 50 other failing contexts.
  - So the gate's read is bounded however many checks a commit has.
- **Rights:**
  - Statuses use `checks:read` and `checks:write`, since tokens have no statuses permission yet.
  - Only a check run's creator updates it, and its name and head never change.
  - A commit takes at most 1000 statuses per context.
  - A public repository's reader who isn't a writer gets 403 with a hint.

**Wiring:** each write calls MergeQueueOps.checksChanged in its transaction (collab-port's /6),
which calls MergeOps.checksChanged.

**Next, after the merge path:**
- runs, workflows, dispatch and the runner side;
- web's CI reads (platform-lead's order).

## Commit states, check order and runs reads (2026-12-15, plat-actors)

**ci-states-1:**
- `GET /ci/states?oids=` (1 to 100) gives each commit's rolled-up state: the lowest rank over its newest checks and statuses, two index seeks per commit.
- `order=state` on the checks list puts failing first. It's one range of `ci_check_latest_rank`, with a cursor of the form `rank:name`.
- The list routes read `cursor`. They read `after` before, so the client's page 2 repeated page 1.

**ci-runs-1, stacked on ci-states-1:**
- Migration ci 2 adds `ci_workflows` and `ci_runs`.
- A job is a `ci_checks` row of kind `job`, placed by `insertCheck`'s `job` (run, suite, attempt, key, needs).
- Check reads join the run and the workflow to fill `workflowName` and `runEvent`.
- Reads (`actions:read`): workflows, runs (filtered), one run, a run's jobs by attempt, and one job at `/ci/jobs/:id`. An app's check run is 404 there.
- **Why the runs list pages by a window:**
  - GitHub's filters combine freely (workflow, branch, event, status, head).
  - An index per combination is too many, and filtering one index's walk is unbounded when few rows match.
  - So the first filter walks its index (forced with INDEXED BY), and the others filter at most `RUN_WINDOW` (1000) entries of it.
  - A page can come back short with `next` set to the last run walked.
  - Callers (web's actions page) must follow `next` rather than treat a short page as the end.
- No route makes a run yet. The fixtures seed through `CiRunsSql` the way the trigger will.

**Next, in order:**
1. The trigger: a push or pull event reads the workflows at the head (engine), then registers them and makes the runs and jobs.
2. `ci_dispatches` and `ci/dispatch` to the engine's Runner, with Tenant admission.
3. Run control: approve, cancel, rerun, rerun-failed.
4. The runner's side (`/ci/jobs/:id/report`, logs), then logs in R2 with the stored-log read.
5. Artifacts and caches, then variables and secrets.

The live tail is the runner's, so its shape waits on plat-pack's Runner.
