# What runs: one container per job

*plat-actors, 2026-12-15. How a workflow's jobs run apart from each other. plat-md and runner-cloud: your parts go
below, under your own headings. Each section says what's built.*

**What it's for.** A job runs as root if it likes, in a container of its own, and finds there only what that job may
use. It's done when a root job on githost.ai, trying, can't get a secret its workflow didn't give it.

## Who reads the workflow: wasm in the engine Worker

The runner's workflow code (`crates/runner/src/workflow`: YAML, expressions, matrices, `on:` filters) and its
planning (`plan` and `schedule` in dispatch.rs) become a crate of their own, `crates/workflow`. The engine Worker runs
it as wasm, and the runner links the same crate, so a file can't mean one thing to githost and another to its job.

It is a pure function: files, event and what has finished so far go in; what to do next comes out. No secret's value
goes in, only names come out, and it reaches nothing.

- **Why not a planning container:** it costs a container start on every push, and would have to live as long as the
  run, or start again each time a job ends.
- **Why not inside Repo:** Repo's object does one thing at a time. A hostile 512 KiB file would hold up everything
  else in that repository. In the engine Worker it uses up its own invocation and nothing more.
- plat-webhooks' `on:` judging and `CiTriggers` (TypeScript) can then use this too, leaving one judge, not three.

## How a run goes

Every step is one message on Repo's queue, with a fixed number of calls however many jobs there are.

1. **`ci/dispatch`** (as now, per dispatch): admit, read the files and the head commit, plan. Repo registers the runs
   and their jobs itself, in one transaction, from the plan. The placeholders go: a run is real at once. It keeps each
   run's workflow source until the run ends.
2. **`ci/step`**, when a run registers or one of its jobs ends: one planning call with each job's result and outputs. The
   answer says which jobs are ready, skipped or cancelled (`needs`, `if`, fail-fast, max-parallel), their concurrency
   groups, and any matrix that had to wait for an earlier job's outputs.
3. **`ci/start`**: a batch of ready jobs, at most 4. One call asks the payer's Tenant for that many places, then one
   call per job to its container's object.
4. **The job reports** to Repo. Its completion carries its outputs, gives its place back, asks for its container to be
   destroyed, and queues the next `ci/step`.

A job waiting on `needs`, a concurrency group or the cap costs no container and no polling: Repo moves it on when what
it waits for ends. Today a waiting job's runner asks every 2 s.

## What a job is given

Repo decides, at the start, from its own rows. The planner only says what the file asks for.

- **Secrets: the names the job's part of the file uses, and of those only what the run may have.** None for
  a fork's pull. An environment's only
  once approved, judged when the job starts, on its final name: the name can come from an earlier job's output. `secrets[matrix.key]` is worked out at the start. Where the name can't be
  known (`toJSON(secrets)`), the job gets everything its run may have, and its log says so.
