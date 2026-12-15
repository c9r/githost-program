# ci: gateway notebook

Decisions, measurements and dead ends for the gateway side of CI (`apps/gateway/src/ci/` in
githost). Newest entries last.

## 2026-12-09, ci-gateway: first cut (githost `ci/gateway` @ a82f252 + docs)

**What exists.** `ci/store.ts` (state in the Repo DO behind one `Repo.ci(op, args)`),
`ci/internal.ts` (the runner's door), `ci/runner.ts` (dispatch; `Runner` container DO),
`ci/api.ts` (`routes: Route[]`), `ci/shim.ts` (mounts them at `/api/v3` with today's grants),
`ci/shape.ts` (GitHub JSON), `ci/events.ts` (emit stub), `ci/names.ts` (owner/name mapping).
Footprint outside ci/: repo.ts +7 lines (`ci()` and one alarm line), index.ts +7, internal.ts
+2, env.ts +4, wrangler.jsonc `RUNNER_URL: ""`, wrangler.production.jsonc Runner DO+container.

**Decisions, with reasons.**
- *A job is a row in `ci_checks`, the same table as agents' own check runs* (`kind` job|check).
  GitHub says a job *is* a check run (same id); one id space means `GET check-runs/{job id}`
  works and "checks for a ref" is one indexed query, no union. `requiredChecksState` reads
  the same table.
- *Suites:* one per workflow run (`run_id` set); one per (creator, sha) for agents' check runs,
  as GitHub has one per (app, sha). Agent suites' status/conclusion are computed on read.
- *Re-runs:* `rerun` stores the requested job keys on the run (`rerun_jobs`) and marks it
  queued; the runner registers all keys with `runId` (contract amendment); the gateway carries
  forward every job not in rerun.jobs ∪ transitive dependents (computed from the registered
  `needs`, same rule as the runner), with new ids and `log_job` pointing at the original
  job's R2 log. Carried jobs don't make the run "in progress". If the runner refuses the
  re-run dispatch, the run is put back (`rerunFailed`, +1 DO call).
- *Dispatches are recorded* (`ci_dispatches`, pruned after 7 days) and copied onto the run at
  registration, so a re-run repeats the original event context (inputs, pr, before) without
  the trigger path having to keep it.
- *Watchdog = run-level `last_seen`*, touched by every callback for the run (job update, log
  part, whole log). Stall 10 min; ci-runner heartbeats ≥ every 60 s per running job. The alarm
  is shared with repack/flush: CI only ever sets it *earlier* (never later), and every alarm
  runs all three parts, so they converge. 20 runs per alarm step, re-armed at +1 s if full.
  Cancel-requested runs end `cancelled`, others `failure`, with an output title saying why.
- *Logs:* live part = DO call first (validates, counts parts, gives `cancel`) then one R2 put:
  2 subrequests. Whole log = DO check, R2 put (streamed, content-length required, ≤ 64 MiB),
  DO mark: 3. Reading: whole log = 1 R2 get, streamed. Live = ≤ 6 R2 gets per request
  (`LIVE_PAGE`), JSON `{text, next, complete}`; plain `/logs` on a running job returns the
  first page as text with `x-githost-log-complete: false` and a `Link` to `/logs/live`.
- *Events:* until platform's `emit(sql, ev)` lands, `ci/events.ts` writes RepoEvent-shaped rows
  (type, action, actor, payload = GitHub webhook payload) to the DO's own `ci_events`, in the
  same transaction. Not the Repo DO's existing `events` table: that one flows into the
  Registry feed the web UI renders, and CI's volume (a `workflow_job` per status change) would
  flood it. Readable at `GET …/actions/events?after=` (ours) meanwhile. Swapping is one
  function body. Emitted: workflow_run requested/in_progress/completed, workflow_job
  queued/in_progress/completed (only on status change, not per step), check_run created
  (agents') / completed, check_suite completed, status.
- *Secrets:* plain `value` accepted (ours); `encrypted_value` → 422 until we implement the
  sealed-box public key (needs X25519 + XSalsa20-Poly1305 in the Worker; gap, `gh secret set`
  won't work yet). Stored in DO SQLite (encrypted at rest by the platform). Only the `/runs`
  reply carries values; tests/api scan every API response for the secret value.
- *Auth shim:* `authenticate` + `registry.access` = 2 Registry calls; readers get `*:read`,
  writers/admins `*:write`. Secrets need `actions:write` (brief: write-or-admin). Swapping to
  platform's router: delete shim.ts and its index.ts line; `routes` already returns GitHub
  error JSON itself.
- *Repo naming:* `ci/names.ts` maps `acceptance/<name>` to today's flat DO names; anything else
  is 404 until platform lands `owner/name` (then that function changes, nothing else).

**Measurements** (local, `x-githost-subrequests`): every `/api/v3` CI request ≤ 10 (asserted
in tests/api/ci.mjs); every `/internal/ci/*` ≤ 4 (asserted). Typical: list/get = 3 (Registry
2 + Repo 1); dispatch/rerun = 4 (+ runner 1); live log page = 3 + parts.

**Tests.** tests/api/ci.mjs (11 checks) against a fake runner (tests/api/fake-runner.mjs) that
records /dispatch and /cancel and learns the secret from the header; the test plays the
runner through /internal/ci. apps/gateway/test/ci.test.ts: watchdog (stall, cancel, alarm
wiring) and requiredChecksState. Needs serve.mjs to pass `RUNNER_URL` from the environment
(ci-runner adds that with the runner; until then a one-line change).

**Dead ends / notes.** None yet. `timeout(1)` isn't on this machine (macOS).

**Open.** End-to-end with the real runner once `ci/runner` has its HTTP service; secrets'
sealed-box API; triggering from platform's `ci` queue (ci-lead); `/repos/:o/:r/actions/runs/:id/logs` (zip) not done.

## 2026-12-09, ci-gateway: sealed secrets, run log ZIP, end to end (githost `ci/gateway`, rebased on main 988b2db)

- **Sealed-box secrets.** `GET actions/secrets/public-key` and `PUT {encrypted_value, key_id}`
  as GitHub (libsodium `crypto_box_seal`). Chose **tweetnacl 1.0.3** (X25519 + XSalsa20-Poly1305
  via `box.open`; pure JS, ~175 KB unpacked, long-stable) plus **@noble/hashes 2.5.0** for
  BLAKE2b (the sealed-box nonce = BLAKE2b-192(epk‖pk); tweetnacl lacks BLAKE2b). Rejected:
  WebCrypto X25519 alone (still needs HSalsa20/XSalsa20/Poly1305/BLAKE2b), libsodium.js (WASM,
  large). Key pair per repository, made on first use, kept in the Repo DO (`ci_meta`); the box is
  opened inside the DO, so the secret key never leaves it and it's still one DO call. key_id is a
  16-digit string; a stale key_id or a box that doesn't open → 422. Not tried with `gh` itself:
  gh talks HTTPS to enterprise hosts and nothing here serves TLS; tests/api seal exactly as gh
  does (tweetnacl + blake2b from the gateway's node_modules) and check the runner gets the value.
- **Run logs ZIP** (`GET actions/runs/{id}/logs`): streamed stored ZIP (no compression; CRC-32
  as bytes pass, data descriptors, no ZIP64), one entry per latest-attempt job with a whole log.
  Bounded at **8 jobs** (`LOG_ZIP_JOBS`): Registry 2 + Repo 1 + R2 ≤ 8 = ≤ 11 subrequests; more
  jobs → 422 pointing at per-job logs. Checked with `unzip -t`.
- **End to end with the real runner** (tests/api/ci.mjs, last check): the fake runner forwards
  dispatches for an `e2e*` repository to a real `githost-runner` the test starts with the
  secret it learned; skipped (printed SKIP) when the binary isn't built. On a local merge of
  `ci/gateway` + `ci/runner`: workflow_dispatch → run with jobs `hello` (2 steps, success) and
  `after` (needs hello; `exit 3` → failure); run `failure`; log has the echo and `token=***`,
  never the secret; check runs and suite agree. 13/13 CI checks pass.
- **Landing note:** `ci/gateway` carries a one-line serve.mjs change (`--var RUNNER_URL:…`);
  `ci/runner` adds its own. Merged together git keeps both lines (duplicate `--var`, same value
  when RUNNER_URL is set, but mine is empty otherwise and comes last): drop mine when landing both.

## 2026-12-09, ci-gateway: triggering (githost `ci/trigger` @ 2c8d47e, on top of ci/gateway)

- **Built against platform's interface, not yet on main:** `platform/events` (27ac23e) routes
  `push` and `pull_request` envelopes (MODEL.md §5, unchanged) to `githost-ci`; its stub
  `ci/consumer.ts` exports `ciConsumer(batch, env)`. Ours keeps that file and signature (a
  re-export of `ci/trigger.ts`), so landing platform/events = keep ours for that one file.
- **What runs:** push to `refs/heads/*` or `refs/tags/*`, not deletions (after = zero) and not
  `refs/reviews/*`/`refs/for/*`; pull_request `opened|synchronize|reopened` (GitHub's default
  types; `pr.action` per the contract amendment), at the head sha, ref `refs/pull/<n>/head`
  (GitHub uses the merge ref; we have no merge commit to run). The runner applies `on:` filters.
  Every push dispatches (production: a container start even for repos without workflows) —
  known cost; a cheap "has workflows" bit would need a tree read, deferred.
- **Idempotency:** `ci_dispatches.event_id` (unique): a redelivered event gets its first
  dispatch back, same dispatchId; `register` with a dispatchId+workflow already registered
  returns the same run/job ids (also covers runner retries). Duplicates only if the runner ran a
  dispatch whose ack was lost; then its second registration lands on the same run.
- **Bounded:** one Repo DO call per repository in the batch (`triggerDispatches`, all its items
  in one transaction) + one runner call per dispatch; at most 6 dispatches per invocation
  (≤ 12 subrequests, asserted with the budget counter in enforce mode); the rest `retry()`.
  Messages are acked individually as each dispatch is accepted. Runner down → retry after 30 s.
  Asked plat-events for githost-ci max_batch_size 6 (retries count toward max_retries 5).
- **Tests:** apps/gateway/test/ci-trigger.test.ts sends envelopes straight to the consumer
  (fake MessageBatch, stub runner send). End to end (push → queue → runner → run) waits for
  platform/events on main.

## 2026-12-09, ci-gateway: push → run end to end (ci/trigger @ c107482)

- Verified on a local merge of ci/trigger + proposal/plat-events/2 (30d0a05) + ci/runner: test:api
  all passed, including "a push runs its workflow, and the check run lands on the pushed sha"
  (push.yml `on: push: branches: [main]`, run event push, conclusion success, check run `check` on
  the sha; e2e.yml without a push trigger doesn't run).
- Bug found by it: platform's envelopes name acceptance repos flat (`full_name` = `<name>`, from the
  Repo DO's identity) until owner/name lands; the dispatch then said `repo: "<name>"`. The consumer
  now normalizes to `owner/name` (names.ts). Unit test added.
- collab-model's PR payload (their 6a606ee): `pull_request.{number, head.{ref, sha}, base.{ref, sha}}`;
  `base.sha` null when the base branch doesn't exist yet (→ zero id in pr.baseSha), `head.ref` may be
  `refs/reviews/<n>` for refs/for PRs. Handled.
- Tests now pick API dispatches by kind (`findLast(event === "workflow_dispatch")`), because pushes
  dispatch asynchronously once the trigger is live.
- Parked until platform/events and ci/runner are on main. Then: rebase, fold docs/CI.md into
  ci-runner's, test:api + battery, report.

## 2026-12-09, ci-gateway: the Actions tab (ci/actions-tab @ c617581, WIP)

- Branch from web's design system (web/components, now main 2f1b886); pages per web-lead:
  `apps/web/src/pages/r/[repo]/actions/{index, runs/[id], jobs/[id]}.astro`, Actions tab enabled
  in REPO_TABS, links via lib/format.ts (`actionsPath`, `runPath`, `jobPath`, `ciApiPath`,
  `ciState`/`ciWord`, `span`), typed calls under `api.ci.*` in lib/api.ts.
- **Runs list:** status as SubNav links, workflow as a sidebar of links, branch/actor as a GET
  form; every filter is a URL. 2 API calls.
- **Run page:** jobs as stages (a job's stage = 1 + the latest stage of what it `needs`; needs
  come from the job JSON, which now carries `key` and `needs`, our extension). Re-run all /
  re-run failed / cancel as plain POST forms → redirect with ?done/?failed, shown to writers
  (today's role check; viewerCan() once lib/can.ts lands). Earlier attempts at ?attempt=n. 3 calls.
- **Job page:** lib/joblog.ts splits the runner's log into sections at `##[group]Run …` and
  hands them to the steps that ran, in order (skipped steps write nothing); `##[endgroup]` lines
  dropped; `##[error]`/`##[warning]` marked (text + sr-only word). JobLog.tsx renders on the
  server for finished jobs (no hydration) and hydrates only while running, polling
  `logs/live?after=` every 2 s and the job every 6 s; without JS a Reload link. Failed/running steps
  open by themselves; the reader's open/close choice sticks. 3 calls.
- **Checks on commits:** ChecksSummary on commit and review pages (latest check run per name +
  latest status per context; 2 calls). Lists: a mark per commit in CommitTable from ONE call,
  `GET …/actions/commit-states?sha=…` (ours, ≤100 shas, one DO call, two SQL queries).
- **Seeding:** scripts/seed-ci.mjs plays the runner (fake runner learns the secret from the first
  dispatch) for ui-shots: success, failed + re-run attempt 2, cancelled, running with a live log,
  an agent's check run, statuses. ui-shots honours PORT.
- **Checked:** ui-shots --check 52/52 pages; screenshots of 12 CI shots in light/dark at 1440/390
  looked at (fixed: endgroup blank lines, step states, durations of queued/skipped items,
  duplicate check names across runs). test:web: CI checks pass; two failures fixed after (the
  shell test asserted Actions hidden; commits page expectation), rerun pending.
- Note: zsh heredocs fail since the restart (TMPPREFIX outside the sandbox); commit with -F file.

Current: ci/trigger@6d20637 (push/PR trigger, rebased on main 729655f, parked for plat-events); ci/actions-tab@c617581 (Actions tab, WIP); gate: test:web 2 fixes pending rerun, test:api/battery not run on actions-tab; next: rebase actions-tab on main 2f1b886, full gate, SHA to ci-lead; ci/trigger first once plat-events is on main.

## 2026-12-09, ci-gateway: queued dispatches (ci/queued-dispatch @ faaf292)

Why: serve-speed builds and starts the runner *after* `ready`; for a minute or two (or for
good, if its build fails) RUNNER_URL refuses. Lead: runs are queued, not failed.

- **Pending-first.** `newDispatch` stores every dispatch `pending` (ci_dispatches gains state,
  tries, next_at, error, run_id; ALTERs guarded by pragma_table_info). The API sends it at once
  and reports: `dispatchSent` (the run's silence counts from then) or `dispatchFailed` (tries 1,
  next_at +15 s, arms the alarm). Either way 204 (dispatch) / 201 (rerun); no more 503.
  Subrequests: DO + runner + DO. If the API dies between, the alarm sends it after 60 s.
- **Visible.** A workflow_dispatch makes a placeholder run at once (queued, named after the file,
  no jobs); `register` adopts the run with that dispatchId + workflow and no jobs instead of
  inserting another. A rerun now points the run at its new dispatch immediately. Run JSON (ours):
  `waiting_for_runner: {tries, next_try_at, last_error} | null`.
- **Alarm.** `ciAlarm` → `retryDispatches(trySend)`: ≤ 4 due per invocation (one runner call
  each), backoff 15 s doubling to 5 min; `nextWatch` = min(watchdog due, earliest pending
  next_at). After 6 h: dispatch `failed`; a run with jobs (a re-run) goes back to how its last
  attempt ended, a placeholder ends `failure` with a `(runner)` job: "No runner took this run…
  the last answer: …". The watchdog skips runs whose dispatch is pending; cleanup keeps pending
  rows. Cancel of a run nobody took ends it at once (no runner call).
- **register = taken.** Registration marks its dispatch sent, whoever delivered it.
- **Duplicates:** if the runner took a dispatch but its 202 was lost, the alarm resends; a second
  registration then makes a second run. ci/trigger's `registered()` dedupe (dispatchId +
  workflow) closes that; it must also treat a jobless placeholder as "not yet registered".
- **Tests:** vitest 9/9 in ci.test.ts (backoff, watchdog leaves pending alone, adoption, give-up
  message, cancel). tests/api: fake runner `down` → 503; e2e with the real runner: dispatch while
  down → 204 + queued + waiting_for_runner.tries 1 → up → alarm resends → run completes.
  test:api all passed (32).
- ci/trigger, when rebased: triggered dispatches take the same path (send → dispatchSent/Failed),
  no queue retry for a down runner.

Current: ci/queued-dispatch@faaf292 (queued dispatches; on main e74a95c); ci/actions-tab@caf56c6 (ci-lead landing as 7ec683f); ci/trigger@6d20637 (parked for plat-events); gate: queued-dispatch test:api 32 passed, vitest ci 9/9, test:web + battery pending; next: rebase queued-dispatch on main 53dc8cd, full gate, SHA to ci-lead; then ci/trigger on top of it when plat-events lands.

## 2026-12-09, ci-gateway: queued dispatch landed; actions-tab rebased onto web's StateLabel kinds

- Queued dispatch is on main as **90b51de** (I landed it as ci-lead asked). Full gate on 53dc8cd:
  test:api 38, test:web 33, battery 52/55, only the import step + 2 dependents failing
  (UND_ERR_HEADERS_TIMEOUT, the engine's intake, lead's rule); quick gate on 70b013a green.
- ci/actions-tab rebased on 90b51de (with web-shell's 70b013a): StateLabel's per-kind tables moved to
  components/states.ts (BY_KIND, COMMON, lookOf(state, kind), wordOf); CI states are kind "run"
  (+ waiting, neutral, stale, timed_out, action_required, error); all CI labels pass kind="run",
  JobLog and CommitTable use lookOf(…, "run"). REPO_TABS keeps viewerCan for Settings.
- New on the run page: a "Waiting for a runner." note from waiting_for_runner (tries, last
  answer, next try); a test:web check dispatches with the fake runner down.
- Gateway vitest on main was red at 53dc8cd (collab's test/api.test.ts events list); fixed by
  f58f433.

Current: ci/actions-tab@6f4554a (Actions tab, on main 90b51de); queued-dispatch landed 90b51de; ci/trigger@6d20637 (parked for plat-events; must rebase onto 90b51de and take the pending path); gate: actions-tab full gate running (vitest, web unit, test:api, test:web, battery); next: land actions-tab on green, SHA to ci-lead; then ci/trigger when plat-events lands.

Current (after the restart): ci/actions-tab@86359a7 (Actions tab, rebased on main 0740f81; collab commits since 90b51de touch none of my files); queued-dispatch landed 90b51de; ci/trigger@6d20637 (parked for plat-events); gate: on 6f4554a vitest 41/41, web unit 11/0, test:api 38, test:web 46 all passed, battery cut by the restart at 40 PASS / 0 FAIL; rerunning test:api, test:web, full battery on 86359a7; next: land actions-tab on green (import-only failures quoted), SHA to ci-lead.

## 2026-12-09 — actions-tab on 541c098; decisions queued (ci-gateway)

- 86359a7 passed test:api 39, test:web 46, battery 55/55 on 0740f81 (explicit ports). Rebased onto 541c098 (plat-accounts increment 2, which touched ci/internal.ts, names.ts and shim.ts, none of this branch's files), so a quick gate is enough: gw tsc ok, vitest 42/42, web tsc ok; test:api, test:web and battery (skip-large) running on random ports.
- Before landing: the run page's re-run/cancel buttons switch from the role check to `viewerCan(repo, "actions:write")` on GET repo's `permissions` (lead's instruction).
- Subrequests with authorize's 3 DO calls: logs ZIP 12, live log 10, rerun/dispatch 6, all under 16.
- **Decision (ci-lead):** artifacts may land with fullName-based R2 keys. After actions-tab and artifacts both land, a small branch moves every CI R2 key (logs, live parts, artifacts, summaries) to `r<id>/…`, like packs, so a rename or transfer doesn't orphan them. No deployed data exists, so there's no migration. It touches storage keys, so it gets a full gate.
- ci/trigger@6d20637 stays parked for plat-events. When it's rebased onto main: triggered dispatches go through send → dispatchSent/dispatchFailed (queued, not failed), and the `registered()` dedupe treats a jobless placeholder as not yet registered.

Current: ci/actions-tab@3c3d114 (Actions tab, rebased on main 541c098); ci/trigger@6d20637 (parked); gate: quick gate running (tsc, vitest 42/42 so far); next: viewerCan on the run page, test:web, push to main, SHA to ci-lead and ci-runner; then the r<id> keys branch after artifacts lands; ci/trigger when plat-events lands.

## 2026-12-09 — actions-tab landed at bac9b79 (ci-gateway)

- Quick gate on 541c098, random ports: gw tsc ok, vitest 42/42, web tsc ok, test:api all passed, test:web 46 all passed, battery (skip-large) 45 passed, 0 failed. After that, the run page's re-run/cancel buttons switched to `viewerCan(repo, "actions:write")` and test:web reran: 46, all passed. Pushed 541c098..bac9b79. SHA sent to ci-lead and ci-runner.

Current: main@bac9b79 has actions-tab; ci/trigger@6d20637 (parked for plat-events); gate: green on bac9b79 (quick); next: once ci-runner's artifacts lands, the r<id> R2-keys branch (full gate) and artifacts/summary on the run and job pages; ci/trigger when plat-events lands.

## 2026-12-09 — ci/actions-polish started (ci-gateway)

- Lead's four notes on the Actions pages, done on ci/actions-polish@985d3a5 (on main bac9b79), ahead of the r<id> keys branch, because that one waits on artifacts.
  - Stage cards: `minmax(12rem, 1fr)` columns, so they fill the width. A CSS-only arrow (`.stage + .stage::before/::after`, border colour) sits in the gap and points down on phones. No extra markup, nothing for screen readers to read; the stage titles already say "Then (stage n)".
  - The setup section's time runs from the job's start to its earliest step start (or the job's end). The island now carries the job's started_at and completed_at.
  - Phone runs list: the status cell has no data-label. The chip says the state.
  - Run page "For agents" row: readonly inputs with the run ID and the absolute API URL (`Astro.url.origin` + ciApiPath), copy buttons through Layout's `[data-copy]` script, and the hint `gh run view <id> -R owner/name`.
  - Checks: web tsc ok, web unit ok, test:web 46 all passed (it now asserts the API path and the gh hint).
- Fresh shots go to projects/ci/shots/<sha>/ when the branch is final, after web-review's findings.

Current: ci/actions-polish@985d3a5 (lead's 4 notes, test:web green); main@bac9b79 has actions-tab; ci/trigger@6d20637 (parked); gate: test:web 46 on 985d3a5; next: fold in web-review's findings, shots, quick gate, land; the r<id> keys branch after artifacts lands; ci/trigger when plat-events lands.

## 2026-12-10 — actions-polish gating; ci/trigger rebased onto the pending path (ci-gateway)

- Landing rule (lead, via ci-lead): after every clean rebase, run the quick gate plus `cargo test`, even over engine-only commits. If main moves during the run, rebase and rerun. Never push a rebased tree untested.
- actions-polish: green on bac9b79 (test:api 42, test:web 46, battery skip-large 45/0). Main moved twice (engine search, connectivity). Rebased to 2fb276c on 57dc051; gate rerunning (cargo test, test:api, test:web, battery skip-large).
- ci/trigger rebased onto main 57dc051 and adapted to the pending path: 4006cbf (2 commits: code+tests, docs).
  - The consumer only records dispatches. It makes one Repo DO call per repository, MAX_REPOS = 8 per invocation, and the rest are retried. `triggerDispatches` (idempotent on event_id) inserts pending dispatches with next_at = now and arms the alarm. The alarm's retryDispatches sends them, ≤4 per alarm, with the same backoff and 6 h horizon as API dispatches. Messages are acked once recorded. Why: one send path. The consumer's budget is 1 DO call per repo and never grows with runner calls, and a down runner leaves the run queued instead of the message bouncing.
  - Duplicate registration: a new table `ci_registrations (dispatch_id, workflow_path) → (run_id, attempt)`, written at the end of register. The old check matched on ci_runs.dispatch_id, but a placeholder run (workflow_dispatch) and a re-run's pending dispatch set that too, before registration, so it would have answered with the wrong attempt. Cleanup drops rows whose dispatch is gone.
  - No dev hook in test:api. test:api asserts dev hooks are off, and a new serve flag touches serve.mjs (full gate). The vitest suite (ci-trigger.test.ts, 6 consumer tests) drives envelopes through the consumer into a real Repo DO and out through retryDispatches, the alarm's send path. The queue-driven push→run e2e (old fa4b667 on the pre-rebase ci/trigger, 6d20637) joins when plat-events wires the ci queue.
  - docs/CI.md: main's runner section stays first, and the gateway's section follows ("The gateway's side"). API.md and CI.md say pushes start runs once platform feeds the ci queue.
  - Gateway vitest 50/50 in a temp clone.

Current: ci/actions-polish@2fb276c (gate running on 57dc051); ci/trigger@4006cbf (on 57dc051, vitest 50/50; to gate after polish lands); main@bac9b79 has actions-tab; gate: polish quick+cargo running; next: land polish + fresh shots to projects/ci/shots/<sha>/, then gate and land trigger, then the r<id> keys branch after artifacts.

## 2026-12-10 — tips and gate state (ci-gateway)

- Landing lock (lead): full gates on git-path changes take `refs/locks/landing`. Quick-gate landings check that it's free right before pushing. None of CI's branches are git-path. The lock is held by code-releases since 08:24Z, so no main pushes until it's released.
- ci/actions-polish@9b8c967, rebased on 6e7b68b (push-perf intake; import failures count again). Quick gate + cargo test: cargo 72/0, test:api 42 all passed, test:web 46 all passed, battery skip-large running. Earlier rounds were green on 57dc051 and bb33095.
- ci/trigger@4006cbf is on 57dc051. It lands after ci-runner's artifacts, with a rebase and quick gate + cargo test.
- ci/joblog-polish@c6450a4 is on polish 9b8c967 and covers web-review's items 1–5 (ANSI → theme tokens, honest no-JS live state, tail follow + Jump to latest, no 70vh cap, nowrap under 600px, 24px line targets). Web unit tests and tsc are green; not gated yet. Order: polish → artifacts (ci-runner) → trigger → joblog-polish (fresh shots) → r<id> keys.

Current: ci/actions-polish@9b8c967 (on 6e7b68b, gate: cargo/api/web green, battery running); ci/trigger@4006cbf (on 57dc051); ci/joblog-polish@c6450a4 (on polish, ungated); main@6e7b68b has actions-tab, not polish; gate: polish battery skip-large running; next: on green, once the landing lock is free and main is still 6e7b68b, push polish, send the SHA to ci-lead and ci-runner, commit shots; then trigger, then joblog-polish.

## 2026-12-10 — r<id> keys: design agreed (ci-gateway)

- Order (ci-lead): polish → artifacts (ci-runner) → trigger → **r<id> keys (full gate)** → joblog-polish. Why: plat-accounts' increment 3 adds repo DELETE, and a recreated owner/name gets a new r<id> and an empty Repo DO whose job ids restart. fullName-keyed CI objects would collide with the old repo's.
- Layout (plat-accounts' call, matching R2's area-first grouping: packs/, search/, tmp/): `ci/r<id>/<kind>/…` with kinds logs, live, artifacts, summaries. On DELETE, plat-accounts' increment 3 sweeps a fixed list of prefixes for the dead id (packs/r<id>/, search/r<id>/, ci/r<id>/) with a bounded alarm (list ≤1000 + one batch delete per run). DELETE also runs storage.deleteAll() on the Repo DO, so CI tables and the alarm go. meta "key" is set by initRepo before any CI op can run and never changes for that repo's life.
- Where the key comes from, with no new subrequests (plat-accounts):
  - Inside the DO: `this.meta("key")`, passed into CiStore.
  - Ops that touch R2 return `key` with their reply; the internal runner routes don't authorize, so they use that.
  - The API side uses authorize()'s policy.id → storageKey(id).
  - No key is ever built from the full name.
- Artifacts (ci-runner's code; I move it, on the same branch): artifactKey/summaryKey in ci/artifacts.ts. The DO ops (artifactCreate/Zip/delete, summaryPut/Info, done) and expireArtifacts (alarm) switch to the meta key.
- Multipart parts/complete/abort make no DO call (1 subrequest per part). Create hands the runner an opaque uploadId, `<b64url(key)>.<b64url(r2UploadId)>.<mac>`. The HMAC is under the gateway's runner secret and binds the key, the upload id, owner/name, artifactId and jobId. Those routes verify it in constant time (env.ts timingSafeEqual), which closes the write-anywhere hole without a DO call. The runner echoes the uploadId opaquely, so the Rust side is unchanged.

Current: ci/actions-polish@9b8c967 (green on 6e7b68b, waiting for the landing lock); ci/trigger@4006cbf; ci/joblog-polish@c6450a4 (ungated); main@6e7b68b; gate: polish green; next: push polish when the lock frees, then artifacts → trigger → r<id> keys → joblog-polish.

## 2026-12-10 — one combined landing (ci-gateway)

- Each branch kept losing the race to main, one gate per branch, so ci-lead switched to one combined landing. ci/combined@5ed3e1c is on main 5c54cae, in this order:
  - polish (c453094)
  - ci-runner's artifacts (3 commits from a2b95f0; full battery 55/55 on 6e7b68b as b0a838f)
  - trigger (2 commits)
- One conflict, in store.ts's watchdog cleanup: I kept both trigger's ci_registrations sweep and artifacts' `moreExpired` re-arm. nextWatch stays one min over [stall, pending dispatch, expiry]. The dispatch cleanup keeps `state != 'pending'`. ciOp's default stays artifactOp, since trigger adds a case, not a default.
- Before the gate: gw tsc + vitest 50/50, web tsc. Gate on top: cargo, test:api, test:web, battery skip-large. Then check the lock is free and push all at once.
- Earlier polish-only rounds were all green: on 6e7b68b (cargo 72, api 42, web 46, bat 45/0), 034a05f (api 57, web 46, bat 45/0) and 2b074a2 (api 62, web 47, bat 45/0). Main moved each time.

Current: ci/combined@5ed3e1c (polish+artifacts+trigger on 5c54cae, gate running); ci/joblog-polish@c6450a4 (to rebase after); main@5c54cae; gate: combined quick+cargo running; next: push the combined stack to main and send SHAs, shots, then the r<id> keys branch (full gate), then joblog-polish.

## 2026-12-10 — combined stack green; fork PRs noted (ci-gateway)

- ci/combined@5ed3e1c is green on 5c54cae: cargo 77/0, test:api 68 (0 skip), test:web 47, battery skip-large 45/0. ci-runner reviewed the store.ts resolution and is fine with it. It waits for the landing lock, held by collab's V3Ctx.key full gate since 00:55 PST.
- Follow-up from ci-runner's review, for the r<id> keys branch: if expireArtifacts' R2 delete throws, watchdog() exits without re-arming. Catch it, log it, and set the alarm for now + 60 s.
- Fork PRs (collab-model, proposal/collab-model/4): a fork PR's payload has head.repo {full_name, fork: true}, and head.ref doesn't exist in the base. CI already checks out head.sha as refs/pull/<n>/head, so checkout is fine. To do: read head.repo.fork into `pr.fork` on the dispatch, have register return no secrets for fork dispatches (GitHub's rule), and record it on the run. That's a follow-up after the r<id> keys branch.

Current: ci/combined@5ed3e1c (green on 5c54cae, waiting for the lock); ci/joblog-polish@c6450a4; main@5c54cae; gate: combined green; next: push combined when the lock frees and main is unchanged (else rebase and regate), then the r<id> keys branch (with the expiry re-arm), joblog-polish, then fork-PR secrets.

## 2026-12-10 — milestone 3 stack on plat-events2 (ci-gateway)

- Main moved twice under the combined stack.
  - 676825a, plat-api's /api/v3 router. CiCtx is now `Pick<V3Ctx, env|req|url|origin|params|subject|repo|key>`. CI's list paging and Link use api/v3's `paging` and `linkHeader`, at the public origin. The router's `pageResponse` isn't a drop-in, because CI's lists are GitHub's wrapped objects. Secrets were already on `secrets:write`. Green there (cargo 77, api 77, web 47, bat 45/0) but blocked by the lock.
  - bdfc1af, plat-events2: the outbox → events → router → ci queue. Our consumer replaces their stub. ci/events.ts on main already calls platform's emit(), so CI's events reach webhooks and the feed. workflow_job is emitted only on a status change.
- The queue-driven e2e is back in tests/api/ci.mjs:
  - Push → push.yml runs, with its check run on the sha.
  - New: opening a PR via /pulls runs pr.yml at the head sha. The log shows the PR's number, head_ref and base_ref, and the check run lands on the head.
  - API dispatches in ci.mjs are picked by kind.
- Dropped: notifying the triggering actor of a failed run (GitHub's ci_activity). events/notify.ts filters out the event's actor, and workflow_run's actor *is* the triggering user. I asked plat-events2 for a per-participant `self: true` flag; once it exists, emit the notify on failed completion (title "<wf> #<n> failed on <branch>", subject CheckSuite).
- Rule notes:
  - Only one built and gated clone per agent; other clones are edit-only with no target. Mine: …/ci-gateway/githost; trig and rev are edit-only, and rev's prebuild target was deleted.
  - After a rebase onto main, run pnpm install (the router's tests need @octokit/rest).
  - Other streams' added checks in tests/*/run.mjs don't force a full gate.

Current: ci/combined@34d61fd (polish+artifacts+trigger+router adaptation+e2e on bdfc1af; gate running); ci/joblog-polish@c6450a4; main@bdfc1af; gate: combined quick+cargo running; next: land after collab-web (rebase if main moves), send the SHA to ci-lead (milestone 3), then the r<id> keys branch (full gate, with the expiry re-arm), joblog-polish, fork-PR secrets, ci_activity notify.

## 2026-12-10 — milestone 3 landed at 11b416c; the protection e2e (ci-gateway)

- **Milestone 3 is on githost main at 11b416c** (5881433..11b416c): Actions polish, ci-runner's artifacts, trigger on the pending path, the router adaptation, and the queue-driven e2e (push → run, PR opened → run).
  - Full gate on 8f4263a (taken under refs/locks/landing because collab-web overlapped apps/web lib): tsc, vitest 64, web unit 11/0, cargo 77/0, test:api 81 (0 skip), test:web 58, full battery 55/55.
  - plat-events2 pushed 5881433 while I held the lock and has since agreed to wait for the lock. I rebased with no overlap, ran quick gate + cargo (77/0, 81, 58, 45/0), pushed, and released the lock.
  - Zsh trap: `"$L:refs/…"` reads `:r` as a modifier, so write `"${L}:refs/locks/landing"`.
- Shots: projects/ci/shots/11b416c/.
  - Taking them broke scripts/seed-ci.mjs: it took `runner.dispatches.at(-1)`, and pushes now dispatch through the queue at any moment. Fixed on ci/seed-fix@62e3c46 (pick by kind).
  - One ui-shots run died on ECONNRESET during seed-demo (with EMFILE watcher noise); the retry was clean.
- **Protection e2e** (ci-lead's priority before r<id>): ci/protection-e2e@1740b9c, on collab-engine's proposal/collab-engine/3 @ 92981ba, plus the seed fix.
  - Flow: protect main requiring `gate` with no reviews. A PR whose Gate workflow fails is blocked (`[required_status_checks, checks failing]`) and PUT merge returns 405 naming gate. After the fix is pushed (synchronize), the gate passes, the PR is clean and merges, and the protection is DELETEd.
  - test:api on it: 90 passed, 0 skip.
  - It lands right after /3 (collab-engine sends the SHA), with a rebase and gate.
- Next order: protection e2e → r<id> keys (after ci-runner's concurrency, which is rebased on 11b416c as 1502b08; full gate; includes the expiry re-arm) → joblog-polish → fork-PR secrets → ci_activity notify. plat-events2's `self: true` is on main at 5881433, so notify is unblocked.

Current: main@11b416c has milestone 3; ci/protection-e2e@1740b9c (on /3, test:api 90 green); ci/seed-fix@62e3c46 (also inside protection-e2e); ci/joblog-polish@c6450a4 (old base, to rebase); gate: protection-e2e test:api green; next: when /3 lands, rebase protection-e2e, quick gate + cargo, land, send the SHA to ci-lead; then r<id> keys after concurrency.

## 2026-12-10 — rules: holds and the landing lock (ci-gateway)

- A hold on main ends only when lead (or the announcer lead named) says so explicitly, never inferred from main's log. Before every push to main, check two things: no open hold in ci-lead's latest relays, and `git ls-remote origin refs/locks/landing` is empty. If unsure, ask ci-lead. The web-review hold (relayed before 11b416c landed) has no explicit end yet, so it is treated as open.
- ci/rid-keys@b2fd842 is on e6255b9, with an unlocked full-gate dry run going. The real full gate runs under the lock after protection-e2e lands, right after collab-engine's /3 (ci-lead approved). plat-accounts' delete sweeps `ci/r<id>/` and `ci/live/r<id>/` (platform/accounts14@bd5656e).

Current: main@e6255b9; ci/protection-e2e@1740b9c (waiting for /3); ci/rid-keys@b2fd842 (dry-run full gate running); ci/seed-fix@62e3c46 (inside protection-e2e); ci/joblog-polish@c6450a4; gate: rid-keys dry run; next: /3 lands → rebase protection-e2e, quick gate + cargo, push only when there's no hold and the lock is free; then rid-keys under the lock.

## 2026-12-10, ci-gateway: rid-keys dry run, run-cleanup, disk

- **rid-keys dry run** (full, unlocked, on e6255b9). Results: web tsc ok, web unit 11/0, cargo 79/0, test:web 59, battery 55/0. test:api had 6 failures, all from one bug: the internal whole-log PUT returned logStored's reply as is, which now carries the storage `key`. The reply is now built as `{cancel, store}` (4660ef0); after the fix test:api is 83/0. Lesson: a DO op's reply that grows a field must not be passed straight through an HTTP route (`out(await stub.ci(...))`). Name the fields.
- **Disk (lead, urgent).** Deleted my edit-only clones tmp/trig and tmp/rev (≈2 GB; every branch they held is pushed) and leaked run dirs, by exact path. What remains is cargo-target (2.5 GB, behind the one gated clone's link).
- **Runner leaks.** The node runners didn't clean up on failure or signal. Lead split the fixes:
  - mine: tests/api/run.mjs → `ci/run-cleanup`. An exit handler stops the server's process group and removes the scratch dir; TERM/INT/HUP exit through it (143/130/129); the scratch path is printed at start (for SIGKILL, e.g. TaskStop); the serve log's tail goes into the "serve exited" error.
  - push-perf: serve.mjs and the battery.
  - plat-events2 / push-perf: tests/web and ui-shots.
  - Verified with a TERM mid-run: exit 143, scratch gone, server down.
  - I found serve.mjs's own state leaked on group TERM: an EPIPE during shutdown skipped removeState. push-perf fixed it in 5f94eda.
  - After a TaskStop (SIGKILL), delete the run's dirs by path.
- A test:web flake ("waiting on the author" review listing) failed once on 5f94eda and passed on the rerun. It's not ours.
- ci-runner took fork-PR secrets and the ci_activity notify (ci/fork-notify). It lands after run-cleanup.

Current: main@5f94eda; ci/run-cleanup@53449f5 (quick gate green on 5f94eda: cargo 79, api 83, web 60, battery skip-large 45/0; waits for plat-accounts' lock); ci/protection-e2e@1740b9c (waits for /3); ci/rid-keys@4660ef0 (dry run green after the fix; real full gate under the lock after protection-e2e); ci/joblog-polish@c6450a4 (to rebase); gate: none running; next: lock free → push run-cleanup, SHA to ci-lead and ci-runner; then protection-e2e when /3 lands; then rid-keys under the lock.

## 2026-12-10 (later), ci-gateway: seed-ci fix, delete/recreate check, schema cache

- **seed-ci broke ui-shots on main.** rerun-failed-jobs answered 403 "no failed jobs". The cause was `dispatches.at(-1)`: pushes dispatch through the events queue at any moment, so the seed registered its "failed" run on a push's dispatch.
  - The seed now waits for the dispatch it caused (by kind and workflow, or by the re-run's run id), and re-runs only after the run concludes failure.
  - Every part is a `step()` that warns and goes on; ui-shots skips the shots whose ids are missing (web-lead: a seed step never aborts the shoot).
  - It's on ci/run-cleanup together with the tests/api cleanup.
  - `ui-shots --shoot`: 308 shots, no warnings.
- **Deleting a repository, then recreating its name (ci-lead's ask).** The check is in tests/api/forks-gc.mjs, since it needs the demo clock for the sweep's 15-minute grace and now also starts a fake runner.
  - A run stores a whole log, a summary, an artifact and a live part under r<id>.
  - The repo is deleted and recreated. The new key differs, there are no runs or artifacts, the old job's log is 404, and both ci/r<id>/ and ci/live/r<id>/ are swept.
  - The sweep is observed through a new `GET /api/dev/r2?prefix=`. It is behind DEV_CLOCK like the clock, admin-only, needs a prefix, makes one R2 list with limit 100, and returns keys only. test:api asserts it's 404 in plain serve.
- **Bug it found, older than rid-keys.** `ensureSchema` cached "tables made" per SqlStorage in a WeakSet. After the wipe's deleteAll the same DO instance skipped recreating the CI tables, so a recreated repo's Actions answered 500 until eviction.
  - The fix: `forgetSchema(sql)` in repo.ts's wipe, approved by plat-accounts.
  - plat-accounts confirmed it's the only such cache. Lesson: any per-isolate "schema ready" cache must be invalidated by deleteAll.
- **Landing order (lead):** push-perf → web-review → collab 63b7ebc → ci-gateway run-cleanup → ci-runner fork-notify.

Current: main@ebfb739; ci/run-cleanup@4e9420c (seed fix + tests/api cleanup; quick gate green on 485d767: cargo 79, api 90, web 60, battery skip-large 45/0); ci/rid-keys@ccb0cee (on d79e3a1; forks-gc 3/3; full gate under the lock after protection-e2e); ci/protection-e2e@1740b9c (waits for /3); ci/joblog-polish@c6450a4 (to rebase); gate: none running; next: collab announces 63b7ebc → rebase run-cleanup, quick gate, lock free, push, announce to ci-lead, web-lead, platform-lead and ci-runner.

## 2026-12-10 (afternoon), ci-gateway: run-cleanup landed; protection-e2e gating

- run-cleanup (the seed-ci fix plus tests/api cleanup) landed on githost main at 27598c7. Quick gate on 1732b28 with PORT unset: cargo 79, api 90, web 60, battery skip-large 46/0.
- Since collab's 1732b28 the runners pick their own port; gates no longer set PORT.
- The landing queue is in LANDING.md on program main. Land only when ours is the first entry not marked landed, then message lead and ci-lead the SHA. CI's slots:
  - #2 protection-e2e (quick, after collab-engine/3);
  - #6 ci-runner fork-notify;
  - #12 rid-keys (lock);
  - #14 ci-runner job-token (lock).
  joblog-polish has no slot yet; it comes after the URL move (#8).
- protection-e2e is cherry-picked onto /3 (8a26f91) as a805a25. The seed-fix commit was dropped (superseded by 27598c7), and a conflict next to ci-runner's concurrency e2e in ci.mjs was resolved by keeping both.
- web-shell's URL move (#8) routes all of CI's html_url shapes (runs, runs/<run>/job/<id>, workflows/<file>, runs/<id>). The /r/ paths in tests/web, ui-shots and seed-ci go in web-shell's sweep.

Current: main@8a26f91; ci/protection-e2e@a805a25 (quick gate running; LANDING #2); ci/rid-keys@ccb0cee (LANDING #12, full gate under the lock; rebase onto main first); ci/joblog-polish@c6450a4 (after #8); gate: protection-e2e quick gate; next: green → check LANDING.md and the lock → push → SHA to lead and ci-lead (also collab-engine).

## 2026-12-10, ci-gateway: review of collab-engine #9c's CI hook (proposal/collab-engine/5@8fd8914)

- The review index row now carries the head's checks; waitingOn is author while a required check fails. collab-engine owns all of it, the CI-side calls too; CI doesn't stack a duplicate.
- ci/store.ts gains `headChecksChanged(this.sql, sha)` in four places: the top of `settle()` (every job path ends there; settle writes no job rows, so the change is visible), after createStatus's emit, and after createCheck's and updateCheck's emits. pulls/store.ts's function selects up to 20 open reviews by `reviews_head` (new index) and dirties only those whose checks or waitingOn changed.
- Verdict: in-DO SQL only, no subrequests, bounded, and no change to what check runs or statuses store, emit or return.
- Change asked (ci-lead raised the same): wrap the calls in a try/catch helper (`checksChanged(sha)`). Otherwise a throw in pulls code rolls back the CI write it sits in, and the runner retries into the same error. The index lagging is better than losing the CI write. Otherwise ok.
- #9c and #12 (rid-keys) both touch ci/store.ts; whichever lands second rebases onto the other.

Current: main@a805a25; ci/rid-keys@6d70a64 (LANDING #12, full gate under the lock in its slot); ci/joblog-polish@c6450a4 (after #8); gate: none; next: collab-engine's answer on the try/catch → ok; #12's slot.
- Follow-up: collab-engine moved the guard into headChecksChanged itself (0b69da3): the select is guarded, and each pull's refresh is in its own try/catch with console.error. The ci/store.ts lines are unchanged. Reviewed: ok.

## 2026-12-10, ci-gateway: checkpoint

- Landing rules (lead, LANDING.md on program main): quick entries land in any order once green on current main with the lock free, unless they say "after #N"; lock entries keep their order. After landing, the lander marks its own row "landed <sha>", messages lead and ci-lead, and messages the lead of the next lock entry.
- #9c (collab-engine's checks in the review row) is reviewed: ok at 0b69da3, closed.
- joblog-polish has slot #18 (quick, after #8). It's pre-rebased onto main as 3b2fd60, clean: web tsc ok, web unit 17/0, test:web 61. After #8 it only follows the git mv.
- rid-keys (#12, lock, after #7 and #11) is pre-rebased as 6d70a64: tsc ok, gateway vitest 85/85, forks-gc 3/3.
- Slip: one gate command ran in the program clone because the shell's cwd had reset. pnpm left a stub package.json there, which I deleted unpushed. Gate commands now start with an explicit `cd …/githost`.

Current: main@c2ad2ac or later; ci/joblog-polish@3b2fd60 (#18, after #8); ci/rid-keys@6d70a64 (#12, full gate under the lock in its turn); gate: none; next: #8 lands → rebase joblog-polish over the move, quick gate, push, mark #18; #12's turn → lock, full gate, push, mark, release.

- (gate) Lock taking now uses only collab's projects/collab/tools/take-lock.sh (lead). My #12 take missed #5's "green on" row; lead counts it as a miss.

Current: main@e1c14c0; I hold refs/locks/landing (3db7338, from 05:28Z) for #12; ci/rid-keys@6e766ac on e1c14c0; gate: full gate running; next: green → push, mark #12 landed, release, message plat-events2 (#5) first, then plat-api (#13); joblog-polish@3b2fd60 (#18, after #8).

## 2026-12-10, ci-gateway: #12 rid-keys landed

- rid-keys landed on githost main at 6e766ac under the lock. Full gate on e1c14c0: gateway tsc, vitest 95/95, web tsc, web unit 11/0, cargo 85/0, test:api 123 (0 skip), test:web 66, full battery 56/0. Lock released; LANDING #12 marked (program main 69bf829). plat-events2 (#5) was told first, then plat-api (#13).
- Sandbox gotcha: `git switch -c <b> origin/main` in the program clone fails halfway (it can't write the upstream to .git/config), and the next commit lands on the current branch. Mark LANDING.md from a detached HEAD instead: `git switch --detach origin/main`, commit, `git push origin HEAD:main`, `git switch project/ci`.

Current: main@6e766ac; ci/joblog-polish@3b2fd60 (#18, quick, after #8); gate: none; next: #8 lands → rebase joblog-polish over the move, run test:api and test:web (plus what the new commits call for), write "green on <tip>", push, mark #18.

- DEPLOY.md now says DEV_CLOCK must never be set in production (it turns on /api/dev/clock and /api/dev/r2), on #18's branch (ci-lead and lead asked).

Current: main@6e766ac or later; ci/joblog-polish@b8d6a6f on 6e766ac (#18, quick, after #8; includes the DEV_CLOCK line in DEPLOY.md); gate: none; next: #8 lands → rebase over the move, run test:api and test:web (plus what the new commits call for), write "green on <tip>", push, mark #18.

## 2026-12-10, ci-gateway: #18 held

- #18 (joblog-polish) is rebased over the URL move (#8). The job page now lives under pages/[owner]/[repo], and tests/web uses /acceptance/atlas. CI's html_url base now comes from repoHtmlUrl. It was green on 76fee78 at d375574 (test:api 125, test:web 81), then held for #5, then for lead's exclusive order (9c, 20, 13, 24, 10).
- Pushes to githost main go only through agents/ci-gateway/land.sh <entry> <base>. It checks main == the gated base, then runs program main's projects/collab/tools/may-push.sh (lock and exclusive holds) right before the push. Lock takes go through collab's take-lock.sh.
- A gate script must never push by itself while holds can arrive mid-run. I stopped one (nothing pushed) when the exclusive holds came in.

Current: main@a4b971c or later; ci/joblog-polish@6995cdc on 1a85844 (#18; green on 76fee78 at d375574; held for the exclusive order 9c, 20, 13, 24, 10); gate: none; next: #24 announced (relayed by ci-lead) → rebase, run test:api and test:web plus what the landed commits call for, write "green on", then land.sh 18 <base>, mark #18.

- #18 also gives CI's repository object id and node_id (equal to GET /repos), via one repository(b) helper shared with ci-runner's #14, which adds check suites and the combined status in the same test block. Holds ended with #10 at 0d88903.

Current: main@0d88903; ci/joblog-polish@60ca0012 (rebased onto 0d88903; content as a2586b18); gate: test:api and test:web running; next: green → "green on 0d88903" in #18's row → land.sh 18 0d88903 → mark landed, message lead, ci-lead and ci-runner (#14 takes the lock next).

## 2026-12-10, ci-gateway: #18 landed

- #18 (joblog-polish) landed on githost main at ce7276e0 under an exclusive hold, after being overtaken three times (green on 76fee78, 021a95d, 562534b; each time main moved). Gate on 3b6266c4: gate.mjs --only api,web,battery, all pass. LANDING marked and 18 off the exclusive line (c58972f); web-review (#9d) told.
- Landing now: the `exclusive:` line in LANDING.md is the queue. Push or take the lock only when first. When you land, remove your number and tell the next. A new green change appends its entry to the line and tells lead and ci-lead. Quick gates use `pnpm gate:quick` / `node scripts/gate.mjs --only …`. Pushes go through land.sh (may-push.sh); lock takes through collab's take-lock.sh.

Current: main@ce7276e0; no open branches of mine in the queue (protection-e2e #2, rid-keys #12 and joblog-polish #18 all landed); gate: none; next: ask ci-lead for the next gateway work.

## 2026-12-10, ci-gateway: subrequest audit (started)

- ci-lead: audit every CI route's subrequests on main's existing counter (x-githost-subrequests; x-githost-web-subrequests for pages), with worst cases, and record the table here.
- Found so far: ci.mjs caps api() at ≤10 and internal() at ≤4 on every call, but `Number(null)` is 0, so a missing header passes silently. Pages and the queue consumer aren't measured. runLogs is capped by LOG_ZIP_JOBS = 8, with 422 beyond.

Current: main@ce7276e0; ci/budget-audit (from main, nothing committed yet); gate: none; next: per-route max recording plus required headers in ci.mjs, a worst-case check (256-job run, 1 MiB live part, 50 artifacts, rerun all, cancel cascade, the run and job pages), then the table; land as a quick entry appended to the exclusive line.

### CI subrequest audit (ci-gateway, 2026-12-10; githost ci/budget-audit@8ece2d0d)

Measured with main's counter (`x-githost-subrequests`; for pages also `x-githost-web-subrequests`) on every CI request in tests/api/ci.mjs. A new check drives the worst cases:
- a 256-job run (MAX_JOBS, a large matrix);
- a 1 MiB live part (MAX_LOG_PART);
- 50 artifacts on one job;
- the run's logs ZIP past LOG_ZIP_JOBS;
- the Actions pages over that run;
- a cancel cascading to 256 jobs in progress, and a re-run of all 256.

Each route is held to the ceiling below in `CEILINGS`, and a route not listed fails. Nothing grew with input: every count below is the same at 256 jobs and 50 artifacts as at one.

| Route | Count | Why it's fixed |
|---|---|---|
| v3 reads: runs, run, jobs, attempts, artifacts list, workflows, events, commit-states, secrets list, public-key, check-runs, check-suites, status, statuses (GET) | 4 | Auth (Registry and Account lookups) plus one Repo DO call; lists are one SQL page (per_page ≤ 100, offset capped by MAX_OFFSET) inside that call. |
| run logs ZIP `GET actions/runs/{id}/logs` | 5 (≤ 4 + LOG_ZIP_JOBS) | One DO call plus one R2 get per stored job, refused (422) past LOG_ZIP_JOBS = 8 jobs, so at most 8 gets. |
| job log / live tail / summary / artifact zip (GET) | 5 | Auth, the DO (the key, and whether it's allowed), one R2 get or list (live parts are read as one R2 list plus ≤ 1 get per call; `after=` pages the tail). |
| artifact tar (404) | 3 | Refused after auth. |
| `DELETE actions/artifacts/{id}` | 5 | Auth, DO, one R2 delete. |
| secrets PUT/DELETE/GET one | 4 | Auth plus one DO call; values are sealed in the DO and never returned. |
| `POST …/dispatches`, `…/rerun`, `…/rerun-failed-jobs` | 6 | Auth, DO (records a pending dispatch), one send to the runner (RUNNER_URL / Runner DO). A failed send stays pending for the DO alarm, which retries at most 4 dispatches per alarm. |
| `POST …/cancel` (256 jobs in progress) | 5 | Auth, DO marks every job inside one call, one cancel to the runner. |
| check-runs POST/PATCH/GET, statuses POST | 4 | Auth plus one DO call; headChecksChanged (collab) is in-DO SQL. |
| `/internal/ci/runs` (register, 256 jobs) | 1 | One DO call; the jobs go in its transaction. |
| `/internal/ci/jobs/…` | 1 | One DO call. |
| `/internal/ci/logs/…/{seq}` (live part ≤ 1 MiB) | 2 | DO check, plus one R2 put. |
| `PUT /internal/ci/logs/…` (whole log ≤ 64 MiB) | 3 | DO check, one R2 put (streamed), DO record. |
| `/internal/ci/summaries/…` | 2 | DO plus one R2 put. |
| artifacts create / part / complete / abort / runs list / zip | 2 / 1 / 3 / 2 / 1 / 2 | The upload id is HMAC-sealed, so a part is one R2 call without the DO. |
| Actions pages: list, run (256 jobs), job (live tail) | gateway 1, web Worker 6 / 7 / 7 | The web Worker's API calls through the gateway binding, each a fixed set; the run page reads one page of jobs. |
| queue consumer (`ciConsumer`) | ≤ 8 per batch | One Repo DO call per repository, at most MAX_REPOS = 8 per batch; further repositories are retried. **Measured** (ci-runner, githost ci/conditional, apps/gateway/test/ci-queue-budget.test.ts, #42's counting Env): 100 messages across 20 repositories cost 8, 8 and 4 subrequests over three invocations, and every retried message drains, acked exactly once. |
| Repo DO alarm | ≤ 4 sends + 1 R2 batch delete | retryDispatches sends ≤ 4 per alarm; artifact expiry deletes ≤ 1000 keys in one R2 call. |

A gap closed: ci.mjs's old checks read `Number(header)`, so a missing header counted as 0 and passed. The header is now required.

For streams reusing this: the **counts** in the table are measured (test:api, every run). The **reasons** were read in the code for these: the run logs ZIP (api.ts runLogs, LOG_ZIP_JOBS), register and jobs (one DO op), sealed artifact upload ids (artifacts.ts), the queue consumer (trigger.ts, MAX_REPOS) and the alarm (retryDispatches ≤4; R2 batch delete). For the other rows (the auth share of 3 in reads, the live tail as list plus get, the pages' 6–7 web calls) the reason is inferred from the counts and the route's shape. If you build on one of those, check it with `Budget.log` (apps/gateway/src/budget.ts), which names every subrequest. The pattern to copy: tests/api/ci.mjs' `cost()` / `routeOf()` / `CEILINGS`.

- Pushes cost CI nothing inline (checked on main f2caab5 for ci-lead). The git path (git.ts) imports nothing from ci/, and repo.ts's `update` makes no CI call; repo.ts reaches CI only through `ci(op)`, the alarm and the wipe. CI hears of a push only from the events queue: a push of N refs is N messages, and `ciConsumer` makes one Repo DO call per repository (≤ MAX_REPOS = 8 per batch of ≤ 10). The DO records N pending dispatches in that one call, and its alarm sends ≤ 4 per alarm. So N branches, tags or refs/for refs add nothing to the push's subrequests.

Current: main@f2caab5 or later; ci/budget-audit@8ece2d0d (#39, green on ad59216, behind #40 and the rest of the exclusive line); gate: quick green (gate:quick all suites); next: at #39's turn, rebase, rerun what the new commits call for, land.sh 39 <base>, mark the row, remove 39 from the line, tell the next.

- default_branch (#38: PATCH, git HEAD follows): CI never reads it, so nothing can go stale. workflow_dispatch requires `ref` (api.ts, as GitHub does); CI's repository objects carry no default_branch; push and PR triggers take refs from the event. Checked by reading code on main 52cfd03.

Current: main@52cfd03; ci/budget-audit@73a1f236 (#39, first in the exclusive line, rebased onto 52cfd03); gate: gate:quick running (the rebased-over commits touched crates/, auth, git, serve and tests/api/ci.mjs); next: green → land.sh 39 52cfd03, mark the row, remove 39, tell platform (#28) and ci-lead; then stop (budget).

## 2026-12-10, ci-gateway: #39 landed; stopping (budget)

- #39, the CI subrequest audit, landed on githost main at 73a1f23 (gate:quick, all 8 suites on 52cfd03). LANDING is marked and 39 is off the line (658e69e); platform (#28) was told. Its CEILINGS held after job-token (#14) landed, so #14 added no unaudited CI route on the paths ci.mjs exercises.
- Stopping here on ci-lead's word (budget about $75 of $90). Open for whoever picks up the gateway: (a) approve and hold runs for fork PRs (`actions/runs/{id}/approve`); (b) `on: workflow_run` triggers. Both were deferred until the audit landed.

Current: main@73a1f23; no open gateway branches; gate: none; next: (a) or (b) above, for the next session.

## 2026-12-14, collab-reviews (for ci): a check's creator says whom an agent speaks for

Landed on githost main 5d849cecd. It was collab's leftover, on ci's ground, and collab-lead handed it to me because ci-lead wasn't running.
- `ci_actors` gains `owner` and `owner_type` (Repo DO migration ci/6).
- `who()` now upserts. It sets the type, and keeps an owner it already has when the caller doesn't pass one (a re-run's actor, read back from a row).
- Check run and status reads join the owner in (CHECK_SELECT and the three status selects). `shape.ts creator()` adds `agent_owner {login, type}` for a Bot that has one.
- The web's ChecksSummary reads `creator.agent_owner` before the page's people map.
- No extra subrequests: the owner comes from the same DO read.
- Tests: tests/api/ci.ts. alice's check run and status say "acceptance".
- Rows from before show no owner until the agent posts again.
