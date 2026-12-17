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

## Dispatch, the runner's first routes, and registration (2026-12-15, plat-actors)

**ci-dispatch-1 (merged).**
- Migration ci 3 adds `ci_dispatches` and a one-row `ci_dispatch_armed` mark.
- The event recorder (events/record.ts) hands every event to `CiDispatchOps.record`. It runs in the event's own transaction, so triggering can't be missed by one write path: pushes, API commits, merges and restores all record `refs.pushed`.
- A push of a branch or tag becomes a pending dispatch, keyed by the event (`e<seq>`), so recording an event twice makes one dispatch.
- Not triggered: deletions, the merge queue's refs, and work done for no one.
- `ci/dispatch` (cost 9 of Repo's 12):
  - reads the logins once, then takes at most 4 due dispatches;
  - for each, Tenant `/usage/ci/admit`; over the limit means `refused`, with the Tenant's sentence;
  - then `RunnerDomain.getByName(dispatchId)` POST /dispatch `{dispatch, token}`, the contract agreed with plat-pack. The runner checks its own name against the id.
  - 202 or 409 means taken. Anything else retries at 15 s, doubling to 5 min, and fails after 6 h.
  - While the engine's Runner is a stub (503), dispatches stay pending with that bounded backoff. plat-pack and I chose to keep sending rather than hold them back, so nothing needs switching on.
- A step's cost now uses most of an alarm's budget, so a settle can wait for the next alarm. Tests that drain the queue run alarms until nothing is due (git-receive.test's `drain`).

**kept-client (merged).** RefsClient.listKept, listDeleted and restoreKept. A restore now records `refs.pushed` (`forced`, `restored: <seq>`). Archive names in api are `refs/archive/<ref>/<ts>Z-<seq>`, platform-lead's call: unique, and they map straight to the seq.

**ci-dispatch-2 (proposed).**
- **Pull triggers.** `pull_request` dispatches for pulls.opened, reopened and synchronized (actions opened, reopened, synchronize). They're read from the pull row in the event's transaction. `ref` is `refs/pull/<n>/head` and `pr` carries the base and head branches, the base sha and the title.
- **Forks wait.** A fork's head makes no dispatch until the fork slice: no secrets, and approval through APPROVAL_JOB.
- **Dispatch claims** `{kind: "dispatch", repoId, dispatch}` (plat-record's lib kind) are minted by the Runner port, for api and repo, good for 6 h, and travel in the /dispatch body.
- **`GET /ci/dispatches/:id/workflows`** (1 subrequest) answers the engine's `workflows` at the dispatch row's sha, never the request's. It takes only that dispatch's claims (requireDispatchFor), directly or from api as S(api, "ci.runner") `on` them, and answers 404 unless the dispatch is sent.
- **`POST /ci/dispatches/:id/runs`** (0 subrequests) registers one workflow's run.
  - Body: `{workflowPath, workflowName, jobs: [{key, name, needs}], title?}`, with 1 to 256 jobs. Keys are unique, and `needs` name other jobs.
  - It makes the workflow, the run (queued, with the dispatch's actor; migration ci 4 adds `actor_owner_id` to dispatches) and the jobs (queued, attempt 1) in one transaction.
  - `ci_registrations (dispatch_id, workflow_path)` makes a retry answer the same run with 200.
- **api's public paths** (plat-fetch): `/internal/ci/dispatches/:id/workflows` and `…/runs`.
- **Why the path names the dispatch, not `?sha=`** as design/repo.md had it: the claim names a dispatch, and the sha must come from its row, or a dispatch claim could read workflows at any commit (plat-record).

**Not yet:**
- the in-flight cap (`CI_MAX_INFLIGHT_DISPATCHES`), which needs runs linked to dispatches;
- placeholder runs;
- runs events for web (`ci_runs` changes into the feed);
- approval and forks, rerun, cancel;
- job tokens when a job starts;
- the runner's report, logs, artifacts and caches.

The acceptance-log loss (sys-battery r6) is still open. I read every ok path, and the ref and its log row move in one transaction. r7's diagnostic showed every accepted update had its row. platform-lead holds it open until the rerun after plat-pack's repack-during-push fix.

## Job reports and the read-bounds round (2026-12-15, plat-actors)

**ci-jobs-1 (merged).** The runner reports each job at `POST /ci/dispatches/:id/jobs/:jobId`, on its dispatch's claims, with no subrequest:
- The report sets the job's status, conclusion and steps, rolls the run up from its jobs, and records jobs.*, checks.completed, runs.* and suites.completed, in one transaction.
- The rollup takes the worst conclusion first: action_required, failure, timed_out, then cancelled. A run whose jobs were all skipped is skipped; otherwise success.
- A job reported running gets its own job claims (mint.ts `mintJobClaims`, aud api and repo). Their permissions are the ones registered, capped by lib's capPerms (ci migration 5), defaulting to contents and metadata read.
- A cancelled run, or a superseded attempt, answers `{cancel: true}`, and nothing such a job reports lands.
- This follows the gateway's `jobUpdate`, minus annotations and log carry-over, which come with logs.

**Read bounds** (plat-limits2's audit, items 8 and 10 to 13):
- **Reviewers:** a pull may request at most 100. The reviews gate reads at most 1000 verdicts, and past that it blocks rather than weigh only some: a cut list could drop the review that requested changes.
- **Refs:** an abbreviated id resolves with two seeks of `refs_target` (refs migration 5). Branches and tags send the engine at most 5000 tips, and answer `truncated` with the true total past that.
- **POST /commits:** past 20000 directory entries it refuses with a 422.
- **Reactions:** paged in the order left, through `reactions_at` (issues migration 3).
- **Combined status:** gains `totalCount`.
- **Engine client:** a code action's JSON answer is read up to 16 MiB.
- **Merge checks:** keep the first 100 conflicting paths per method, with `conflictCount`. That's the `pull-conflict-files` gap.
- **Threads (read-bounds-2):** each review comment records its thread's root (pulls migration 4), so a thread is one index range. Each thread carries `more`, and a page of threads ends at a 4 MiB budget.
- **Still open:** the pull page's issue timeline window.

**Found on the way:**
- EngineDomain sends every code action to code::handle, which had no arm for dirs, mergeability or tags. Those 404'd on the real engine, which fake-engine suites can't see. plat-pack added the arms and a contract test over the CodeAction union.
- PR merges also go through /code, with a push grant. plat-pack is adding the merge arm behind a write-scoped grant check.

**pull-overlaps:** no second index. collab-watches-port's overlap-1 already keeps changed paths per open branch and pull head. `GET /overlaps?pull=` is the read, and `more` was added to Overlap.Groups.

**How runs are done now** (platform-lead, after the machine's load hold): run only the one or two test files a change can break, one worker; typecheck and lint only the touched packages. Selfhost runs the full suites on main after a landing.

## Run control and job logs (2026-12-15, plat-actors)

**ci-control-1 (merged):** re-run, re-run failed jobs, re-run one job, and cancel.
- A re-run is a new dispatch carrying `rerun_of` (ci migration 6), which repeats the run's first dispatch's body. The runner registers it, and registerRerun starts the next attempt.
- The selected jobs, plus everything that needs them, run again. Every other job copies its last conclusion.
- Cancel marks the run, cancels a re-run still waiting, and tells runners `{cancel: true}` on their next report.
- Approve waits for the fork slice (gap `ci-approve`, mine).

**ci-logs-1 (proposed, githost proposal/plat-actors/ci-logs-1):** a job's log is stored whole, then read a range at a time.
- **Where:** the engine's bucket, at `ci/<repo>/logs/<job id>`. That's outside `packs/`, so collection, which lists and deletes only `packs/<repo>/`, can never take one.
- **Grant:** a new pack-grant purpose, `log`. Its scope's `keys` is exactly that one key, bound by the digest, so the claim's shape didn't change. A put also needs `write` to be the grant's own repo.
- **Engine:** EngineService `/logs/put` (framed, ≤ 64 MiB) and `/logs/range` (≤ 1 MiB, with the size in a header). One R2 call each.
- **Repo:** the runner asks for the upload grant (dispatch claims), uploads through api's passthrough (plat-fetch's), then reports `log/stored {bytes}`. ci_checks gains log_bytes and log_at (migration 7).
- **Expiry:** a job's `log` is `stored` until 90 days on, then `expired`. Deleting the bytes needs an R2 lifecycle rule on `ci/`. That's bucket config, so it's a deploy-time decision.
- **Reads:** `GET /ci/jobs/:id/log?from=` makes one engine range and answers `{text, from, next, size}`.
  - The text is cut before a character the range ends inside, and `next` starts there, so a long log reads in pieces.
  - A read at the end costs no engine call.
- **Not done:** live logs while a job runs (parts), and the run's ZIP.
- **Why the engine's log test is a node unit test:** engine-domain.test needs the cargo-built engine. `storeLog` takes its sized stream from the caller, so node can test it without workerd's FixedLengthStream.

## The runner on /api/runner/ci, runs queued at once, the handover race, a silent runner (2026-12-15, plat-md)

**On main since e974b0519:**
- crates/runner speaks main's /api/runner/ci on each dispatch's own token (runner-lead). That covers
  caches, artifacts, summaries, secrets and annotations. A runner's final refusal ends the
  dispatch. The job page tails a running job's live log. The web suite plays the runner on those
  routes.
- **A push's runs show queued the moment it's admitted (placeholders-1).** GitHub shows runs as
  queued as soon as the push lands, and someone who sees an empty Actions list thinks CI is
  broken.
  - **How the Repo knows which workflows will run:**
    - On the dispatch's first admitted try, it reads the commit's workflow files: one engine call.
    - It judges each file's `on:` (ci-triggers.ts): branches and tags with GitHub's either-or rule,
      and pull request types with their defaults.
    - It makes a queued run for each file that passes (ci_placeholders).
    - What it can't judge counts as starting: `paths` filters, and a file it can't parse.
  - **Registration adopts the placeholder,** keeping its run id and number.
  - **The runner settles the rest.** Its `POST …/settled {workflows}` names what it registers
    runs for, and the Repo drops the other placeholders. A delete trigger on ci_runs keeps the
    counts right. Gaps in run numbers are fine: GitHub has them too (lead).
  - **The trigger test caught a real bug:** a bare `on: pull_request` skipped the default types,
    so a closed pull would have shown a queued run.

**The handover race (plat-pack's find; proposal/plat-md/handover-1):**
- **The race:**
  - The runner answers `/dispatch` with 202 and starts at once.
  - Its first `GET …/workflows` could reach the Repo before that 202 came back to it. The Repo
    wrote `sent` only after the 202 came back, so the read was refused 404.
  - The runner takes a 404 as final. Whether a dispatch ran was a matter of timing: on tests/backup
    none did, and my own end-to-end run had won the race.
- **The fix closes the window rather than retrying across it:**
  - sendDue marks the dispatch `sent` before the call.
  - Not taken, it's pending again (`CiDispatchSql.unsend`). The exception is a dispatch whose runner
    registered runs while its answer was on the way: that runner took it.
- **The test** serves the runner's first read, and a registration, from inside the runner port's
  call, through the ops: a test's port runs inside the Repo, which can't fetch itself.
- **The test checks the fix:** without the fix it reproduces the 404.
- **Watch:** sys-battery saw git.test's audit count 2 DO calls against this route's bound of 1, on
  the same run where the alarm made 6 calls instead of 2. The route's own code makes one. With the
  fix, the runner's read always overlaps the alarm's await, so if the count credits an
  overlapping call to the wrong invocation, it will show more often. To measure:
  `node --test tests/system/git.test.ts` on the fix.

**A runner that stops answering (proposal/plat-md/sweep-1, stacked on the race fix):**
- **The problem:** a runner that dies leaves its runs queued or in progress for good, the same
  confusion the placeholders fixed.
- **What the Repo watches:** each sent dispatch (`ci_dispatch_watch`, ci/0019), and when its runner
  was last heard from on any runner route. It writes at most once a minute per dispatch.
- **Why silence means death:** a running job reports every 30 s, and a run or job waiting on a
  concurrency group asks every 2 s.
- **What happens after 15 minutes of silence (DISPATCH_GRACE_MS):**
  - ci/dispatch's step judges the dispatch, a batch at a time, in SQL only.
  - Its placeholders fail.
  - Its runs' unfinished jobs end failed, each with an annotation saying the runner stopped
    answering.
  - The dispatch is failed, which allows a re-run.
  - A dispatch whose runs all finished just stops being watched.
- **What it leaves alone:** held fork runs are already completed (`action_required`).
- **Why a watch table rather than a new state:** the dispatch state's CHECK constraint would mean
  rebuilding the table, and the watch table holds only work in flight. Export leaves it out, like
  ci_dispatches.

## CI as someone new meets it: the walk, and the pages it was missing (2026-12-15, plat-md)

I walked docs/using/ci.md on serve:system: add a workflow, read a failure, fix it, require the
check, merge, then a secret, an artifact and a manual run. Everything worked through the API. What
was missing was on the web.

**Landed (ci-walk-1, batch four):**
- A new branch rule asks for an approval nobody can give themselves, so someone working alone
  couldn't merge. The rule's page now has "How a change lands", with a no-approval choice.
- A merge showed twice on the timeline, and a refusal gave its hint twice.

**Proposed (ci-outputs-2, on plat-record's actions-walk-1):**
- **Step summaries are drawn on the job's page, not the run's.** Each is its own R2 read and
  Markdown render, so a run page drawing them all would make calls that grow with its jobs. The run
  page links to each. Over 128 KiB, the job's page links to the Markdown instead.
- `summary_url` was in the API and nothing answered it. It does now.
- **A run's page lists its artifacts.** web streams the ZIP with the viewer's seal, as it does logs.
- **Run workflow** reads the file on the default branch for its inputs, one call. The runner still
  has the last word on their values.
- **A manual-only workflow couldn't be found:** a workflow was listed only once it had run. A push to
  the default branch now lists every workflow in the commit. It costs no call, since the placeholder
  step has already read the files. A deleted workflow stays listed, as before.

**Proposed (ci-secrets-2, on ci-outputs-2):**
- Settings › Secrets and variables, for writers, as GitHub has it (its docs, read 2026-12-15: "you must
  have `write` access"; admin is only for environments). A writer's settings nav shows only this entry.
- Variables are read by those with a role here, and need `variables` on a fine-grained token, as on
  GitHub. Ours let any reader of a public repository read them, and `actions` change them.
- A form sends a textarea's line breaks as CRLF, so the page saves them as LF. Otherwise a pasted
  private key would reach the job changed.

**Used on a running system (serve:system), in a browser:** the Run workflow button (an unknown ref is
refused with what was typed kept; a real run got its inputs) and the secrets page (add, rename,
delete, a duplicate refused, the value never sent back, phone width). A secret is masked in the log.

**Found on the way:** 20 routes on main, and 3 new on these branches, had no ceiling in tests/web/budget.ts. The
browser suite fails on that, but it's long and seldom run, so nobody heard. web-budget-2 fills them in
and adds apps/web/test/budget.test.ts, which takes under a second and fails when a page arrives
without one. It caught one on its first run: the job page's own live log. Also, `tsc` doesn't read
`.astro` files, so a page's types are checked by nothing until it's served.

## An ordinary GitHub workflow runs (plat-md, 2026-12-15)

`proposal/plat-md/runner-actions-2` in githost (it replaces -1). GitHub's Node starter workflow, with nothing in it changed, passes in the
runner's own image: checkout, `setup-node` for two versions, `npm ci`, `npm test`. So does one with `setup-python`
and pytest. `crates/runner/tests/image.sh` runs both. That was Docker on this machine, on arm64; githost.ai is amd64
and hasn't run it yet.

**Decisions**
- Any JavaScript or composite action is fetched from github.com, never from a githost repository of the same name.
  Otherwise somebody could register `actions` here and run their code in other people's jobs.
- curl fetches the archive from `github.com/<repo>/archive/<ref>.tar.gz`: one request, no API limit, follows renames.
  The runner's own HTTP client has no TLS. The archive is unpacked as the job's user.
- The image is Ubuntu 24.04, not Debian: setup-python and others choose downloads by the system's version.
- checkout stays built in and is faster than the real one. Asked for what it can't do, the real one runs.
- Dropped: answering a job's https calls inside the engine (`job-calls.ts`). The open network made it pointless.

**An action's own file could read every secret.** rev-authority found it in -1: an input's default, `pre-if` and `post-if` were
worked out with the workflow's full contexts, so an action given nothing could take `secrets`. They now see only what
GitHub's runner lists (actions/runner, `action_yaml.json`): defaults get github, strategy, matrix, job and runner;
conditions and a composite's steps also get inputs, steps and env. Anything else is an error in the log.

**Against GitHub, what's still missing, worst first**
1. `sudo` and `services:`. Both want a container for each job (what-runs.md).
2. Caching inside actions (`cache: npm`). The action asks for GitHub's cache service; we don't serve one. It warns and goes on.
3. `setup-*` downloads its tool every time. GitHub has common versions on the machine.
4. Reusable workflows, Docker actions, `container:`.
5. Problem matchers; `pre` scripts run just before `main`, not at the job's start. (A canceled job's `always()` steps run from runner-job-1 on.)
6. `npm install -g` with the image's own Node fails, since that folder is read-only to jobs. After setup-node it works.