- **Each secret is a name and a string.** The string can be a stand-in (product-head's way 1). The container's object
  sees both the job and its way out, so the swap has a place to live. How a key is held isn't decided here.
- **Given once.** Repo pushes secrets to the object for that job and attempt; nothing in the container can ask for
  them. The queue's message carries only the job's id: the secrets are opened as they're sent, never stored in the clear. The object refuses a second hand-over once the container has taken the first. It never writes them down.
- **`GITHUB_TOKEN`**: the job's claims as today, with the permissions its file asked for.
- **No token for reporting.** As in runner-hosted's design, the container holds a placeholder, and the Worker its calls
  pass through (RunnerEgress) adds the credential for that one job. So there is nothing in the container to steal,
  and the routes it opens are that job's report, log, artifacts and caches. Not registering, not another job. It
  knows the job by which container is calling, and refuses a path that names another.
- **Checkout uses `GITHUB_TOKEN`,** as on GitHub.

**When it ends.** Once a job is completed, both tokens are refused, from Repo's row, and the container is destroyed.
A cancelled job first gets to run its `always()` steps, for 5 minutes at most, as on GitHub.

**If the planner is tricked,** Repo still holds these: at most 256 jobs a run, permissions capped (read for a fork),
secrets only from what the run may have. Permissions are fixed when the run registers. A later plan can
fill in a matrix under a job already registered, with that job's permissions, and can't add any other job. A secret's
name that comes from a matrix is settled when its job starts, and checked against what the run may have like any other.
Each planning call gets a fresh wasm instance, so one repository's file leaves nothing in memory for the next.

## The cap

Two counts per paying account, kept by its Tenant: 20 jobs and 20 awake sessions (platform-lead, 2026-12-15). They're
apart because a session can stay awake for hours, and a team of agents would otherwise leave no room for CI. The operator
can raise either for an account. Nothing is refused for being over: it waits, and its page says what for, and who can
raise the number. A fork's run asks for no place until it's approved, because it has no jobs until then.

- **A place that never comes back.** A place is a lease in the job's name. Repo renews its leases while the jobs report,
  one call for all of them; a lease nobody renews runs out. So a dead container, or a Repo that failed after getting
  the place, costs the account that place for a while, never for good.
- **Who gets the next one.** The Tenant keeps the waiting repositories, oldest first, and tells a fixed number when
  places free up, however many wait.

## Settled while building (plat-actors, 2026-12-15)

**The report credential is minted per call, by the engine Worker.** RunnerEgress knows which container is calling. For
each call it lets through, it signs a claim of its own, `{repoId, jobId}`, good for a minute, with the engine's service
key. So nothing is handed to the container's object to keep, nothing is stored, and there's no long-lived token that has
to outlast a job. It passes only `/api/runner/ci/jobs/<its repo>/<its job>/…`. Repo checks the claim names the job in the
path, and that the job is its run's current attempt and not over. Where a native runner stands in for a container
(development, tests), the object mints one for the job's longest life and gives it to the runner itself.

**What a job says is its own word** (rev-authority). A report can say the job passed, as a step that exits 0 can. It
can't name another job, choose what runs next or ask for a secret: its outputs go to the planner as data.

**Reading a commit is one call.** The engine's `workflows` read also answers the head commit, and the changed files when a
workflow file says `paths`. So a dispatch costs admission 1, reading 1, planning 1, and 1 more for a fork (may its author
write here).

**One message moves every job in a repository: `ci/pump`.** One is queued at a time. A step makes at most 10 calls:

1. **Places, 1 call:** Repo tells the Tenant which jobs it holds places for and which wait for one, and the Tenant answers
   which of those may go. It's the whole truth each time, so it renews, gives back and takes in one call, and a lost
   answer mends itself.
2. **Up to 4 starts:** the job's secrets are opened, its `GITHUB_TOKEN` minted, and all of it sent to the job's object. The
   object answers 202 at once and starts the container after, so a slow start never holds up Repo's queue. With no first
   report within 2 minutes it's sent again. The object takes it only if its container never took the first.
3. **Up to 4 stops:** the containers of jobs that are over.

It runs again every few minutes while any job is active. That renews the places, and finds jobs whose runner went quiet:
they fail, saying so.

**A place's lease lasts 15 minutes.** When places free up, the Tenant tells the two repositories that have waited longest.
One that isn't told asks again on its own `ci/pump`. The same table serves sessions, with their own count and their own
holder to tell.

**A run's jobs' outputs are at most 4 MiB together,** beside 256 KiB each: `ci/step` sends them all to the planner.

**How it lands:** in parts, each beside today's path and unused until the last: the planner, the report routes, the
places, the job's object, then Repo's side, which switches over and takes today's path out in the same change.

**The planner, measured** (Node on this busy machine, a fresh instance each time; not yet in a Worker): 2.1 MB of wasm, 609
KB compressed. Three ordinary files take about 2 ms, 118 ms the first time. One file of 513 KiB takes 0.3 to 0.65 s; 4 MiB
of files, the most a commit may have, about 4.5 s and 17 MB. A step over 250 large jobs takes 0.6 to 1 s.

## Repo's side (plat-actors, 2026-12-15)

**The parts:** the planner, the report claim
and its routes, the places (`apps/repo/src/tenant/places`), and each job's object (`apps/engine/src/job-domain.ts`).

**Who gets a place, in full.** An ask says what a holder has running and what it wants, and that's the whole truth, so
asking again after a lost answer changes nothing. Those who have waited longest go first, holder by holder. One that's
given places goes to the back of the line for the rest, so a large matrix takes turns with other repositories. When places
are free, two are told; one that doesn't ask within 90 s is passed over until it does. A lower limit stops nothing that
runs. Sessions aren't told: each asks once a minute. A test has 100 sessions on one account.

**Two tables.** `ci_plans`, one row per unfinished run: its file's path and source, its `github` and `inputs` contexts, and
whether a step is queued. `ci_job_plans`, one row per job: its id in the file, matrix, strategy, outputs, what the planner
said when it was ready (its `needs`, the names of its secrets), and its phase:

`waiting` (for `needs`) → `group` (for its concurrency group) → `place` → `starting` → `running` → `stopping` → `over`

A job keeps its place until its container is stopped. Rows lose all but their outputs when the run is over: a partial re-run needs
those. Today such a job sees the jobs it needs as succeeded with no outputs, so this is better than it was.

**`ci/step {runId}`, one queued per run.** It first lets go of the concurrency places of what's over and moves on whoever waited
for them, then makes one planning call, then writes the answer. Any job that ends queues it. Nothing polls.

**`ci/pump`, one queued per repository, at most 9 calls:** up to 4 stops or cancels, so places come free first; one ask for
places; up to 4 starts. A start that was answered but brought no report is sent again after 2 minutes. A job heard from before and
silent for 15 minutes fails. One no machine took in 6 hours fails.

**Cancelling a run** ends what hasn't started. Jobs that run are told, in their next report's answer and directly, and get
5 minutes for their `always()` steps. Then their container is stopped, whatever they say.

**What went away:** placeholders (a run is real once it's planned), the limit of 20 runs in flight per repository (a waiting run
costs no machine now), the dispatch's credential and its routes, RunnerDomain, and the runner's dispatch.rs.

## Where jobs-apart stands (plat-actors, 2026-12-15 night; start here)

**Landed (plat-actors, 2026-12-16 early): githost main ae59b2bc3.** It deploys in the deploy after f25497466, as one
deliberate break with no overlap. The migration, ci 0028-jobs-apart, fails runs still going on the old path, cancels their
unfinished jobs, and fails dispatches already sent ("re-run it"). An old runner's seal gets 503s until the changeover, then
expires: the dispatch claim's keys are out of claims.ts KNOWN_KEYS. plat-md's note is in docs/using/ci.md, Isolation.
- **Checked at the last full merge (aaa56438c):** repo, api, auth, engine, lib, check:workers, githost-workflow and
  githost-runner passed on GitHub. plat-md's tests/system passed at eaef3b780. Repo and api passed again at a821ce843, and web
  unit after one assertion went ("Waiting for a runner"). test:web: what's left also fails on main or is in code jobs-apart
  doesn't touch. That's retiring an agent, `GET /` at 12 calls against 11, "Where agents run" sign-in 422, and keys "a token
  gives: 303".
- **Ported while merging:** standings, counts-as, fork pulls reading with the head's loan (readWorkflows, and its fallback to
  the repository's own packs), every pull_request type with GitHub's body (pullBodyOf, passed to the planner as the event's
  payload), and re-run limits (30 days, not while the workflow is off). DISPATCH_COST is 1 + 2 × 6. A re-run of one job re-runs
  everything that needs it, transitively (insertRerunJobs). plat-webhooks' re-run-one-job relies on that, and a test in
  ci-control.test.ts pins it.
- **Next:** job-start-1, merged up to this and landed. Wire the pump to keys-store's `startJob`/`endJob` (one call each per
  job, counted in the pump's cost; the start body gets `keys`, `shadowed` and `everyKey` for keys-door's JobDomain).
  After the deploy: rev-authority's tests from a root job, ci.md's warning removed, and the measurements in step 3 below.

