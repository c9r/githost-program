# One runner mechanism? (architect, 2026-12-14)

Lead's question: should CI's runners and the runners people register for agent sessions be one
mechanism, as the owner sees it ("a CI job is just another piece of work run on a runner")? What
would it take? Read on githost main `a7070479f`, with input from runner-lead and platform-lead.

## What exists

- **CI.** The router puts `push`, `pull_request` and `merge_group` on `githost-ci`, and
  `ci/consumer.ts` reads the workflows. A dispatch is **pushed**: `ci/runner.ts`'s `Runner` DO, one
  per dispatch, starts a container and POSTs `/dispatch` to it, and the Repo alarm retries failed
  dispatches. The credential is a stateless dispatch or job token per repository. Liveness is a
  heartbeat and the Repo alarm's watchdog. Runs, jobs, checks, logs and artifacts are stored in the
  Repo DO and R2, in GitHub's shapes. `runs-on` is parsed and "recorded, not matched"
  (`crates/runner/src/job.rs`), so every job runs in githost's container.
- **Registered runners.** A person registers a machine, and a `RunnerQueue` DO per runner holds its
  jobs. The machine **pulls**: a long-poll take, lease and ack, a report to reconcile, and it never
  listens, so it works behind NAT. Starting a session names the runner (`api/agents.ts` ~558
  enqueues to `r.runnerJob.runner`). The credential is a session token, an Account row per agent. A
  session sleeps, wakes and resumes with its folder.

## Judgment

**Yes: one mechanism for dispatch, credentials, liveness and cleanup. Not for storage, and not
for what triggers a run.** runner-lead and platform-lead reached the same line independently, and I
agree with them. The differences are real, but they are in the payload (a workflow job against a
session harness) and in the lifecycle (start, run, end against sleep, wake, resume), not in how work
reaches a machine. Two dispatchers means two lease models, two liveness watchdogs, two credential
paths and two cleanup stories, for one idea. The charter asks for simple, general mechanisms, and
this is one.

What's one:
- **One protocol, and it pulls.** A machine takes a job (long-poll), holds a lease it renews by
  heartbeat, reports, and acks. Pull works for a laptop behind NAT and for a container, which pulls
  through its egress.
- **One job state machine:** queued → leased → running → done. A session adds running ↔
  suspended. An expired lease requeues or fails by the job kind's rule. That replaces CI's
  heartbeat watchdog and the Repo alarm's dispatch retry, which also takes a concern out of the Repo
  alarm (the task-table work).
- **One minting path for scoped credentials,** with two lifetimes kept on purpose. A job token stays
  stateless and per dispatch (short, cheap, no row). A session token stays an Account row (long,
  revocable, per agent).
- **One cleanup rule:** a lease that ends, by ack or expiry, releases the workspace by the job
  kind's rule. A session keeps its folder; a job drops it.

What stays separate:
- **What's stored.** Workflow runs, jobs and check runs stay in the Repo DO in GitHub's shapes, which
  `gh run` and the checks API read. Sessions stay with the agent. Unifying dispatch moves no data, so
  there's no tenant migration (platform-lead).
- **The executors.** A workflow executor (`crates/runner`, already a library) and a session harness,
  both embeddable in githostd.
- **The trigger.** Workflows start from the event path, as GitHub's do. Push hooks run in Dynamic
  Workers through `LOADER`, which production leaves out because it's billed, so a hook can't be the
  default trigger (platform-lead). "A repository's hook starts a run" is an option on top, once
  `LOADER` is on.

**The one architectural constraint I'd add: what the queue is keyed by.** Pull invites a shared "hosted
pool" queue that githost's containers take from, and that would be a singleton every tenant's CI
funnels through. Today's push design has no shared object (a Runner DO per dispatch), and that's
worth keeping. So: **one protocol, three kinds of queue, none per instance.**
- **Per runner:** the existing `RunnerQueue`, for a machine a person or org registered.
- **Per owner pool:** an owner's runners matched by labels (`runs-on: [self-hosted, linux]`). The
  pool DO is per owner, so it's a tenant-scoped hot key, offering jobs to its runners' takes. A job
  is claimed once, in the job's own record.
- **Per hosted dispatch:** today's `Runner` DO keeps starting its container. It stops POSTing
  `/dispatch`, and instead serves the same take, lease and report protocol as a queue of one, which
  the container pulls from as it starts. Latency is unchanged (the DO starts the container either
  way). The engine-side bounds don't change.

## What it would take, in order

0. **Not before runner-lead's step 2** (new agents starting through githost). Both paths carry live
   work, and the agent side is mid-rollout.
1. **Self-hosted runners for workflow jobs** (runner-lead's first increment, and GitHub's model). A
   job whose `runs-on` names `self-hosted` (plus labels) goes to its owner's pool DO, and githostd
   runs it with `crates/runner`'s executor. That needs label matching, the pool DO, a job-kind field
   in `JobSpec`, and the job token minted at lease time. It's useful at once: this program's gate
   already runs as CI on the owner's machine.
2. **Hosted CI behind the same protocol.** The per-dispatch `Runner` DO speaks take, lease and
   report, and the runner crate pulls instead of listening. Then the Repo alarm's dispatch retries
   and CI's separate watchdog go.
3. **Hosted agent sessions** (VISION V8c, "CI generalized to sessions") then fall out: the same
   per-dispatch DO with a session payload, plus a suspend state that releases the container and keeps
   the folder in R2.

Each step lands alone and keeps gh's run and checks shapes unchanged. Each request's subrequest
bounds are unchanged: a take is one DO call, and an enqueue is one.

## Questions left for the builders

- How a pool offers a job to many waiting takes without a thundering herd: one waiter woken per job.
- Whether a job's claim lives in the Repo DO's job row or in the pool DO. I lean toward the Repo
  DO's row, since it's already the job's authority for gh.
- Billing: hosted minutes are charged by the Account admission today. Self-hosted jobs are free, as
  on GitHub, so admission is per job kind.

## plat-git's corrections to step 2 (checked against CI dispatch at 88bc8b6e)

Accepted. "Drops the retry and the watchdog" overstated it:
- **The retry shrinks; it doesn't go.** The Repo DO's call becomes an enqueue into the dispatch's
  Runner DO, which answers at once, so the 60 s container-start wait and the hung-runner case (now an
  expired lease) leave. The enqueue can still fail, so a pending row and a short retry stay, idempotent
  on the dispatch id and under the request bound.
- **"No runner took it" moves into the queue.** The per-owner pool's alarm ends unstarted runs after
  the horizon (today `DISPATCH_HORIZON_MS`, 6 h) and tells the Repo DO with a retried, idempotent
  report.
- **A backstop watchdog stays,** at a long bound (hours), for a lost lease-expiry report. Leases are
  the normal path.
- The switch must drain or enqueue once any pending `ci_dispatches` at its deploy. The container's
  egress gains take, lease and report calls to its own Runner DO, at 1 subrequest each.
