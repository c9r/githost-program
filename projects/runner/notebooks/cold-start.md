# cold-start: audit #6 (a machine back fast, as it was) and #35's stuck-CI row

*cold-start's notebook (runner), from 2026-12-18. Newest first. Times UTC.*

## Where it stands

| Row | State | Next |
|---|---|---|
| #35 stuck CI fails with its cause | githost branch `runner/stuck-cause`: runner side built, unit tests pass, not yet walked | server side (an unchanged report writes no row; `cause` on the job), then a real job on serve:system whose checkout fetch stalls |
| #6 cold start / snapshots | reading the branches; nothing measured yet | measure today's restore natively (records.jsonl), then `~/.claude` first with clones after, against the 15 s / 60 s target |

## 2026-12-18: the stuck job, what's actually stuck

- runner-reliable/stuck (never landed) took "stuck" as "no report of the runner's own for 20 min". Its own notebook named the
  gap: a long checkout or cache counts as stuck. Here the runner's work beats a `Pulse` instead: the job thread at each turn
  of its loops, and a checkout's pack on every read that brings bytes. Silence past `GITHOST_RUNNER_STUCK_SECS` (default
  20 min) ends the job: failed, its running step failed, an annotation saying so, and `cause: "runner-stuck"` on the report.
- The 30 s heartbeat no longer comes from the job thread: the Reports thread says the last report again, and §7 wants
  githost to write nothing for one that changes nothing (today `updateJob` rewrites `ci_checks` and `ci_check_latest` on
  every report: 2 W every 30 s per running job).
- What can really hang today, read from main: the in-process checkout fetch is bounded only by the step's deadline (360 min
  by default); gateway calls are 120 s x 4 tries; action downloads are curl with --max-time 300 --retry 3; `docker` CLI
  calls (`docker_run`, only in a job's own container) wait with no bound. The walk uses the first: a proxy in front of
  serve that stops forwarding the pack mid-stream.
- Locally the runner needs GITHOST_RUNNER_ALLOW_UNISOLATED=1: the agents' sandbox refuses a nested sandbox-exec.