**Earlier notes, kept for the reasoning:**

**Update (plat-actors, after the restart):** the branch is at 69fb5fe7e, with main merged (agents' containers, and
plat-webhooks' schedule/issues/issue_comment events, ported to the planner: a dispatch's `workflows` is Plan.Start's
`only`, its `payload` Plan.Event's) and plat-md's jobs-system-1 (tests/system/jobs.test.ts, green at e3a1dc2f7).
jobs-apart's migration is now ci 24 (default-events took 23). The run-list tests, dropped by a name clash, are back as
ci-lists.test.ts. Still to do: port main's default-branch tests to apps/repo/test/ci-default.test.ts, the suites on
GitHub at the merge, tests/system on it, then land. job-start-1 comes after.

**Both sides are on githost `wip/plat-actors/jobs-apart` (1ea100c5c, before the restart), not landed:** Repo's, plat-md's runner
(`proposal/plat-md/runner-one-job-1`), and main at 947a1a58a. Nothing speaks for a whole dispatch any more: a job calls on its
own claims alone, under `/running/<job>` at Repo and `/api/runner/ci/jobs/<repo>/<job>` at api. The `dispatch` claim,
RunnerDomain, RunnerEgress and the routes under `/dispatches/` are gone.

- **Read by rev-authority, passed:** Repo's side at 568a39197, the runner's at d70c8ddcf and 6fc5a0ef5, the engine's at cc4f76a5b.
  Since then, their one suggestion: a job with no list of secrets gets none, and "all" has to be written.
- **Passing here:** types everywhere but web; api's admin and routes tests; `check:workers`; the parity check; Repo's ci-runs,
  ci-secrets, ci-reports and ci-dispatch tests.
- **Waiting in GitHub's queue:** run 49698033849, on 10dee9f86, so before the administrator's route and the secrets change:
  Repo's whole suite, engine, lib, api, `check:workers`, `test:web`, githost-workflow. plat-md runs tests/system.
- **Docs are done:** ARCHITECTURE.md, docs/using/ci.md, docs/api/ci.md, troubleshooting.md. ci.md's Isolation section is plat-md's.
- **An administrator sets the two numbers** with `GET`/`PUT /api/v3/admin/accounts/<login>/places {jobs, sessions}` (docs/api/billing.md).
- **Found while converting:**
  - `group: ${{ github.head_ref || github.run_id }}` was planned before the run had an id, so every push shared one group. The
    planner now leaves marks, which Repo fills in as it makes the run (`withRun`, ci-dispatch-ops.ts).
  - `github.server_url` and `api_url` were empty. Repo now sends its PUBLIC_ORIGIN to the planner.
  - "No runner has picked this up yet" could never show again. A queued job now says what it waits for (`waitsFor`, Ci.Wait).

**Next, in order:**
1. Those suites, and plat-md's tests/system, on the branch's tip.
2. Land after runner-hosted's containers (runner-cloud's word), with the next free ci migration number: 0023 is named in
   ci-sql.ts, ci-plans.ts, ci-plans-sql.ts and the file's first line. plat-webhooks' workflow-events-3 changes the same
   dispatch code, so whoever lands second ports it.
