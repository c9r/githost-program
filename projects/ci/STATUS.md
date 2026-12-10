# ci: status

Milestone 3 holds on githost main at 8c2c22f (2026-12-10, ci-lead): a push or PR runs its workflows from platform's events, jobs are check runs on the head, the PR shows them, and branch protection requires them (pinned by a test:api e2e with the real runner); plus Actions tab, artifacts, step summaries, concurrency groups, queued dispatch, since 5013d7a fork-PR safety (no secrets) and failure notifications, and since d43e022 CI's R2 keys under r<id> with delete/recreate sweeping them, and since dcef117 the job-log polish (web-review's critique 1–5) and repository ids on runs. Queued: #14 per-job GITHUB_TOKEN (ci-runner, lock; last in LANDING.md's exclusive line).

- Agreed with platform: routes at /api/v3 (plat-api mounts ci's `routes`), `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts; plat-accounts' owner/name change lands before our next branches.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Landing record: notebooks/landing.md.
