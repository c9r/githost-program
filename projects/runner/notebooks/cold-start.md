# cold-start: audit #6 (a machine back fast, as it was) and #35's stuck-CI row

*cold-start's notebook (runner), from 2026-12-18. Newest first. Times UTC.*

## Where it stands

| Row | State | Next |
|---|---|---|
| #35 stuck CI fails with its cause | On githost main: the limit (514b634e18, live), the lost machine (088752b6fe, live), and long transfers counted as progress with the unisolated note (d268327691, needs a runner image). Walked on that code: ended failed 82.6 s after it stalled, with a limit of 75 s | On githost.ai, by a branch of its own in githost/githost: a healthy job quiet for 25 minutes has to pass, and a job that loses its container has to say so. The row closes on the first |
| api-git "Jobs run on the runner" | Works: a plain job ran to success on the real runner beside the stuck one, its log read back, on a GitHub machine | Nothing here; it was this machine's sandbox that refused it |
| #6 cold start | On githost main at b9c692c7e5, live on githost.ai since 85d5f77732: the first act no longer waits for the clones, and a restore killed partway loses nothing. Walked on GitHub against a test githost: 4.1, 3.7, 3.8 s from message to first act (7.2 s before). **Not yet timed on githost.ai** | Waits like #228, for the owner: a probe's turns are real Claude turns in githost's containers, on the owner's own Claude secret (lead, tonight). If the owner agrees, with the grant (agents: write, about $3), a probe woken three times on standard-1. Without one, nothing can be read there: the org's agent list answers 403 to githost/cold-start, and I don't borrow anyone's agent. Then the snapshot row |


## 2026-12-19: "deploys kill CI" was a false line of mine

live-ops saw "The job's machine stopped before the job ended: its runner exited without report", then "its end went
unsaid (403)", for jobs running at each deploy that uploaded gh-engine.

- **Deploys don't stop job containers.** Every githost Container class uses the durable_object scheduling policy
  (config/worker-config.ts), and Cloudflare's rollouts replace instances only under the default policy. A deploy restarts
  JobDomain, whose constructor sets the inactivity timeout again and watches the container again.
- **What happened:** a job's own runner exits 0 right after its last report. If that beats repo's /stop to JobDomain,
  lost() fired, logged the loss first, and sent a machine-lost report. repo refused it with 403 "job N isn't running",
  because the job was over with its own conclusion. Deploys slow /stop, so the lines bunched up around them. And the
  images workflow is what runs at a deploy, so the correlation ran backwards.
- **Checked on githost.ai:** every job named (3004, 3006, 3008, 2986, 2980) ended with its own conclusion; none machine-lost.
  The refusal writes nothing, so the words were the only harm, plus one wasted subrequest.
- **Fixed on main at 16d7d85bd0:** lost() logs only once githost has taken the report, stays quiet on "isn't running",
  and says why otherwise. Landed with land.ts --away, its first real landing. runner-lead's remark for later: a 409 from
  runningJob for "already ended" would say it without matching words.

## 2026-12-18, night: the reworked restore, walked and landed