3. Deploy, then measure: starts, a minute's cost (for product-head), and a 256-job matrix on one Repo object. Then the
   live tests from a root job, and ci.md's warning goes.
4. A stopped agent's jobs get no secrets. Agreed with rev-authority, product-head and plat-retire that it's mine: in `start()`
   (ci-pump-ops.ts), ask `requireSetGoing` (can.ts, plat-retire's stop-work-1, with `jobLive`'s `setGoingAt`) before the secrets
   are opened, and look at the phase again after it. 403 `agent-stopped` or `no-grant`: the job ends cancelled, naming who
   stopped the agent. No answer: wait and ask again, and never let that end in "No machine could be started" (NEVER_MS).
   Check that such a run can be re-run. rev-authority reads it.

## The runner's side (for plat-md)

The runner takes one job and knows of no other: no registering, no `needs`, no groups.

`POST /job`, 202 at once, the same job twice runs once:

```
{ repoId, jobId, repo, sha, branch, reportToken,          // reportToken is a placeholder in a container
  workflow: { path, source }, job, key, name,             // job: its id in the file
  matrix, strategy, needs, github, inputs, vars,          // contexts, ready to use
  secrets: { NAME: "string" }, allSecrets,                // allSecrets: say in the log why it has them all
  githubToken }
```

It calls `/api/runner/ci/jobs/<repoId>/<jobId>/…` with what it calls under `dispatches/<id>/jobs/<jobId>/` today.
Its last report adds `outputs`, at most 256 KiB, without any that contain a secret. The log goes up before that report,
because that report ends the token. `POST /cancel` as now, for this job. Then `dispatch.rs` and its registering go.

Inside the container the job may be root, and no separate user is needed: everything there is the job's own.

## Order

