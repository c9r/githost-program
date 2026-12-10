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