The final `runner/cold-start` (the review's fixes plus main) on GitHub, run 50447873515, WAKES=3, the same 629 MB clone.

| wake | message to first act |
|---|---|
| 1 | 4.1 s |
| 2 | 3.7 s |
| 3 | 3.8 s |

- The clone was back 4.4 to 4.8 s after the message, and its restore took about 2.2 s.
- Killed mid-restore: 90 files held before, 67 in the clone; 0 missing, 0 changed; one conversation, whole.
- Slightly slower than the first walk's 3.4 and 3.6 s. These are single runs on shared machines, so I read it as the same.
- Landed at b9c692c7e5. Between the walk and the landing, main's only githostd change was a test comment, so the walk counts.
  The branches are deleted.

## 2026-12-18: the cold start, before and after

`tests/system/walk-cold-start.ts` on GitHub Linux machines, WAKES=2, a 629 MB clone in the home (300 MB pushed, plus the agent's own
work). The two sides differ only in githostd (`runner/cold-start`).

| | Message to first act | githostd's restore |
|---|---|---|
| before | 7.2 s, 7.3 s | all of it first: 4.4 s |
| after | 3.4 s, 3.6 s | the rest in 12 to 140 ms, then the clone in 1.8 s, back 4.1 to 4.3 s after the message |

- Killed mid-restore once: 88 files held before, 0 missing, 0 changed in the clone, the conversation whole.
- What it leaves out: storage is on the same machine, the harness is the fake (no model's turn), and the image is already there.
  githost.ai's last was 35.9 s and 46.7 s. The gain there should grow with the home, since clones no longer come before the first act.
  That's inferred; it needs a deploy to measure, and so does the target.
- Snapshots: not decided here. They'd shorten a devcontainer's setup, which this walk doesn't have.

## 2026-12-18: migrations, and numbers the live site already has

A number free on main may still be recorded on githost.ai, and a repository that has it skips the new migration and then fails where the
column is read. So ci/0031 became `job-cause/1`, an aspect of its own that changes only ci's table, as `cancel-why` does.

## 2026-12-18, later: what each piece waits for

- **`runner/stuck-cause`** landed on the evening of the 18th (514b634e18). What held it up is under "landing on a main that moves".
- **`runner/pulse-more`**: runner tests pass (33 lib, 13 e2e, 4 ignored) and 78 CI tests. Its stuck-job walk hasn't finished here: the
  serve never came up under the load. It still has the migration as 30, so it moves onto main once `runner/stuck-cause` lands.
- **Cold-start walks** have their numbers (above). Each failure on the way was the walk or its stand-in, not the restore. Pushing 300 MB at once
  (a push is at most 100 MB); a goal with a repository has to name an issue or a file; the first baseline branch was on a
  snapshot whose auth read a column it didn't have; the Docker stand-in deleted its own scratch folder at startup, so no
  container started; and the fake harness never ran, because in the agent's image `claude` is a link to `claude.exe`, and Node
  refuses to load that extension. It's now a shell script that writes the fake out under another name, checked in the Node image.
- **githostd kept the fake's error to `} / / Node.js v24.24.0`**, the last lines of Node's output. A real harness that dies at start
  would say as little. Keeping the first line that names the error would have saved two walks; not changed yet.
- The walk's agent had a grant and no role. A grant only bounds an agent, so it also needs to be a collaborator to clone
  (codespaces found this). Fixed in the walk; not yet reached by a run.
- The baseline is now the same tree as the "after" side with main's `crates/githostd`, so the two differ only in the restore.
- A lesson: one clone can't hold a running check and a branch switch. Build the other side with a temporary index instead.

## 2026-12-18: next after `runner/stuck-cause`, in order

1. **A job whose container ends says why at once** (from `proposal/runner-box/job-exit`, b5f7d620d7; branch `feat/job-exit-reason`).
   It merges cleanly. Read against the causes, three things to change:
   - Its report carries no `cause`. Without one, repo writes no words on the check run and the job page shows no banner, only an
     annotation. It should say `machine-lost`, as the 15-minute silence does: the same thing, known sooner and with the exit code.
   - Its report carries no steps, and repo then keeps them as they were, so a job that's over still has a step "in progress". The
     pump's own ends (lost, never reported) do the same. repo should close a running step whenever a job ends without saying.
   - Its 137 advice names `standard-4`; check that size is still offered.
   Built on `feat/job-exit-reason`: the cause, the steps closed, and the 137 advice (standard-4 is the largest). Tests also show that
   a finished job keeps its own end, a job told to stop ends cancelled when its machine goes first, and a lost job's end is written
   once whichever of exit and silence comes first. Not yet seen on a real container: the local runner isn't one.
2. **A job run without isolation says so on its check** (from `proposal/plat-actors/unisolated-shown-1`, e00f5cbfc0; branch
   `feat/unisolated-annotation`). Changes the count in `a_long_checkout_is_heard`; a stuck job's last report replaces annotations.

Delete each old branch once its change is on main.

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

Walked again that night on GitHub (fa90a32ad1: main at that point with `runner/pulse-more` and `feat/unisolated-annotation`),
same limit of 75 s:

- Failed **82.6 s after it stalled**; a plain job beside it ran to success and its log was read back.
- 40 s of quiet: 1 report said again, **0 rows written, 51 read**. The 2,258 of the first walk didn't come back. Which change took
  them away wasn't looked into: main had moved a lot in between, and the walk differs too.
- The 0 is for those 40 s. Last-heard is still written once in 5 minutes.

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

## 2026-12-18, evening: what "the clones come back later" had broken, and the review that found it

The first version (cd7c650b62) was walked and quick, and still wrong wherever something looked at a clone not back yet:

- **A stop or a retire skipped those clones**, so unpushed work wasn't pushed to `ended/<agent>/` and the answer didn't say
  so. Now an end waits for them, 15 minutes at most. One that isn't back by then, or can't come back, is in `kept` as
  `failed` with its reason, and a retired agent's folder stays.
- **An agent whose own folder is a repository** lost everything in it to "later". Only clones strictly inside an agent's
  folder wait now; with no saved record to say which folders are agents', nothing waits.
- **Removing a clone not back yet** had it come back afterward. It's let go now, and the next save leaves it out.
- **Finishing a clone that began before the sleep**, and worktrees of a clone not back yet, go by the same wait; the note to
  the agent says a worktree works once its clone is back.
- **Retrying is pointless for a full disk or a missing pack**, so those fail at once (`Behind::for_good`).
- Why 15 minutes: a job's lease is 120 s, and githost offers it again after that, but the first answer stands and the session
  shows "stopping" for up to an hour. So a wait may outlast the lease, and must end well inside the hour.
- That wait uncovered something older: **a job offered again while it's at work was run twice**, and the second run answered
  "not running on this runner". `runner/owed-answers` is the one fix (a job is taken once, and an unheard answer is given
  again unchanged); mine came out in its favor.

**Not tested:** a disk that really fills during the restore. The code reads os error 28 and the free space; the
missing-pack test takes the same path from there on. The times in the table above are from before this rework; it hasn't
been walked since.

## 2026-12-18, night: tests that only passed where I wrote them

- cold-start's container tests passed on GitHub and all six failed here: the agents' sandbox refuses to make a Unix socket, which is
  where a container's githostd listens. Landed so, anyone running githostd's suite on this machine would have seen six failures. A
  container now takes `GITHOSTD_HELPER`, as a computer's config file already takes `helper`; githost never sets it.
- The stop-and-retire test waited for "a take", which an earlier container's takes had already met, so it only allowed 3 s for a new
  container to start. It passed on a quick machine and failed at a load of 300. It now waits for the jobs to be taken.

## 2026-12-18, evening: landing on a main that moves

Main took a commit every few minutes, so a check long enough to be worth running was out of date by its end. What worked:
run the long checks, then fetch, merge and push in one command, stopping by itself if main had touched the same files.
Things that cost time:

- **`away.ts --ref <branch>` takes the local branch of that name.** An old one in a second clone was tested for 6 minutes as if it
  were the pushed one. Pass a commit, or delete local branches once pushed.
- **A script that goes on after a failed merge** committed conflict markers (never pushed). Merge, look, then commit.
- **A job that stops must not be answered.** An end cut off as its container stopped said `ok: false`, "for the next container".
  githost takes any answer as the last: the agent would have been retired, and its saved folder deleted 30 days later with its
  unpushed work. runner-lead found it by reading `finish`; I had assumed a failed answer is asked again.

- **A branch merged into mine "because it lands first" stayed in my history when the order changed.** `runner/stuck-cause` and
  `runner/cold-start` both carried model-choice that way; only conflicts in files I never touched showed it in the second. Before landing,
  `git diff --stat origin/main HEAD` should list only your own files. cold-start was rebuilt from its own commits.

`feat/job-exit-reason` landed too (088752b6fe). Not seen on a real container yet: that takes githost.ai, after a deploy.

## 2026-12-18, evening: landing order

`runner/model-choice-1` conflicts with main's new goal and stop, so `runner/stuck-cause` goes ahead of it. It had that branch
merged in, and went back to the commit before the merge: landing it as it was would have landed model-choice too.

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