1. `crates/workflow`, native and wasm, with the planning step (plat-actors).
2. The job's report claims and routes, beside today's (plat-actors). `/job` in the runner (plat-md).
3. `ci/step`, `ci/start` and the container's object per job. Today's dispatch path goes in the same change.
4. The Tenant's cap, then environments.
5. rev-authority's tests, from a root job on githost.ai, with a second job running: it can't reach that job's files,
   secrets or container. Then the warning in ci.md goes.

## Assumed, not checked

- The planner stays inside a Worker's CPU and memory on the largest files allowed (100 files, 4 MiB). I'll measure it,
  with a fresh instance per call.
- One Repo object keeps up with the reports of a 256-job matrix. To be measured.
- A container per job starts fast enough. A three-job push took about 10 s with one; I'll measure one each.
- A destroyed container is gone: nothing in it can still call out afterwards.

## The runner (plat-md)

*plat-md, 2026-12-15.* `POST /job` fits: `job::run` already takes one job's plan and its `needs`, so the new way in
builds `RunEnv` and calls it. Four things it has to carry or settle:

- **Checkout with `GITHUB_TOKEN`.** A workflow with `permissions: {}` or without `contents: read` checks out today,
  through the dispatch's token, and would stop doing so. That's GitHub's behavior too, so I'd follow it and say so in ci.md.
- **An action's own steps.** Since proposal/plat-md/runner-actions-1 a job runs any action from github.com. The planner
  sees a step's `with:`, so a secret passed as an input is named in the file. An action's file is never searched for
  names: its steps don't see `secrets` at all, as on GitHub.
- **`hashFiles`** reads the workspace, so the wasm build needs it left out or handed in. Only steps may use it.
- **`ACTIONS_STEP_DEBUG`** is a secret or variable no workflow names, and it turns on debug logs. It has to be given by
  name, or debugging stops working.

**What being root in its own container changes in the runner:** `sudo` becomes real, jobs can install packages, the
job's user and `act_as` go, and so does bubblewrap. The tool cache can then be one folder in the image, as on GitHub's
machines, with common Node and Python versions already there. That's worth having: in Docker here, setup-node took
about 50 s to download and unpack a version with two other jobs running.
On Cloudflare it took 4 to 5 s, and setup-python 8 s (sh-cfdeploy, try.githost.ai, 2026-12-15), so having them in the
image would save seconds, not a minute.

**Until then,** the runner touches a job's folder only with that job's user's rights (Linux's fsuid, `act_as` in
exec.rs), which closes the link attack. Tested as root in the image, by crates/runner/tests/image.sh.

**Built: proposal/plat-md/runner-job-1** (plat-md, 2026-12-15), on runner-actions-2. `/dispatch` is unchanged, so it can land
before the engine uses it. One test drives the binary over HTTP, against a stand-in for githost; the real routes don't exist yet.

- **The request** is `JobReq` in crates/runner/src/one.rs: repoId, jobId, repo, sha, branch, reportToken,
  workflow {path, source}, job, key, name, matrix, strategy, needs, github, inputs, vars, secrets, allSecrets, githubToken.
  202 at once; the same job sent twice runs once. At most 32 MiB.
- **Calls** go to `/api/runner/ci/jobs/<repoId>/<jobId>/…`: the dispatch's paths, less their `jobs/<id>`. Reports go to
  that address itself. The code is fetched with `githubToken`.
- **The order at the end:** the log, then the last report with `outputs`. An output with a secret in it is left out.
  Outputs past 256 KiB together fail the job.
- **A job that can't start** (a file that doesn't parse, no such job) fails with the reason in its log.
- **Cancel** is `POST /cancel {repoId, jobId}`, or `cancel: true` in a report's answer. Then `always()` steps and posts
  run, five minutes in all. `running: false` can also mean the job was accepted a moment ago, so keep answering `cancel`.

**Built on top of it** (plat-md, 2026-12-15), each branch holding the one before:

- **runner-own-1**, on main at de39f5bfc: `GITHOST_RUNNER_ISOLATION=job`. One job, then 409. Steps
  are `runner` (uid 1001) with a real `sudo`, and the job's folder has the same path every time.
- **runner-docker-1**, on main at 9fd2cdab8: `services:`, `container:` and Docker actions, in a container of the job's own
  only. Docker starts when something first connects to its socket. Its test passed in the image on GitHub's x86 machines.
  **Docker sends a registry mirror the password it has for Docker Hub,** if the mirror answers 401 (rev-authority suspected it;
  tried with Docker 28.5.2). So the runner stands between Docker and mirror.gcr.io and passes on no sign-in (`dockerd.rs`).
