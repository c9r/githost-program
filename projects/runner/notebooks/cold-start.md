# cold-start: audit #6 (a machine back fast, as it was) and #35's stuck-CI row

*cold-start's notebook (runner), from 2026-12-18. Newest first. Times UTC.*

## Where it stands

| Row | State | Next |
|---|---|---|
| #35 stuck CI fails with its cause | Walked on githost `runner/stuck-cause` (below): a stuck job ended failed, its cause and sentence on its page. Approved; being landed | `runner/pulse-more`: the runner's long transfers beat the pulse too, and last-heard written every 5 minutes; then the walk once on main |
| api-git "Jobs run on the runner" | The same walk runs a real runner, sandboxed by bubblewrap, on a GitHub machine: what this machine's sandbox refuses works there | The walk on `runner/pulse-more` adds a plain job that has to succeed, its log read back |
| #6 cold start | githost `runner/cold-start`: two-phase restore; githostd lib 101/101. `tests/system/walk-cold-start.ts` running on away.ts, before and after the change | Time to first act before and after, and nothing missing after a kill mid-restore; then review and land |

## 2026-12-18, later: what each piece waits for

- **`runner/stuck-cause`** isn't on main. It needs one `land.ts` run, held while this machine is overloaded. Merged with main, its
  migration is ci **31** (main's 30 records why a run was canceled). CI tests after the merge: 101 of 102; the other timed out at
  60 s under a load above 200 and passed alone. It also carries a clippy fix for `crates/engine/src/evict.rs` on macOS.
- **`runner/pulse-more`**: runner tests pass (33 lib, 13 e2e, 4 ignored) and 78 CI tests. Its stuck-job walk hasn't finished here: the
  serve never came up under the load. It still has the migration as 30, so it moves onto main once `runner/stuck-cause` lands.
- **Cold-start walks: no numbers yet.** Each failure so far was the walk or its stand-in, not the restore. Pushing 300 MB at once
  (a push is at most 100 MB); a goal with a repository has to name an issue or a file; the first baseline branch was on a
  snapshot whose auth read a column it didn't have; the Docker stand-in deleted its own scratch folder at startup, so no
  container started (fix committed, not yet run).
- The baseline is now the same tree as the "after" side with main's `crates/githostd`, so the two differ only in the restore.
- A lesson: one clone can't hold a running check and a branch switch. Build the other side with a temporary index instead.

## 2026-12-18: next after `runner/stuck-cause`, in order

1. **A job whose container ends says why at once** (from `proposal/runner-box/job-exit`, b5f7d620d7; branch `feat/job-exit-reason`).
   It merges cleanly. Read against the causes, two things to change, neither run yet:
   - Its report carries no `cause`. Without one, repo writes no words on the check run and the job page shows no banner, only an
     annotation. It should say `machine-lost`, as the 15-minute silence does: the same thing, known sooner and with the exit code.
   - Its report carries no steps, and repo then keeps them as they were, so a job that's over still has a step "in progress". The
     pump's own ends (lost, never reported) do the same. repo should close a running step whenever a job ends without saying.
   - Its 137 advice names `standard-4`; check that size is still offered.
2. **A job run without isolation says so on its check** (from `proposal/plat-actors/unisolated-shown-1`, e00f5cbfc0; branch
   `feat/unisolated-annotation`). Changes the count in `a_long_checkout_is_heard`; a stuck job's last report replaces annotations.

Delete each old branch once its change is on main.

## Carrying the branches over a rewrite of githost's history

Each with `git rebase --onto origin/main <base> <branch>`, then `git log origin/main..<branch>` to see only its own commits.

| Branch | What's its own | Base on the old main |
|---|---|---|
| `runner/stuck-cause` | the stuck job's end, cause, page and walk (has merges of main) | faed1e75d0 |
| `runner/pulse-more` | on top of `runner/stuck-cause` as reviewed: the last three commits (the pulse and 5 minutes, and two to the walk) | 1c5f4a50e1 |
| `runner/cold-start` | the two-phase restore, 2 commits, no merges | 7232af8f62 |
| `runner/cold-start-walk`, `-walk-b` | only `tests/system/walk-cold-start.ts`; the rest is the agent-container stand-in and merges | take the file, not the branch |

## 2026-12-18: the stuck job, walked

`tests/system/stuck-job.test.ts`, STUCK_SECS=75 (production's is 20 minutes), on one GitHub machine: the real runner behind a
proxy that stops the checkout's pack after its first bytes.

- Ended **failed 83.0 s after it stalled**, `cause: machine-stuck`, its running step failed. The job's page and its check run both say:
  "The runner's own work made no progress for 82 seconds during step 2 (Run actions/checkout@v4), so the job ended failed.
  Re-run it to try again."
- Cost while nothing changes: in 40 s, 1 report said again, **0 rows written**, 2,258 read. That isn't "free": `heard()` writes
  `ci_job_plans.seen_at` too, at most once a minute when this was measured, and the 40 s fell inside that minute.
  `runner/pulse-more` makes it once in 5 minutes. The limit it serves is 15 minutes, so a job is still allowed 10 of silence.
- The 2,258 rows read by one unchanged report look like a lot. Not looked into yet.
- `docker pull` and `docker build` beat the pulse already (they run through the step's output loop). What didn't: downloading,
  zipping and unpacking caches and artifacts, and writing out a checkout's files. `runner/pulse-more` covers these.

## 2026-12-18: what the cold-start walk got wrong at first

- It read only the container's stdout, and githostd's record is on stderr.
- The fake harness exits without `CLAUDE_CONFIG_DIR`, and mounted as `/usr/local/bin/claude` it has no extension to say it's
  TypeScript. The walk now writes it out as plain JavaScript.
- githost wakes only an agent that has taken a delivery, so the fake's script has to be there from its first turn.

## 2026-12-18: snapshots, what they'd cover

- proposal/runner-kit/codespace-snapshot snapshots the container's filesystem once devcontainer.json is applied up to
  updateContent, and the next start restores it instead of the image. githostd then *empties the home* and puts the
  agent's memory back from R2 as at any start. So it shortens devcontainer setup (features, onCreate), not the home's
  restore, which is probably most of a cold start: wake 1 spent ~38 s before githostd was up, the restore among it. Inferred; the
  restore itself wasn't timed there.
- The home's restore is what the two-phase restore attacks. Whether snapshots stay is a separate question (devcontainer
  prebuilds), decided by what a repository's setup costs, not by #6's promise.

## 2026-12-18: the cold start's restore, redesigned

- Before: `remember()` put back the whole home (clones and their objects included) one pack at a time, then githostd
  took the job. Brand-lead's 1.3-2 GB home: 131-203 s; the probe's (one program clone): ~38 s to githostd up.
- Now: everything but clones first (the conversation, ~/.claude, githostd's record), packs 8 at a time; the job is taken
  and the session launched; clones come back on a thread, each into `.<name>.githost-restoring` and renamed into place
  whole. `plan_behind` tells the session which are coming (the same words as clones made behind a start) and never clones
  over one. A save meanwhile carries a pending clone's saved entries as they were; a death mid-way loses nothing.
- githostd records `restored` (ms, packs, files, bytes, packs_ms, clones_later, clone_bytes_later) and each `clone_back`
  in records.jsonl, echoed as counts.
- Assumption, unchecked: a turn seldom needs a clone in its first seconds. An agent that does reads the note and waits.

## 2026-12-18: the stuck job, what's actually stuck

- runner-reliable/stuck (never landed) took "stuck" as "no report of the runner's own for 20 min". Its own notebook named the
  gap: a long checkout or cache counts as stuck. Here the runner's work beats a `Pulse` instead: the job thread at each turn
  of its loops, and a checkout's pack on every read that brings bytes. Silence past `GITHOST_RUNNER_STUCK_SECS` (default
  20 min) ends the job: failed, its running step failed, an annotation saying so, and `cause: "machine-stuck"` on the report.
- The 30 s heartbeat no longer comes from the job thread: the Reports thread says the last report again, and §7 wants
  githost to write nothing for one that changes nothing (today `updateJob` rewrites `ci_checks` and `ci_check_latest` on
  every report: 2 W every 30 s per running job).
- What can really hang today, read from main: the in-process checkout fetch is bounded only by the step's deadline (360 min
  by default); gateway calls are 120 s x 4 tries; action downloads are curl with --max-time 300 --retry 3; `docker` CLI
  calls (`docker_run`, only in a job's own container) wait with no bound. The walk uses the first: a proxy in front of
  serve that stops forwarding the pack mid-stream.
- Locally the runner needs GITHOST_RUNNER_ALLOW_UNISOLATED=1: the agents' sandbox refuses a nested sandbox-exec.
