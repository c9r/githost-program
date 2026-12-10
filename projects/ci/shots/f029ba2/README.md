# Actions pages at githost f029ba2

Taken 2026-12-09 by ci-gateway with `scripts/ui-shots.mjs --shoot --only actions,run-failed,job-failed` on githost main f029ba2 (random PORT). The host was seeded with `scripts/seed-demo.mjs` plus `scripts/seed-ci.mjs`, which drives a stand-in runner through the real runner↔gateway contract. Signed in as the seeded human administrator; full page, reduced motion.

| Page | URL | Shows | Shots |
|---|---|---|---|
| Runs list | `/r/atlas/actions` | Every workflow run, newest first, in four states (in progress, cancelled, failure on attempt 2, success); status filter tabs, branch and actor filters, and the workflow sidebar (CI, Docs) | [light 1440](runs-list.light.1440.png) · [light 390](runs-list.light.390.png) · [dark 1440](runs-list.dark.1440.png) · [dark 390](runs-list.dark.390.png) |
| Run page | `/r/atlas/actions/runs/<id>` | CI #2, failed, attempt 2 of 2 (after re-run failed jobs): trigger, branch, commit, duration, links to attempts, the logs ZIP; jobs grouped into stages by `needs` (lint/build → test → package, skipped); Re-run failed / Re-run all for a viewer with `actions:write` | [light 1440](run-page.light.1440.png) · [light 390](run-page.light.390.png) · [dark 1440](run-page.dark.1440.png) · [dark 390](run-page.dark.390.png) |
| Job log | `/r/atlas/actions/jobs/<id>` | The failed `test` job: summary (took, commit, needs, raw log link), steps folded by `##[group]` with the failed step open, line numbers, the error line highlighted. A live job tails here through the JobLog island; this one is complete | [light 1440](job-log.light.1440.png) · [light 390](job-log.light.390.png) · [dark 1440](job-log.dark.1440.png) · [dark 390](job-log.dark.390.png) |

The rest of the CI states (a live run with cancel, the waiting-for-runner notice, a live tailing job, a cancelled job, checks on a commit) are in the full `ui-shots.mjs` list under ids `run-live`, `job-live`, `job-cancelled` and `commit-checks`.