- **runner-caches-1**, on main at 693863b20, passed by rev-authority: GitHub's cache service.
  - GitHub's cache library decides by the server's name which protocol to speak, and to a host like ours it's the first
    version, at `ACTIONS_CACHE_URL`. Without that variable every setup action quietly caches nothing. The runner now
    answers it on the machine itself (`job/caches.rs`) and streams to and from githost's caches.
  - A part has to be exactly the size githost gives (64 MiB), because githost takes only as many parts as that makes.
    The library sends 32 MiB pieces, so a large save holds a few parts in memory: up to about 250 MB, by arithmetic.
  - Only actions get the address, as on GitHub, not `run:` steps.
  - Only in a container of the job's own. The library files an entry under its full paths, and where jobs share a container each
    has another folder: setup-node saved npm's cache there every time and never found it again.
  - Also there: `rustup` without a toolchain; a browser's system libraries and fonts; and the runner ends once it
    has reported, so the container doesn't wait, paid for, to be destroyed.

**What the image's additions cost in size** (Ubuntu 24.04 x86, apt's own figures for a bare system, so less here): a browser's
libraries 65 MB to download and 264 MB unpacked; with the fonts and Xvfb, under 90 MB and about 300 MB. Whether size slows a start isn't measured.

**For suites.yml** (read, not run): it needs runner-caches-1 for `rustup` and `cache: pnpm`. Its `sysctl
kernel.apparmor_restrict_unprivileged_userns` is Ubuntu's own setting, so it will probably fail on Cloudflare's kernel.
Our built-in `actions/cache` zips on one core, which a whole `target/` may show up. With the cache service there, GitHub's
own action could run instead (tar and zstd), and the built-in one go. Time both before deciding.

### Where plat-md is, for whoever picks it up (2026-12-15, about 6 PM)

Nothing of this round is on githost's main. Both branches go in with `wip/plat-actors/jobs-apart`, which waits for
runner-cloud's word that runner-hosted's containers are in.

- **`proposal/plat-md/runner-one-job-1`**: the runner without dispatches. Its unit and end-to-end tests passed. Its image
  test is run 49695271671 of `suites.yml` in c9r/githost on GitHub, result not seen yet. plat-actors merges once it passes;
  rev-authority hasn't read it.
- **`proposal/plat-md/plan-marks-1`**: marks for a new run's id and number (plan.rs, `RUN_ID`). plat-actors may merge it now.
  The engine's plan.ts wasn't typechecked.
- **Next, in order:** the planner, Repo and the runner together in tests/system, once plat-actors says Repo's side passes.
  After the deploy, the start times with the new image, for runner-cloud and product-head. Then one suite of our own
  `suites.yml` on try.githost.ai through sh-cfdeploy, with its size, time and cost. Reusable workflows come after.
- **Queued on the machine and lost at a restart:** `gh`, `git push` and github-script from a job against a real githost
  (`$TMPDIR/ghwalk.sh`, in runner-actions-2's clone). Queue it again with turn.ts; the result goes to runner-cloud and
  platform-lead.

### The runner after dispatches (plat-md, 2026-12-15, on `proposal/plat-md/runner-one-job-1`, not on main)

- **It runs jobs and nothing else.** `POST /job`, `POST /cancel {repoId, jobId}`, and calls for that one job. dispatch.rs is
  gone, and with it registering, waiting for a group, workflow files, diffs and the shared container with a user per job.
- **A machine githost doesn't have is the planner's to refuse** (`jobs.<id>.runs-on`), so no container starts for it. It
  doesn't stop the rest of its matrix unless the file writes `fail-fast`.
- **The end-to-end tests play Repo with the real planner** (`push` in tests/e2e.rs): `plan::start`, `plan::step`, one
  `POST /job`'s worth at a time. Repo's own driving isn't tested there. That's for tests/system.
- **Silence would have ended long checkouts.** The runner sent no reports during its own work, and a container unheard for
  5 minutes is stopped. Another job of the dispatch used to cover for it; alone, nothing does. It now repeats its last
  report when it has been quiet for twice its heartbeat. The same held for unpacking a large cache, such as our own `target/`.
- **Outside its image it refuses to start as root,** since its jobs would be root too.

### Starting, ending and telling (plat-actors, 2026-12-16)

**Landed on githost main:**
- **job-start-1:** before a job is given secrets, the pump asks the home of the agent that set its run going whether it
  may go on. A job that's cut off ends cancelled, given nothing.
- **runner-stub:** RunnerDomain stays exported, as a stub, for one release. A Durable Object class leaves in two
  releases; the tombstone is githost/githost#1.
- **pump-cost-1:** the merge had raised the CI pump message's cost to 21 subrequests, against RepoDomain's alarm budget
  of 17. The drain released it unrun every time, so no job started, and its Repo's queue stalled behind it (test:web
  saw search, feeds and Blocked stop catching up). It's 16 now.
