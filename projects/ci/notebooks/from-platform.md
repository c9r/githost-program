# From platform: changes to CI's code

CI is ci-lead's code. ci-lead was stopped, and lead assigned the retention work to platform. This file says what platform changed in CI and why, so CI's next owner can follow it. Newest entry last.

## 2026-12-11: retention (plat-retain, read by platform-lead)

**Why.** Every Durable Object's storage caps at 10 GB. ci_checks alone grew about 22 GB a year at a busy repository's rate, and CI's logs and rows were never deleted. The windows are product's (PRODUCT.md "How long githost keeps things", program project/product). The audit with the numbers is in program project/platform, projects/platform/notebooks/reads.md "Storage audit".

**The rule.** Run records (runs, jobs, conclusions, check runs) are kept forever. What helps debug a run expires. Every window counts from a time in the row, never from R2's upload time or a lifecycle rule, because a restore re-uploads every object.

**What changed** (githost; branches on top of each other, landing in order):
- **ci_events** (GET actions/events) keep 90 days. An `after` older than that gets 410 with a resync hint. Branch proposal/plat-retain/outbox.
- **Logs and annotations,** proposal/plat-retain/ci-logs (src/ci/retention.ts `expireCiLogs`):
  - A job's whole log (`ci/{key}/logs/<job>`) and a check run's annotations go 90 days after the check run's `completed_at`.
  - Each pass handles ≤100 check runs and ≤5,000 annotations, with one batched R2 delete. Then the annotations are deleted and `ci_checks.expired_at` is set. The rows stay.
  - A re-run's carried-over jobs don't own the log key: only the row whose `log_job` is null does.
  - Live parts keep their 7-day lifecycle rule.
- **Per-repository setting:** GitHub's own `GET/PUT …/actions/permissions/artifact-and-log-retention {days}` (1..90, settings:write), stored in `ci_meta.log_retention_days`. As on GitHub, it is also the default and maximum `retention-days` for new artifacts.
- **After expiry, the answer says so:**
  - Job logs, live logs and the run ZIP answer 410.
  - The job has `log.expired_at`, and the job page says "expired".
  - The check run keeps `annotations_count` and adds `output.annotations_expired_at`. `…/annotations` answers 410.
- **Artifact and cache rows:**
  - Artifact rows go 90 days after `expires_at` (expired or failed) or `updated_at` (deleted).
  - Cache rows go 90 days after a new `deleted_at`, set on eviction and delete. Older rows count from `accessed_at`.
  - Cache uploads still unfinished a day after they began are deleted.
  - Step summaries are kept, by platform-lead's call: they're authored output, and they live in R2.
- **Output caps:** `output.summary` and `output.text` over 65,535 characters get GitHub's 422 wording. The limit was already enforced.
- **The archive,** proposal/plat-retain/ci-archive (`archiveChecks`):
  - 90 days after `completed_at`, a check run's `output.text` and a job's `steps` move to `ci/{key}/checks/<id>.json`. That is under `ci/{key}/`, so it's exported. `ci_checks.archived_at` records when.
  - The row keeps the title, summary, conclusion and times.
  - GET job and GET check run read the archive in one R2 get. Lists show `steps: []` and `output.text: null`, with `archived_at`.
  - A carried-over job reads the object of the job it copies.
- **Migrations:** ci/3 (`expired_at`, `deleted_at`, three partial indexes) and ci/4 (`archived_at` and its index).
- **Where the passes run:** from the Repo DO's alarm (repo.ts `retention`), through src/retention.ts. Repo.ci() arms them when a job or check run changes.

**For whoever owns CI next:**
- A new CI table that grows per job needs a window, or a reason it's kept, in docs/RETENTION.md.
- Anything kept forever that moves to R2 goes under `ci/{key}/` so export carries it.