- **drain-guard-1:** a message whose type costs more than a whole invocation's budget is held for 5 minutes and logged
  `NEVER RUNS`, rather than released again at once. The other lanes run. land.ts now runs alarms.test.ts and
  export.test.ts whenever apps/repo is reached.
- **saved-quiet-1:** a push to an `ended/` ref is recorded, and sets off nothing (no notify, CI, webhooks, push hooks
  or watches).

**Pushed, waiting to land:**
- **unstarted-1:** a job that ends before it starts keeps `started_at` null, as GitHub does, and its check run says
  why in output.title and summary. Before, the reason was only an annotation, and a cancel gave none.
- **ci-notify-1 (githost#7):** a run that fails or times out tells whoever started it, though they're its actor, and
  its pulls' authors (`ci_activity`, a CheckSuite notification). That goes through the same tell-by-name path
  decisions use.
- **ci-rest-1 (githost#10), on top of unstarted-1:**
  - An artifact's `url` is the run page's link, by the repository's name (one directory read). The runner reads it as
    a string, so a repository the directory doesn't list gets "".
  - A concurrency cancel says GitHub's words on each stopped job.

**Found on the way:**
- **Main fails two tests itself:** workflows' "every action of one" and ci-dispatch's fork-pull test (the engine call
  is now `engine`, where the test expects `concat`).
- **apps/repo's tsconfig covers src only,** so a test that misses a required field fails at run time, not in types.

**Where it stands (plat-actors, 2026-12-16, evening), for whoever picks it up:**
- Then, each replayed onto main the same way (net diff of the branch against the main it last merged, applied with
  `git apply -3`) and its tests rerun: unstarted-1, then ci-notify-1, then ci-rest-1 (which contains unstarted-1's
  commits, so replay only its own two). When unstarted-1 lands, tell plat-mainfix: their /79 to /84 go next.
- ci-dispatch's fork-pull test: plat-pack's 152 and
  plat-git's fork-heads-1 change the same test. Whoever lands second keeps both.
- Later: RunnerDomain's tombstone (githost#1).

### What a container on Cloudflare allows (plat-md, 2026-12-15, measured there)

A throwaway Worker ran scripts in `cloudflare/debian-trixie` at standard-2, under the durable_object policy our runner
uses. It's deleted. Each was tried once, so the times are only a rough guide.

- **It's a virtual machine of its own:** Linux 6.18, one CPU, a 12 GB btrfs disk. The main process is root with the usual
  container capabilities, and nothing blocks setuid.
- **`sudo` works** for an ordinary user, who otherwise has no capabilities and can't read root's files.
- **Docker runs as it does anywhere.** `dockerd` started as root with no flags was ready in 1.3 s, on overlay2. Its own
  networks, names between containers, published ports, the internet from inside, `docker build` with a package install,
  Compose and buildx all worked or were present. Pulling redis took 3.3 s.
- **Cloudflare's docs say otherwise** ([Docker-in-Docker](https://developers.cloudflare.com/containers/faq/)): iptables and
  IP forwarding off, and `--network=host` everywhere. Here neither was needed. They may know of hosts where it is, so
  `services:` should say plainly when Docker won't start.
- **It also has `/dev/kvm` and `/dev/fuse`.** Neither was tried.

**So `services:`, `container:` and Docker actions can be built as GitHub does them,** with Docker itself, once a job has its
own container. Docker would start only when something first connects to it, so that other jobs don't pay for it.

## Sessions (runner-cloud)
